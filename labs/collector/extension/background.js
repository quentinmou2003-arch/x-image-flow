'use strict';
importScripts('shared.js', 'video-meta.js', 'seen-history.js', 'motion.js', 'offscreen-client.js', 'native-copy.js', 'bulk-plan.js', 'library-store.js', 'archive-presentation.js', 'archive-queue.js', 'drive-client.js', 'drive-sync.js', 'drive-browser.js');
const seenHistory=new XIFSeen.Store(chrome.storage.local);
const driveSync=new XIFDriveSync.DriveSync({store:XIFLibrary,chrome,prepare:XIFArchivePresentation.prepare,changed:type=>libraryChanged(type)});
const driveBrowser=new XIFDriveBrowser.DriveBrowser(driveSync);
const runDriveSync=()=>startup.then(()=>driveSync.pump()).catch(error=>console.error('云同步暂停：',error.message));
const archiveQueue=new XIFArchiveQueue({store:XIFLibrary,prepare:XIFArchivePresentation.prepare,changed:libraryChanged});
const runArchiveQueue=()=>startup.then(()=>archiveQueue.pump()).catch(error=>console.error('收图队列暂停：',error.message));
const startup=archiveQueue.ready.then(()=>XIFLibrary.repairPhotoURLs()).then(async ids=>{for(const id of ids)await archiveQueue.rebuild(id);});
chrome.alarms.onAlarm.addListener(alarm=>{if(alarm.name==='xif-archive-queue'){runArchiveQueue();runDriveSync();}});
chrome.alarms.create('xif-archive-queue',{periodInMinutes:1});
runArchiveQueue();
runDriveSync();
chrome.action.onClicked.addListener(async tab => {
  if (/^https:\/\/(x|twitter)\.com\//.test(tab.url || '')) {
    try { await chrome.tabs.sendMessage(tab.id, {type: 'toggle'}); } catch { await chrome.tabs.reload(tab.id); }
  } else await chrome.tabs.create({url: 'https://x.com/home'});
});
const pendingOriginalActions = new Set();
async function withOriginalPost(msg, sourceTab, task) {
  const post = XIF.status(msg.href);
  if (!post || post.id !== msg.id || !/^\d{1,30}$/.test(msg.id)) throw Error('无效的 X 原帖');
  const key = `${msg.action}:${msg.id}`;
  if (pendingOriginalActions.has(key)) throw Error('正在读取这条原帖，请稍候');
  pendingOriginalActions.add(key);
  let tab;
  let userActivated = false;
  const onActivated = event => { if (event.tabId === tab?.id) userActivated = true; };
  chrome.tabs.onActivated.addListener(onActivated);
  try {
    tab = await chrome.tabs.create({url: 'about:blank', active: false, windowId: sourceTab.windowId});
    await chrome.tabs.update(tab.id, {url: post.href});
    const send = (type, data = {}) => chrome.tabs.sendMessage(tab.id, {type, id: post.id, ...data}, {frameId: 0});
    async function waitFor(read) {
      for (let attempt = 0; attempt < 48; attempt++) {
        const value = await read();
        if (value) return value;
        if (!(await chrome.tabs.get(tab.id).catch(() => null))) throw Error('原帖已关闭，操作已停止');
        await new Promise(resolve => setTimeout(resolve, 250));
      }
      return null;
    }
    return await task(send, waitFor);
  } finally {
    try {
      if (tab && !userActivated) {
        const current = await chrome.tabs.get(tab.id).catch(() => null);
        if (current && !current.active && !current.pinned && !userActivated) await chrome.tabs.remove(tab.id).catch(() => {});
      }
    } finally {
      chrome.tabs.onActivated.removeListener(onActivated);
      pendingOriginalActions.delete(key);
    }
  }
}
async function actOnOriginalPost(msg, sourceTab) {
  if (!['like', 'bookmark'].includes(msg.kind) || typeof msg.desired !== 'boolean') throw Error('无效的 X 操作');
  return withOriginalPost(msg, sourceTab, async (send, waitFor) => {
    const data = {kind: msg.kind, desired: msg.desired};
    const ready = await waitFor(async () => (await send('native-ready', data).catch(() => null))?.ready);
    if (!ready) throw Error('X 原帖上的按钮没有加载，请打开原帖检查');
    // Only readiness is retried. A lost write response must never cause a second click.
    const result = await send('native-action', data).catch(() => { throw Error('X 操作结果未确认，请到原帖检查'); });
    if (result?.ok && result.state === msg.desired) return {ok: true, state: result.state};
    throw Error(result?.error || 'X 未确认操作成功，请到原帖检查');
  });
}
async function readOriginalVideo(msg, sourceTab) {
  if (!Number.isInteger(msg.order) || msg.order < 1 || msg.order > 8) throw Error('无效的视频序号');
  const poster = XIFVideo.posterURL(msg.poster);
  return withOriginalPost(msg, sourceTab, async (send, waitFor) => {
    const variants = await waitFor(async () => {
      const result = await send('native-video', {order: msg.order, poster}).catch(() => null);
      const sources = XIFVideo.variants(result?.variants);
      return sources.length ? sources : null;
    });
    return {ok: true, variants: variants || []};
  });
}
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.target !== 'worker') return;
  (async () => {
    const ownLibrary = sender.id === chrome.runtime.id && sender.url?.startsWith(chrome.runtime.getURL('library.html'));
    const xPage = sender.id === chrome.runtime.id && sender.tab && /^https:\/\/(x|twitter)\.com\//.test(sender.url || '');
    if (msg.action === 'tweet-action') {
      if (!xPage) throw Error('请在拾图中操作 X 推文');
      return actOnOriginalPost(msg, sender.tab);
    }
    if (msg.action === 'video-sources') {
      if (!xPage) throw Error('请在拾图中打开 X 视频');
      return readOriginalVideo(msg, sender.tab);
    }
    await startup;
    if(msg.action?.startsWith('seen-')){
      if(!xPage)throw Error('请在拾图设置中管理浏览去重');
      if(msg.action==='seen-status')return {ok:true,...await seenHistory.read()};
      if(msg.action==='seen-toggle')return seenHistory.toggle(msg.enabled);
      if(msg.action==='seen-clear')return seenHistory.clear();
      if(msg.action==='seen-mark'){if(!Number.isSafeInteger(msg.generation)||msg.generation<0)throw Error('浏览记录版本无效');const result=await seenHistory.mark(msg.keys,msg.generation);return {ok:true,count:result.count};}
      throw Error('浏览去重操作无效');
    }
    if(msg.action?.startsWith('drive-')){
      if(!ownLibrary)throw Error('请在本地库连接和管理云盘');
      if(msg.action==='drive-status')return {ok:true,...await driveSync.status()};
      if(msg.action==='drive-connect'){const result=await driveSync.connect();runDriveSync();return {ok:true,...result};}
      if(msg.action==='drive-disconnect'){driveBrowser.clear();return driveSync.disconnect();}
      if(msg.action==='drive-browse')return driveBrowser.list(msg.folder,msg.pageToken);
      if(msg.action==='drive-preview')return driveBrowser.converted(msg.id,true,msg.large===true);
      if(msg.action==='drive-image-copy')return driveBrowser.converted(msg.id);
      if(msg.action==='drive-copy-prepare')return driveBrowser.prepare(sender.tab.id,msg.ids);
      if(msg.action==='drive-folder-create')return driveBrowser.create(msg.name);
      if(msg.action==='drive-folder-rules')return driveBrowser.rules();
      if(msg.action==='drive-rule-save')return driveBrowser.saveRule(msg.folder,msg.text,msg.priority);
      if(msg.action==='drive-categorize')return driveBrowser.categorize(msg.ids,msg.folder);
      if(msg.action==='drive-retry'){if(typeof msg.id!=='string'||msg.id.length>400)throw Error('任务编号无效');await driveSync.retry(msg.id);runDriveSync();return {ok:true};}
      throw Error('云盘操作无效');
    }
    if (msg.action?.startsWith('library-')) {
      if (!ownLibrary && !xPage) throw Error('收藏库不支持此页面');
      if (msg.action === 'library-open') { await chrome.tabs.create({url: chrome.runtime.getURL('library.html') + (msg.view==='drive'?'#drive-setup':msg.id ? '#' + encodeURIComponent(msg.id) : '')}); return {ok:true}; }
      if (msg.action === 'library-status') return {ok:true,...await XIFLibrary.summary()};
      if (msg.action === 'library-queue-status') return {ok:true,jobs:(await archiveQueue.list()).filter(j=>j.state!=='saved')};
      if (msg.action === 'library-enqueue') { const job=await archiveQueue.add(msg.entry); runArchiveQueue(); return {ok:true,id:job.id,state:job.state}; }
      if (msg.action === 'library-queue-retry') { if(!/^\d{1,30}$/.test(msg.id))throw Error('队列编号无效');await archiveQueue.retry(msg.id);runArchiveQueue();return {ok:true}; }
      if (msg.action === 'library-presentation' && ownLibrary) {await XIFLibrary.edit(msg.id,{archiveChoice:msg.choice});await archiveQueue.rebuild(msg.id);runArchiveQueue();return {ok:true};}
      if (msg.action === 'library-save') { const entry=await XIFLibrary.save(msg.entry); await libraryChanged('library-change',entry.id); return {ok:true,id:entry.id}; }
      if (msg.action === 'library-progress') { if(!Array.isArray(msg.urls)||msg.urls.length>80)throw Error('复制记录无效');await XIFLibrary.progress(msg.urls);await libraryChanged();return {ok:true}; }
      if (msg.action === 'library-edit' && ownLibrary) { await XIFLibrary.edit(msg.id,msg.patch||{}); await libraryChanged('library-change',msg.id);return {ok:true}; }
      if (msg.action === 'library-delete' && ownLibrary) { await XIFLibrary.remove(msg.id); await libraryChanged();return {ok:true}; }
      if (msg.action === 'library-local-prepare' && ownLibrary) {
        const entry=await XIFLibrary.read('entries',msg.id);if(!entry)throw Error('收藏不存在');
        const photos=msg.display&&XIFArchivePresentation.valid(entry)?entry.presentation.photos:entry.photos;
        return XIFNativeCopy.prepare(sender.tab.id,photos.map(p=>p.hash),undefined,false,async i=>{
          const asset=await XIFLibrary.read('assets',photos[i].hash);if(!asset)throw Error('原图文件缺失');
          const bytes=new Uint8Array(await asset.blob.arrayBuffer()),parts=[];
          for(let offset=0;offset<bytes.length;offset+=32768)parts.push(String.fromCharCode(...bytes.subarray(offset,offset+32768)));
          return XIFOffscreen.request({action:'local-copy',data:'data:'+asset.mime+';base64,'+btoa(parts.join(''))});
        });
      }
      throw Error('收藏库操作无效');
    }
    if (ownLibrary && ['helper-check','batch-commit','batch-abort'].includes(msg.action)) {
      if(msg.action==='helper-check')return XIFNativeCopy.check();
      if(msg.action==='batch-commit')return XIFNativeCopy.commit(sender.tab.id,msg.jobId);
      return XIFNativeCopy.abort(sender.tab.id,msg.jobId);
    }
    if (!sender.tab || !/^https:\/\/(x|twitter)\.com\//.test(sender.url || '')) throw Error('不支持的页面');
    if (msg.action === 'connection-check') return {ok: true};
    if (msg.action === 'helper-check') return XIFNativeCopy.check();
    if(msg.action==='bulk-prepare'){
      const items=XIFBulkPlan.validate(msg.items || (Array.isArray(msg.urls)?msg.urls.map(url=>({urls:[url]})):null));
      return XIFNativeCopy.prepare(sender.tab.id,items.map(item=>item.urls[0]),undefined,false,i=>XIFOffscreen.request({action:'copy',...items[i]}),false,items.map(item=>item.name));
    }
    if (msg.action === 'batch-commit') return XIFNativeCopy.commit(sender.tab.id, msg.jobId);
    if (msg.action === 'batch-abort') return XIFNativeCopy.abort(sender.tab.id, msg.jobId);
    if (msg.action === 'gif-prepare') return XIFNativeCopy.prepareGIF(sender.tab.id, XIFMotion.url(msg.url));
    if (msg.action === 'batch-prepare') {
      if (!Array.isArray(msg.urls) || msg.urls.length < 2 || msg.urls.length > 8) throw Error('整组图片数量无效');
      const urls = msg.urls.map(url => XIF.mediaURL(url));
      if (msg.mode !== undefined && !['horizontal', 'vertical', 'grid', 'grid3x2', 'grid2x3'].includes(msg.mode)) throw Error('拼接布局无效');
      if(msg.names!==undefined&&(!Array.isArray(msg.names)||msg.names.length!==(msg.mode?1:urls.length)||msg.names.some(n=>typeof n!=='string'||n.length>1000)))throw Error('文件名无效');
      return XIFNativeCopy.prepare(sender.tab.id, urls, msg.mode, msg.blend,undefined,false,msg.names?.map(n=>XIF.filenamePart(n)));
    }
    if (!['copy', 'download', 'preview', 'analyze', 'prefetch'].includes(msg.action)) throw Error('未知操作');
    const values = msg.urls || [msg.url];
    if (!Array.isArray(values) || values.length < 1 || values.length > 8) throw Error('图片数量无效');
    const urls = values.map(url => XIF.mediaURL(url));
    if (urls.length > 1 && ['copy', 'download', 'preview'].includes(msg.action) && !['horizontal', 'vertical', 'grid', 'grid3x2', 'grid2x3'].includes(msg.mode)) throw Error('拼接布局无效');
    const result = await XIFOffscreen.request({action: msg.action, urls, mode: msg.mode, blend: msg.blend, seams: msg.seams});
    if (!result?.ok) throw Error(result?.error || '图片处理失败');
    if (msg.action === 'download') {
      const base = typeof msg.name==='string'&&msg.name.length<=1000?XIF.filenamePart(msg.name) : urls.length > 1 ? `stitch-${Date.now()}` : new URL(urls[0]).pathname.split('/').pop().replace(/[^a-zA-Z0-9_-]/g, '_');
      try { await chrome.downloads.download({url: result.url, filename: `X-Images/${base}.png`, saveAs: true}); }
      finally { setTimeout(() => chrome.runtime.sendMessage({target: 'offscreen', action: 'revoke', url: result.url}).catch(() => {}), 60000); }
      return {ok: true, width: result.width, height: result.height};
    }
    return result;
  })().then(reply, error => reply({ok: false, error: error.message})); return true;
});

async function libraryChanged(type='library-change',id){await chrome.storage.local.set({collectorRevision:{type,nonce:crypto.randomUUID()}});if(id){await driveSync.enqueue(id);runDriveSync();}}
