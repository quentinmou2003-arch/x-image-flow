(() => {
  'use strict';
  if (document.getElementById('x-image-flow')) return;
  const host = document.createElement('div'); host.id = 'x-image-flow';
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483646;pointer-events:none';
  document.documentElement.append(host);
  const root = host.attachShadow({mode: 'open'}), $ = s => root.querySelector(s);
  // X wraps its presentational article[role=none] in a semantic article.
  // A real nested article (quoted tweet) still owns its own media and actions.
  const postSelector = 'article:not([role="none"]), [role="article"], article[role="none"]:not([role="article"] article), [data-testid="tweet"]:not(article[role="none"])';
  const photoSelector = '[data-testid="tweetPhoto"] img, a[href*="/status/"][href*="/photo/"] img';
  const icons = {
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5"/>',
    stitch: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16m-3-7h6"/>'
  };
  const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
  root.innerHTML = `<style>.hidden{display:none!important}</style><link rel="stylesheet" href="${chrome.runtime.getURL('ui.css')}">
    <button class="launch primary">▦ 拾图 · 图片与视频</button>
    <section class="panel hidden" aria-label="拾图图片与视频浏览器">
      <header><div><div class="brand"><span class="brand-mark">▦</span>拾图 · 收藏实验室</div><div class="sub">X IMAGE FLOW / LAB / 2.4.0.33</div></div>
        <div class="tools"><button class="selection" disabled>拼接选中图片</button><button class="speed" title="提前加载图片与原图；关闭后仍会自动续载" aria-pressed="true">ϟ 极速预取</button><select class="density" aria-label="图片密度"><option value="320">舒适</option><option value="230">紧凑</option><option value="440">大图</option></select><button class="helpbtn">发到 QQ</button><button class="close">返回 X ↗</button></div>
      </header><div class="feedbar hidden"><span class="feedlabel">主页来源</span><div class="feedgroup"><button data-feed="for-you">为你推荐</button><button data-feed="following">正在关注</button></div><span class="feedstatus">图库保持打开，已收集内容自动合并</span></div>
      <nav class="tabs" aria-label="内容筛选"><button class="tab active" data-filter="all">全部</button><button class="tab" data-filter="image">图片</button><button class="tab" data-filter="video">视频</button><button class="tab" data-filter="like">喜欢</button><button class="tab" data-filter="bookmark">书签</button><span class="tabnote">视频默认低清 · 喜欢 / 书签同步到 X</span></nav>
      <div class="help hidden">复制 PNG → 在电脑 QQ 的手机会话中 Ctrl+V 发送。需要保留文件：保存 PNG 后作为文件发送。<br>同一推文的图片叠成卡牌，左右切换；点击「拼接」合成整张图。左上角勾选支持跨推文拼接 2–8 张。</div>
      <main class="scroll"><div class="intro"><div><b>让美图，连成一片。</b><span class="count">0 组 · 0 张</span></div><span class="hint">轻量图片预览 · 视频点击播放 · 一键收藏</span></div><div class="grid"></div><div class="empty"><b>图片与视频，都在这里。</b><span>打开拾图会自动读取内容，接近底部时继续加载。<br>敏感内容需返回 X 手动展开。</span></div><button class="more">已开启自动续载 · 立即加载</button><div class="foot">视频先加载封面，点击后低清播放 · 图片导出保留原尺寸</div></main>
    </section>
    <section class="viewer hidden" role="dialog" aria-modal="true" aria-label="图片预览"><div class="modalhead"><b class="viewtitle">图片预览</b><span class="viewcount muted"></span><button class="dismiss">关闭 ×</button></div><div class="viewstage"><button class="viewprev" aria-label="上一张">‹</button><img alt="图片放大预览"><button class="viewnext" aria-label="下一张">›</button></div><div class="thumbs"></div><div class="viewfoot"><button class="viewcopy primary">复制 PNG</button><button class="viewsave">保存 PNG</button><button class="viewstitch">拼接这组</button></div></section>
    <section class="stitcher hidden" role="dialog" aria-modal="true" aria-label="图片拼接"><div class="modalhead"><b>图片拼接</b><span class="muted">拼回完整画面</span><button class="dismiss">关闭 ×</button></div><div class="stitchbody"><aside class="stitchside"><h3>拼接方向</h3><div class="modegroup"><button data-mode="horizontal" class="active">横向</button><button data-mode="vertical">纵向</button><button data-mode="grid">四宫格</button><button data-mode="grid3x2">六宫格 · 3列2行</button><button data-mode="grid2x3">六宫格 · 2列3行</button></div><label class="blend"><input type="checkbox" checked> 自动匹配重叠与偏移</label><h3>图片顺序</h3><div class="order"></div><p class="detectnote">正在比较图片边缘…</p><button class="redetect">重新智能排序</button><h3>接缝微调 · 原图像素</h3><div class="seamcontrols"></div><p class="alignmentnote"></p><p class="limitnote">重叠可去掉重复部分；横拼偏移调整上下，竖拼偏移调整左右。正数向下／向右。原切片若缺失内容，拼接无法还原；不会用模糊掩盖断线。</p></aside><div class="stitchstage"><div class="canvaswrap"><img class="stitched hidden" alt="拼接预览"><span class="previewstatus">准备预览…</span></div><div class="stitchfoot"><small>PNG · 原尺寸 · 无额外有损压缩</small><button class="stitchcopy primary" disabled>复制拼接 PNG</button><button class="stitchsave" disabled>保存拼接 PNG</button></div></div></div></section>
    <section class="videoviewer hidden" role="dialog" aria-modal="true" aria-label="视频播放器"><div class="modalhead"><b class="videotitle">视频预览</b><select class="videoquality" aria-label="视频清晰度"></select><button class="dismiss">关闭 ×</button></div><div class="videostage"><video class="player" controls playsinline preload="none"></video><p class="videostatus" role="status">准备播放…</p></div><div class="viewfoot"><span class="muted">默认最低码率，清晰度可切换</span><button class="videogifcopy primary hidden">复制 GIF</button><a class="videoorigin" target="_blank" rel="noopener noreferrer">打开原推文 ↗</a></div></section>
    <section class="hidemanager hidden" role="dialog" aria-modal="true" aria-label="管理拾图隐藏"><div class="modalhead"><b>已隐藏的推文</b><button class="dismiss">关闭 ×</button></div><p class="hide-note">这里管理拾图的本地隐藏。X 的屏蔽、隐藏账号与推荐偏好请在 X 管理。</p><div class="hidden-list"></div></section>
    <div class="native-shield hidden"></div><div class="menu-fallback hidden" role="menu" aria-label="推文更多选项"></div><div class="toast hidden" role="status" aria-live="polite"></div>`;
  let ordered = true, layoutColumns = 0, autoCopy = false, collecting = false, collectingGroup = null;
  let libraryFilter = "all", libraryUrls = new Set(), libraryEntries = new Map(), archiveJobs = new Map(), autoArchive = true;
  const copied = new Set();
  try { for (const url of JSON.parse(sessionStorage.getItem("xif-copied-v1") || "[]").slice(-2000)) if (typeof url === "string") copied.add(url); } catch {}
  const promotedPosts = new Set();
  let blockAds = true;
  const groups = new Map(), selected = new Map(), videoMetadata = new Map(), reactions = new XIFSocial.Reactions();
  let returnTarget = null;
  let open = false, density = 320, fast = true, filter = 'all', columns = [], heights = [], route = location.href, feedSwitching = false;
  let scanTimer = 0, toastTimer, rebalanceTimer, lastGalleryScroll = 0, revision = 0, nativeBusy = 0, viewGroup = null, stitchSession = null, focusBefore, videoSession = null;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const HIDDEN_KEY = 'xif-hidden-posts-v1';
  let hiddenPosts = new Map(), hiddenReady = false, hideWrites = Promise.resolve();
  const nativeMenu = new XIFNativeMenu({article: findArticle, locate: locatePost, postSelector, busy: busy => { nativeBusy += busy ? 1 : -1; $('.native-shield').classList.toggle('hidden', !busy); if (!busy) { scheduleScan(); setTimeout(maybeMore, 250); } }, loading: () => toast('正在读取原帖的 X 菜单…'), hide: hidePost, manage: manageHidden, navigate: () => { if (open) toggle(); }});
  $('.native-shield').onpointerdown = event => { event.preventDefault(); event.stopPropagation(); };
  $('.native-shield').onclick = event => { event.stopPropagation(); if (!nativeMenu.hasDialog) nativeMenu.close(); };
  let fallbackAnchor = null;
  function closeFallback() { $('.menu-fallback').classList.add('hidden'); fallbackAnchor?.setAttribute('aria-expanded', 'false'); fallbackAnchor = null; }
  function fallbackMenu(g, error) {
    closeFallback(); fallbackAnchor = g.moreButton; fallbackAnchor.setAttribute('aria-expanded', 'true'); const menu = $('.menu-fallback'); menu.replaceChildren();
    const note = document.createElement('p'); note.textContent = error; menu.append(note);
    for (const [label, action] of [['重试 X 原菜单', () => g.moreButton.click()], ['仅在拾图隐藏这条', () => hidePost(g)], ['管理拾图隐藏', manageHidden]]) { const b = button(label, ''); b.setAttribute('role', 'menuitem'); b.onclick = () => { closeFallback(); action(); }; menu.append(b); }
    menu.classList.remove('hidden'); const a = g.moreButton.getBoundingClientRect(), box = menu.getBoundingClientRect(); menu.style.left = `${Math.max(12, Math.min(innerWidth - box.width - 12, a.right - box.width))}px`; menu.style.top = `${Math.max(12, Math.min(innerHeight - box.height - 12, a.bottom + 6))}px`; menu.querySelector('button').focus();
  }
  root.addEventListener('pointerdown', event => { if (fallbackAnchor && !$('.menu-fallback').contains(event.target) && event.target !== fallbackAnchor) closeFallback(); });
  $('.scroll').addEventListener('scroll', closeFallback, {passive: true});
  function readHidden(value) {
    const list = Array.isArray(value) ? value : [];
    return new Map(list.filter(row => row && /^\d{1,30}$/.test(row.id)).map(row => [row.id, {id: row.id, author: String(row.author || 'X 推文').slice(0, 80)}]));
  }
  function applyHidden(value) {
    hiddenPosts = readHidden(value); refreshVisibility(); renderHidden();
  }
  function refreshVisibility() {
    const viewport = $('.scroll').getBoundingClientRect();
    const anchor = [...groups.values()].filter(g => visible(g) && g.card.isConnected && g.card.getBoundingClientRect().bottom > viewport.top).sort((a, b) => Math.abs(a.card.getBoundingClientRect().top - viewport.top) - Math.abs(b.card.getBoundingClientRect().top - viewport.top))[0]?.card;
    const top = anchor?.getBoundingClientRect().top;
    for (const g of groups.values()) if (hiddenPosts.has(g.id) || (blockAds && (g.promoted || g.adOnly))) { g.near = false; g.photo.removeAttribute('src'); g.photo.dataset.url = ''; for (const im of g.images) selected.delete(im.url); }
    if (open) { layout(true); updateSelection(); if (anchor?.isConnected) $('.scroll').scrollTop += anchor.getBoundingClientRect().top - top; }
    updateAdToggle();
  }
  function writeHidden(id, row) {
    const task = hideWrites.catch(() => {}).then(async () => {
      const next = readHidden((await chrome.storage.local.get(HIDDEN_KEY))[HIDDEN_KEY]);
      if (row) next.set(id, row); else next.delete(id);
      const value = [...next.values()]; await chrome.storage.local.set({[HIDDEN_KEY]: value}); applyHidden(value);
    });
    hideWrites = task; return task;
  }
  async function hidePost(g) {
    try {
      await writeHidden(g.id, {id: g.id, author: g.author}); toast('已从拾图隐藏这条推文');
      const undo = button('撤销', 'hide-undo'); undo.onclick = async () => { try { await writeHidden(g.id, null); toast('已恢复这条推文'); } catch { toast('恢复失败，请稍后重试'); } }; $('.toast').append(undo);
    } catch { toast('隐藏未保存，请稍后重试'); }
  }
  function renderHidden() {
    const list = $('.hidden-list'); list.replaceChildren(); $('.hidden-manager-button').textContent = `已隐藏${hiddenPosts.size ? ` ${hiddenPosts.size}` : ''}`;
    if (!hiddenPosts.size) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = '还没有隐藏的推文'; list.append(p); }
    for (const row of [...hiddenPosts.values()].reverse()) {
      const item = document.createElement('div'); item.className = 'hidden-row'; const label = document.createElement('span'); label.textContent = `${row.author} · ${row.id}`;
      const restore = button('恢复', ''); restore.onclick = async () => { restore.disabled = true; try { await writeHidden(row.id, null); } catch { restore.disabled = false; toast('恢复失败，请稍后重试'); } }; item.append(label, restore); list.append(item);
    }
  }
  function manageHidden() { renderHidden(); openModal('.hidemanager'); }
  const hiddenManagerButton = button('已隐藏', 'hidden-manager-button', '查看和恢复拾图隐藏的推文'); hiddenManagerButton.onclick = manageHidden; $('.hint').before(hiddenManagerButton);
  chrome.storage.local.get({[HIDDEN_KEY]: [], blockAds: true}).then(saved => { blockAds = saved.blockAds !== false; hiddenReady = true; applyHidden(saved[HIDDEN_KEY]); if (open) scan(); }).catch(() => { hiddenReady = true; if (open) scan(); });
  chrome.storage.onChanged.addListener((changes, area) => { if (area !== 'local') return; if (changes[HIDDEN_KEY]) applyHidden(changes[HIDDEN_KEY].newValue); if (changes.blockAds) { blockAds = changes.blockAds.newValue !== false; refreshVisibility(); } });
  const adToggle = button('广告已屏蔽', 'ad-filter', '自动过滤 X 明确标记的推广和广告；点击切换');
  $('.speed').before(adToggle);
  function updateAdToggle() {
    const count = [...groups.values()].filter(g => g.promoted || g.adOnly).length;
    adToggle.textContent = blockAds ? '广告已屏蔽' + (count ? ' ' + count : '') : '显示广告';
    adToggle.setAttribute('aria-pressed', String(blockAds));
  }
  adToggle.onclick = async () => { const desired = !blockAds; adToggle.disabled = true; try { await chrome.storage.local.set({blockAds: desired}); blockAds = desired; refreshVisibility(); autoLoader.progress(); scan(); } catch { toast('广告过滤设置未保存，请稍后重试'); } finally { adToggle.disabled = false; } };
  const socialPending = new Map(), TEMPLATE_KEY = 'xif-social-templates-v1';
  let templateWrites = Promise.resolve();
  function apiAction(id, kind, desired) {
    const requestId = crypto.randomUUID();
    return new Promise(resolve => {
      const timer = setTimeout(() => { socialPending.delete(requestId); resolve({ok: false, error: 'X 请求结果未确认，请到原推文检查状态'}); }, 16000);
      socialPending.set(requestId, result => { clearTimeout(timer); socialPending.delete(requestId); resolve(result); });
      window.postMessage({channel: 'xif-social-write', requestId, id, kind, desired}, location.origin);
    });
  }
  function saveTemplate(operation, value) {
    templateWrites = templateWrites.then(async () => {
      const saved = (await chrome.storage.local.get(TEMPLATE_KEY))[TEMPLATE_KEY] || {};
      const next = {};
      for (const [key, val] of Object.entries(saved).slice(0, 4)) { const t = XIFSocial.template(val); if (t && key === t.operation) next[key] = t; }
      if (value) next[operation] = value; else delete next[operation];
      await chrome.storage.local.set({[TEMPLATE_KEY]: next});
    }).catch(() => {});
  }
  window.addEventListener('message', event => {
    if (event.source !== window || event.origin !== location.origin) return; const msg = event.data;
    if (msg?.channel === 'xif-native-progress') {
      const attempt = nativeAttempts.get(msg.id + ':' + msg.kind);
      if (attempt && attempt.desired === msg.state) attempt.phase = msg.phase;
      return;
    }
    if (msg?.channel === 'xif-social-reply') { const reply = socialPending.get(msg.requestId); if (reply) reply(msg.result?.ok === true && typeof msg.result.state === 'boolean' ? {ok: true, state: msg.result.state} : {ok: false, unavailable: msg.result?.unavailable === true, error: String(msg.result?.error || 'X 未确认操作成功').slice(0, 250)}); }
    if (msg?.channel === 'xif-social-template') { const t = XIFSocial.template(msg.template); if (t) saveTemplate(t.operation, t); }
    if (msg?.channel === 'xif-social-forget' && XIFSocial.operations[msg.operation]) saveTemplate(msg.operation, null);
    if (msg?.channel === 'xif-social-state' && /^\d{1,30}$/.test(msg.id) && ['like', 'bookmark'].includes(msg.kind) && typeof msg.state === 'boolean') {
      confirmReaction(msg.id, msg.kind, msg.state);
    }
  });
  chrome.storage.local.get(TEMPLATE_KEY).then(saved => window.postMessage({channel: 'xif-social-init', templates: Object.values(saved[TEMPLATE_KEY] || {}).slice(0, 4)}, location.origin)).catch(() => {});
  function disconnected(background = false) {
    if (!$('.reconnect')) {
      const bar = document.createElement('div'); bar.className = 'reconnect';
      bar.style.cssText = 'padding:12px 24px;background:#071a28;color:#e7e9ea;display:flex;gap:16px;align-items:center;pointer-events:auto';
      const text = document.createElement('span'); text.textContent = (background ? '插件后台暂未响应；可先重试，仍失败再到扩展管理页重新加载拾图并刷新 X。' : '插件已更新，请刷新 X 后继续。') + '刷新会清空本轮收集记录。';
      const retry = button('重试连接', ''); retry.onclick = async () => { retry.disabled = true; text.textContent = '正在重新连接插件后台…'; try { await message({action: 'connection-check'}); bar.remove(); toast('插件连接已恢复'); } catch (error) { text.textContent = error.message; retry.disabled = false; } };
      const reload = button('刷新 X', 'primary'); reload.onclick = () => location.reload();
      bar.append(text, retry, reload); $('.panel').prepend(bar);
    }
    return Error(background ? '插件后台未连接，请重新加载拾图，再刷新 X 页面' : '插件连接已失效，请刷新 X 页面后重试');
  }
  const missingReceiver = error => /Receiving end does not exist|Could not establish connection/i.test(error?.message || '');
  const channelClosed = error => /message (?:port|channel) closed|message channel.*closed/i.test(error?.message || '');
  const message = async data => {
    if (!globalThis.chrome?.runtime?.id || typeof globalThis.chrome.runtime.sendMessage !== 'function') throw disconnected();
    let r, transportError;
    for (let attempt = 0; attempt < 3; attempt++) {
      let timer;
      try {
        r = await Promise.race([chrome.runtime.sendMessage({target: 'worker', ...data}), new Promise((_, reject) => { timer = setTimeout(() => reject(Error('图片处理超时，请稍后重试；拼接可先关闭自动匹配')), data.action === 'bulk-prepare' ? 600000 : data.action === 'gif-prepare' ? 210000 : ['batch-prepare','library-save'].includes(data.action) ? 120000 : 60000); })]);
        transportError = null; break;
      } catch (error) {
        if (!globalThis.chrome?.runtime?.id || /Extension context invalidated|context.*invalidated/i.test(error.message)) throw disconnected();
        if (channelClosed(error)) throw Error('插件连接中断，请先确认操作结果后重试；若持续出现，请重新加载拾图并刷新 X');
        if (!missingReceiver(error)) throw error;
        transportError = error;
        if (attempt < 2) await wait(attempt ? 700 : 250);
      } finally { clearTimeout(timer); }
    }
    if (transportError) throw disconnected(true);
    if (!r?.ok) {
      const error = Error(r?.error || '扩展未响应，请刷新页面');
      if (missingReceiver(error)) throw Error('图片处理连接未就绪，请稍后重试；若持续出现，请重新加载拾图并刷新 X');
      throw error;
    }
    $('.reconnect')?.remove();
    return r;
  };
  function toast(text) { $('.toast').textContent = text; $('.toast').classList.remove('hidden'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('.toast').classList.add('hidden'), 5500); }
  const bulkPicker=new XIFBulkPicker({root,groups:()=>[...groups.values()].filter(visible),message,toast,copied:markCopied,busy:()=>collecting,setBusy:value=>{collecting=value;},helper:helperHelp,stitch:openStitch});
  chrome.runtime.onMessage.addListener((msg,sender)=>{if(sender.id===chrome.runtime.id&&msg.type==='bulk-copy-progress')bulkPicker.progress(msg);});
  function button(label, className, title) { const b = document.createElement('button'); b.className = className; b.textContent = label; if (title) b.title = title; return b; }
  let seenReady=false,homeSkipSeen=false,temporarySeenPage=null,seenGeneration=0,seenKeys=new Set(),seenPending=new Set(),seenDwell=new Map(),seenFlushTimer;
  const seenSkipped=new Set(),seenToggle=button('未开启','seen-toggle'),seenClear=button('清空已看记录','seen-clear');
  $('.tools').append(seenToggle,seenClear);
  function isSeenHome() { return /^\/(?:home\/?)?$/.test(location.pathname); }
  function shouldSkipSeen() {
    return isSeenHome() ? homeSkipSeen : temporarySeenPage === location.href;
  }
  function paintSeen(){const skipSeen=shouldSkipSeen();seenToggle.textContent=skipSeen?'已开启':'未开启';seenToggle.setAttribute('aria-pressed',String(skipSeen));seenClear.textContent='清空已看记录（'+seenKeys.size+'）';}
  function applySeen(value){const next=XIFSeen.state(value);if(next.generation!==seenGeneration){seenPending.clear();seenDwell.clear();clearTimeout(seenFlushTimer);seenFlushTimer=null;seenGeneration=next.generation;}homeSkipSeen=next.enabled;seenKeys=new Set([...next.keys,...seenPending]);seenReady=true;paintSeen();scheduleScan();}
  // Loading the gallery must not depend on the background worker answering.
  let receivedSeenChange = false;
  function continueWithoutSeenHistory() {
    if (seenReady) return;
    seenReady = true;
    scheduleScan();
  }
  const seenReadTimer = setTimeout(continueWithoutSeenHistory, 1500);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[XIFSeen.KEY]) return;
    receivedSeenChange = true;
    applySeen(changes[XIFSeen.KEY].newValue);
  });
  chrome.storage.local.get(XIFSeen.KEY).then(saved => {
    if (!receivedSeenChange) applySeen(saved[XIFSeen.KEY]);
  }).catch(continueWithoutSeenHistory).finally(() => clearTimeout(seenReadTimer));
  seenToggle.onclick = async () => {
    if (!isSeenHome()) {
      temporarySeenPage = shouldSkipSeen() ? null : location.href;
      paintSeen();
      scheduleScan();
      toast(shouldSkipSeen() ? '已在本页临时开启，后续加载会略过已看图片' : '已关闭本页去重');
      return;
    }
    seenToggle.disabled = true;
    try {
      applySeen(await message({action:'seen-toggle',enabled:!homeSkipSeen}));
      toast(homeSkipSeen ? '主页已开启，后续加载会略过已看图片' : '主页去重已关闭');
    } catch (error) {
      toast(error.message);
    } finally {
      seenToggle.disabled = false;
    }
  };
  seenClear.onclick=async()=>{if(!confirm('清空已看图片记录？不影响点赞、本地收藏或云盘图片。'))return;seenClear.disabled=true;try{clearTimeout(seenFlushTimer);seenPending.clear();seenDwell.clear();applySeen(await message({action:'seen-clear'}));seenSkipped.clear();updateCount();toast('已清空浏览记录，收藏和云盘图片保留');}catch(e){toast(e.message);}finally{seenClear.disabled=false;}};
  async function flushSeen(){clearTimeout(seenFlushTimer);seenFlushTimer=null;if(!seenPending.size)return;const keys=[...seenPending].slice(0,80),generation=seenGeneration;try{await message({action:'seen-mark',keys,generation});if(generation===seenGeneration)for(const key of keys)seenPending.delete(key);}catch(e){toast('浏览记录未保存：'+e.message);}if(seenPending.size)seenFlushTimer=setTimeout(flushSeen,1500);}
  function recordSeen(im,at,active){if(!im||im.type==='video')return;const key=XIF.photoKey(im.url);active.add(key);if(!seenDwell.has(key))seenDwell.set(key,at);if(at-seenDwell.get(key)>=1000&&!seenKeys.has(key)){seenKeys.add(key);seenPending.add(key);paintSeen();if(!seenFlushTimer)seenFlushTimer=setTimeout(()=>{seenFlushTimer=null;flushSeen();},500);}}
  setInterval(()=>{
    if(!isSeenHome()||!homeSkipSeen||!open||document.hidden||!document.hasFocus()||($('.panel').inert&&!viewGroup)){seenDwell.clear();return;}
    const at=Date.now(),active=new Set();
    if(viewGroup){const img=$('.viewstage img');if(img.complete&&img.naturalWidth>0)recordSeen(viewGroup.images[viewGroup.index],at,active);}
    else{const view=$('.scroll').getBoundingClientRect();for(const g of groups.values()){if(!g.near||!visible(g)||!g.card.isConnected)continue;const img=g.photo,rect=img.getBoundingClientRect(),height=Math.min(rect.bottom,view.bottom)-Math.max(rect.top,view.top),width=Math.min(rect.right,view.right)-Math.max(rect.left,view.left);if(img.complete&&img.naturalWidth>0&&!g.media.classList.contains('loading')&&height>=Math.min(120,rect.height*.5)&&width>=Math.min(80,rect.width*.5))recordSeen(g.images[g.index],at,active);}}
    for(const key of seenDwell.keys())if(!active.has(key))seenDwell.delete(key);
  },250);
  addEventListener('pagehide',()=>{if(seenPending.size)flushSeen();});
  function postOf(article) {
    let firstPost;
    for (const link of article.querySelectorAll('a[href*="/status/"]')) {
      if (link.closest(postSelector) !== article) continue;
      const post = XIF.status(link.href);
      if (!post) continue;
      if (link.querySelector('time')) return post;
      firstPost ??= post;
    }
    return firstPost;
  }
  function postAuthor(article, post, mainPost) {
    let handle = '';
    for (const link of article.querySelectorAll('a[href*="/status/"]')) {
      if (XIF.status(link.href)?.id !== post.id) continue;
      const match = new URL(link.href).pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\//);
      if (match) { handle = match[1]; break; }
    }
    const direct = post.id === mainPost.id;
    const names = [...article.querySelectorAll('[data-testid="User-Name"]')];
    if (!handle && direct) {
      const name = names.find(node => node.closest(postSelector) === article);
      for (const link of name?.querySelectorAll('a[href]') || []) {
        const match = link.href.match(/^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/?$/);
        if (match) { handle = match[1]; break; }
      }
    }
    if (!handle) return null;
    const profile = `https://x.com/${handle}`;
    const isProfile = link => link.href.toLowerCase().replace(/^https:\/\/twitter\.com\//, 'https://x.com/').replace(/\/$/, '') === profile.toLowerCase();
    const nameBlock = names.find(node => [...node.querySelectorAll('a[href]')].some(isProfile));
    const profileLabel = [...article.querySelectorAll('a[href]')].filter(isProfile)
      .map(link => link.textContent.trim()).find(label => label && label.toLowerCase() !== `@${handle.toLowerCase()}`);
    const name = (nameBlock?.textContent.split('·')[0] || profileLabel || '').trim().slice(0, 65);
    const label = name && !name.toLowerCase().includes(`@${handle.toLowerCase()}`) ? `${name} @${handle}` : name || `@${handle}`;
    return {label: direct ? label : `引用 · ${label}`, profile, rank: (direct ? 2 : 0) + (name ? 2 : 1)};
  }
  function applyPostAuthor(group, candidate) {
    if (!candidate || (group.authorRank ?? 0) > candidate.rank ||
        (group.authorRank === candidate.rank && group.author === candidate.label && group.authorURL === candidate.profile)) return;
    group.author = candidate.label;
    group.authorURL = candidate.profile;
    group.authorRank = candidate.rank;
    const link = group.card?.querySelector('.author');
    if (link) {
      link.textContent = group.author;
      link.href = group.authorURL;
      link.title = `打开 ${group.author} 的主页`;
    }
  }

  const descriptionCache=new WeakMap();
  function pictureDescription(article,post,mainPost){
    const nodes=[...article.querySelectorAll('[data-testid="tweetText"]')].filter(el=>el.closest(postSelector)===article).slice(0,8);
    const texts=nodes.map(el=>(el.textContent||'').replace(/\s+/g,' ').trim().slice(0,300)),signature=mainPost.id+'|'+texts.join('|');
    let cached=descriptionCache.get(article);
    if(!cached||cached.signature!==signature){
      const descriptions=new Map(),unowned=[];
      nodes.forEach((node,i)=>{
        let owner='';
        for(let parent=node.parentElement,depth=0;parent&&parent!==article&&depth<24;parent=parent.parentElement,depth++){
          const ids=new Set([...parent.querySelectorAll('a[href*="/status/"]')].map(a=>XIF.status(a.href)?.id).filter(Boolean));
          if(ids.size===1){owner=[...ids][0];break;}
        }
        if(owner){if(!descriptions.has(owner))descriptions.set(owner,texts[i]);}else if(texts[i])unowned.push(texts[i]);
      });
      if(!descriptions.has(mainPost.id)&&unowned.length===1)descriptions.set(mainPost.id,unowned[0]);
      cached={signature,descriptions};descriptionCache.set(article,cached);
    }
    return cached.descriptions.get(post.id)||'';
  }
  function pictureTime(article,post){const node=[...article.querySelectorAll('a[href*="/status/"] time[datetime]')].find(el=>XIF.status(el.closest('a')?.href)?.id===post.id);return XIF.postTime(post.id,node?.getAttribute('datetime'));}
  function findArticle(id) { return [...document.querySelectorAll(postSelector)].find(a => postOf(a)?.id === id); }
  function nativeControl(article, kind) {
    if (!article) return null;
    const off = kind === 'like' ? 'like' : 'bookmark', on = kind === 'like' ? 'unlike' : 'removeBookmark';
    const owned = el => el.closest(postSelector) === article && !el.matches(':disabled,[aria-disabled="true"]') && !el.closest('a[href]');
    const tagged = [...article.querySelectorAll(`[data-testid="${on}"], [data-testid="${off}"]`)].find(owned);
    if (tagged) return {el: tagged, on: tagged.dataset.testid === on};
    const action = kind === 'like'
      ? /(?:^|[.。]\s*)(?:like|liked|unlike|点赞|已点赞|取消点赞|喜歡|已喜歡|取消喜歡|喜欢|已喜欢|取消喜欢|いいね|いいねを取り消す)$/i
      : /(?:^|[.。]\s*)(?:bookmark|add bookmark|remove bookmark|书签|已添加书签|已加入书签|添加书签|移除书签|删除书签|ブックマーク|ブックマークに追加|ブックマークから削除)$/i;
    const candidates = [...article.querySelectorAll('button[aria-label], [role="button"][aria-label], [role="checkbox"][aria-label]')]
      .filter(node => owned(node) && action.test(node.getAttribute('aria-label').trim()));
    if (candidates.length !== 1) return null;
    const el = candidates[0], pressed = el.getAttribute('aria-pressed') ?? el.getAttribute('aria-checked');
    if (pressed === 'true' || pressed === 'false') return {el, on: pressed === 'true'};
    if (kind !== 'like' || pressed !== null) return null;
    return {el, on: /(?:unlike|liked|已点赞|取消点赞|已喜歡|取消喜歡|已喜欢|取消喜欢|いいねを取り消す)$/i.test(el.getAttribute('aria-label').trim())};
  }
  function nativeCount(article, kind, control) {
    const action = kind === 'like' ? '(?:likes?\\b|(?:次|个|個)?\\s*(?:点赞|點讚|いいね))'
      : '(?:bookmarks?\\b|(?:次|个|個)?\\s*(?:收藏|书签|書籤|ブックマーク))';
    const countPattern = new RegExp(`(?:^|[、,，]\\s*)(\\d{1,3}(?:,\\d{3})+|\\d+)\\s*${action}`, 'i');
    const labels = [
      control?.el.getAttribute('aria-label'),
      control?.el.closest('[role="group"][aria-label]')?.getAttribute('aria-label'),
    ];
    if (!control?.el.closest('[role="group"][aria-label]')) {
      for (const el of article.querySelectorAll('[role="group"][aria-label]')) {
        if (el.closest(postSelector) === article) labels.push(el.getAttribute('aria-label'));
      }
    }
    for (const label of labels) {
      const match = label?.match(countPattern);
      if (match) return Number(match[1].replace(/,/g, ''));
    }
    const text = control?.el.textContent.trim();
    if (/^(?:\d{1,3}(?:,\d{3})+|\d{1,15})$/.test(text)) return Number(text.replace(/,/g, ''));
    return undefined;
  }
  function confirmReaction(id, kind, state) {
    const g = groups.get(id);
    const record = reactions.bind(id, g?.reactions);
    reactions.confirm(record, kind, state);
    if (!g) return;
    g[kind] = state;
    g[kind + 'Button']?.classList.remove('reaction-error');
    updateSocial(g);
    if (filter === kind && !g.busy) layout(true);
  }
  function applyNativeSocial(group, article) {
    if (group.busy) return false;
    let changed = false;
    for (const kind of ['like', 'bookmark']) {
      const control = nativeControl(article, kind);
      if (reactions.observe(group.reactions, kind, control?.on, nativeCount(article, kind, control))) changed = true;
    }
    Object.assign(group, group.reactions.state);
    if (changed && group.likeButton) updateSocial(group);
    return changed;
  }
  const nativeAttempts = new Map();
  async function nativeAction(id, kind, desired) {
    if (!/^\d+$/.test(id) || !['like', 'bookmark'].includes(kind) || typeof desired !== 'boolean') return {ok: false, error: '无效的推文操作'};
    const control = nativeControl(findArticle(id), kind);
    if (!control) return {ok: false, error: 'X 按钮尚未载入，请打开原推文重试'};
    if (control.on === desired) return {ok: true, state: desired};
    const key = id + ':' + kind;
    const attempt = {desired, phase:'unknown'};
    nativeAttempts.set(key, attempt);
    nativeBusy++;
    try {
      control.el.click();
      let stable = 0;
      for (let i = 0; i < 150; i++) {
        await wait(100);
        if (attempt.phase === 'confirmed') return {ok:true, state:desired};
        if (attempt.phase === 'failed') {
          // X can keep the optimistic icon around after rejecting the request.
          confirmReaction(id, kind, !desired);
          return {ok:false, error:'X 未确认操作，未触发自动收图'};
        }
        // Once a request is observed, the optimistic button is not proof of success.
        if (attempt.phase === 'pending') continue;
        const actual = nativeControl(findArticle(id), kind);
        stable = actual?.on === desired ? stable + 1 : 0;
        if (stable >= 7) return {ok:true, state:desired};
        if (i >= 31) break;
      }
      return {ok:false, error:'未能确认 X 状态，请打开原推文检查后重试'};
    } finally { nativeAttempts.delete(key); nativeBusy--; }
  }
  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (sender.id !== chrome.runtime.id) return;
    if (msg.type === 'toggle') toggle();
  });
  const photosOf = g => g.images.filter(im => im.type !== 'video');
  function visible(g) { return libraryVisible(g) && !hiddenPosts.has(g.id) && !(blockAds && (g.promoted || g.adOnly)) && (filter === 'all' || (filter === 'video' ? g.images.some(im => im.type === 'video') : filter === 'image' ? photosOf(g).length > 0 : g[filter] === true)); }
  function layout(force = false) {
    const width = $('.scroll').clientWidth || innerWidth, n = Math.max(1, Math.floor((width - 40) / (density + 20)));
    if (!force && n === layoutColumns) return;
    layoutColumns = n; $('.grid').classList.toggle('ordered', ordered); $('.grid').style.setProperty('--cover-height', Math.min(420, Math.max(200, density * 1.1), innerHeight * .5) + 'px');
    for (const g of groups.values()) wakeCard(g);
    $('.grid').replaceChildren(); $('.grid').style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`; heights = Array(n).fill(0);
    columns = Array.from({length: ordered ? 1 : n}, () => { const c = document.createElement('div'); c.className = 'column'; $('.grid').append(c); return c; });
    for (const g of groups.values()) if (visible(g)) place(g);
    updateCount(); if (open) requestAnimationFrame(() => { loadViewportCovers(); scheduleRebalance(500); });
  }
  function place(g) { const col = ordered ? 0 : heights.indexOf(Math.min(...heights)); columns[col].append(g.card); const im = g.images[g.index], ratio = im.height / im.width || 1.3; heights[col] += Math.min(density * (ratio > 2.6 ? 1.6 : ratio), 560, innerHeight * .65) + 135; }
  function updateLongImage(g) {
    const im = g.images[g.index], long = im.type !== 'video' && im.height / im.width > 2.6;
    g.media.classList.toggle('long-image', long); g.longHint.classList.toggle('hidden', !long);
  }
  function loadViewportCovers() {
    if (!open) return; const viewport = $('.scroll').getBoundingClientRect();
    for (const g of groups.values()) {
      if (!visible(g) || !g.card?.isConnected) continue; const rect = g.card.getBoundingClientRect();
      if (rect.bottom >= viewport.top - 1200 && rect.top <= viewport.bottom + 1200) { g.near = true; loadCover(g, rect.bottom >= viewport.top && rect.top <= viewport.bottom); }
      else if (rect.bottom < viewport.top - 2400 || rect.top > viewport.bottom + 2400) {
        g.near = false;
        if (!g.sleeping && g !== viewGroup && !g.busy && !g.card.contains(root.activeElement)) {
          // Keep the exact slot for back-scrolling, but release decoded cover pixels.
          g.card.style.height = `${rect.height}px`;
          g.card.style.contentVisibility = 'hidden'; g.sleeping = true;
          g.photo.dataset.url = ''; g.photo.removeAttribute('src');
        }
      }
    }
  }
  function wakeCard(g) {
    if (!g.sleeping) return;
    g.sleeping = false; g.card.style.contentVisibility = ''; g.card.style.height = '';
  }
  function scheduleRebalance(delay = 420) {
    clearTimeout(rebalanceTimer); rebalanceTimer = setTimeout(() => {
      if (Date.now() - lastGalleryScroll < 280) return scheduleRebalance(320); rebalanceColumns();
    }, delay);
  }
  function rebalanceColumns() {
    if (ordered || !open || columns.length < 2 || $('.panel').inert) return;
    const list = [...groups.values()].filter(g => visible(g) && g.card?.isConnected); if (list.length < columns.length + 1) return;
    const oldHeights = columns.map(c => c.scrollHeight), oldSpread = Math.max(...oldHeights) - Math.min(...oldHeights);
    const measured = new Map(list.map(g => [g, Math.max(1, g.card.getBoundingClientRect().height) + 24]));
    const targetHeights = Array(columns.length).fill(0), target = list.map(g => { const col = targetHeights.indexOf(Math.min(...targetHeights)); targetHeights[col] += measured.get(g); return col; });
    const newSpread = Math.max(...targetHeights) - Math.min(...targetHeights);
    if (oldSpread < 140 || newSpread >= oldSpread - 60) return;
    const viewport = $('.scroll').getBoundingClientRect(), anchor = list.map(g => g.card).filter(card => card.getBoundingClientRect().bottom > viewport.top).sort((a, b) => Math.abs(a.getBoundingClientRect().top - viewport.top) - Math.abs(b.getBoundingClientRect().top - viewport.top))[0];
    const anchorTop = anchor?.getBoundingClientRect().top;
    list.forEach((g, i) => columns[target[i]].append(g.card)); heights = targetHeights.slice();
    if (anchor && Number.isFinite(anchorTop)) $('.scroll').scrollTop += anchor.getBoundingClientRect().top - anchorTop;
    requestAnimationFrame(loadViewportCovers);
  }
  function updateCount() {
    const list = [...groups.values()].filter(visible), photos = list.reduce((n, g) => n + photosOf(g).length, 0), videos = list.reduce((n, g) => n + g.images.length - photosOf(g).length, 0);
    $('.count').textContent = `${list.length} 组 · ${photos} 张${videos ? ` · ${videos} 个视频` : ''}${shouldSkipSeen()&&seenSkipped.size?' · 已略过 '+seenSkipped.size+' 张重复图':''}`;
    $('.empty').classList.toggle('hidden', list.length > 0);
    $('.empty span').textContent = ['all', 'image', 'video'].includes(filter) ? '正在自动读取 X 推文，接近底部时会继续加载。敏感内容需返回 X 手动展开。' : '当前已收集内容中暂无此项。这里筛选本次信息流，不会导入整个 X 收藏库。';
  }
  function toggle() {
    galleryEpoch++;
    nativeMenu.close(); closeFallback();
    if (!open) returnTarget ||= {href: location.href, x: scrollX, y: scrollY};
    else returnTarget = null;
    open = !open; if (open) autoLoader.start(); else autoLoader.stop(); updateNavigation(); $('.panel').classList.toggle('hidden', !open); $('.launch').classList.toggle('hidden', open);
    closeModal('.viewer'); closeModal('.stitcher'); closeModal('.videoviewer'); closeModal('.hidemanager');
    if (open) { document.querySelectorAll('article video').forEach(v => v.pause()); updateFeedBar(); layout(); scan(); requestAnimationFrame(loadViewportCovers); setTimeout(maybeMore, 300); }
  }
  $('.launch').onclick = toggle; $('.close').onclick = () => {
    const target = XIFNavigation.restore(returnTarget, location.origin);
    if (open) toggle();
    if (target && target.href !== location.href) location.assign(target.href);
    else if (target) window.scrollTo(target.x, target.y);
  }; $('.helpbtn').onclick = () => $('.help').classList.toggle('hidden');
  chrome.storage.local.get({density: 320, fast: true}).then(p => { density = [230, 320, 440].includes(p.density) ? p.density : 320; fast = p.fast !== false; $('.density').value = String(density); updateSpeed(); if (open) layout(); }).catch(() => {});
  const orderSelect = document.createElement('select'); orderSelect.className = 'gallery-order'; orderSelect.setAttribute('aria-label', '收图排列');
  for (const [value, label] of [['ordered', '顺序收图'], ['waterfall', '瀑布流']]) { const option = document.createElement('option'); option.value = value; option.textContent = label; orderSelect.append(option); }
  $('.density').before(orderSelect);
  orderSelect.onchange = () => { ordered = orderSelect.value === 'ordered'; chrome.storage.local.set({ordered}); layout(true); };
  const autoToggle = button('点赞自动复制', 'auto-copy', '只在点赞成功后复制；取消点赞不复制'); updateAutoCopy(); $('.speed').before(autoToggle);
  function updateAutoCopy() { autoToggle.textContent = autoCopy ? '点赞自动复制' : '仅点赞'; autoToggle.setAttribute('aria-pressed', String(autoCopy)); }
  autoToggle.onclick = () => { autoCopy = !autoCopy; updateAutoCopy(); chrome.storage.local.set({autoCopy}); };
  const archiveToggle=button('点赞自动收下','auto-archive','点赞成功后后台保存整组原图与出处到本机；连接云盘后另行同步');archiveToggle.setAttribute('aria-pressed','true');autoToggle.after(archiveToggle);
  function updateAutoArchive(){archiveToggle.textContent=autoArchive?'点赞自动收下':'手动收下';archiveToggle.setAttribute('aria-pressed',String(autoArchive));}
  archiveToggle.onclick=async()=>{archiveToggle.disabled=true;try{const next=!autoArchive;await chrome.storage.local.set({autoArchive:next});autoArchive=next;updateAutoArchive();}catch(e){toast('设置未保存：'+e.message);}finally{archiveToggle.disabled=false;}};
  chrome.storage.local.get({autoArchive:true}).then(p=>{autoArchive=p.autoArchive!==false;updateAutoArchive();}).catch(()=>{});
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.autoArchive){autoArchive=changes.autoArchive.newValue!==false;updateAutoArchive();}});
  const helperButton = button('多图助手', 'helper-settings', '安装和检查 Windows 多图剪贴板助手'); $('.helpbtn').before(helperButton);
  function helperHelp() { if($('.settings')?.classList.contains('hidden'))openModal('.settings'); $('.helper-guide').classList.remove('hidden'); $('.help').classList.remove('hidden'); }
  helperButton.onclick = helperHelp;
  const helperGuide = document.createElement('div'); helperGuide.className = 'helper-guide hidden';
  const helperText = document.createElement('p'); helperText.textContent = '首次使用：双击安装包 native 文件夹中的安装小助手.cmd，安装器会自动识别当前目录的插件 ID，无法识别时才需要粘贴下面的 ID。无需管理员权限；只在复制整组时启动，不联网。QQ 可能按图片或文件接收，请先试发一组。';
  const helperID = document.createElement('input'); helperID.readOnly = true; helperID.value = chrome.runtime.id; helperID.setAttribute('aria-label', '插件 ID');
  const copyID = button('复制插件 ID', ''); copyID.onclick = () => navigator.clipboard.writeText(chrome.runtime.id).then(() => toast('插件 ID 已复制'), e => toast(e.message));
  const helperCheck = button('检查连接', ''); helperCheck.onclick = async () => { helperCheck.disabled = true; try { await message({action: 'helper-check'}); toast('Windows 多图助手已连接'); } catch (e) { toast(e.message); } finally { helperCheck.disabled = false; } };
  helperGuide.append(helperText, helperID, copyID, helperCheck); $('.help').append(helperGuide);
  chrome.storage.local.get({ordered: true, autoCopy: false}).then(p => { ordered = p.ordered !== false; autoCopy = p.autoCopy === true; orderSelect.value = ordered ? 'ordered' : 'waterfall'; updateAutoCopy(); if (open) layout(true); }).catch(() => {});
  $('.density').onchange = e => { density = Number(e.target.value); chrome.storage.local.set({density}); layout(true); };
  function updateSpeed() { $('.speed').textContent = fast ? 'ϟ 极速预取' : '按需加载'; $('.speed').setAttribute('aria-pressed', String(fast)); }
  $('.speed').onclick = () => { fast = !fast; updateSpeed(); chrome.storage.local.set({fast}); maybeMore(); };
  function historyKind(path = location.pathname) {
    if (/^\/i\/bookmarks\/?$/.test(path)) return 'bookmark';
    if (/^\/(?:i\/history|[A-Za-z0-9_]{1,15})\/likes\/?$/.test(path)) return 'like';
    return null;
  }
  function openHistory(kind) {
    navigateHistory(historyKind() === kind ? location.pathname : kind === 'bookmark' ? '/i/bookmarks' : '/i/history/likes');
  }
  function navigateHistory(path) {
    if (location.pathname === path) { filter = 'all'; layout(true); updateHistoryTabs(); return; }
    try { sessionStorage.setItem('xif-history-open', JSON.stringify({path, time: Date.now(), returnTo: returnTarget})); }
    catch { toast('无法保存图库状态，请允许此站点使用本地存储后重试'); return; }
    location.assign(`${location.origin}${path}`);
  }
  function updateHistoryTabs() {
    const history = historyKind();
    root.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.filter === (filter === 'all' && history ? history : filter)));
    $('.intro b').textContent = history === 'bookmark' ? '历史书签' : history === 'like' ? '历史喜欢' : '让美图，连成一片。';
    $('.home-gallery').classList.toggle('hidden', /^\/(home)?\/?$/.test(location.pathname));
    $('.tab[data-filter="all"]').textContent = history ? '本页全部' : '全部';
    updateNavigation();
  }
  const homeGallery = button('← 回首页收新图', 'home-gallery', '返回 X 主页并保持拾图模式');
  homeGallery.onclick = () => navigateHistory('/home');
  const profileHome = button('', 'profile-home hidden');
  const galleryNavigation = document.createElement('div'); galleryNavigation.className = 'gallery-navigation';
  galleryNavigation.append(profileHome, homeGallery); $('.intro').prepend(galleryNavigation);
  function updateNavigation() {
    const context = XIFNavigation.describe(returnTarget?.href || location.href, location.origin);
    $('.close').textContent = context?.label || '返回原页面'; $('.close').title = context?.title || '关闭拾图';
    profileHome.classList.toggle('hidden', !context?.profileURL);
    profileHome.textContent = context?.handle ? '@' + context.handle + ' 主页' : '';
    profileHome.title = context?.handle ? '退出拾图，在当前标签页打开 @' + context.handle + ' 的主页' : '';
    galleryNavigation.classList.toggle('hidden', !context?.profileURL && /^\/(home)?\/?$/.test(location.pathname));
  }
  profileHome.onclick = () => {
    const context = XIFNavigation.describe(returnTarget?.href || location.href, location.origin);
    if (!context?.profileURL) return;
    if (open) toggle();
    if (location.href !== context.profileURL && location.href !== context.profileURL + '/') location.assign(context.profileURL);
  };
  root.querySelectorAll('.tab').forEach(b => b.onclick = () => {
    if (['like', 'bookmark'].includes(b.dataset.filter)) { openHistory(b.dataset.filter); return; }
    filter = b.dataset.filter; updateHistoryTabs(); layout(true); $('.scroll').scrollTop = 0;
  });
  $('.tab[data-filter="like"]').title = '打开我的 X 历史喜欢';
  $('.tab[data-filter="bookmark"]').title = '打开我的 X 历史书签';
  const feedNames = { 'for-you': ['为你推荐', 'foryou', 'おすすめ', 'parati', 'pourvous'], following: ['正在关注', '关注中', 'following', 'フォロー中', 'siguiendo', 'abonnements'] };
  function compactLabel(value) { return String(value || '').toLocaleLowerCase().replace(/[\s\p{P}\p{S}]+/gu, ''); }
  function nativeFeedTab(kind) {
    const names = feedNames[kind];
    return [...document.querySelectorAll('[role="tab"]')].find(el => {
      const label = compactLabel(el.getAttribute('aria-label') || el.textContent);
      return names.some(name => label === compactLabel(name) || label.startsWith(compactLabel(name)));
    }) || null;
  }
  function feedSelected(el) { return el?.getAttribute('aria-selected') === 'true' || el?.closest('[aria-selected="true"]') != null; }
  function updateFeedBar(message = '') {
    const home = /^\/(home)?\/?$/.test(location.pathname); $('.feedbar').classList.toggle('hidden', !home); if (!home) return;
    let available = 0;
    for (const kind of ['for-you', 'following']) {
      const button = $(`[data-feed="${kind}"]`), tab = nativeFeedTab(kind); if (tab) available++;
      button.disabled = feedSwitching || !tab; button.classList.toggle('active', feedSelected(tab)); button.setAttribute('aria-pressed', String(feedSelected(tab)));
    }
    $('.feedstatus').textContent = message || (available < 2 ? '正在等待 X 主页标签载入…' : '图库保持打开，两个来源的内容自动合并');
  }
  async function switchFeed(kind) {
    if (feedSwitching) return; const tab = nativeFeedTab(kind);
    if (!tab) { updateFeedBar(); toast(location.pathname.startsWith('/home') ? 'X 主页标签尚未载入，请稍后再点' : '请先打开 X 主页'); return; }
    if (feedSelected(tab)) { updateFeedBar('当前已是这个来源 · 已收集内容仍保留'); return; }
    feedSwitching = true; autoLoader.progress(); updateFeedBar(`正在切换到${kind === 'for-you' ? '为你推荐' : '正在关注'}…`); tab.click();
    let selected = false;
    for (let i = 0; i < 40; i++) { await wait(100); selected = feedSelected(nativeFeedTab(kind)); if (selected) break; }
    feedSwitching = false; scan(); updateFeedBar(selected ? `已切换 · 正在收集${kind === 'for-you' ? '为你推荐' : '正在关注'}内容` : 'X 未确认切换，请稍后重试');
    if (selected) { toast(`已切换到${kind === 'for-you' ? '为你推荐' : '正在关注'} · 图库无需关闭`); setTimeout(maybeMore, 250); }
  }
  root.querySelectorAll('[data-feed]').forEach(button => button.onclick = () => switchFeed(button.dataset.feed));
  new ResizeObserver(() => { if (open) { layout(); maybeMore(); } }).observe($('.scroll'));
  const near = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const g = groups.get(entry.target.dataset.key); if (!g) continue; g.near = entry.isIntersecting;
      if (entry.isIntersecting && open && visible(g)) {
        const visibleNow = !!entry.rootBounds && entry.boundingClientRect.bottom >= entry.rootBounds.top && entry.boundingClientRect.top <= entry.rootBounds.bottom;
        loadCover(g, visibleNow); if (photosOf(g).length > 1) scheduleAnalysis(g);
      }
    }
  }, {root: $('.scroll'), rootMargin: '1200px 0px'});
  function loadCover(g, priority = false) {
    wakeCard(g);
    const im = g.images[g.index]; if (g.photo.dataset.url === im.preview && g.photo.getAttribute('src')) return;
    g.photo.dataset.url = im.preview || ''; g.photo.classList.remove('error-image'); g.media.classList.add('loading'); g.media.classList.remove('load-error');
    if (im.preview) { g.photo.loading = 'eager'; g.photo.fetchPriority = priority ? 'high' : 'auto'; g.photo.src = im.preview; }
    else { g.photo.removeAttribute('src'); g.media.classList.remove('loading'); g.media.classList.add('load-error'); g.loader.textContent = im.type === 'video' ? '视频封面未载入' : '图片地址不可用'; }
  }
  function updateCard(g) {
    bulkPicker.update(g);
    updateLongImage(g);
    const im = g.images[g.index], isVideo = im.type === 'video'; g.card.classList.toggle('multi', g.images.length > 1); g.card.classList.toggle('video-card', isVideo);
    g.photo.alt = im.alt; g.photo.width = im.width; g.photo.height = im.height;
    g.badge.textContent = `${isVideo ? (im.gif ? 'GIF · ' : '视频 · ') : ''}${g.index + 1} / ${g.images.length}`; g.badge.classList.toggle('hidden', g.images.length < 2 && !isVideo);
    g.prev.classList.toggle('hidden', g.images.length < 2); g.next.classList.toggle('hidden', g.images.length < 2);
    g.dots.replaceChildren(); g.images.forEach((_, i) => { const d = document.createElement('span'); d.className = `dot${i === g.index ? ' active' : ''}`; g.dots.append(d); }); g.dots.classList.toggle('hidden', g.images.length < 2);
    g.pick.classList.toggle('selected', selected.has(im.url)); g.pick.textContent = selected.has(im.url) ? '✓' : '+'; g.pick.setAttribute('aria-pressed', String(selected.has(im.url))); g.pick.classList.toggle('hidden', isVideo);
    g.play.classList.toggle('hidden', !isVideo); g.save.classList.toggle('hidden', isVideo || XIFMotion.isGIF(im)); if (!g.copy.disabled) g.copy.textContent = XIFMotion.isGIF(im) ? '复制 GIF' : isVideo ? '▶ 播放视频' : '复制 PNG';
    g.copy.title = XIFMotion.isGIF(im) ? '复制动图 GIF；原 GIF 保留文件，视频形式本地转为最多 640px、约 12fps 的 GIF' : '';
    g.stitch.classList.toggle('hidden', photosOf(g).length < 2); updateSocial(g); updateCopyState(g);
    if (g.photo.dataset.url !== (im.preview || '')) { g.photo.removeAttribute('src'); g.photo.dataset.url = ''; g.media.classList.add('loading'); g.loader.textContent = '正在读取图片…'; }
    if (g.near && visible(g)) loadCover(g, true);
  }
  function updateSocial(g) {
    for (const kind of ['like', 'bookmark']) {
      const b = g[kind + 'Button']; b.classList.toggle('on', g[kind] === true); b.setAttribute('aria-pressed', String(g[kind] === true));
      b.title = `${g[kind] ? '取消' : '添加'} X ${kind === 'like' ? '喜欢' : '书签'}（整条推文）`;
      const count = g.reactions.counts[kind], label = kind === 'like' ? '喜欢' : '书签';
      const pending = b.hasAttribute('aria-busy'), failed = b.classList.contains('reaction-error');
      const caption = b.querySelector('span:not(.tweet-count)');
      caption.textContent = pending ? '处理中' : failed ? (b.dataset.failure || '未确认') :
        g[kind] ? (kind === 'like' ? '已喜欢' : '已收藏') : label;
      if (failed) b.title += ' · ' + b.dataset.reason;
      let badge = b.querySelector('.tweet-count'); if (!badge) { badge = document.createElement('span'); badge.className = 'tweet-count'; b.append(badge); }
      badge.textContent = Number.isSafeInteger(count) ? (count >= 10000 ? `${Number((count / 10000).toFixed(1))}万` : count.toLocaleString('zh-CN')) : '';
      badge.title = Number.isSafeInteger(count) ? `${label} ${count.toLocaleString('zh-CN')}` : 'X 暂未返回此推文的数量';
    }
  }
  function turn(g, delta) { g.index = (g.index + delta + g.images.length) % g.images.length; updateCard(g); scheduleRebalance(); if (fast) prefetch(g); }
  function prefetch(g) {
    if (!fast || !open || !visible(g)) return;
    const im = g.images[g.index]; if (im.type === 'video') return; if (Date.now() - (im.prefetched || 0) < 120000) return; im.prefetched = Date.now();
    message({action: 'prefetch', urls: [im.url]}).catch(() => { im.prefetched = 0; });
    if (g.images.length > 1) { const next = new Image(); next.src = g.images[(g.index + 1) % g.images.length].preview; }
  }
  function makeCard(g) {
    const card = document.createElement('article'); card.className = 'card'; card.dataset.key = g.id; g.card = card;
    const media = document.createElement('div'); media.className = 'media loading'; g.media = media; const photo = document.createElement('img'); photo.className = 'photo'; photo.decoding = 'async'; photo.loading = 'lazy'; g.photo = photo;
    g.loader = document.createElement('div'); g.loader.className = 'media-loader'; g.loader.textContent = '正在读取图片…';
    g.longHint = button('长图 · 点击查看完整图片', 'long-image-hint hidden'); g.longHint.onclick = () => openViewer(g);
    photo.onclick = () => g.images[g.index].type === 'video' ? openVideo(g) : openViewer(g); photo.onerror = () => { if (photo.dataset.url !== (g.images[g.index].preview || '')) return; photo.classList.add('error-image'); media.classList.remove('loading'); media.classList.add('load-error'); g.loader.textContent = g.images[g.index].type === 'video' ? '视频封面不可用 · 点击播放' : '图片读取失败 · 点击查看原图'; photo.alt = g.loader.textContent; };
    photo.onload = () => { const im = g.images.find(item => item.preview === photo.dataset.url); if (im) { im.width = photo.naturalWidth; im.height = photo.naturalHeight; } if (photo.dataset.url === (g.images[g.index].preview || '')) { photo.width = photo.naturalWidth; photo.height = photo.naturalHeight; updateLongImage(g); media.classList.remove('loading', 'load-error'); scheduleRebalance(); } };
    g.badge = document.createElement('span'); g.badge.className = 'badge';
    g.prev = button('‹', 'arrow prev', '上一张'); g.next = button('›', 'arrow next', '下一张'); g.prev.onclick = () => turn(g, -1); g.next.onclick = () => turn(g, 1);
    g.dots = document.createElement('div'); g.dots.className = 'dots'; g.pick = button('+', 'pick', '选择当前图片，跨推文拼接');
    g.pick.onclick = () => { const im = g.images[g.index]; if (im.type === 'video') return; if (selected.has(im.url)) selected.delete(im.url); else if (selected.size < 8) selected.set(im.url, {...im}); else { toast('最多选择 8 张图片'); return; } updateSelection(); };
    g.play = button('▶', 'video-play', '播放低清视频'); g.play.onclick = () => openVideo(g);
    media.append(photo, g.loader, g.badge, g.prev, g.next, g.dots, g.pick, g.play, g.longHint);
    const meta = document.createElement('div'); meta.className = 'meta'; const author = document.createElement('a'); author.className = 'author'; author.textContent = g.author; author.target = '_blank'; author.rel = 'noopener noreferrer'; if (g.authorURL) { author.href = g.authorURL; author.title = `打开 ${g.author} 的主页`; }
    const source = document.createElement('a'); source.className = 'source'; source.href = g.href; source.target = '_blank'; source.rel = 'noopener noreferrer'; source.textContent = '原推文 ↗'; meta.append(author, source);
    const social = document.createElement('div'); social.className = 'social';
    g.likeButton = button('', 'like'); g.likeButton.innerHTML = `${svg('heart')}<span>喜欢</span>`;
    g.bookmarkButton = button('', 'bookmark'); g.bookmarkButton.innerHTML = `${svg('bookmark')}<span>书签</span>`;
    g.likeButton.onclick = () => socialAction(g, 'like'); g.bookmarkButton.onclick = () => socialAction(g, 'bookmark');
    g.stitch = button('', 'stitch', '检测并拼接这组图片'); g.stitch.innerHTML = `${svg('stitch')}<span>拼接</span>`; g.stitch.onclick = () => bulkPicker.active ? bulkPicker.preview(g) : openStitch(photosOf(g), g.suggestion);
    social.append(g.likeButton, g.bookmarkButton, g.stitch);
    const actions = document.createElement('div'); actions.className = 'actions'; const copy = button('复制 PNG', 'copy primary'); const save = button('', 'save', '保存当前图片 PNG'); save.innerHTML = svg('download'); save.setAttribute('aria-label', '保存 PNG');
    g.copy = copy; g.save = save;
    copy.onclick = () => XIFMotion.isGIF(g.images[g.index]) ? copyGIF(g) : g.images[g.index].type === 'video' ? openVideo(g) : act(copy, 'copy', [g.images[g.index].url]); save.onclick = () => { if (g.images[g.index].type !== 'video') act(save, 'download', [g.images[g.index].url]); }; actions.append(copy, save);
    g.archive = button('收下', 'archive-button', '原图与作者出处一起保存到本地库，不需要点赞');g.archive.onclick=()=>archive(g);
    g.batch = button('整组', 'batch-copy', '识别切片后拼接；普通多图复制所有独立 PNG'); g.batch.onclick = () => collect(g); actions.insertBefore(g.batch, save);
    g.copyState = document.createElement('div'); g.copyState.className = 'copy-state';
    const footer=document.createElement('div');footer.className='collection-footer';footer.append(g.copyState,g.archive);card.append(media,meta,social,actions,footer);
    g.moreButton = button('⋯', 'card-more', 'X 更多选项'); g.moreButton.setAttribute('aria-label', '推文更多选项'); g.moreButton.setAttribute('aria-haspopup', 'menu'); g.moreButton.setAttribute('aria-expanded', 'false');
    g.moreButton.onclick = async event => { event.stopPropagation(); if (g.moreButton.disabled) return; if (fallbackAnchor === g.moreButton) { closeFallback(); return; } closeFallback(); g.moreButton.disabled = true; try { await nativeMenu.open(g, g.moreButton); } catch (e) { fallbackMenu(g, e.message); } finally { g.moreButton.disabled = false; } }; card.append(g.moreButton);
    let hover; card.onpointerenter = () => { hover = setTimeout(() => prefetch(g), 180); }; card.onpointerleave = () => clearTimeout(hover);
    // Native lazy loading and the near-viewport observer keep distant covers light.
    const im = g.images[0]; photo.width = im.width; photo.height = im.height; photo.alt = im.alt;
    updateCard(g); near.observe(card); return card;
  }
  function updateSelection() { for (const g of groups.values()) { const yes = selected.has(g.images[g.index].url); g.pick.classList.toggle('selected', yes); g.pick.textContent = yes ? '✓' : '+'; g.pick.setAttribute('aria-pressed', String(yes)); } $('.selection').disabled = selected.size < 1; $('.selection').textContent = `拼接已选 ${selected.size} 张`; }
  $('.selection').onclick = () => { if (selected.size < 2) toast('再选择一张图片即可拼接'); else openStitch([...selected.values()]); };
  // X recycles offscreen posts. Seek only in the original feed behind the
  // fixed gallery, and re-check the numeric post ID before touching a control.
  let seeking = false;
  async function locatePost(g, read, active, ownBusy = 0) {
    const a = g.anchor;
    const sameFeed = () => open && a && location.href === a.route && !feedSwitching &&
      a.feed === feedSelected(nativeFeedTab('following'));
    if (!sameFeed() || seeking || nativeBusy > ownBusy || !active()) return null;
    const scroller = timelineScroller(), before = scroller.scrollTop;
    const target = Math.max(0, a.y - scroller.clientHeight * .12);
    let released = false;
    function release() {
      if (released) return;
      released = true;
      seeking = false;
      nativeBusy--;
      if (sameFeed() && scroller.isConnected) scroller.scrollTo({top:before, behavior:'instant'});
      scheduleScan();
    }
    seeking = true;
    nativeBusy++;
    try {
      scroller.scrollTo({top:target,behavior:'instant'});
      for (let i=0; i<25 && sameFeed() && active(); i++) {
        await wait(80);
        if (!sameFeed() || !active()) break;
        const article = findArticle(g.id);
        const value = article && read(article);
        if (value) return {value, release};
      }
    } catch (error) { release(); throw error; }
    release();
    return null;
  }
  // Only one operation may reposition X's virtual timeline. Never replay a sent write.
  let recoveryTail = Promise.resolve(), galleryEpoch = 0;
  function recoverControl(g, kind, desired, unavailable) {
    const epoch = galleryEpoch;
    const active = () => open && epoch === galleryEpoch && groups.get(g.id) === g;
    const task = recoveryTail.then(async () => {
      const deadline = Date.now() + 16000;
      while (active() && (nativeBusy || seeking || feedSwitching) && Date.now() < deadline) await wait(90);
      if (!active() || nativeBusy || seeking || feedSwitching) return unavailable;
      const here = nativeControl(findArticle(g.id), kind);
      if (here && here.on !== desired) {
        hydrateControl(g, kind, here);
        return nativeAction(g.id, kind, desired);
      }
      if (here) return g.reactions.confirmed[kind] === !desired ? unavailable : {ok:true,state:desired,unchanged:true};
      return seekControl(g, kind, desired, unavailable, active);
    });
    recoveryTail = task.catch(() => {});
    return task;
  }
  function hydrateControl(g, kind, control) {
    const article = control.el.closest(postSelector);
    reactions.observe(g.reactions, kind, control.on, nativeCount(article, kind, control));
    updateSocial(g);
  }
  async function seekControl(g, kind, desired, unavailable, active) {
    const located = await locatePost(g, article => nativeControl(article,kind), active);
    if (!located) return unavailable;
    try {
      const control = nativeControl(findArticle(g.id), kind);
      if (!control) return unavailable;
      hydrateControl(g, kind, control);
      if (control.on === desired) {
        if (g.reactions.confirmed[kind] === !desired) return unavailable;
        return {ok:true, state:desired, unchanged:true};
      }
      return await nativeAction(g.id,kind,desired);
    } finally { located.release(); }
  }
  async function socialAction(g, kind) {
    if (g.busy) return;
    const local = nativeControl(findArticle(g.id), kind);
    const confirmed = g.reactions.confirmed[kind];
    const localIsCurrent = local && (confirmed === undefined || local.on === confirmed);
    if (localIsCurrent) {
      hydrateControl(g, kind, local);
      g[kind] = local.on;
    }
    const desired = g[kind] !== true;
    const skipCopy = kind === 'like' && desired && autoCopy && collecting && photosOf(g).length > 0;
    let confirmCopy, failCopy, copyTask;
    if (kind === 'like' && desired && autoCopy && !skipCopy && photosOf(g).length) {
      const confirmation = new Promise((resolve, reject) => { confirmCopy = resolve; failCopy = reject; }); confirmation.catch(() => {});
      copyTask = collect(g, confirmation).catch(() => {});
    }
    const target = g[kind + 'Button'];
    target.setAttribute('aria-busy', 'true');
    target.classList.remove('reaction-error');
    updateSocial(g);
    g.busy = true; g.likeButton.disabled = g.bookmarkButton.disabled = true;
    try {

      let result = localIsCurrent
        ? await nativeAction(g.id, kind, desired)
        : await apiAction(g.id, kind, desired);
      // unavailable means the bridge did not send a write. Never retry an uncertain write.
      if (result.unavailable && !local) result = await recoverControl(g, kind, desired, result);
      if (result.unavailable) throw Error('未找到可用的原帖按钮，未发送操作。可稍后再点');
      if (!result.ok) throw Error(result.error);
      if (result.state !== desired) throw Error('X 未确认本次操作');
      target.removeAttribute('aria-busy');
      confirmReaction(g.id, kind, result.state);
      if (!['all', 'image', 'video'].includes(filter)) layout(true);

      if (result.unchanged) {
        failCopy?.(Error('原帖状态已同步'));
        toast('X 已经是这个状态，已同步卡片');
        return;
      }
      if (confirmCopy && result.state !== true) failCopy(Error('点赞未确认成功，未自动复制')); else confirmCopy?.();
      if (kind === 'like' && desired && autoArchive && photosOf(g).length) {
        try { await enqueueArchive(g); }
        catch (error) {
          toast('点赞已保留，保存队列未写入：' + error.message + '；请点卡片收下重试');
          return;
        }
      }
      if (skipCopy) toast('已喜欢，剪贴板忙，需复制时请点卡片上的复制按钮');
      else if (!copyTask) toast(`${kind === 'like' ? (desired ? '已喜欢' : '已取消喜欢') : (desired ? '已添加书签' : '已取消书签')} · X 推文状态已更新`);
    } catch (e) {
      failCopy?.(e);
      target.dataset.failure = /未发送操作/.test(e.message) ? '未发送' : '未确认';
      target.dataset.reason = e.message;
      target.classList.add('reaction-error');
      updateSocial(g);
      toast(e.message);
    }
    finally {
      target.removeAttribute('aria-busy');
      g.busy = false;
      g.likeButton.disabled = g.bookmarkButton.disabled = false;
      updateSocial(g);
      scheduleScan();
    }
  }
  function imageCopied(g,im){return copied.has(im.url)||!!libraryEntries.get(g.id)?.photos.find(p=>p.url===im.url)?.copiedAt;}
  function libraryVisible(g){const photos=photosOf(g);if(libraryFilter==='all')return true;if(!photos.length)return false;const saved=photos.every(im=>libraryUrls.has(im.url)),done=photos.every(im=>copied.has(im.url)||libraryEntries.get(g.id)?.photos.some(p=>p.url===im.url&&p.copiedAt));return libraryFilter==='unsaved'?!saved:libraryFilter==='saved'?saved:libraryFilter==='uncopied'?!done:done;}
  function updateArchiveState(g){if(!g.archive)return;const photos=(g.sourceImages||g.images).filter(im=>im.type!=='video'),known=photos.filter(im=>libraryUrls.has(im.url)).length,own=libraryEntries.get(g.id),job=archiveJobs.get(g.id);g.archive.classList.toggle('hidden',!photos.length);g.archive.classList.toggle('archived',!!own&&photos.every(im=>own.photos.some(p=>p.url===im.url)));g.archive.textContent=own&&photos.every(im=>own.photos.some(p=>p.url===im.url))?'已收下 · 查看':job?.state==='saving'?'正在收下…':job?.state==='pending'?(job.error?'稍后重试 · 查看':'已排队 · 查看'):job?.state==='failed'?'保存失败 · 重试':known?'收过 '+known+'/'+photos.length+' · 仍收':'收下'+(photos.length>1?'整组':'');}
  let libraryRefresh=Promise.resolve();
  function refreshLibrary(){libraryRefresh=libraryRefresh.catch(()=>{}).then(async()=>{const [saved,queue]=await Promise.all([message({action:'library-status'}),message({action:'library-queue-status'})]);libraryUrls=new Set(saved.urls);libraryEntries=new Map(saved.entries.map(e=>[e.id,e]));archiveJobs=new Map(queue.jobs.map(j=>[j.id,j]));const pending=queue.jobs.filter(j=>j.state!=='saved').length;libraryButton.textContent='本地库 '+saved.entries.length+(pending?' · 队列 '+pending:'');for(const g of groups.values())updateCopyState(g);if(libraryFilter!=='all')refreshVisibility();}).catch(e=>toast('本地库状态读取失败：'+e.message));return libraryRefresh;}
  async function enqueueArchive(g){const images=(g.sourceImages||g.images).filter(im=>im.type!=='video');if(!images.length)return;await message({action:'library-enqueue',entry:{id:g.id,href:g.href,author:g.author,authorURL:g.authorURL,description:g.description,postedAt:g.postedAt,images:images.map(im=>({url:im.url,alt:im.alt}))}});await refreshLibrary();}
  async function archive(g){if(g.archiving)return;const images=(g.sourceImages||g.images).filter(im=>im.type!=='video');if(!images.length)return;const own=libraryEntries.get(g.id),job=archiveJobs.get(g.id);if(own&&images.every(im=>own.photos.some(p=>p.url===im.url))||job&&['saving','pending'].includes(job.state)){message({action:'library-open',id:g.id}).catch(e=>toast(e.message));return;}g.archiving=true;g.archive.disabled=true;try{if(job?.state==='failed')await message({action:'library-queue-retry',id:g.id});else await enqueueArchive(g);await refreshLibrary();toast('已加入收图队列，完成后显示已收下');}catch(e){toast('收图未完成：'+e.message);}finally{g.archiving=false;g.archive.disabled=false;updateArchiveState(g);}}
  const libraryButton=button('本地库','library-button','打开本地收藏原图与收图清单');libraryButton.onclick=()=>message({action:'library-open'}).catch(e=>toast(e.message));$('.helpbtn').before(libraryButton);
  const checklist=document.createElement('div');checklist.className='checklist';
  for(const [value,label]of [['all','全部收图'],['unsaved','未收下'],['saved','收过'],['uncopied','待复制'],['copied','已复制']]){const b=button(label,value==='all'?'active':'');b.dataset.checklist=value;b.onclick=()=>{libraryFilter=value;checklist.querySelectorAll('button').forEach(node=>node.classList.toggle('active',node===b));layout(true);$('.scroll').scrollTop=0;};checklist.append(b);}
  $('.intro').after(checklist);
  let libraryUpdateTimer;
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.collectorRevision){clearTimeout(libraryUpdateTimer);libraryUpdateTimer=setTimeout(refreshLibrary,150);}});refreshLibrary();
  function updateCopyState(g) {
    const photos = photosOf(g), done = photos.filter(im => imageCopied(g,im)).length;
    g.copyState.textContent = photos.length ? (done ? '已复制 ' + done + '/' + photos.length : '待复制 ' + photos.length + ' 张') : g.images.some(XIFMotion.isGIF) ? 'GIF 可直接复制' : '视频不复制';
    if (XIFMotion.isGIF(g.images[g.index]) && copied.has(g.images[g.index].url)) g.copyState.textContent = 'GIF 已复制，待发送';
    if (collectingGroup === g) g.copyState.textContent = '正在复制…';
    updateArchiveState(g);
    g.copyState.title = '记录本标签页已成功写入剪贴板的图片；不代表已发送到 QQ';
    g.card.classList.toggle('copy-complete', photos.length > 0 && done === photos.length);
    g.batch.classList.toggle('hidden', photos.length < 2); g.batch.disabled = collecting;
    if (!g.copy.disabled && !XIFMotion.isGIF(g.images[g.index]) && g.images[g.index].type !== 'video') g.copy.textContent = imageCopied(g,g.images[g.index]) ? '再复制 PNG' : '复制 PNG';
  }
  function markCopied(urls) {
    for (const url of urls) copied.add(url);
    try { sessionStorage.setItem('xif-copied-v1', JSON.stringify([...copied].slice(-2000))); } catch {}
    for (const g of groups.values()) updateCopyState(g);
    message({action:'library-progress',urls}).catch(e=>toast('已复制，收藏库进度未保存：'+e.message));
    if(libraryFilter!=='all')refreshVisibility();
  }
  async function collect(g, confirmation) {
    const automatic = !!confirmation;
    confirmation ||= Promise.resolve();
    if (collecting) { toast('上一组还在复制，请稍候'); return; }
    const images = photosOf(g).map(im => ({...im})); if (!images.length) { toast('视频不能复制为图片'); return; }
    collecting = true; collectingGroup = g; for (const card of groups.values()) updateCopyState(card); g.copyState.textContent = '正在复制…';
    let confirmed = false, job;
    const ready = confirmation.then(() => { confirmed = true; }); ready.catch(() => {});
    try {
      if (images.length === 1) {
        await XIFClipboard.copy(JSON.stringify({urls: [images[0].url]}), async () => { await ready; return message({action: 'copy', urls: [images[0].url]}); });
      } else {
        await ready;
        let suggestion = g.suggestion; if (!suggestion) { try { suggestion = (await message({action: 'analyze', urls: images.map(im => im.url)})).suggestion; } catch { suggestion = null; } }
        const plan = XIFCollection.plan(images, suggestion);
        if (!document.hasFocus()) throw Error('点赞已成功，请切回 X 点击整组复制');
        job = await message({action: 'batch-prepare', urls: plan.urls, mode: plan.kind === 'slice' ? plan.mode : undefined, blend: plan.blend,names:plan.kind==='slice'?[XIF.imageName(g,1,true)]:images.map(im=>XIF.imageName(g,(g.sourceImages||g.images).findIndex(p=>p.url===im.url)+1))});
        if (!document.hasFocus()) throw Error('图片已准备，请切回 X 点击整组复制');
        const result = await message({action: 'batch-commit', jobId: job.jobId}); job = null;
        if (result.count !== (plan.kind === 'slice' ? 1 : images.length)) throw Error('整组复制数量未确认，请重试');
        toast(plan.kind === 'slice' ? '切片已自动拼接并复制 PNG，请检查接缝后粘贴到 QQ' : '整组 ' + images.length + ' 张独立 PNG 已复制，可在 QQ 粘贴');
      }
      markCopied(images.map(im => im.url));
      if (images.length === 1) toast('已复制 PNG，可到 QQ 粘贴');
    } catch (e) {
      await ready.catch(() => {});
      if (confirmed || !automatic) { toast((g.like === true ? '点赞已保留，复制未完成：' : '复制未完成：') + e.message); if (!automatic && /助手|native|host/i.test(e.message)) helperHelp(); }
    } finally {
      if (job) await message({action: 'batch-abort', jobId: job.jobId}).catch(() => {});
      collecting = false; collectingGroup = null; for (const card of groups.values()) updateCopyState(card);
    }
  }
  async function copyGIF(g, b = g.copy, im = g.images[g.index]) {
    if (collecting) { toast('上一组还在复制，请稍候'); return; }
    if (!XIFMotion.isGIF(im)) return;
    const source = im.type === 'video' ? [...(im.variants || [])].sort((a, b) => (b.bitrate || b.width * b.height) - (a.bitrate || a.width * a.height))[0]?.url || im.url : im.url;
    collecting = true; collectingGroup = g; b.disabled = true; b.textContent = '正在准备 GIF…'; updateCopyState(g); let job;
    try {
      if (!document.hasFocus()) throw Error('请切回 X，再复制 GIF');
      job = await message({action: 'gif-prepare', url: source});
      if (!document.hasFocus()) throw Error('GIF 已准备，请切回 X 再点复制');
      const result = await message({action: 'batch-commit', jobId: job.jobId}); job = null;
      if (result.count !== 1) throw Error('GIF 复制数量未确认');
      markCopied([im.url]); toast('GIF 动图已复制，可在 QQ 粘贴；发送方式以 QQ 实际界面为准');
    } catch (e) { toast('GIF 复制未完成：' + e.message); if (/助手|native|host/i.test(e.message)) helperHelp(); }
    finally { if (job) await message({action: 'batch-abort', jobId: job.jobId}).catch(() => {}); collecting = false; collectingGroup = null; b.disabled = false; b.textContent = '复制 GIF'; updateCard(g); }
  }
  async function act(b, action, urls, mode, blend, seams) {
    if (b.disabled) return; if (action === 'copy' && collecting) { toast('上一组还在复制，请稍候'); return; } if (action === 'copy') collecting = true; const label = b.innerHTML; b.disabled = true; b.textContent = '处理中…';
    try {
      const owner=[...groups.values()].find(g=>urls.every(url=>g.images.some(im=>im.url===url))),name=XIF.imageName(owner||{author:'多作者',description:'跨推文拼接'},owner?owner.images.findIndex(im=>im.url===urls[0])+1:1,urls.length>1);
      const r = action === 'copy'
        ? await XIFClipboard.copy(JSON.stringify({urls, mode, blend, seams}), () => message({action, urls, mode, blend, seams}))
        : await message({action, urls, mode, blend, seams,name});
      if (action === 'copy') markCopied(urls);
      toast(action === 'copy' ? `已复制 PNG · ${r.width} × ${r.height}，可到 QQ 粘贴` : `保存 PNG · ${r.width} × ${r.height}`);
    }
    catch (e) { toast(`操作失败：${e.message}`); } finally { if (action === 'copy') collecting = false; b.disabled = false; b.innerHTML = label; for (const g of groups.values()) updateCopyState(g); }
  }
  const analysisQueue = []; let analyzing = 0;
  function scheduleAnalysis(g) { const urls = photosOf(g).map(im => im.url); if (g.analysisKey === urls.join('|')) return; g.analysisKey = urls.join('|'); analysisQueue.push({g, key: g.analysisKey, urls}); pumpAnalysis(); }
  function pumpAnalysis() {
    while (open && analyzing < 2 && analysisQueue.length) {
      const {g, key, urls} = analysisQueue.shift(); if (!visible(g)) { g.analysisKey = null; continue; } analyzing++;
      message({action: 'analyze', urls}).then(r => { if (g.analysisKey !== key) return; g.suggestion = r.suggestion; g.stitch.classList.toggle('suggested', r.suggestion.suggested); g.stitch.querySelector('span').textContent = r.suggestion.suggested ? '疑似切片' : '拼接'; g.stitch.title = r.suggestion.suggested ? '边缘连续，点击预览拼接' : '手动拼接这组图片'; bulkPicker.update(g); }).catch(() => { g.analysisKey = null; }).finally(() => { analyzing--; pumpAnalysis(); });
    }
  }
  function mediaKey(im) { return im.type==='video'?`video:${im.preview?new URL(im.preview).pathname:im.key||im.order}`:'image:'+XIF.photoKey(im.url); }
  const photoMetadata=new Map();
  window.addEventListener('message', event => {
    if (event.source !== window || event.origin !== location.origin || event.data?.channel !== 'xif-video-v1' || !Array.isArray(event.data.records)) return;
    let adsChanged = false;
    for (const record of event.data.records.slice(0, 100)) {
      if (!record || !/^\d+$/.test(record.id) || !Array.isArray(record.media)) continue;
      if (record.promoted === true) {
        promotedPosts.add(record.id);
        for (const g of groups.values()) {
          const before = visible(g);
          if (g.id === record.id) g.promoted = true;
          if (g.sources.has(record.id)) g.sources.set(record.id, true);
          g.adOnly = [...g.sources.values()].every(Boolean);
          if (before !== visible(g)) adsChanged = true;
        }
      }
      const existing = groups.get(record.id);
      if (!existing?.busy && (record.state || record.counts)) {
        const current = reactions.bind(record.id, existing?.reactions);
        for (const kind of ['like','bookmark']) {
          reactions.observe(current, kind, record.state?.[kind], record.counts?.[kind]);
        }
        if (existing) {
          Object.assign(existing, current.state);
          updateSocial(existing);
        }
      }
      const photos=record.media.slice(0,8).filter(m=>m?.type==='photo').flatMap(m=>{try{const url=XIF.mediaURL(m.url);return [{url,preview:XIF.mediaURL(url,'small'),alt:String(m.alt||'推文图片').slice(0,160),width:Math.min(32767,Math.max(1,Number(m.width)||600)),height:Math.min(32767,Math.max(1,Number(m.height)||800)),order:Math.min(8,Math.max(1,Number(m.order)||1))}];}catch{return [];}});
      if(photos.length){photoMetadata.delete(record.id);photoMetadata.set(record.id,photos);}
      const media = record.media.slice(0, 8).filter(m => m && m.type === 'video').map((m, i) => ({type: 'video', key: String(m.key || i).slice(0, 80), gif: m.gif === true, poster: XIFVideo.posterURL(m.poster), variants: XIFVideo.variants(m.variants), width: Math.min(32767, Math.max(1, Number(m.width) || 16)), height: Math.min(32767, Math.max(1, Number(m.height) || 9)), order: Math.min(8, Math.max(1, Number(m.order) || i + 1))}));
      if (media.length) { videoMetadata.delete(record.id); videoMetadata.set(record.id, media); }
    }
    if (adsChanged) refreshVisibility();
    while(photoMetadata.size>600)photoMetadata.delete(photoMetadata.keys().next().value);
    while (videoMetadata.size > 600) videoMetadata.delete(videoMetadata.keys().next().value);
    scheduleScan();
  });
  window.postMessage({channel: 'xif-video-request'}, location.origin);
  // Pause the hidden X players; our modal is the only player the user sees.
  document.addEventListener('play', event => { if (open && event.target instanceof HTMLVideoElement && event.target !== videoSession?.native && !videoSession?.native?.contains(event.target) && event.target.closest(postSelector) && postOf(event.target.closest(postSelector))?.id !== videoSession?.starting) event.target.pause(); }, true);
  function collectVideos(article, mainPost, found) {
    let containers = [...article.querySelectorAll('[data-testid="videoPlayer"]')];
    if (!containers.length) containers = [...article.querySelectorAll('[data-testid="videoComponent"]')];
    if (!containers.length) containers = [...article.querySelectorAll('video')];
    containers.forEach((container, index) => {
      if (container.closest(postSelector) !== article) return;
      const native = container.tagName === 'VIDEO' ? container : container.querySelector('video');
      const poster = XIFVideo.posterURL(native?.poster || container.querySelector('img')?.src);
      let post = XIF.status(container.closest('a[href*="/status/"]')?.href) || mainPost;
      if (poster) {
        const posterPath = new URL(poster).pathname;
        for (const [id, entries] of videoMetadata) if (entries.some(m => m.poster && new URL(m.poster).pathname === posterPath)) { post = {id, href: `https://x.com/i/web/status/${id}`}; break; }
      }
      const entries = videoMetadata.get(post.id) || [];
      const meta = entries.find(m => poster && m.poster && new URL(m.poster).pathname === new URL(poster).pathname) || entries[index];
      const direct = [native?.currentSrc, native?.src, ...[...(native?.querySelectorAll('source') || [])].map(s => s.src)].map(url => ({url}));
      const variants = XIFVideo.variants([...(meta?.variants || []), ...direct]);
      const preview = meta?.poster || poster;
      if (!found.has(post.id)) found.set(post.id, {post, images: []});
      const item = {type: 'video', key: meta?.key || String(index), gif: meta?.gif || false, url: variants[0]?.url || '', variants, preview, alt: meta?.gif ? 'GIF 动图' : '推文视频', width: meta?.width || native?.videoWidth || 640, height: meta?.height || native?.videoHeight || 360, order: meta?.order || Number(container.closest('a')?.href?.match(/\/video\/(\d+)/)?.[1]) || index + 1};
      const list = found.get(post.id).images; if (!list.some(old => mediaKey(old) === mediaKey(item))) list.push(item);
    });
  }
  let sourceRevision = 0;
  const encounteredPosts = new Set();
  function scan() {
    if (!open || !hiddenReady || !seenReady || nativeBusy || nativeMenu.active) return;
    if (route !== location.href) { route = location.href; if (temporarySeenPage !== route) temporarySeenPage = null; seenDwell.clear(); paintSeen(); encounteredPosts.clear(); seenSkipped.clear(); updateHistoryTabs(); near.disconnect(); groups.clear(); selected.clear(); analysisQueue.length = 0; autoLoader.progress(); layout(true); updateSelection(); $('.scroll').scrollTop = 0; }
    updateFeedBar();
    const scroller = timelineScroller();
    const top = scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top;
    const feed = feedSelected(nativeFeedTab('following'));
    const skipSeen = shouldSkipSeen();
    let changed = false, adsChanged = false;const skippedBefore=seenSkipped.size;
    for (const article of document.querySelectorAll(postSelector)) {
      const mainPost = postOf(article); if (!mainPost) continue;
      // A remounted post may expose its controls before media, or lose all
      // thumbnails to seen filtering. Hydrate the existing card independently.
      const existingCard = groups.get(mainPost.id);
      if (existingCard) {
        if (applyNativeSocial(existingCard, article) && filter !== 'all') changed = true;
        existingCard.anchor = {feed, route, y: article.getBoundingClientRect().top - top + scroller.scrollTop};
      }
      if (!encounteredPosts.has(mainPost.id)) {
        encounteredPosts.add(mainPost.id);
        sourceRevision++;
      }
      const advertised = promotedPosts.has(mainPost.id) || XIFAds.articleIsAd(article, postSelector);
      // Keep ad status scoped to the outer post: quoted originals can appear organically.
      if (advertised) for (const g of groups.values()) {
        const before = visible(g);
        if (g.id === mainPost.id) g.promoted = true;
        if (g.sources.has(mainPost.id)) g.sources.set(mainPost.id, true);
        g.adOnly = [...g.sources.values()].every(Boolean);
        if (before !== visible(g)) adsChanged = true;
      }
      const found = new Map();
      for (const img of article.querySelectorAll(photoSelector)) {
        if (img.closest(postSelector) !== article || img.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"]')) continue;
        let url; try { url = XIF.mediaURL(img.currentSrc || img.src); } catch { continue; }
        const photoLink = img.closest('a[href*="/status/"]'), post = XIF.status(photoLink?.href) || mainPost;
        if (!found.has(post.id)) found.set(post.id, {post, images: []});
        const photos = found.get(post.id).images;
        if (!photos.some(im => XIF.photoKey(im.url) === XIF.photoKey(url))) photos.push({url, preview: XIF.mediaURL(url, 'small'), alt: img.alt || '推文图片', width: img.naturalWidth || 600, height: img.naturalHeight || 800, order: Number(photoLink?.href.match(/\/photo\/(\d+)/)?.[1] || photos.length + 1)});
      }
      // Merge only the outer post and already attributed quoted posts.
      for(const post of [mainPost,...[...found.values()].map(row=>row.post)])for(const photo of photoMetadata.get(post.id)||[]){if(!found.has(post.id))found.set(post.id,{post,images:[]});const list=found.get(post.id).images;const old=list.find(im=>im.url&&XIF.photoKey(im.url)===XIF.photoKey(photo.url));if(old)Object.assign(old,{order:photo.order,width:photo.width,height:photo.height});else list.push({...photo});}
      collectVideos(article, mainPost, found);
      for (const {post, images: incoming} of found.values()) {
        const prior=groups.get(post.id),sources=[...(prior?.sourceImages||prior?.images||[])];
        for(const im of incoming){const old=sources.find(p=>mediaKey(p)===mediaKey(im));if(old)Object.assign(old,im);else if(sources.length<8)sources.push({...im});}
        sources.sort((a,b)=>a.order-b.order);
        const images=skipSeen?XIFSeen.filter(sources,seenKeys,prior?.images||[]):sources;
        if(skipSeen)for(const im of sources)if(im.type!=='video'&&!images.some(p=>mediaKey(p)===mediaKey(im)))seenSkipped.add(post.id+':'+XIF.photoKey(im.url));
        if (!images.length) continue; images.sort((a, b) => a.order - b.order);
        let g = groups.get(post.id);
        if (!g) {
          g = {id: post.id, href: post.href, sourceImages:sources, images: images.slice(0, 8), index: 0, author: '作者未识别'};
          g.promoted = promotedPosts.has(post.id) || (post.id === mainPost.id && advertised); g.adOnly = advertised; g.sources = new Map([[mainPost.id, advertised]]);
          g.postedAt=pictureTime(article,post); g.description = pictureDescription(article, post, mainPost);
          applyPostAuthor(g, postAuthor(article, post, mainPost));
          g.reactions = reactions.bind(post.id);
          Object.assign(g, g.reactions.state);
          if (post.id === mainPost.id) applyNativeSocial(g, article);
          groups.set(g.id, g); makeCard(g); if (visible(g)) place(g); changed = true;
        } else {
          g.sourceImages=sources;
          const wasVisible = visible(g);
          if (promotedPosts.has(post.id) || (post.id === mainPost.id && advertised)) g.promoted = true;
          g.sources.set(mainPost.id, advertised);
          g.adOnly = [...g.sources.values()].every(Boolean);
          if (wasVisible !== visible(g)) adsChanged = true;
          g.postedAt=pictureTime(article,post)||g.postedAt; g.description = pictureDescription(article, post, mainPost) || g.description;
          applyPostAuthor(g, postAuthor(article, post, mainPost));
          for (const im of images) {
            const old = g.images.find(old => mediaKey(old) === mediaKey(im)) || (im.type === 'video' ? g.images.find(old => old.type === 'video' && old.order === im.order && (!old.preview || !im.preview)) : null);
            if (!old && g.images.length < 8) { g.images.push(im); changed = true; }
            else if(old&&im.type!=='video'){old.order=im.order;}
            else if (old && im.type === 'video') { old.variants = im.variants.length ? im.variants : old.variants; old.url = old.variants[0]?.url || ''; old.preview = im.preview || old.preview; old.gif = im.gif; }
          }
          g.images.sort((a, b) => a.order - b.order);

          updateCard(g);
        }
        if (post.id === mainPost.id && !existingCard) {
          g.anchor = {feed, route, y: article.getBoundingClientRect().top - top + scroller.scrollTop};
        }
      }
    }
    if(seenSkipped.size!==skippedBefore)changed=true;
    if (adsChanged) refreshVisibility();
    updateAdToggle();
    if (changed) { revision++; autoLoader.progress(); updateCount(); if (filter !== 'all') layout(true); else scheduleRebalance(); requestAnimationFrame(loadViewportCovers); }
  }
  function scheduleScan() { if (!open || scanTimer) return; scanTimer = setTimeout(() => { scanTimer = 0; scan(); }, 80); }
  new MutationObserver(scheduleScan).observe(document.body, {childList: true, subtree: true, attributes: true, characterData: true, attributeFilter: ['src', 'poster', 'href', 'data-testid', 'data-promoted', 'aria-label', 'aria-pressed', 'aria-checked', 'aria-selected']});
  function loadAllowed() {
    return open && !document.hidden && navigator.onLine !== false && !feedSwitching && !nativeBusy && !nativeMenu.active && !videoSession && !collecting && !$('.panel').inert && ['all', 'image', 'video'].includes(filter);
  }
  function needsMore() { const el = $('.scroll'); return el.scrollHeight - el.scrollTop - el.clientHeight < Math.max(600, el.clientHeight * (fast ? 1.8 : 1.2)); }
  function timelineScroller() {
    const scrolling = document.scrollingElement || document.documentElement;
    let target = scrolling;
    const primary = document.querySelector('[data-testid="primaryColumn"]') || document.querySelector('main');
    const start = primary?.querySelector(postSelector) || primary || document.querySelector(postSelector);
    for (let parent = start?.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      if (parent.clientHeight > 200 && parent.scrollHeight > parent.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(parent).overflowY)) { target = parent; break; }
    }
    return target;
  }
  async function scrollSource(current) {
    const scrolling = document.scrollingElement || document.documentElement;
    const target = timelineScroller();
    const max = Math.max(0, target.scrollHeight - target.clientHeight), before = target.scrollTop;
    const step = Math.max(400, (target === scrolling ? innerHeight : target.clientHeight) * .8);
    if (max > 0 && before >= max - 2) { target.scrollTop = Math.max(0, before - 72); await wait(40); }
    if (!current()) return false;
    target.scrollTo({top: Math.min(max, before + step), behavior: 'instant'});
    return target.scrollTop > before + 2;
  }
  async function loadNext(current) {
    const initialCards = revision, initialSource = sourceRevision, startRoute = location.href;
    let advanced = false;
    for (let i = 0; i < 4 && current() && location.href === startRoute; i++) {
      const previousCards = revision, previousSource = sourceRevision;
      advanced = await scrollSource(() => current() && location.href === startRoute) || advanced;
      for (let tick = 0; tick < 9; tick++) {
        await wait(100);
        if (!current() || location.href !== startRoute) break;
        scan();
        if (tick >= 1 && (revision > previousCards || sourceRevision > previousSource)) break;
      }
      if (!needsMore()) break;
    }
    // Native scrolling and newly encountered posts count even when filters show no cards.
    return {progress: advanced || sourceRevision > initialSource || revision > initialCards};
  }
  const autoLoader = new XIFAutoLoader({allowed: loadAllowed, needed: needsMore, load: loadNext, state: state => {
    $('.more').disabled = state === 'loading';
    $('.more').textContent = state === 'loading' ? '正在自动加载…' : state === 'waiting' ? 'X 暂无新内容，将自动重试 · 立即重试' : '已开启自动续载 · 立即加载';
    $('.more').title = '打开拾图自动加载，接近底部时继续；X 暂无内容时稍后自动重试';
  }});
  function more(manual = false) { autoLoader.wake(manual); }
  function maybeMore() { autoLoader.wake(); }
  const loadSentinel = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) maybeMore(); }, {root: $('.scroll'), rootMargin: '900px 0px'});
  loadSentinel.observe($('.more'));
  document.addEventListener('visibilitychange', maybeMore); window.addEventListener('online', maybeMore);
  $('.scroll').addEventListener('wheel', event => { if (event.deltaY > 0) maybeMore(); }, {passive: true});
  $('.scroll').addEventListener('touchmove', maybeMore, {passive: true});
  let coverFrame = 0;
  $('.more').onclick = () => more(true); $('.scroll').addEventListener('scroll', () => { lastGalleryScroll = Date.now(); if (!coverFrame) coverFrame = requestAnimationFrame(() => { coverFrame = 0; loadViewportCovers(); maybeMore(); }); scheduleRebalance(650); }, {passive: true});
  function openModal(selector) { nativeMenu.close(); closeFallback(); focusBefore = root.activeElement; $(selector).classList.remove('hidden'); $(selector + ' .dismiss').focus(); $('.panel').inert = true; }
  function closeModal(selector) { $(selector).classList.add('hidden'); if (selector === '.viewer') { viewGroup = null; $('.viewstage img').removeAttribute('src'); } else if (selector === '.videoviewer') stopVideo(); else stitchSession = null; $('.panel').inert = false; focusBefore?.focus(); }
  root.querySelectorAll('.dismiss').forEach(b => b.onclick = () => closeModal(b.closest('.viewer') ? '.viewer' : b.closest('.videoviewer') ? '.videoviewer' : b.closest('.hidemanager') ? '.hidemanager' : '.stitcher'));
  function openViewer(g) { viewGroup = g; openModal('.viewer'); refreshViewer(); }
  function refreshViewer() {
    resetZoom();
    const g = viewGroup; if (!g) return; $('.viewtitle').textContent = g.author; $('.viewcount').textContent = `${g.index + 1} / ${g.images.length}`;
    if (g.images[g.index].type === 'video') { closeModal('.viewer'); openVideo(g); return; }
    $('.viewstage img').src = g.images[g.index].url; $('.viewstage img').alt = g.images[g.index].alt;
    $('.thumbs').replaceChildren(); g.images.forEach((im, i) => { const b = button('', i === g.index ? 'active' : '', `查看第 ${i + 1} 张`); const img = new Image(); img.src = im.preview; img.alt = `第 ${i + 1} 张`; b.append(img); b.onclick = () => { g.index = i; updateCard(g); refreshViewer(); }; $('.thumbs').append(b); });
    $('.viewcopy').textContent = XIFMotion.isGIF(g.images[g.index]) ? '复制 GIF' : '复制 PNG'; $('.viewsave').classList.toggle('hidden', XIFMotion.isGIF(g.images[g.index]));
    $('.viewprev').disabled = $('.viewnext').disabled = g.images.length < 2; $('.viewstitch').classList.toggle('hidden', photosOf(g).length < 2); prefetch(g);
  }
  $('.viewprev').onclick = () => { turn(viewGroup, -1); refreshViewer(); }; $('.viewnext').onclick = () => { turn(viewGroup, 1); refreshViewer(); };
  const zoomImage = $('.viewstage img'), zoomStage = $('.viewstage');
  let zoom = 1, panX = 0, panY = 0, drag = null;
  const zoomTools = document.createElement('div'); zoomTools.className = 'zoom-tools';
  const zoomOut = button('−', 'zoom-out', '缩小'), zoomIn = button('+', 'zoom-in', '放大'), zoomFit = button('适应', 'zoom-fit', '适应窗口'), zoomNative = button('原尺寸', 'zoom-native', '按原图像素显示');
  const zoomLabel = document.createElement('span'); zoomLabel.className = 'zoom-label'; zoomLabel.textContent = '1×';
  zoomTools.append(zoomOut, zoomLabel, zoomIn, zoomNative, zoomFit); $('.viewfoot').append(zoomTools);
  function paintZoom() {
    zoomImage.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    zoomImage.style.cursor = zoom > 1 ? (drag ? 'grabbing' : 'grab') : 'zoom-in';
    zoomLabel.textContent = `${Number(zoom.toFixed(2))}×`; zoomOut.disabled = zoom <= 1; zoomIn.disabled = zoom >= 16;
  }
  function resetZoom() { zoom = 1; panX = panY = 0; drag = null; paintZoom(); }
  function setZoom(value) { zoom = Math.max(1, Math.min(16, value)); if (zoom === 1) panX = panY = 0; paintZoom(); }
  zoomIn.onclick = () => setZoom(zoom * 1.5); zoomOut.onclick = () => setZoom(zoom / 1.5); zoomFit.onclick = resetZoom;
  zoomNative.onclick = () => { if (zoomImage.naturalWidth && zoomImage.clientWidth) setZoom(zoomImage.naturalWidth / zoomImage.clientWidth); };
  zoomImage.draggable = false;
  zoomImage.ondblclick = () => zoom > 1 ? resetZoom() : setZoom(2);
  zoomStage.addEventListener('wheel', e => { if (!viewGroup) return; e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, {passive:false});
  zoomImage.onpointerdown = e => { if (zoom <= 1 || e.button !== 0) return; e.preventDefault(); drag = {x:e.clientX, y:e.clientY, px:panX, py:panY}; zoomImage.setPointerCapture(e.pointerId); paintZoom(); };
  zoomImage.onpointermove = e => { if (!drag) return; panX = drag.px + e.clientX - drag.x; panY = drag.py + e.clientY - drag.y; paintZoom(); };
  zoomImage.onpointerup = zoomImage.onpointercancel = zoomImage.onlostpointercapture = () => { drag = null; paintZoom(); };
  zoomImage.title = '滚轮缩放 · 双击放大/还原 · 放大后拖动查看';
  $('.viewcopy').onclick = () => XIFMotion.isGIF(viewGroup.images[viewGroup.index]) ? copyGIF(viewGroup, $('.viewcopy')) : act($('.viewcopy'), 'copy', [viewGroup.images[viewGroup.index].url]); $('.viewsave').onclick = () => act($('.viewsave'), 'download', [viewGroup.images[viewGroup.index].url]);
  $('.viewstitch').onclick = () => { const g = viewGroup; closeModal('.viewer'); if(bulkPicker.active)bulkPicker.preview(g);else openStitch(photosOf(g), g.suggestion); };
  function chooseVideo(entries, order, poster) {
    const pathname = value => XIFVideo.posterURL(value) ? new URL(value).pathname : '';
    const wanted = pathname(poster);
    return (wanted && entries.find(entry => pathname(entry.poster || entry.preview) === wanted)) ||
      entries.find(entry => entry.order === order);
  }
  function originalVideoVariants({id, order, poster}) {
    const available = videoMetadata.get(id) || [];
    const cached = chooseVideo(available, order, poster);
    if (cached?.variants?.length) return cached.variants;
    const post = findArticle(id);
    if (!post) return [];
    const found = new Map();
    collectVideos(post, postOf(post), found);
    return chooseVideo(found.get(id)?.images || [], order, poster)?.variants || [];
  }
  const player = $('.player');
  function videoStatus(text) { $('.videostatus').textContent = text; $('.videostatus').classList.toggle('hidden', !text); }
  function matchingPlayer(article, im) {
    const videos = [...article.querySelectorAll('video')].filter(v => v.closest(postSelector) === article);
    const poster = XIFVideo.posterURL(im.preview);
    const match = poster && videos.find(v => XIFVideo.posterURL(v.poster) &&
      new URL(v.poster).pathname === new URL(poster).pathname);
    const video = match || (videos.length === 1 ? videos[0] : videos[im.order-1]);
    if (!video || (videos.length > 1 && poster && video.poster && !match)) return null;
    return video.srcObject || video.currentSrc || video.src || video.readyState ? video : null;
  }
  async function nativePlayback(session, g, im) {
    const active = () => videoSession === session;
    const article = findArticle(g.id);
    let video = article && matchingPlayer(article, im);
    if (!video) {
      let triggered = false;
      session.starting = g.id;
      session.reason = g.anchor ? '时间线没有恢复这条推文' : '推文已离开当前信息流';
      const located = await locatePost(g, a => {
        const found = matchingPlayer(a, im);
        if (found) return found;
        const nodes = [...a.querySelectorAll('video')].filter(v => v.closest(postSelector) === a);
        const v = nodes.length === 1 ? nodes[0] : nodes.find(node => im.preview && node.poster === im.preview);
        const shell = v?.closest('[role="group"],[data-testid="videoPlayer"]');
        if (shell && a.contains(shell) && !shell.querySelector('a[href*="/status/"]') &&
            (shell.querySelector('button') || v.hasAttribute('poster'))) return shell;
        const choices = [...a.querySelectorAll('button,[role="button"]')].filter(button =>
          button.closest(postSelector) === a && !button.closest('a[href]') && button.getClientRects().length &&
          /^(播放|播放视频|play|play video|再生|動画を再生)$/i.test((button.getAttribute('aria-label') || button.title || button.textContent).trim()));
        if (!triggered && choices.length && nodes.length <= 1 && choices.every(b => b.closest('[role="group"]') === choices[0].closest('[role="group"]'))) {
          triggered = true;
          choices[0].click();
        }
        session.reason = triggered ? 'X 播放按钮未返回视频' : nodes.length ? '原帖视频尚未就绪' : '原帖未加载播放器';
        return null;
      }, active);
      session.starting = null;
      if (!located || !active()) { located?.release(); return false; }
      session.release = located.release;
      video = located.value;
    }
    session.reason = '无法显示 X 播放器';
    if (!video.isConnected || video.hasAttribute('popover')) { session.release?.(); return false; }
    const direct = video instanceof HTMLVideoElement;
    const media = () => direct ? video : video.querySelector('video');
    const old = {style:video.getAttribute('style'), controls:video.controls, muted:video.muted};
    // Keep X's MediaSource attached. A blob: URL cannot be rebound to another player.
    session.native = video;
    session.restore = () => {
      clearInterval(session.watch);
      media()?.pause();
      if (video.matches(':popover-open')) video.hidePopover();
      video.removeAttribute('popover');
      if (old.style === null) video.removeAttribute('style'); else video.setAttribute('style',old.style);
      if (direct) { video.controls = old.controls; video.muted = old.muted; }
      session.native = null;
      session.release?.();
    };
    try {
      video.setAttribute('popover','manual');
      video.style.cssText = 'position:fixed!important;inset:76px 0 58px!important;margin:auto!important;width:100vw!important;height:calc(100vh - 134px)!important;max-width:none!important;max-height:none!important;object-fit:contain!important;background:black!important;pointer-events:auto!important;opacity:1!important;visibility:visible!important;border:0!important;padding:0!important';
      video.showPopover();
      if (direct) { video.controls = true; video.muted = true; }
      $('.videotitle').textContent = '视频预览 · X 原生播放器';
      $('.videoquality').replaceChildren(new Option('自动',''));
      videoStatus('');
      session.watch = setInterval(() => {
        const v = media();
        if (v && v.currentTime > 0 && !v.paused) {
          const title = '视频预览 · X 原生播放器 · ' + Math.floor(v.currentTime) + ' 秒';
          if ($('.videotitle').textContent !== title) $('.videotitle').textContent = title;
        }
        if (!video.isConnected || video.error || !video.matches(':popover-open') ||
            !video.closest(postSelector) || postOf(video.closest(postSelector))?.id !== g.id) {
          session.restore();
          session.restore = null;
          videoStatus('X 播放器已离开时间线，请重新点播放');
        }
      },500);
      const play = [...video.querySelectorAll('button,[role="button"]')].find(b =>
        !b.closest('a[href]') && b.getClientRects().length && /^(播放|播放视频|play|play video|再生|動画を再生)$/i.test((b.getAttribute('aria-label') || b.title || b.textContent).trim()));
      if (play) play.click();
      else media()?.play().catch(() => {});
      return true;
    } catch {
      session.restore();
      session.restore = null;
      return false;
    }
  }
  function stopVideo() { videoSession?.restore?.(); videoSession = null; player.onloadedmetadata = null; player.pause(); player.removeAttribute('src'); player.removeAttribute('poster'); player.load(); }
  function playSource(index, resumeTime = 0) {
    const session = videoSession; if (!session) return;
    const source = session.variants[index]; if (!source) return;
    session.tried.add(source.url);
    $('.videoquality').value = String(index);
    session.source = source.url; player.pause(); player.src = source.url;
    player.onloadedmetadata = () => { if (videoSession === session && session.source === source.url && resumeTime > 0) player.currentTime = Math.min(resumeTime, Number.isFinite(player.duration) ? Math.max(0, player.duration - .1) : resumeTime); };
    videoStatus('正在加载视频…');
    player.play().catch(error => { if (videoSession !== session || session.source !== source.url || error.name === 'AbortError') return; videoStatus(error.name === 'NotAllowedError' ? '点击播放器中的播放按钮继续' : '暂时无法播放，可切换清晰度或打开原推文'); });
  }
  function setVideoVariants(session, variants) {
    session.variants = XIFVideo.variants(variants);
    $('.videoquality').replaceChildren();
    session.variants.forEach((v, i) => {
      const option = document.createElement('option');
      option.value = String(i);
      option.textContent = `${i === 0 ? '省流 · ' : ''}${v.height ? `${v.height}p` : v.bitrate ? `${Math.round(v.bitrate / 1000)} kbps` : '当前可用清晰度'}`;
      $('.videoquality').append(option);
    });
    $('.videoquality').disabled = session.variants.length < 2;
  }
  async function openVideo(g) {
    stopVideo(); const im = g.images[g.index]; if (im.type !== 'video') return;
    const cached = (videoMetadata.get(g.id) || []).find(m => m.key === im.key || (m.poster && im.preview && new URL(m.poster).pathname === new URL(im.preview).pathname));
    const session = videoSession = {variants: [], source: '', tried: new Set()};
    $('.videogifcopy').classList.toggle('hidden', !im.gif); $('.videogifcopy').onclick = () => copyGIF(g, $('.videogifcopy'), im);
    $('.videotitle').textContent = im.gif ? 'GIF 动图' : '视频预览'; $('.videoorigin').href = g.href;
    const origin = $('.videoorigin');
    origin.textContent = '打开原推文 ↗';
    origin.classList.remove('primary');
    if (im.preview) player.poster = im.preview; player.muted = true; player.loop = im.gif === true;
    setVideoVariants(session, cached?.variants?.length ? cached.variants : im.variants);
    openModal('.videoviewer');
    if (session.variants.length) { playSource(0); return; }
    const mounted = findArticle(g.id);
    const mountedVideo = mounted && matchingPlayer(mounted, im);
    if (mountedVideo && (mountedVideo.srcObject || mountedVideo.src.startsWith('blob:')) &&
        await nativePlayback(session,g,im)) return;
    if (videoSession !== session) return;
    videoStatus('正在读取当前页的视频…');
    window.postMessage({channel: 'xif-video-request', id: g.id}, location.origin);
    for (let i = 0; i < 10; i++) {
      await wait(150);
      if (videoSession !== session) return;
      const variants = originalVideoVariants({id: g.id, order: im.order, poster: im.preview});
      if (variants.length) {
        setVideoVariants(session, variants);
        playSource(0);
        return;
      }
    }
    videoStatus('正在定位 X 播放器…');
    if (await nativePlayback(session,g,im) || videoSession !== session) return;
    videoStatus((session.reason || 'X 播放器暂不可用') + '，当前页没有可用的 MP4。');
  }
  $('.videoquality').onchange = e => playSource(Number(e.target.value), player.currentTime || 0);
  player.addEventListener('playing', () => videoStatus(''));
  player.addEventListener('waiting', () => { if (videoSession?.source) videoStatus('正在缓冲…'); });
  player.addEventListener('error', () => {
    const session = videoSession;
    if (!session?.source || player.src !== session.source || !player.error) return;
    const next = session.variants.findIndex(v => !session.tried.has(v.url));
    if (next >= 0) playSource(next, player.currentTime || 0);
    else videoStatus('可用清晰度均加载失败，可手动打开原推文');
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && videoSession) (videoSession.native?.querySelector('video') || videoSession.native || player).pause?.(); });
  function updateGridModes(n){for(const mode of ['grid','grid3x2','grid2x3'])$('[data-mode="'+mode+'"]').disabled=n!==(mode==='grid'?4:6);}
  function setMode(s, mode) { s.mode = mode; s.seams = []; root.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === mode)); }
  async function openStitch(images, suggestion, options = {}) {
    if (images.length < 2) return; const s = {images: images.map(im => ({...im})), mode: 'horizontal', blend: true, seams: [], version: 0, touched: false, onConfirm: options.onConfirm, confirmedPlan: null}; stitchSession = s;
    $('.stitchqueue').classList.toggle('hidden', !s.onConfirm); $('.stitchqueue').disabled = true;
    $('.blend input').checked = true; $('.seamcontrols').replaceChildren(); $('.alignmentnote').textContent = ''; openModal('.stitcher'); $('.stitched').classList.add('hidden'); $('.stitchcopy').disabled = $('.stitchsave').disabled = true;
    updateGridModes(images.length); setMode(s, 'horizontal'); renderOrder(s);
    $('.detectnote').textContent = '正在比较相邻边缘…'; $('.detectnote').classList.remove('good');
    if(options.plan){s.images=options.plan.urls.map(url=>s.images.find(im=>im.url===url)).filter(Boolean);s.touched=true;setMode(s,options.plan.mode);s.blend=options.plan.blend;s.seams=options.plan.seams.map(seam=>({...seam}));$('.blend input').checked=s.blend;$('.detectnote').textContent='已恢复上次确认的拼接，可继续调整。';renderOrder(s);requestPreview(s);}
    else if (suggestion) applySuggestion(s, suggestion); else {
      requestPreview(s);
      try { const r = await message({action: 'analyze', urls: s.images.map(im => im.url)}); if (stitchSession === s && !s.touched) applySuggestion(s, r.suggestion); }
      catch { if (stitchSession === s) $('.detectnote').textContent = '自动检测暂不可用，可手动调整方向和顺序。'; }
    }
  }
  function applySuggestion(s, suggestion) {
    if (stitchSession !== s) return;
    if (suggestion.suggested) { s.images = suggestion.order.map(i => s.images[i]); setMode(s, suggestion.mode); }
    $('.detectnote').textContent = suggestion.suggested ? '发现连续边缘，已按建议排列。请检查预览接缝。' : '未找到可靠的连续边缘，保持当前顺序，可手动拼接。'; $('.detectnote').classList.toggle('good', suggestion.suggested); renderOrder(s); requestPreview(s);
  }
  function renderOrder(s) {
    updateGridModes(s.images.length);
    $('.order').replaceChildren(); s.images.forEach((im, i) => {
      const row = document.createElement('div'); row.className = 'orderrow'; const img = new Image(); img.src = im.preview; img.alt = `片段 ${i + 1}`; const label = document.createElement('span'); label.textContent = `片段 ${i + 1}`;
      const up = button('↑', 'up', '前移'), down = button('↓', 'down', '后移'); up.disabled = i === 0; down.disabled = i === s.images.length - 1;
      function move(delta) { s.touched = true; s.seams = []; [s.images[i], s.images[i + delta]] = [s.images[i + delta], s.images[i]]; renderOrder(s); requestPreview(s); }
      const remove = button('×', 'remove-piece', `删除片段 ${i + 1}`); remove.setAttribute('aria-label', `删除片段 ${i + 1}`);
      remove.onclick = () => {
        s.touched = true; s.seams = []; s.images.splice(i, 1);
        updateGridModes(s.images.length);
        if(s.mode.startsWith('grid'))setMode(s,'horizontal');
        $('.detectnote').textContent = '已移除此片段，可继续调整顺序或重新智能排序。'; $('.detectnote').classList.remove('good');
        $('.seamcontrols').replaceChildren(); $('.alignmentnote').textContent = '';
        renderOrder(s); requestPreview(s);
      };
      up.onclick = () => move(-1); down.onclick = () => move(1); row.append(img, label, up, down, remove); $('.order').append(row);
    });
  }
  function renderSeams(s, seams) {
    $('.seamcontrols').replaceChildren();
    seams.forEach((seam, i) => {
      const row = document.createElement('div'); row.className = 'seamrow';
      const title = document.createElement('b'); title.textContent = '接缝 ' + (i + 1); row.append(title);
      for (const [key, name] of [['overlap', '重叠'], ['shift', s.mode === 'horizontal' ? '上下偏移' : '左右偏移']]) {
        const label = document.createElement('label'), input = document.createElement('input');
        label.textContent = name; input.type = 'number'; input.step = '1'; input.value = seam[key]; input.setAttribute('aria-label', '接缝 ' + (i + 1) + name);
        input.min = key === 'overlap' ? '0' : '-32767'; input.max = key === 'overlap' ? '32766' : '32767';
        input.onchange = () => { if (!input.checkValidity() || !Number.isSafeInteger(input.valueAsNumber)) return; s.touched = true; s.seams[i] = {...(s.seams[i] || {overlap: seam.overlap, shift: seam.shift}), [key]: input.valueAsNumber}; requestPreview(s); };
        label.append(input); row.append(label);
      }
      $('.seamcontrols').append(row);
    });
    $('.alignmentnote').textContent = s.mode.startsWith('grid') ? '宫格按原始尺寸排列，不缩放原片。' : seams.some(x => x.manual) ? '已使用手动参数，预览与导出一致。' : seams.some(x => x.accepted) ? '已对齐可靠匹配的接缝；其余保留原位置。' : '未找到可靠重叠，已保留原位置。若线条断开，可能是切片缺失内容，请勿盲目增加重叠。';
  }
  let previewTimer;
  function requestPreview(s) {
    s.confirmedPlan = null; $('.stitchqueue').disabled = true;
    const version = ++s.version; clearTimeout(previewTimer); $('.previewstatus').textContent = '正在生成预览…'; $('.previewstatus').classList.remove('hidden'); $('.stitchcopy').disabled = $('.stitchsave').disabled = true;
    $('.redetect').disabled = s.images.length < 2;
    if (s.images.length < 2) { $('.stitched').classList.add('hidden'); $('.previewstatus').textContent = '至少需要两张图片才能拼接，请关闭后重新选择图片。'; return; }
    previewTimer = setTimeout(async () => {
      try { const r = await message({action: 'preview', urls: s.images.map(im => im.url), mode: s.mode, blend: s.blend, seams: s.seams}); if (stitchSession !== s || version !== s.version) return; s.confirmedPlan={urls:s.images.map(im=>im.url),mode:s.mode,blend:false,seams:(r.seams||[]).map(seam=>({overlap:seam.overlap,shift:seam.shift}))}; $('.stitchqueue').disabled=false; renderSeams(s, r.seams || []); $('.stitched').src = r.data; $('.stitched').classList.remove('hidden'); $('.previewstatus').classList.add('hidden'); $('.stitchcopy').disabled = $('.stitchsave').disabled = false; }
      catch (e) { if (stitchSession === s && version === s.version) {
        if (s.blend) { s.blend = false; s.seams = []; $('.blend input').checked = false; $('.detectnote').textContent = '自动对齐未完成，已切换为普通拼接，可手动调整接缝。'; requestPreview(s); return; }
        $('.stitched').classList.add('hidden'); $('.previewstatus').textContent = `预览失败：${e.message}。点击拼接方向可重试。`;
      } }
    }, 120);
  }
  root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { const s = stitchSession; if (!s) return; s.touched = true; setMode(s, b.dataset.mode); requestPreview(s); });
  $('.blend input').onchange = e => { const s = stitchSession; if (!s) return; s.blend = e.target.checked; s.seams = []; requestPreview(s); };
  $('.redetect').onclick = async () => {
    const s = stitchSession; if (!s || s.images.length < 2) return; const version = s.version; $('.redetect').disabled = true;
    try { const r = await message({action: 'analyze', urls: s.images.map(im => im.url)}); if (stitchSession === s && s.version === version) applySuggestion(s, r.suggestion); } catch (e) { toast(e.message); } finally { if (stitchSession === s) $('.redetect').disabled = s.images.length < 2; }
  };
  const stitchQueueButton=button('确认拼接 · 加入批量','stitchqueue primary');stitchQueueButton.classList.add('hidden');$('.stitchfoot').append(stitchQueueButton);
  stitchQueueButton.onclick=()=>{const s=stitchSession;if(!s?.onConfirm||!s.confirmedPlan||stitchQueueButton.disabled)return;if(s.onConfirm(s.confirmedPlan)!==false)closeModal('.stitcher');};
  $('.stitchcopy').onclick = () => { const s = stitchSession; act($('.stitchcopy'), 'copy', s.images.map(im => im.url), s.mode, s.blend, s.seams); };
  $('.stitchsave').onclick = () => { const s = stitchSession; act($('.stitchsave'), 'download', s.images.map(im => im.url), s.mode, s.blend, s.seams); };
  document.addEventListener('keydown', e => {
    if (!open) return;
    if (fallbackAnchor && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const anchor = fallbackAnchor; closeFallback(); anchor.focus(); return; }
    if (nativeMenu.active) { if (e.key === 'Escape' && !nativeMenu.hasDialog) { e.preventDefault(); e.stopPropagation(); nativeMenu.close(); } return; }
    const modal = !$('.settings').classList.contains('hidden') ? '.settings' : !$('.hidemanager').classList.contains('hidden') ? '.hidemanager' : !$('.videoviewer').classList.contains('hidden') ? '.videoviewer' : !$('.stitcher').classList.contains('hidden') ? '.stitcher' : !$('.viewer').classList.contains('hidden') ? '.viewer' : null;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (modal) closeModal(modal); else toggle(); }
    if (viewGroup && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); turn(viewGroup, e.key === 'ArrowLeft' ? -1 : 1); refreshViewer(); }
    if (modal && e.key === 'Tab') { const focusable = [...$(modal).querySelectorAll('button:not(:disabled),a[href],select,input')].filter(el => el.getClientRects().length); const first = focusable[0], last = focusable.at(-1); if (e.shiftKey && root.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && root.activeElement === last) { e.preventDefault(); first.focus(); } }
  }, true);
  // Only a navigation initiated by the gallery reopens it, in this tab and at the intended destination.
  try {
    const pending = JSON.parse(sessionStorage.getItem('xif-history-open') || 'null');
    sessionStorage.removeItem('xif-history-open');
    if (pending && pending.path === location.pathname && Date.now() - pending.time >= 0 && Date.now() - pending.time < 120000) {
      returnTarget = XIFNavigation.restore(pending.returnTo, location.origin); toggle();
    }
  } catch { /* A normal visit still starts with the launch button. */ }
  new XIFSettingsUI({root,open:openModal,close:closeModal,cloud:()=>message({action:'library-open',view:'drive'}).catch(e=>toast(e.message))});
  updateHistoryTabs();
})();
