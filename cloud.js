// Connects the pages to the family gift store. Nothing about any list lives in the page itself:
// it is all fetched with the family code that arrives in the shared link.
window.GC = (function () {
  'use strict';
  var BASE = 'https://hldskzgysovkdkayyvlj.supabase.co', PUB = 'sb_publishable_5HwI6oMgpNoYmnP1G55eqQ_KtWkAiCx';
  // which wish book this is: the build changes these two for the second, separate one
  var PRE = 'gifts_', LSP = '';
  var realFetch = window.fetch.bind(window);
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(LSP + k); localStorage.setItem(LSP + k, v); } catch (e) {} return null; }
  var qs = new URLSearchParams(location.search);
  if (qs.get('k')) {
    ls('gifts-k', qs.get('k').trim().toLowerCase()); ls('gifts-me', ''); ls('gifts-kid', ''); ls('gifts-info', ''); ls('gifts-switch', ''); qs.delete('k');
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
    return realFetch(BASE + '/rest/v1/rpc/' + name.replace(/^gifts_/, PRE), {
      method: 'POST', headers: { apikey: PUB, Authorization: 'Bearer ' + PUB, 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ k: key() }, args || {})),
    }).then(function (r) { if (!r.ok) throw new Error('store ' + r.status); return r.json(); });
  }
  function kid() { return ls('gifts-kid') || ''; }
  function setKid(name) { ls('gifts-kid', String(name || '').trim().slice(0, 40)); }
  // Who is using this phone. A grown-up is always one of the names on the family list, chosen by tapping
  // after the password, never typed, so each person exists once. Changing person takes the password again.
  function who() { return kid() || ls('gifts-me') || ''; }
  function switching() { return ls('gifts-switch') === '1'; }
  function signedIn() { return !!key() && !!who() && !switching(); }
  function switchPerson() { ls('gifts-switch', '1'); location.href = './'; }
  var BTN = 'display:block;width:100%;font:inherit;font-weight:700;padding:16px 10px;border-radius:8px;cursor:pointer;';
  function screen(title) {
    document.body.style.background = '#0b1a17';
    document.body.innerHTML = '<main style="max-width:560px;margin:0 auto;padding:54px 20px 60px;font:18px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#f6eedd">' +
      '<h1 id="siT" style="font-size:30px;margin:0 0 10px"></h1><p id="siMsg" style="margin:0 0 16px"></p><div id="siBox"></div></main>';
    document.getElementById('siT').textContent = title;
    return { msg: document.getElementById('siMsg'), box: document.getElementById('siBox') };
  }
  function mk(tag, style, text) { var n = document.createElement(tag); if (style) n.style.cssText = style; if (text != null) n.textContent = text; return n; }
  function field(box, placeholder) {
    var i = mk('input', 'width:100%;font:inherit;padding:13px;border-radius:6px;border:0;background:#f7edd8;color:#2b1d14');
    i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; i.placeholder = placeholder; i.maxLength = 30; box.appendChild(i); return i;
  }
  function redBtn(box, text) { var b = mk('button', BTN + 'margin-top:12px;border:0;background:#d92b2b;color:#fff', text); b.type = 'button'; box.appendChild(b); return b; }
  function plainBtn(box, text) { var b = mk('button', BTN + 'margin-top:12px;border:2px solid #2c4d43;background:transparent;color:#a9b8ad;font-weight:400', text); b.type = 'button'; box.appendChild(b); return b; }

  // What the store said about the person signed in on this phone (their own password names them).
  function info() { try { return JSON.parse(ls('gifts-info') || 'null'); } catch (e) { return null; } }
  function remember(j) {
    var isKid = j.kind === 'kid';
    ls('gifts-me', isKid ? '' : j.name); ls('gifts-kid', isKid ? j.name : '');
    ls('gifts-info', JSON.stringify({ name: j.name, kind: j.kind, bagman: !!j.bagman, master: !!j.master, prices: !!j.prices, all: !!j.all }));
  }
  // the password screen: the first time on a phone, and again whenever someone else wants to use it.
  // Each person has their own Christmas password, and the password is what says who they are.
  function locked(msg) {
    var sw = switching() && !!key();
    var s = screen(sw ? 'Switch person' : 'The lights are off');
    s.msg.innerHTML = msg || (sw ? 'Type the Christmas password of whoever is using this phone now.' : 'This is a family page. Type your own Christmas password once and this phone remembers you.');
    var pw = field(s.box, 'Your Christmas password'); pw.autocapitalize = 'none'; pw.maxLength = 80;
    var goBtn = redBtn(s.box, sw ? 'Continue' : 'Turn them on');
    if (sw) plainBtn(s.box, 'Cancel, stay as ' + (who() || 'I am')).addEventListener('click', function () { ls('gifts-switch', ''); location.reload(); });
    function go() {
      var v = pw.value.trim().toLowerCase();
      if (!v) return;
      rpc('gifts_signin', { k: v }).then(function (j) {
        if (!j || !j.ok) { s.msg.textContent = j && j.why === 'wait' ? 'Too many wrong tries from here. Wait ten minutes, then try again.' : 'That password did not work. Check the spelling and try again.'; return; }
        var wasSwitch = switching();
        ls('gifts-k', v);
        if (j.name) { ls('gifts-switch', ''); remember(j); return location.reload(); }
        // the old shared family password, while it is still in use: it does not say who you are, so ask
        ls('gifts-info', '');
        if (wasSwitch) { ls('gifts-switch', ''); ls('gifts-me', ''); ls('gifts-kid', ''); }
        if (who()) return location.reload();
        picker();
      }).catch(function () { s.msg.textContent = 'Could not reach the gift store. Check the connection and try again.'; });
    }
    goBtn.addEventListener('click', go);
    pw.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  }
  function finish(name, isKid) { ls('gifts-me', isKid ? '' : name); ls('gifts-kid', isKid ? name : ''); location.reload(); }
  // typing a name happens only for someone new; a spelling of someone already on the list comes back as that person
  function addPerson(s, kind, input, btn) {
    var n = input.value.trim();
    if (!n) return;
    btn.disabled = true;
    rpc('gifts_person_add', { name: n, kind: kind }).then(function (j) {
      btn.disabled = false;
      if (j && j.ok) return finish(j.name, j.kind === 'kid');
      s.msg.textContent = j && j.why === 'bad' ? 'Use a first name, letters only.' : j && j.why === 'full' ? 'The list of people is full.' : 'That did not save. Try again.';
    }).catch(function () { btn.disabled = false; s.msg.textContent = 'Could not reach the gift store. Check the connection and try again.'; });
  }
  function grid(box) { var g = mk('div', 'display:grid;grid-template-columns:1fr 1fr;gap:10px'); box.appendChild(g); return g; }
  function nameBtn(g, text, style, fn) { var b = mk('button', BTN + 'font-size:20px;' + style, text); b.type = 'button'; b.addEventListener('click', fn); g.appendChild(b); return b; }
  function picker(people) {
    if (!people) {
      return rpc('gifts_people').then(function (j) {
        if (!j || !j.ok) { ls('gifts-k', ''); return locked('That password did not work. Type it again.'); }
        picker(j.people);
      }).catch(function () { screen('Who are you?').msg.textContent = 'Could not reach the gift store. Check the connection and try again.'; });
    }
    // two made-up people left from a test on 7 Dec (they have no password); kept off the buttons until they are removed
    people = people.filter(function (p) { return !/^Zz(owner|giver)$/.test(p.name); });
    var s = screen('Who are you?');
    s.msg.textContent = 'Tap your name. Everything you pick is saved under it, so the family can see who chose what.';
    var g = grid(s.box);
    people.filter(function (p) { return p.kind !== 'kid'; }).forEach(function (p) {
      nameBtn(g, p.name, 'border:0;background:#f7edd8;color:#2b1d14', function () { finish(p.name, false); });
    });
    nameBtn(g, 'Kid mode', 'border:0;background:#f2c318;color:#2b1d14', function () { kidPicker(people); });
    nameBtn(g, '+ New user', 'border:2px dashed #2c4d43;background:transparent;color:#f6eedd', function () {
      var t = screen('New user');
      t.msg.textContent = 'Type your first name once. After this it is a button on the list, for every phone.';
      var i = field(t.box, 'First name'), b = redBtn(t.box, 'Add me');
      b.addEventListener('click', function () { addPerson(t, 'grownup', i, b); });
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') addPerson(t, 'grownup', i, b); });
      plainBtn(t.box, '‹ Back to the names').addEventListener('click', function () { picker(people); });
      i.focus();
    });
  }
  function kidPicker(people) {
    var s = screen('Kid mode');
    s.msg.textContent = 'Kid mode hides every price and everything anyone has picked, and lets a kid heart what they would love. It stays on until a grown-up types their password.';
    var kids = people.filter(function (p) { return p.kind === 'kid'; });
    if (kids.length) {
      var g = grid(s.box);
      kids.forEach(function (p) { nameBtn(g, p.name, 'border:0;background:#f2c318;color:#2b1d14', function () { finish(p.name, true); }); });
      s.box.appendChild(mk('p', 'margin:18px 0 8px;color:#a9b8ad;font-size:15px', 'Or a kid who is not here yet:'));
    }
    var i = field(s.box, 'The kid’s first name'), b = redBtn(s.box, 'Start kid mode');
    b.addEventListener('click', function () { addPerson(s, 'kid', i, b); });
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') addPerson(s, 'kid', i, b); });
    plainBtn(s.box, '‹ Back to the names').addEventListener('click', function () { picker(people); });
  }
  // every page calls this when nobody is signed in on this phone
  function gate(msg) {
    if (!key() || switching()) return locked(msg);
    // a password is on this phone but nobody is named yet (an invite link was just opened): ask the store who it belongs to
    return rpc('gifts_signin').then(function (j) {
      if (!j || !j.ok) { ls('gifts-k', ''); return locked(j && j.why === 'wait' ? 'Too many wrong tries from here. Wait ten minutes, then try again.' : 'That link or password did not work. Type your Christmas password.'); }
      if (j.name) { remember(j); return location.reload(); }
      picker();
    }).catch(function () { screen('The lights are off').msg.textContent = 'Could not reach the gift store. Check the connection and try again.'; });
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
        var name = who();
        chain = chain.then(function () { return rpc('gifts_pick', { l: slug, changes: changes, who: name }); });
        return chain.then(function (j) { return { ok: true, json: function () { return Promise.resolve(j); } }; });
      }
      if (/(^|\/)api\/ask$/.test(u)) {
        if (m === 'GET') return rpc('gifts_qa', { l: slug }).then(function (j) { return { ok: true, json: function () { return Promise.resolve({ qa: j.qa || [] }); } }; });
        var b = JSON.parse(opt.body);
        return rpc('gifts_ask', { l: slug, item: b.id, question: b.q, who: who() }).then(function (j) { return { ok: true, json: function () { return Promise.resolve(j); } }; });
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
  return { site: LSP, rpc: rpc, key: key, who: who, info: info, remember: remember, signedIn: signedIn, gate: gate, switchPerson: switchPerson, locked: locked, install: install, shrink: shrink, kid: kid, setKid: setKid };
})();
