// Shorter gift cards: picture, name, price and two lines of what it is. The rest (the note, the stores,
// asking a question, the ordered / has it / don't like marks) sits behind one "More" line on each card.
// The store links and marks are plain words, not boxes; "Pick this" is the one real button.
(function () {
  'use strict';
  var main = document.getElementById('main');
  if (!main || (window.GC && GC.kid())) return;
  var mine = !!window.GIFT_MINE;
  var shut = '.card:not(.open) ';
  var st = document.createElement('style');
  st.textContent = [
    // the old total line must not stick under the new header
    '.hasbar .stick { position: static; }',
    shut + '.note, ' + shut + '.why, ' + shut + '.links, ' + shut + '.askbtn, ' + shut + '.askform, ' + shut + '.qa' + (mine ? '' : ', ' + shut + '.marks') + ' { display: none; }',
    shut + '.blurb { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }',
    '.morebtn { align-self: flex-start; font: inherit; font-size: 15px; font-weight: 700; padding: 4px 0; border: 0; background: transparent; color: #8a5a12; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }',
    '.card.folded .morebtn { display: none; }',
    // plain words instead of boxes
    '.card .links { flex-direction: column; gap: 4px; }',
    '.card .links a { border: 0; background: transparent; padding: 4px 0; border-radius: 0; box-shadow: none; text-decoration: underline; text-underline-offset: 3px; }',
    '.card .askbtn { width: auto; align-self: flex-start; border: 0; border-radius: 0; padding: 4px 0; text-align: left; text-decoration: underline; text-underline-offset: 3px; }',
    mine ? '' : '.card .marks { gap: 18px; flex-wrap: wrap; }',
    mine ? '' : '.card .marks button { flex: 0 0 auto; border: 0; border-radius: 0; background: transparent !important; padding: 6px 0; font-size: 15px; color: #6d5c49; text-decoration: underline; text-underline-offset: 3px; }',
    mine ? '' : '.card .marks button.on { color: #14532b !important; text-decoration: none; font-weight: 800; }',
  ].join('\n');
  document.head.appendChild(st);

  main.querySelectorAll('.card').forEach(function (card) {
    var body = card.querySelector('.body'); if (!body) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'morebtn';
    function label() { b.textContent = card.classList.contains('open') ? 'Less ▴' : (mine ? 'More about this ▾' : 'More: stores, notes, ordered ▾'); }
    b.addEventListener('click', function () { card.classList.toggle('open'); label(); });
    label();
    var after = body.querySelector('.blurb') || body.querySelector('.price') || body.querySelector('.name');
    if (after && after.nextSibling) body.insertBefore(b, after.nextSibling); else body.appendChild(b);
  });
})();
