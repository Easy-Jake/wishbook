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

  function filtering() { return filter && filter.classList.contains('on'); }
  function show() {
    var f = filtering(), paged = !all && !f;
    secs.forEach(function (s, i) { s.classList.toggle('off', paged && i !== cur); });
    links.forEach(function (l, i) { if (l) l.classList.toggle('on', paged && i === cur); });
    every.classList.toggle('on', all && !f);
    main.classList.toggle('paged', paged);
  }
  function go(i) {
    if (filtering()) filter.click();
    all = false; cur = Math.max(0, Math.min(secs.length - 1, i));
    show(); window.scrollTo(0, 0);
    if (links[cur] && links[cur].scrollIntoView) links[cur].scrollIntoView({ inline: 'center', block: 'nearest' });
  }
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
