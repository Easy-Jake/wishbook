// Getting around a list: big buttons at the top, and one category on screen at a time instead of one endless scroll.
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
    '.pgwhere { color: #a9b8ad; font-size: 14px; margin: 0 4px; }',
  ].join('\n');
  document.head.appendChild(st);

  // ---- top buttons: back to all lists, and straight to the add box
  var back = document.querySelector('header.top a[href="./"]');
  if (back) {
    var row = document.createElement('div'); row.className = 'topbtns';
    var b = document.createElement('a'); b.className = 'tb'; b.href = './'; b.textContent = '‹ All lists';
    row.appendChild(b);
    var add = document.getElementById('addmore');
    if (add) {
      var a = document.createElement('button'); a.type = 'button'; a.className = 'tb add'; a.textContent = '+ Add to this list';
      a.addEventListener('click', function () {
        add.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(function () { var t = document.getElementById('amLinks'); if (t) t.focus({ preventScroll: true }); }, 500);
      });
      row.appendChild(a);
    }
    var rf = document.createElement('button'); rf.type = 'button'; rf.className = 'tb'; rf.textContent = '↻ Refresh';
    rf.addEventListener('click', function () { location.reload(); });
    row.appendChild(rf);
    var p = back.parentNode; p.parentNode.replaceChild(row, p);
  }

  // ---- one category at a time
  var main = document.getElementById('main'), chips = document.getElementById('chips'), filter = document.getElementById('filterChip');
  if (!main || !chips) return;
  var secs = [].slice.call(main.children).filter(function (n) { return n.tagName === 'SECTION'; });
  if (secs.length < 2) return;
  var links = secs.map(function (s) { return chips.querySelector('a.chip[href="#' + s.id + '"]'); });
  var cur = 0, all = false;
  var every = document.createElement('button'); every.type = 'button'; every.className = 'chip'; every.textContent = 'Everything on one page';
  chips.appendChild(every);

  // ---- a bar that stays at the top of the screen: back, where you are (tap for every category), forward
  var st2 = document.createElement('style');
  st2.textContent = [
    '.catbar { position: sticky; top: 0; z-index: 25; display: flex; gap: 8px; padding: 8px 0; background: #0b1a17; border-bottom: 1px solid #1c3a2c; }',
    '.catbar button { font: inherit; font-size: 17px; font-weight: 700; padding: 12px 14px; border-radius: 8px; border: 2px solid #2c4d43; background: #12261f; color: #f6eedd; cursor: pointer; }',
    '.catbar button[disabled] { opacity: .35; }',
    '.catbar .where { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border-color: #f2c318; color: #f2c318; }',
    '.catbar .where small { font-weight: 400; color: #a9b8ad; margin-left: 6px; }',
    '.catmenu { position: fixed; inset: 0; z-index: 60; overflow: auto; background: #0b1a17; padding: 16px 16px 40px; }',
    '.catmenu h2 { margin: 0 0 12px; font-size: 24px; color: #f6eedd; }',
    '.catmenu button { display: flex; justify-content: space-between; gap: 10px; width: 100%; text-align: left; font: inherit; font-size: 18px; font-weight: 700; padding: 15px 14px; margin-bottom: 8px; border-radius: 8px; border: 2px solid #2c4d43; background: #12261f; color: #f6eedd; cursor: pointer; }',
    '.catmenu button.on { border-color: #f2c318; color: #f2c318; }',
    '.catmenu button small { font-weight: 400; color: #a9b8ad; white-space: nowrap; }',
    '.catmenu button.plain { background: transparent; justify-content: center; }',
    '.hasbar #chips a.chip { display: none; }',
  ].join('\n');
  document.head.appendChild(st2);
  var slugKey = 'gifts-cat-' + (window.GIFT_SLUG || '');
  var bar = document.createElement('div'); bar.className = 'catbar';
  var bPrev = document.createElement('button'); bPrev.type = 'button'; bPrev.textContent = '‹'; bPrev.setAttribute('aria-label', 'Previous category');
  var bWhere = document.createElement('button'); bWhere.type = 'button'; bWhere.className = 'where';
  var bNext = document.createElement('button'); bNext.type = 'button'; bNext.textContent = '›'; bNext.setAttribute('aria-label', 'Next category');
  bar.appendChild(bPrev); bar.appendChild(bWhere); bar.appendChild(bNext);
  main.parentNode.insertBefore(bar, main);
  document.body.classList.add('hasbar');
  var menu = null;
  function closeMenu() { if (menu) { menu.remove(); menu = null; } }
  function openMenu() {
    closeMenu();
    menu = document.createElement('div'); menu.className = 'catmenu';
    var h = document.createElement('h2'); h.textContent = 'Jump to'; menu.appendChild(h);
    function row(text, small, on, fn, cls) {
      var b = document.createElement('button'); b.type = 'button'; if (on) b.className = 'on'; if (cls) b.className += ' ' + cls;
      var t = document.createElement('span'); t.textContent = text; b.appendChild(t);
      if (small) { var s = document.createElement('small'); s.textContent = small; b.appendChild(s); }
      b.addEventListener('click', function () { closeMenu(); fn(); }); menu.appendChild(b);
    }
    row('✕ Close', '', false, function () {}, 'plain');
    secs.forEach(function (s, i) {
      var n = s.querySelectorAll('.card').length;
      row(s.dataset.section, n + (n === 1 ? ' thing' : ' things'), !all && !filtering() && i === cur, function () { go(i); });
    });
    row('Everything on one page', '', all && !filtering(), function () { every.click(); });
    if (filter && filter.offsetParent !== null) row('★ Picked only', '', filtering(), function () { if (!filtering()) filter.click(); });
    row('Close', '', false, function () {}, 'plain');
    document.body.appendChild(menu);
  }
  bWhere.addEventListener('click', openMenu);
  bPrev.addEventListener('click', function () { go(cur - 1); });
  bNext.addEventListener('click', function () { go(cur + 1); });

  function filtering() { return filter && filter.classList.contains('on'); }
  function show() {
    var f = filtering(), paged = !all && !f;
    secs.forEach(function (s, i) { s.classList.toggle('off', paged && i !== cur); });
    links.forEach(function (l, i) { if (l) l.classList.toggle('on', paged && i === cur); });
    every.classList.toggle('on', all && !f);
    main.classList.toggle('paged', paged);
    bWhere.textContent = paged ? secs[cur].dataset.section : f ? '★ Picked only' : 'Everything on one page';
    var sm = document.createElement('small'); sm.textContent = (paged ? (cur + 1) + ' of ' + secs.length + ' ' : '') + '▾'; bWhere.appendChild(sm);
    bPrev.disabled = !paged || cur === 0; bNext.disabled = !paged || cur === secs.length - 1;
    try { sessionStorage.setItem(slugKey, all ? 'all' : String(cur)); } catch (e) {}
  }
  function go(i) {
    if (filtering()) filter.click();
    all = false; cur = Math.max(0, Math.min(secs.length - 1, i));
    show(); window.scrollTo(0, 0);
    if (links[cur] && links[cur].scrollIntoView) links[cur].scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  // a refresh comes back to the category you were on
  try { var was = sessionStorage.getItem(slugKey); if (was === 'all') all = true; else if (was && +was < secs.length) cur = +was; } catch (e) {}
  secs.forEach(function (s, i) {
    var nav = document.createElement('div'); nav.className = 'pgnav';
    if (i > 0) { var pv = document.createElement('button'); pv.type = 'button'; pv.textContent = '‹ ' + secs[i - 1].dataset.section; pv.addEventListener('click', function () { go(i - 1); }); nav.appendChild(pv); }
    if (i < secs.length - 1) { var nx = document.createElement('button'); nx.type = 'button'; nx.className = 'nx'; nx.textContent = 'Next: ' + secs[i + 1].dataset.section + ' ›'; nx.addEventListener('click', function () { go(i + 1); }); nav.appendChild(nx); }
    else { var home = document.createElement('a'); home.href = './'; home.textContent = 'That is the last one. ‹ All lists'; nav.appendChild(home); }
    s.appendChild(nav);
    var w = document.createElement('p'); w.className = 'pgwhere'; w.textContent = 'Category ' + (i + 1) + ' of ' + secs.length;
    var cnt = s.querySelector('.count'); if (cnt) cnt.textContent += ' · category ' + (i + 1) + ' of ' + secs.length;
    if (links[i]) links[i].addEventListener('click', function (e) { e.preventDefault(); go(i); });
  });
  every.addEventListener('click', function () { if (filtering()) filter.click(); all = true; show(); window.scrollTo(0, 0); });
  if (filter) filter.addEventListener('click', function () { setTimeout(show, 0); });
  show();
})();
