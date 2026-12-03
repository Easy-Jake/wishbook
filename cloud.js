// Connects the pages to the family gift store. Nothing about any list lives in the page itself:
// it is all fetched with the family code that arrives in the shared link.
window.GC = (function () {
  'use strict';
  var BASE = 'https://hldskzgysovkdkayyvlj.supabase.co', PUB = 'sb_publishable_5HwI6oMgpNoYmnP1G55eqQ_KtWkAiCx';
  var realFetch = window.fetch.bind(window);
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  var qs = new URLSearchParams(location.search);
  if (qs.get('k')) {
    ls('gifts-k', qs.get('k')); qs.delete('k');
    var rest = qs.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : ''));
  }
  // a link ending in ?kid=Name opens straight into kid mode for that kid
  if (qs.get('kid')) {
    ls('gifts-kid', qs.get('kid').trim().slice(0, 40)); qs.delete('kid');
    var rest2 = qs.toString();
    history.replaceState(null, '', location.pathname + (rest2 ? '?' + rest2 : ''));
  }
  function key() { return ls('gifts-k') || ''; }
  function rpc(name, args) {
    return realFetch(BASE + '/rest/v1/rpc/' + name, {
      method: 'POST', headers: { apikey: PUB, Authorization: 'Bearer ' + PUB, 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ k: key() }, args || {})),
    }).then(function (r) { if (!r.ok) throw new Error('store ' + r.status); return r.json(); });
  }
  function kid() { return ls('gifts-kid') || ''; }
  function setKid(name) { ls('gifts-kid', String(name || '').trim().slice(0, 40)); }
  function who(ask) {
    if (kid()) return kid();
    var w = ls('gifts-who') || '';
    if (!w && ask) {
      w = (window.prompt('Who is picking? Type your first name, so the family can see who chose what.') || '').trim().slice(0, 40);
      if (w) ls('gifts-who', w);
    }
    return w;
  }
  function setWho() {
    var w = (window.prompt('Your first name:', ls('gifts-who') || '') || '').trim().slice(0, 40);
    if (w) ls('gifts-who', w);
    return ls('gifts-who') || '';
  }
  function locked(msg) {
    document.body.style.background = '#0b1a17';
    document.body.innerHTML = '<main style="max-width:560px;margin:0 auto;padding:60px 20px;font:18px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#f6eedd">' +
      '<h1 style="font-size:30px;margin:0 0 10px">The lights are off</h1><p id="lockMsg"></p>' +
      '<input id="lockPw" type="text" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="Family password" style="width:100%;font:inherit;padding:13px;border-radius:6px;border:0;background:#f7edd8;color:#2b1d14">' +
      '<button id="lockGo" type="button" style="margin-top:12px;width:100%;border:0;border-radius:6px;background:#d92b2b;color:#fff;font:inherit;font-weight:700;padding:14px">Turn them on</button></main>';
    document.getElementById('lockMsg').innerHTML = msg || 'This is a family page. Type the family password once and this phone remembers it.';
    function go() {
      var v = document.getElementById('lockPw').value.trim().toLowerCase();
      if (!v) return;
      ls('gifts-k', v);
      rpc('gifts_front').then(function (j) {
        if (j && j.ok) return location.reload();
        ls('gifts-k', ''); document.getElementById('lockMsg').textContent = 'That password did not work. Check the spelling and try again.';
      }).catch(function () { document.getElementById('lockMsg').textContent = 'Could not reach the gift store. Check the connection and try again.'; });
    }
    document.getElementById('lockGo').addEventListener('click', go);
    document.getElementById('lockPw').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  }
  function fake(obj) { return Promise.resolve({ ok: true, json: function () { return Promise.resolve(obj); } }); }

  // The list page was written to talk to a small server at api/picks and api/ask. Answer those here.
  var slug = '', known = {}, chain = Promise.resolve();
  function install(listSlug, kidMode) {
    slug = listSlug;
    window.fetch = function (url, opt) {
      var u = String(url), m = (opt && opt.method) || 'GET';
      if (kidMode && /(^|\/)api\/(picks|ask)$/.test(u)) return fake(m === 'GET' ? { picks: {}, qa: [] } : { ok: true });
      if (/(^|\/)api\/picks$/.test(u)) {
        if (m === 'GET') return rpc('gifts_picks', { l: slug }).then(function (j) { known = Object.assign({}, j.picks || {}); return fake({ picks: j.picks || {}, saved: j.saved }).then(function (x) { return x; }); });
        var want = (JSON.parse(opt.body).picks) || {}, changes = [];
        Object.keys(want).forEach(function (id) { if (!known[id]) changes.push({ id: id, on: true }); });
        Object.keys(known).forEach(function (id) { if (!want[id]) changes.push({ id: id, on: false }); });
        known = Object.assign({}, want);
        if (!changes.length) return fake({ ok: true });
        var name = who(true);
        chain = chain.then(function () { return rpc('gifts_pick', { l: slug, changes: changes, who: name }); });
        return chain.then(function (j) { return { ok: true, json: function () { return Promise.resolve(j); } }; });
      }
      if (/(^|\/)api\/ask$/.test(u)) {
        if (m === 'GET') return rpc('gifts_qa', { l: slug }).then(function (j) { return { ok: true, json: function () { return Promise.resolve({ qa: j.qa || [] }); } }; });
        var b = JSON.parse(opt.body);
        return rpc('gifts_ask', { l: slug, item: b.id, question: b.q, who: who(true) }).then(function (j) { return { ok: true, json: function () { return Promise.resolve(j); } }; });
      }
      return realFetch(url, opt);
    };
  }
  // a photo is shrunk on the phone before it is sent
  function shrink(file) {
    return new Promise(function (ok, no) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, 1500 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
        var q = 0.8, d = cv.toDataURL('image/jpeg', q);
        while (d.length > 1300000 && q > 0.35) { q -= 0.15; d = cv.toDataURL('image/jpeg', q); }
        d.length > 1300000 ? no(new Error('photo')) : ok(d);
      };
      img.onerror = function () { no(new Error('photo')); };
      img.src = u;
    });
  }
  return { rpc: rpc, key: key, who: who, setWho: setWho, locked: locked, install: install, shrink: shrink, kid: kid, setKid: setKid };
})();
