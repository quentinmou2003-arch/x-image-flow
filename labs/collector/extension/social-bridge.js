/* The page owns its login. Credentials stay in this closure, never in messages or storage.
   Learn only the four native social mutations, then send explicitly requested writes to X. */
(() => {
  'use strict';
  const api = globalThis.XIFSocial; if (!api || window.__xifSocialBridge) return; window.__xifSocialBridge = true;
  const originalFetch = window.fetch, originalOpen = XMLHttpRequest.prototype.open,
    originalHeader = XMLHttpRequest.prototype.setRequestHeader, originalSend = XMLHttpRequest.prototype.send;
  const templates = new Map(), tracked = new WeakMap(), busy = new Set();
  // Public operation IDs from fa0311/twitter-openapi src/config/placeholder.json.
  // No remote config, account information or executable code.
  const defaults = new Map([
    ['FavoriteTweet', 'lI07N6Otwv1PhnEgXILM7A'],
    ['UnfavoriteTweet', 'ZYKSe-w7KEslx3JhSIk5LA']
  ]);
  const rejected = new Set();
  function initialLike(op, host) {
    if (location.origin !== 'https://x.com' || !defaults.has(op) || rejected.has(op)) return null;
    if (!sessions.has(host)) return null;
    return api.template({path:'/i/api/graphql/' + defaults.get(op) + '/' + op,
      extraVariables: op === 'UnfavoriteTweet' ? {dark_request:false} : {}});
  }
  const apiHost = 'https://api.x.com';
  const remoteTemplates = new Map(), sessions = new Map();
  const allowedHeaders = ['authorization', 'x-csrf-token', 'x-twitter-auth-type', 'x-twitter-active-user', 'x-twitter-client-language'];
  const emit = value => window.postMessage(value, location.origin);
  function transport(url) {
    try {
      const u = new URL(url, location.href);
      if (u.origin === location.origin && /^\/i\/api\/(graphql\/|2\/)/.test(u.pathname)) return location.origin;
      if (location.origin === 'https://x.com' && u.origin === apiHost && u.pathname.startsWith('/graphql/')) return apiHost;
    } catch {}
  }
  function capture(url, body, host) {
    const path = host === apiHost ? '/i/api' + new URL(url, location.href).pathname : url;
    const value = api.capture(path, body, location.origin);
    return value && {...value, host};
  }
  function remember(headers, host) {
    const filtered = {};
    for (const key of allowedHeaders) { const val = headers.get(key); if (val) filtered[key] = val; }
    if (filtered.authorization && filtered['x-csrf-token']) sessions.set(host, filtered);
  }
  function track(captured) {
    const op = api.operations[captured.template.operation];
    const info = {id: captured.id, kind: op.kind, state: op.state};
    emit({channel:'xif-native-progress', ...info, phase:'pending'});
    return json => {
      const ok = api.confirmed(json, captured.template.operation);
      if (ok) learned(captured, json);
      emit({channel:'xif-native-progress', ...info, phase:ok ? 'confirmed' : 'failed'});
    };
  }
  function learned(captured, json) {
    if (!captured || !api.confirmed(json, captured.template.operation)) return;
    if (captured.host === apiHost) remoteTemplates.set(captured.template.operation, captured.template);
    else {
      templates.set(captured.template.operation, captured.template);
      emit({channel: 'xif-social-template', template: captured.template});
    }
    const op = api.operations[captured.template.operation];
    emit({channel: 'xif-social-state', id: captured.id, kind: op.kind, state: op.state});
  }
  async function observeFetch(input, init, response) {
    const url = typeof input === 'string' || input instanceof URL ? String(input) : input?.url;
    const host = transport(url); if (!host) return;
    const headers = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init?.headers).forEach((value, key) => headers.set(key, value)); remember(headers, host);
    const method = String(init?.method || input?.method || 'GET').toUpperCase(); if (method !== 'POST') return;
    let body = init?.body;
    if (body == null && input instanceof Request) { try { body = await input.clone().text(); } catch { return; } }
    if (typeof body !== 'string' || body.length > 100000) return;
    const captured = capture(url, body, host); if (!captured) return;
    const finish = track(captured);
    let json;
    try {
      const r = await response;
      if (r.ok) json = await r.clone().json();
    } catch { /* X handles its own request errors. */ }
    finish(json);
  }
  window.fetch = function(input, init) {
    // Clone a Request before fetch consumes its body.
    let observed = input; try { if (input instanceof Request) observed = input.clone(); } catch {}
    const result = Reflect.apply(originalFetch, this, [input, init]);
    observeFetch(observed, init, result).catch(() => {}); return result;
  };
  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    tracked.set(this, {method: String(method).toUpperCase(), url, headers: new Headers()});
    return Reflect.apply(originalOpen, this, [method, url, ...rest]);
  };
  XMLHttpRequest.prototype.setRequestHeader = function(key, value) {
    const info = tracked.get(this); if (info) info.headers.set(key, value);
    return Reflect.apply(originalHeader, this, [key, value]);
  };
  XMLHttpRequest.prototype.send = function(body) {
    const info = tracked.get(this);
    const host = info && transport(info.url);
    if (host) {
      remember(info.headers, host);
      const captured = info.method === 'POST' && typeof body === 'string' && body.length <= 100000 ? capture(info.url, body, host) : null;
      if (captured) {
        const finish = track(captured);
        this.addEventListener('loadend', () => {
          let json;
          try {
            if (this.status >= 200 && this.status < 300) json = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
          } catch {}
          finish(json);
        }, {once:true});
      }
    }
    return Reflect.apply(originalSend, this, [body]);
  };
  async function write(msg) {
    const op = api.operation(msg.kind, msg.desired);
    // Prefer learned operations. Never move credentials between hosts.
    const remote = sessions.has(apiHost) && (remoteTemplates.has(op) || !sessions.has(location.origin));
    const t = (remote ? remoteTemplates : templates).get(op) ||
      initialLike(op, remote ? apiHost : location.origin);
    const auth = sessions.get(remote ? apiHost : location.origin) || {};
    if (!op || !/^\d{1,30}$/.test(msg.id)) return {ok: false, error: '无效的 X 操作参数'};
    if (!t) { const label = msg.kind === 'like' ? (msg.desired ? '点赞' : '取消点赞') : (msg.desired ? '添加书签' : '取消书签'); return {ok: false, unavailable: true, error: `请返回 X 正常${label}一次，插件会自动学习此接口`}; }
    if (!auth.authorization || !auth['x-csrf-token']) return {ok: false, unavailable: true, error: '当前页面的点赞或书签接口暂不可用，请到原推文查看'};
    const key = msg.id + ':' + msg.kind; if (busy.has(key)) return {ok: false, error: '这条推文正在同步，请稍等'};
    busy.add(key);
    try {
      const headers = {...auth, 'content-type': 'application/json'};
      const csrf = !remote && document.cookie.split(';').map(s => s.trim()).find(s => s.startsWith('ct0='))?.slice(4);
      if (csrf) headers['x-csrf-token'] = decodeURIComponent(csrf);
      const endpoint = remote ? apiHost + t.path.slice('/i/api'.length) : t.path;
      const response = await Reflect.apply(originalFetch, window, [endpoint, {method: 'POST', redirect:'error', credentials: remote ? 'include' : 'same-origin', headers, body: JSON.stringify(api.body(t, msg.id)), signal: AbortSignal.timeout(12000)}]);
      if (!response.ok) {
        if ([400, 404].includes(response.status)) {
          rejected.add(op);
          if (remote) remoteTemplates.delete(op);
          else { templates.delete(op); emit({channel: 'xif-social-forget', operation: op}); }
        }
        return {ok: false, error: response.status === 429 ? 'X 请求过于频繁，请稍后再试' : [401, 403].includes(response.status) ? 'X 拒绝了请求，请返回 X 检查登录状态并正常操作一次' : `X 接口请求失败 (${response.status})，请返回 X 操作`};
      }
      let json; try { json = await response.json(); } catch { return {ok: false, error: 'X 返回结果无法确认，请到原推文检查状态'}; }
      if (!api.confirmed(json, op)) return {ok: false, error: 'X 未确认操作成功，请到原推文检查状态'};
      const result = {ok: true, state: msg.desired};
      emit({channel: 'xif-social-state', id: msg.id, kind: msg.kind, state: msg.desired}); return result;
    } catch { return {ok: false, error: 'X 请求未能完成，请到原推文确认状态后再试'}; }
    finally { busy.delete(key); }
  }
  window.addEventListener('message', event => {
    const msg = event.data; if (event.source !== window || event.origin !== location.origin || !msg) return;
    if (msg.channel === 'xif-social-init') {
      for (const value of Array.isArray(msg.templates) ? msg.templates.slice(0, 4) : []) { const t = api.template(value); if (t && !templates.has(t.operation)) templates.set(t.operation, t); }
      for (const t of templates.values()) emit({channel: 'xif-social-template', template: t});
    }
    if (msg.channel === 'xif-social-write' && typeof msg.requestId === 'string' && msg.requestId.length < 100) {
      write(msg).then(result => emit({channel: 'xif-social-reply', requestId: msg.requestId, result}));
    }
  });
})();
