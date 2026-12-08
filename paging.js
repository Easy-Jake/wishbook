// Getting around a list: a row of plain category words across the top that scrolls sideways and stays on screen,
// a menu button beside it, and one category on screen at a time instead of one endless scroll.
// A list may group its sections into a few broad categories (data.groups: [{ name, sections: [...] }]).
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = [
    '.topbtns { display: flex; gap: 10px; flex-wrap: wrap; margin: 12px 0 10px; }',
    '.tb { font: inherit; font-size: 17px; font-weight: 700; padding: 12px 18px; border-radius: 6px; border: 2px solid #f2c318; color: #f2c318; background: transparent; text-decoration: none; cursor: pointer; }',
    '.tb.add { background: #d92b2b; border-color: #d92b2b; color: #fff; }',
    '.off { display: none !important; }',
    '.pgnav { display: none; gap: 10px; margin: 24px 0 6px; }',
    '.paged .pgnav { display: flex; }',
    '.pgnav button, .pgnav a { flex: 1; font: inherit; font-size: 16px; font-weight: 700; padding: 14px 10px; border-radius: 6px; border: 2px solid #2c4d43; background: #12261f; color: #f6eedd; cursor: pointer; text-align: center; text-decoration: none; }',
    '.pgnav .nx { background: #1f9a4c; border-color: #1f9a4c; color: #fff; }',
    // the header: menu button, then the category words
    '.catbar { position: sticky; top: 0; z-index: 25; display: flex; align-items: stretch; background: #0b1a17; border-bottom: 1px solid #1c3a2c; margin: 0 -4px; }',
    '.catbar .burger { flex: 0 0 auto; font: inherit; font-size: 24px; line-height: 1; padding: 12px 14px; border: 0; background: transparent; color: #f6eedd; cursor: pointer; }',
    '.catbar .words { flex: 1; min-width: 0; display: flex; gap: 4px; overflow-x: auto; white-space: nowrap; -webkit-overflow-scrolling: touch; scrollbar-width: none; }',
    '.catbar .words::-webkit-scrollbar { display: none; }',
    '.catbar .words a { flex: 0 0 auto; padding: 15px 11px 12px; font-size: 17px; color: #cfd8cf; text-decoration: none; border-bottom: 3px solid transparent; cursor: pointer; }',
    '.catbar .words a.on { color: #f2c318; font-weight: 700; border-bottom-color: #f2c318; }',
    '.hasbar #chips { display: none !important; }',
    '.catmenu { position: fixed; inset: 0; z-index: 60; overflow: auto; background: #0b1a17; padding: 14px 18px 50px; }',
    '.catmenu button { display: block; width: 100%; text-align: left; font: inherit; font-size: 19px; font-weight: 700; padding: 14px 4px; border: 0; border-bottom: 1px solid #1c3a2c; background: transparent; color: #f6eedd; cursor: pointer; }',
    '.catmenu button.on { color: #f2c318; }',
    '.catmenu button.sub { font-size: 16px; font-weight: 400; padding: 9px 4px 9px 22px; color: #a9b8ad; border-bottom: 0; }',
    '.catmenu button.x { font-size: 26px; text-align: right; border-bottom: 0; padding: 6px 4px; }',
    '.catmenu button small { font-weight: 400; color: #a9b8ad; margin-left: 8px; font-size: 14px; }',
    '.catmenu .gap { height: 14px; }',
  ].join('\n');
  document.head.appendChild(st);

  // ---- top buttons: back to all lists, and straight to the add box
  var back = document.querySelector('header.top a[href="./"]'), add = document.getElementById('addmore');
  function toAdd() {
    if (!add) return;
    add.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { var t = document.getElementById('amLinks'); if (t) t.focus({ preventScroll: true }); }, 500);
  }
  if (back) {
    var row = document.createElement('div'); row.className = 'topbtns';
    var b = document.createElement('a'); b.className = 'tb'; b.href = './'; b.textContent = '‹ All lists';
    row.appendChild(b);
    if (add) { var a = document.createElement('button'); a.type = 'button'; a.className = 'tb add'; a.textContent = '+ Add to this list'; a.addEventListener('click', toAdd); row.appendChild(a); }
    var p = back.parentNode; p.parentNode.replaceChild(row, p);
  }

  // ---- the categories
  var main = document.getElementById('main'), chips = document.getElementById('chips'), filter = document.getElementById('filterChip');
  if (!main || !chips) return;
  var secs = [].slice.call(main.children).filter(function (n) { return n.tagName === 'SECTION'; });
  if (!secs.length) return;
  // pages: one per broad category when the list has them, otherwise one per section
  var pages = [], used = {}, G = (window.GIFTS && Array.isArray(window.GIFTS.groups)) ? window.GIFTS.groups : null;
  if (G) G.forEach(function (g) {
    var idx = [];
    secs.forEach(function (s, i) { if (!used[i] && (g.sections || []).indexOf(s.dataset.section) >= 0) { idx.push(i); used[i] = 1; } });
    if (idx.length) pages.push({ name: String(g.name || ''), idx: idx });
  });
  secs.forEach(function (s, i) { if (!used[i]) pages.push({ name: s.dataset.section, idx: [i] }); });
  var cur = 0, all = false;
  function filtering() { return filter && filter.classList.contains('on'); }
  function canFilter() { return filter && getComputedStyle(filter).display !== 'none'; }
  function things(pg) { var n = 0; pg.idx.forEach(function (i) { n += secs[i].querySelectorAll('.card').length; }); return n; }

  var bar = document.createElement('div'); bar.className = 'catbar';
  var burger = document.createElement('button'); burger.type = 'button'; burger.className = 'burger'; burger.textContent = '☰'; burger.setAttribute('aria-label', 'Menu');
  var words = document.createElement('div'); words.className = 'words';
  bar.appendChild(burger); bar.appendChild(words);
  var wordLinks = pages.map(function (pg, i) {
    var w = document.createElement('a'); w.textContent = pg.name; w.href = '#';
    w.addEventListener('click', function (e) { e.preventDefault(); go(i); });
    words.appendChild(w); return w;
  });
  if (pages.length < 2) words.style.visibility = 'hidden';
  main.parentNode.insertBefore(bar, main);
  document.body.classList.add('hasbar');
  var slugKey = 'gifts-cat-' + (window.GIFT_SLUG || '');

  function show() {
    var f = filtering(), paged = !all && !f && pages.length > 1;
    secs.forEach(function (s, i) { s.classList.toggle('off', paged && pages[cur].idx.indexOf(i) < 0); });
    wordLinks.forEach(function (w, i) { w.classList.toggle('on', paged && i === cur); });
    main.classList.toggle('paged', paged);
    try { sessionStorage.setItem(slugKey, all ? 'all' : String(cur)); } catch (e) {}
  }
  function go(i, sec) {
    if (filtering()) filter.click();
    all = false; cur = Math.max(0, Math.min(pages.length - 1, i));
    show();
    if (sec != null && secs[sec]) {
      // pictures above it are still arriving and push it down, so go to it again once they have settled
      var el = secs[sec], to = function () { window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - bar.offsetHeight - 6); };
      to(); setTimeout(to, 350); setTimeout(to, 1100);
    }
    else { var top = Math.max(0, main.getBoundingClientRect().top + window.scrollY - bar.offsetHeight); if (window.scrollY > top) window.scrollTo(0, top); }
    var w = wordLinks[cur]; if (w) words.scrollTo({ left: Math.max(0, w.offsetLeft - words.offsetLeft - 30), behavior: 'smooth' });
  }
  function everything() { if (filtering()) filter.click(); all = true; show(); window.scrollTo(0, Math.max(0, main.getBoundingClientRect().top + window.scrollY - bar.offsetHeight)); }

  // forward and back at the bottom of each category
  pages.forEach(function (pg, i) {
    if (pages.length < 2) return;
    var last = secs[pg.idx[pg.idx.length - 1]], nav = document.createElement('div'); nav.className = 'pgnav';
    if (i > 0) { var pv = document.createElement('button'); pv.type = 'button'; pv.textContent = '‹ ' + pages[i - 1].name; pv.addEventListener('click', function () { go(i - 1); }); nav.appendChild(pv); }
    if (i < pages.length - 1) { var nx = document.createElement('button'); nx.type = 'button'; nx.className = 'nx'; nx.textContent = 'Next: ' + pages[i + 1].name + ' ›'; nx.addEventListener('click', function () { go(i + 1); }); nav.appendChild(nx); }
    else { var home = document.createElement('a'); home.href = './'; home.textContent = 'That is the last one. ‹ All lists'; nav.appendChild(home); }
    last.appendChild(nav);
  });

  // ---- the menu
  var menu = null;
  function closeMenu() { if (menu) { menu.remove(); menu = null; } }
  function openMenu() {
    closeMenu();
    menu = document.createElement('div'); menu.className = 'catmenu';
    function item(text, cls, fn, small) {
      var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = text;
      if (small) { var s = document.createElement('small'); s.textContent = small; b.appendChild(s); }
      b.addEventListener('click', function () { closeMenu(); if (fn) fn(); }); menu.appendChild(b); return b;
    }
    item('✕', 'x');
    item('‹ All lists', '', function () { location.href = './'; });
    var gap = document.createElement('div'); gap.className = 'gap'; menu.appendChild(gap);
    if (pages.length > 1) pages.forEach(function (pg, i) {
      var n = things(pg);
      item(pg.name, (!all && !filtering() && i === cur) ? 'on' : '', function () { go(i); }, n + (n === 1 ? ' thing' : ' things'));
      if (pg.idx.length > 1) pg.idx.forEach(function (si) { item(secs[si].dataset.section, 'sub', function () { go(i, si); }); });
    });
    menu.appendChild(gap.cloneNode());
    if (pages.length > 1) item('Everything on one page', all && !filtering() ? 'on' : '', everything);
    if (canFilter()) item('★ Picked only', filtering() ? 'on' : '', function () { if (!filtering()) filter.click(); });
    if (add) item('+ Add to this list', '', toAdd);
    item('↻ Refresh', '', function () { location.reload(); });
    document.body.appendChild(menu);
  }
  burger.addEventListener('click', openMenu);
  if (filter) filter.addEventListener('click', function () { setTimeout(show, 0); });

  // a refresh comes back to the category you were on
  try { var was = sessionStorage.getItem(slugKey); if (was === 'all') all = true; else if (was && +was < pages.length) cur = +was; } catch (e) {}
  show();
})();
