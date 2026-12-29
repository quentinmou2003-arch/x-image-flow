// Run with Playwright installed or XIF_PLAYWRIGHT pointing to the installed module.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {chromium} = require(process.env.XIF_PLAYWRIGHT || 'playwright');
const extension = path.resolve(process.env.XIF_TEST_EXTENSION || path.join(__dirname, '../labs/collector/extension'));

const timeline = `<!doctype html><main data-testid="primaryColumn">
  <div role="article" id="direct"><a href="/artist/status/101"></a><article role="none">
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
  </article></div>
  <article data-testid="tweet">
    <a href="/classic/status/103"><time>之前</time></a>
    <div data-testid="User-Name"><a href="/classic">Classic</a></div>
    <div data-testid="tweetPhoto"><img src="https://pbs.twimg.com/media/classic?format=png"></div>
    <button data-testid="like" aria-label="14 likes. Like"></button>
  </article>
  <div role="article"><a href="/videos/status/104"></a><article role="none">
    <a href="/videos/status/104"><time>现在</time></a>
    <div data-testid="videoPlayer"><video></video></div>
  </article></div>
</main><script>
  window.actionCounts = {like:0, save:0, quote:0};
  document.getElementById('like').onclick = event => {
    actionCounts.like++;
    if (location.pathname.endsWith('/status/101')) {
      localStorage.setItem('test-original-like-clicks', String(Number(localStorage.getItem('test-original-like-clicks')) + 1));
    }
    const active = event.target.getAttribute('aria-pressed') !== 'true';
    event.target.setAttribute('aria-pressed', String(active));
    event.target.setAttribute('aria-label', active ? '43 次点赞。已点赞' : '42 次点赞。点赞');
  };
  document.getElementById('save').onclick = event => {
    actionCounts.save++;
    event.target.setAttribute('aria-pressed', 'true');
    event.target.setAttribute('aria-label', '移除书签');
    event.target.parentElement.setAttribute('aria-label', '2 条回复、8 转帖、42 次点赞、8 次收藏');
  };
  document.getElementById('quote-like').onclick = () => actionCounts.quote++;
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
    const observedRequests = [];
    const pageErrors = [];
    context.on('request', request => {
      if (request.isNavigationRequest()) observedRequests.push(request.url());
    });
    context.on('page', tab => tab.on('pageerror', error => pageErrors.push(error.message)));
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    await worker.evaluate(() => chrome.storage.local.set({
      fast:false, autoCopy:false, autoArchive:false,
      // Cold start without saved operations.
    }));
    // Keep synthetic photos inside the test worker. Exercise the real queue,
    // IndexedDB, offscreen PNG conversion and metadata without a Drive account.
    await worker.evaluate(() => {
      const original = self.fetch;
      self.fetch = async (input, init) => {
        const url = new URL(input.url || input, location.href);
        if (url.hostname !== 'pbs.twimg.com') return original.call(self, input, init);
        const canvas = new OffscreenCanvas(100, 100);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = url.pathname.includes('first') ? '#123456' : '#abcdef';
        ctx.fillRect(0,0,100,100);
        return new Response(await canvas.convertToBlob({type:'image/png'}));
      };
    });
    const recoveredVideo = 'https://video.twimg.com/ext_tw_video/104/pu/vid/320x180/fixture.mp4';
    let writes = 0; const quoteWrites = [];
    await context.route('https://api.x.com/graphql/**', route => route.fulfill({
      headers:{'access-control-allow-origin':'https://x.com'},
      json:{data:{tweet:{rest_id:'104',legacy:{entities:{media:[{
        type:'video',video_info:{variants:[{url:recoveredVideo.replace('fixture.mp4','from-timeline.mp4')}]}
      }]}}}}}
    }));
    await context.route('https://x.com/**', async route => {
      const url = new URL(route.request().url());
      if (/\/(UnfavoriteTweet|FavoriteTweet)$/.test(url.pathname) && route.request().postDataJSON().variables.tweet_id === '102') {
        const undo = url.pathname.endsWith('/UnfavoriteTweet');
        quoteWrites.push(undo ? 'undo' : 'like');
        return route.fulfill({json:{data:{[undo?'unfavorite_tweet':'favorite_tweet']:'Done'}}});
      }
      if (url.pathname.endsWith('/FavoriteTweet')) {
        assert.equal(route.request().postDataJSON().variables.tweet_id, '101');
        if (url.pathname.includes('reject_id')) {
          await new Promise(resolve => setTimeout(resolve, 1050));
          return route.fulfill({json:{errors:[{message:'rejected'}]}});
        }
        writes++;
        return route.fulfill({json:{data:{favorite_tweet:'Done'}}});
      }
      if (url.pathname.startsWith('/i/api/')) return route.fulfill({json:{}});
      return route.fulfill({body:timeline, contentType:'text/html; charset=utf-8'});
    });
    await context.route('https://pbs.twimg.com/**', route => route.fulfill({status: 404}));
    const sample = process.env.XIF_TEST_VIDEO;
    await context.route('https://video.twimg.com/**', route => route.request().url().includes('160x90') ? route.fulfill({status:404}) : sample
      ? route.fulfill({path: sample, contentType: 'video/mp4'})
      : route.fulfill({status: 404}));
    const page = await context.newPage();
    await page.goto('https://x.com/home');
    await page.locator('.launch').click();
    const card = page.locator('.card[data-key="101"]');
    await requireText(card.locator('.author'), /^@artist$/);
    assert.equal(await card.locator('.author').getAttribute('href'), 'https://x.com/artist');
    await requireText(page.locator('.card[data-key="102"] .author'), /@quoted/);
    await requireText(page.locator('.card[data-key="103"] .author'), /Classic.*@classic/);
    assert.equal(await page.locator('.card').count(), 4);
    await requireText(card.getByRole('button', {name:/^喜欢/}), /42/);
    await page.evaluate(() => {
      const post = document.querySelector('a[href="/videos/status/104"]').closest('[role="article"]');
      post.querySelector('[data-testid="videoPlayer"]').remove();
      post.insertAdjacentHTML('beforeend','<div role="checkbox" aria-checked="true" aria-label="点赞">2,776</div>');
    });
    await requireText(page.locator('.card[data-key="104"] .like'), /已喜欢.*2,776/);
    await page.evaluate(() => document.querySelector('a[href="/videos/status/104"]').closest('[role="article"]').insertAdjacentHTML('beforeend','<div data-testid="videoPlayer"><video></video></div>'));
    const like = card.locator('button[title^="添加 X 喜欢"]');
    await worker.evaluate(() => chrome.storage.local.set({autoArchive:true}));
    await page.evaluate(() => {
      const button = document.getElementById('like');
      button.addEventListener('click', async () => {
        await fetch('/i/api/graphql/reject_id/FavoriteTweet',{
          method:'POST', body:JSON.stringify({variables:{tweet_id:'101'}})
        });
        button.setAttribute('aria-pressed','false');
        button.setAttribute('aria-label','42 次点赞。点赞');
        window.rejected = true;
      }, {once:true});
    });
    await like.click();
    await requireText(card.locator('.like'), /处理中/);
    await page.waitForFunction(() => window.rejected);
    await page.locator('.toast').filter({hasText:'X 未确认'}).waitFor({timeout:3000});
    assert.equal(await worker.evaluate(async () => (await XIFLibrary.all('jobs')).length), 0);
    await page.evaluate(() => window.actionCounts.like = 0);
    await like.click();
    await card.locator('button[title^="取消 X 喜欢"][aria-pressed="true"]').waitFor();
    await requireText(card.locator('button[title^="取消 X 喜欢"]'), /43/);
    await card.locator('button[title^="取消 X 喜欢"]').click();
    const saved = await worker.evaluate(async () => {
      for (let i=0;i<100;i++) {
        const job = await XIFLibrary.read('jobs','101');
        if (job?.state === 'saved') return XIFLibrary.read('entries','101');
        if (job?.error) throw Error(job.error);
        await new Promise(resolve => setTimeout(resolve,100));
      }
      throw Error('queue timed out');
    });
    assert.equal(saved.href,'https://x.com/i/web/status/101');
    assert.equal(saved.authorURL,'https://x.com/artist');
    assert.match(saved.author,/artist/);
    assert.equal(new Set(saved.photos.map(p=>p.hash)).size,2);
    assert.equal(saved.presentation.photos.length,2);
    assert.deepEqual(saved.photos.map(p=>new URL(p.url).pathname), ['/media/first','/media/second']);
    await card.locator('button[title^="添加 X 喜欢"][aria-pressed="false"]').waitFor();
    await requireText(card.locator('button[title^="添加 X 书签"]'), /7/);
    await card.locator('button[title^="添加 X 书签"]').click();
    await card.locator('button[title^="取消 X 书签"][aria-pressed="true"]').waitFor();
    await requireText(card.locator('button[title^="取消 X 书签"]'), /8/);
    assert.deepEqual(await page.evaluate(() => window.actionCounts), {like:2, save:1, quote:0});
    await page.evaluate(() => document.getElementById('direct').insertAdjacentHTML('afterbegin', '<a href="/artist">画师显示名</a>'));
    await requireText(card.locator('.author'), /^画师显示名 @artist$/);
    // X virtualizes older posts out of the DOM. With a cached API template but
    // no request headers, stay in the gallery until the interface is ready.
    await page.evaluate(() => {
      window.stalePost = document.getElementById('direct');
      window.stalePost.remove();
    });
    assert.equal(await card.isVisible(), true);
    let opened = 0;
    context.on('page', () => opened++);
    observedRequests.length = 0;
    const pagesBefore = context.pages().length;
    await card.locator('button[title^="添加 X 喜欢"]').click();
    await card.locator('.like.reaction-error').waitFor({timeout:5000});
    await requireText(card.locator('.like'), /未发送/);
    assert.equal(await page.locator('.apihelp').count(),0);
    assert.equal(await page.locator('.settings').isVisible(),false);
    assert.equal(writes, 0);
    // A detached post returns with an accessible More button and a nested decoy.
    await page.evaluate(() => {
      document.body.style.height = '8000px';
      window.scrollTo(0,3200);
      const post = window.stalePost;
      const quote = document.createElement('div');
      quote.setAttribute('role','article');
      quote.innerHTML = '<button data-testid="caret">wrong</button>';
      quote.onclick = () => window.wrongMenu = true;
      const more = document.createElement('button');
      more.setAttribute('aria-label','更多');
      more.onclick = () => {
        const old = document.getElementById('test-menu');
        if (old) return old.remove();
        const menu = document.createElement('div');
        menu.id = 'test-menu';
        menu.setAttribute('role','menu');
        menu.innerHTML = '<button role="menuitem">Original</button>';
        document.body.append(menu);
      };
      post.prepend(quote,more);
      window.addEventListener('scroll', function mountMenu() {
        if (scrollY > 500) return;
        window.removeEventListener('scroll',mountMenu);
        document.querySelector('main').prepend(post);
      });
    });
    const originalURL = page.url();
    await card.locator('.card-more').click();
    await page.locator('#test-menu:popover-open [data-xif-local="footer"]').waitFor({timeout:5000});
    assert.equal(await page.evaluate(() => !!window.wrongMenu),false);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => scrollY === 3200 && !document.getElementById('test-menu'),null,{timeout:3000});
    assert.equal(page.url(),originalURL);
    await page.evaluate(() => window.stalePost.remove());
    // Both posts are gone. The first seek remounts the quoted post too.
    await worker.evaluate(() => chrome.storage.local.set({autoArchive:false}));
    await page.evaluate(() => {
      const quote = window.stalePost.querySelector('#quote-like');
      quote.removeAttribute('aria-pressed');
      quote.onclick = () => {
        window.actionCounts.quote++;
        quote.setAttribute('aria-label','4 次点赞。已点赞');
      };
      window.addEventListener('scroll', function mount() {
        if (scrollY > 500) return;
        window.removeEventListener('scroll',mount);
        document.querySelector('main').prepend(window.stalePost);
      });
    });
    await worker.evaluate(() => {
      XIFNativeCopy.prepare = async () => {
        self.helperAttempted = true;
        throw Error('多图助手连接失败');
      };
    });
    await page.locator('.auto-copy').evaluate(button => button.click());
    const quoteCard = page.locator('.card[data-key="102"]');
    await card.locator('.like').click();
    await quoteCard.locator('.like').click();
    await card.locator('.like[aria-pressed="true"]').waitFor({timeout:5000});
    await quoteCard.locator('.like[aria-pressed="true"]').waitFor({timeout:5000});
    assert.equal(await page.evaluate(() => window.actionCounts.quote),1);
    await page.locator('.toast').filter({hasText:'多图助手连接失败'}).waitFor({timeout:5000});
    assert.equal(await worker.evaluate(() => self.helperAttempted), true);
    assert.equal(await page.locator('.settings').isVisible(),false);
    await page.locator('.auto-copy').evaluate(button => button.click());
    assert.equal(await page.evaluate(() => scrollY),3200);
    await worker.evaluate(() => chrome.storage.local.set({autoArchive:true}));
    assert.equal(await page.evaluate(() => window.actionCounts.like), 3);
    assert.equal(writes,0);
    await card.locator('button[title^="取消 X 喜欢"]').click();
    await card.locator('button[title^="添加 X 喜欢"]').waitFor({timeout:5000});
    await page.evaluate(() => {
      window.stalePost.remove();
      document.body.style.height = '';
      window.actionCounts.like = 2;
      window.actionCounts.quote = 0;
    });
    await page.evaluate(() => fetch('/i/api/graphql/fixture_id/HomeTimeline', {headers:{authorization:'fixture','x-csrf-token':'fixture'}}).then(r=>r.json()));
    await card.locator('button[title^="添加 X 喜欢"]').click();
    await card.locator('button[title^="取消 X 喜欢"][aria-pressed="true"]').waitFor({timeout:4000});
    assert.equal(writes, 1);
    assert.deepEqual(await page.evaluate(() => window.actionCounts), {like:2, save:1, quote:0});
    await page.evaluate(() => {
      window.stalePost.querySelector('a[href="/artist"]').textContent = '重新出现的原帖';
      document.querySelector('main').prepend(window.stalePost);
    });
    await requireText(card.locator('.author'), /重新出现的原帖/);
    assert.equal(await card.locator('button[title^="取消 X 喜欢"]').getAttribute('aria-pressed'), 'true');
    await page.evaluate(() => document.querySelector('#quote-like').remove());
    for (const state of ['false','true']) {
      await quoteCard.locator('.like').click();
      await quoteCard.locator('.like[aria-pressed="'+state+'"]:not([aria-busy])').waitFor({timeout:5000});
    }
    assert.deepEqual(quoteWrites,['undo','like']);
    assert.equal(writes,1);
    assert.deepEqual(await page.evaluate(() => window.actionCounts), {like:2, save:1, quote:0});
    await page.locator('.card[data-key="104"] .video-play').click({timeout:6000});
    await page.locator('.videostatus').filter({hasText:'没有可用'}).waitFor({timeout:6500});
    await page.locator('.videoviewer .dismiss').click();
    await page.locator('.card[data-key="104"] .video-play').click();
    if (sample) {
      const bytes = (await fs.readFile(sample)).toString('base64');
      await page.evaluate(b64 => {
        const v = document.querySelector('main video'), group = v.parentElement;
        group.removeAttribute('data-testid');
        group.setAttribute('role','group');
        group.setAttribute('aria-label','视频');
        window.playCount = 0;
        for (let i=0; i<2; i++) {
          const play = document.createElement('button');
          play.setAttribute('aria-label','播放');
          play.onclick = () => {
            window.playCount++;
            v.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(b64), c=>c.charCodeAt(0))], {type:'video/mp4'}));
            v.muted = true;
            v.play();
          };
          group.append(play);
        }
      },bytes);
      await page.waitForFunction(() => {
        const v = document.querySelector('main video');
        return v.parentElement.matches(':popover-open') && v.currentTime > 0;
      },null,{timeout:7000});
      await page.locator('.videoviewer .dismiss').click();
      assert.equal(await page.evaluate(() => {
        const v = document.querySelector('main video'), group = v.parentElement;
        const ok = v.paused && !group.hasAttribute('popover') && window.playCount === 1;
        group.querySelectorAll('button').forEach(b=>b.remove());
        group.setAttribute('data-testid','videoPlayer');
        URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load();
        return ok;
      }),true);
      await page.locator('.card[data-key="104"] .video-play').click();
      await page.evaluate(b64 => {
        const v = document.querySelector('main video');
        v.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(b64), c=>c.charCodeAt(0))], {type:'video/mp4'}));
      },bytes);
      await page.waitForFunction(() => {
        const v = document.querySelector('main video');
        return v.matches(':popover-open') && v.controls && v.currentTime > 0;
      },null,{timeout:6500});
      await page.locator('.videoviewer .dismiss').click();
      assert.equal(await page.evaluate(() => {
        const v = document.querySelector('main video');
        const restored = !v.controls && !v.hasAttribute('popover') && v.paused;
        URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load();
        return restored;
      }),true);
      await page.locator('.card[data-key="104"] .video-play').click();
    }
    await page.evaluate(url => {
      const video = document.querySelector('main video');
      for (const src of [url.replace('320x180','160x90'),url]) {
        const source = document.createElement('source');
        source.src = src;
        video.append(source);
      }
    }, recoveredVideo);
    await page.locator(`.player[src="${recoveredVideo}"]`).waitFor({timeout:14000});
    if (sample) {
      await page.waitForFunction(() => document.getElementById('x-image-flow').shadowRoot.querySelector('.player').currentTime > 0);
    }
    await page.locator('.videoviewer .dismiss').click();
    // A stale response can arrive long after the old five-second guard expired.
    await page.waitForTimeout(5100);
    await page.evaluate(() => window.postMessage({channel:'xif-video-v1', records:[
      {id:'101', media:[], counts:{like:42,bookmark:7}, state:{like:false,bookmark:false}}
    ]}, location.origin));
    await page.waitForTimeout(200);
    for (const [label, count] of [['喜欢','43'], ['书签','8']]) {
      const control = card.getByRole('button',{name:new RegExp(label==='喜欢'?'^已喜欢':'^已收藏')});
      assert.equal(await control.getAttribute('aria-pressed'), 'true', label+' reverted after replay');
      assert.match(await control.textContent(),new RegExp(count));
    }
    await page.evaluate(() => fetch('https://api.x.com/graphql/fixture_id/HomeTimeline').then(r => r.json()));
    await page.locator('.card[data-key="104"] .video-play').click();
    await page.locator('.player[src$="from-timeline.mp4"]').waitFor({timeout:4000});
    await page.locator('.videoviewer .dismiss').click();
    assert.equal(new URL(page.url()).pathname, '/home');
    assert.equal(context.pages().length, pagesBefore);
    assert.equal(opened, 0);
    assert.deepEqual(observedRequests, []);
    assert.deepEqual(pageErrors, []);
    assert.deepEqual(await worker.evaluate(async () => [
      (await XIFLibrary.all('entries')).length,
      !!await XIFLibrary.read('entries','101'), !!await XIFLibrary.read('entries','102')
    ]), [2,true,true]);
    console.log('PASS: nested article, dual play controls, native video playback, delayed rejection, archive, detached like, stale replay, video failover, timeline MP4, zero tabs/navigation');
  } finally {
    await context?.close();
    await fs.rm(profile, {recursive:true, force:true});
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
