// Run with Playwright installed or XIF_PLAYWRIGHT pointing to the installed module.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {chromium} = require(process.env.XIF_PLAYWRIGHT || 'playwright');
const extension = path.resolve(process.env.XIF_TEST_EXTENSION || path.join(__dirname, '../labs/collector/extension'));

const timeline = `<!doctype html><main data-testid="primaryColumn">
  <div role="article" id="direct">
    <a href="/artist/status/101"><time datetime="2026-12-20T12:00:00Z">现在</time></a>
    <p data-testid="tweetText">图组说明</p>
    <a href="/artist/status/101/photo/1"><img src="https://pbs.twimg.com/media/first?format=png"></a>
    <a href="/artist/status/101/photo/2"><img src="https://pbs.twimg.com/media/second?format=png"></a>
    <div role="group" aria-label="2 条回复、8 转帖、42 次点赞、7 次收藏">
      <button id="like" aria-label="42 次点赞。点赞" aria-pressed="false"></button>
      <button id="save" aria-label="书签" aria-pressed="false"></button>
    </div>
    <article role="article">
      <a href="/quoted/status/102"><time>昨天</time></a>
      <a href="/quoted/status/102/photo/1"><img src="https://pbs.twimg.com/media/third?format=png"></a>
      <button id="quote-like" aria-label="3 次点赞。点赞" aria-pressed="false"></button>
    </article>
  </div>
  <article data-testid="tweet">
    <a href="/classic/status/103"><time>之前</time></a>
    <div data-testid="User-Name"><a href="/classic">Classic</a></div>
    <div data-testid="tweetPhoto"><img src="https://pbs.twimg.com/media/classic?format=png"></div>
    <button data-testid="like" aria-label="14 likes. Like"></button>
  </article>
</main><script>
  window.actionCounts = {like:0, save:0, quote:0};
  document.getElementById('like').onclick = event => {
    actionCounts.like++;
    const active = event.target.getAttribute('aria-pressed') !== 'true';
    event.target.setAttribute('aria-pressed', String(active));
    event.target.setAttribute('aria-label', active ? '43 次点赞。取消点赞' : '42 次点赞。点赞');
  };
  document.getElementById('save').onclick = event => {
    actionCounts.save++;
    event.target.setAttribute('aria-pressed', 'true');
    event.target.setAttribute('aria-label', '移除书签');
    event.target.parentElement.setAttribute('aria-label', '2 条回复、8 转帖、42 次点赞、8 次收藏');
  };
  document.getElementById('quote-like').onclick = () => actionCounts.quote++;
  const direct = document.getElementById('direct');
  window.addEventListener('popstate', () => {
    if (location.pathname === '/artist/status/101') {
      actionCounts.openedOriginal = (actionCounts.openedOriginal || 0) + 1;
      document.querySelector('main').prepend(direct);
    }
  });
</script>`;

async function requireText(locator, pattern) {
  await locator.filter({hasText: pattern}).waitFor({timeout: 6000});
}

(async () => {
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'collector-dom-'));
  let context;
  try {
    context = await chromium.launchPersistentContext(profile, {
      executablePath: chromium.executablePath(),
      headless: true,
      args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension],
    });
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    await worker.evaluate(() => chrome.storage.local.set({
      fast:false, autoCopy:false, autoArchive:false,
      'xif-social-templates-v1': {FavoriteTweet: {path:'/i/api/graphql/fixture_id/FavoriteTweet'}},
    }));
    await context.route('https://x.com/**', route => route.fulfill({body: timeline, contentType: 'text/html; charset=utf-8'}));
    await context.route('https://pbs.twimg.com/**', route => route.fulfill({status: 404}));
    const page = await context.newPage();
    await page.goto('https://x.com/home');
    await page.locator('.launch').click();
    const card = page.locator('.card[data-key="101"]');
    await requireText(card.locator('.author'), /^@artist$/);
    assert.equal(await card.locator('.author').getAttribute('href'), 'https://x.com/artist');
    await requireText(page.locator('.card[data-key="102"] .author'), /@quoted/);
    await requireText(page.locator('.card[data-key="103"] .author'), /Classic.*@classic/);
    assert.equal(await page.locator('.card').count(), 3);
    await requireText(card.getByRole('button', {name:/^喜欢/}), /42/);
    const like = card.locator('button[title^="添加 X 喜欢"]');
    await like.click();
    await card.locator('button[title^="取消 X 喜欢"][aria-pressed="true"]').waitFor();
    await requireText(card.locator('button[title^="取消 X 喜欢"]'), /43/);
    await card.locator('button[title^="取消 X 喜欢"]').click();
    await card.locator('button[title^="添加 X 喜欢"][aria-pressed="false"]').waitFor();
    await requireText(card.locator('button[title^="添加 X 书签"]'), /7/);
    await card.locator('button[title^="添加 X 书签"]').click();
    await card.locator('button[title^="取消 X 书签"][aria-pressed="true"]').waitFor();
    await requireText(card.locator('button[title^="取消 X 书签"]'), /8/);
    assert.deepEqual(await page.evaluate(() => window.actionCounts), {like:2, save:1, quote:0});
    await page.evaluate(() => document.getElementById('direct').insertAdjacentHTML('afterbegin', '<a href="/artist">画师显示名</a>'));
    await requireText(card.locator('.author'), /^画师显示名 @artist$/);
    // X virtualizes older posts out of the DOM. With a cached API template but
    // no request headers, the extension must use the original post instead.
    await page.evaluate(() => document.getElementById('direct').remove());
    assert.equal(await card.isVisible(), true);
    const pagesBefore = context.pages().length;
    await card.locator('button[title^="添加 X 喜欢"]').click();
    await card.locator('button[title^="取消 X 喜欢"][aria-pressed="true"]').waitFor({timeout:8000});
    assert.equal(new URL(page.url()).pathname, '/home');
    assert.equal(context.pages().length, pagesBefore);
    assert.deepEqual(await page.evaluate(() => window.actionCounts), {like:3, save:1, quote:0, openedOriginal:1});
    console.log('PASS: images, authors, late author names, native like/unlike, bookmarks, counts and quote isolation');
  } finally {
    await context?.close();
    await fs.rm(profile, {recursive:true, force:true});
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
