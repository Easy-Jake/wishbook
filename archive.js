// Anything marked "Not for me" (or, for a giver, "Not this") leaves its place in the list and goes into one
// closed drawer at the very bottom. Open the drawer to see them; take the mark off and the gift goes back
// where it was. The mark itself is saved by mine.js / marks.js, which put the class "nope" on the card.
(function () {
  'use strict';
  var main = document.getElementById('main');
  if (!main || (window.GC && GC.kid())) return;
  var mine = !!window.GIFT_MINE;
  var st = document.createElement('style');
  st.textContent = [
    '.archive { margin: 34px 0 0; border-top: 1px solid #1c3a2c; }',
    '.archive > summary { list-style: none; cursor: pointer; padding: 16px 4px; font-size: 18px; font-weight: 700; color: #cfd8cf; -webkit-tap-highlight-color: transparent; }',
    '.archive > summary::-webkit-details-marker { display: none; }',
    '.archive > summary::after { content: " ▾"; }',
    '.archive[open] > summary::after { content: " ▴"; }',
    '.archive > p { margin: 0 4px 12px; font-size: 14.5px; color: #a9b8ad; }',
    '.archive .card { opacity: .85; }',
    '.archive .card .pic, .archive .card .blurb, .archive .card .morebtn, .archive .card .origin, .archive .card .why { display: none !important; }',
  ].join('\n');
  document.head.appendChild(st);

  var box = null, grid = null, sum = null, spots = {};
  function ensure() {
    if (box) return;
    box = document.createElement('details'); box.className = 'archive';
    sum = document.createElement('summary'); box.appendChild(sum);
    var p = document.createElement('p');
    p.textContent = mine ? 'Tap "Not for me" again on any of these to put it back on your list.' : 'Tap "Not this" again on any of these to put it back on the list.';
    box.appendChild(p);
    grid = document.createElement('div'); grid.className = 'grid'; box.appendChild(grid);
    main.appendChild(box);
  }
  function count() {
    if (!box) return;
    var n = grid.children.length;
    sum.textContent = (mine ? 'Not for me' : 'Not wanted') + ' (' + n + ')';
    box.style.display = n ? '' : 'none';
    if (!n) box.open = false;
  }
  function place(card) {
    var id = card.dataset.id, want = card.classList.contains('nope'), inBox = !!grid && card.parentNode === grid;
    if (want && !inBox) {
      ensure();
      var ph = document.createComment('archived'); card.parentNode.insertBefore(ph, card); spots[id] = ph;
      grid.appendChild(card); count();
    } else if (!want && inBox) {
      var back = spots[id];
      if (back && back.parentNode) back.parentNode.replaceChild(card, back); else main.insertBefore(card, box);
      delete spots[id]; count();
    }
  }
  main.querySelectorAll('.card').forEach(place);
  new MutationObserver(function (list) {
    list.forEach(function (m) { var c = m.target; if (c.classList && c.classList.contains('card')) place(c); });
  }).observe(main, { attributes: true, attributeFilter: ['class'], subtree: true });
})();
