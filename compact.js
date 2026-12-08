// Shorter gift cards, with the buttons as one row of icons under the picture, the way a social app does it:
// Pick, Ordered, Has it, Not this, Ask. Each lights up when it is on. The description, note and stores sit
// behind one "More" line. On your own list the row is not used: you keep your own three buttons.
(function () {
  'use strict';
  var main = document.getElementById('main'), slug = window.GIFT_SLUG;
  if (!main || (window.GC && GC.kid())) return;
  var mine = !!window.GIFT_MINE;
  var shut = '.card:not(.open) ';
  var st = document.createElement('style');
  st.textContent = [
    // the old total line must not stick under the new header
    '.hasbar .stick { position: static; }',
    // no "Choose one of these" heading or dashed box round a group of alternatives
    '.choice > .choice-head { display: none !important; }',
    '.choice { border: 0 !important; padding: 0 !important; margin: 0 0 14px !important; background: transparent !important; }',
    shut + '.note, ' + shut + '.why, ' + shut + '.links, ' + shut + '.askform, ' + shut + '.qa { display: none; }',
    shut + '.blurb { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }',
    '.morebtn { align-self: flex-start; font: inherit; font-size: 15px; font-weight: 700; padding: 4px 0; border: 0; background: transparent; color: #8a5a12; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }',
    '.card.folded .morebtn { display: none; }',
    '.card .links { flex-direction: column; gap: 4px; }',
    '.card .links a { border: 0; background: transparent; padding: 4px 0; border-radius: 0; box-shadow: none; text-decoration: underline; text-underline-offset: 3px; }',
    // the icon row replaces the big button and the three marks
    mine ? '' : '.card .pickbtn, .card .marks, .card .askbtn { display: none !important; }',
    '.gacts { display: flex; align-items: flex-start; gap: 2px; margin: -2px -6px 2px; }',
    '.gacts button { flex: 0 0 auto; min-width: 58px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 4px; border: 0; background: transparent; color: #2b1d14; font: inherit; font-size: 11.5px; font-weight: 600; line-height: 1.15; cursor: pointer; -webkit-tap-highlight-color: transparent; }',
    '.gacts button.right { margin-left: auto; }',
    '.gacts svg { width: 27px; height: 27px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }',
    '.gacts button span { max-width: 70px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.gacts button.on { font-weight: 800; }',
    '.gacts button.on svg { stroke-width: 2.1; }',
    '.gacts button[data-a=pick].on { color: #b97a00; } .gacts button[data-a=pick].on svg { fill: #f2c318; }',
    '.gacts button[data-a=ordered].on { color: #14803c; } .gacts button[data-a=ordered].on svg { fill: #bfe8cc; }',
    '.gacts button[data-a=owned].on { color: #1d4fb3; } .gacts button[data-a=owned].on svg { fill: #cfdcf9; }',
    '.gacts button[data-a=dislike].on { color: #8f1818; }',
    '.gacts button:active svg { transform: scale(.88); }',
  ].join('\n');
  document.head.appendChild(st);

  var ICON = {
    pick: '<path d="M4 8.5h16v4H4z"/><path d="M5.5 12.5h13V21h-13z"/><path d="M12 8.5V21"/><path d="M12 8.5C10 4 6 5 7.2 8.5"/><path d="M12 8.5C14 4 18 5 16.8 8.5"/>',
    ordered: '<path d="M3.5 7.5 12 3.5l8.5 4v9.5L12 21l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4"/><path d="M12 11.5V21"/>',
    owned: '<path d="M4 11.5 12 4.5l8 7V20.5H4z"/><path d="m9 14.5 2.3 2.3 4-4.3"/>',
    dislike: '<circle cx="12" cy="12" r="8.5"/><path d="m6.2 6.2 11.6 11.6"/>',
    ask: '<path d="M4 5.5h16v10.5H10l-5 4v-4H4z"/>',
  };
  var ACTS = [
    { a: 'pick', off: 'Pick' },
    { a: 'ordered', off: 'Ordered' },
    { a: 'owned', off: 'Has it' },
    { a: 'dislike', off: 'Not this' },
    { a: 'ask', off: 'Ask', right: true },
  ];
  var pickedBy = {};
  function mark(card, k) { return card.querySelector('.marks button[data-k=' + k + ']'); }

  main.querySelectorAll('.card').forEach(function (card) {
    var body = card.querySelector('.body'); if (!body) return;
    // the "More" line
    var b = document.createElement('button'); b.type = 'button'; b.className = 'morebtn';
    function label() { b.textContent = card.classList.contains('open') ? 'Less ▴' : (mine ? 'More about this ▾' : 'More: stores and notes ▾'); }
    b.addEventListener('click', function () { card.classList.toggle('open'); label(); });
    label();
    var after = body.querySelector('.blurb') || body.querySelector('.price') || body.querySelector('.name');
    if (after && after.nextSibling) body.insertBefore(b, after.nextSibling); else body.appendChild(b);
    if (mine) return;

    // the icon row, first thing under the picture
    var row = document.createElement('div'); row.className = 'gacts'; var btn = {};
    ACTS.forEach(function (x) {
      var el = document.createElement('button'); el.type = 'button'; el.dataset.a = x.a; if (x.right) el.className = 'right';
      el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[x.a] + '</svg><span></span>';
      el.lastChild.textContent = x.off;
      el.addEventListener('click', function () {
        if (x.a === 'pick') { var p = card.querySelector('.pickbtn'); if (p) { if (!card.classList.contains('picked')) pickedBy[card.dataset.id] = (window.GC && GC.who()) || ''; p.click(); } }
        else if (x.a === 'ask') { card.classList.add('open'); label(); var q = card.querySelector('.askbtn'); if (q) q.click(); setTimeout(function () { var f = card.querySelector('.askform textarea, .askform input'); if (f) { f.scrollIntoView({ block: 'center' }); f.focus({ preventScroll: true }); } }, 60); }
        else { var m = mark(card, x.a); if (m) m.click(); }
      });
      row.appendChild(el); btn[x.a] = el;
    });
    body.insertBefore(row, body.firstChild);

    function sync() {
      var on = card.classList.contains('picked');
      if (btn.pick.classList.contains('on') !== on) btn.pick.classList.toggle('on', on);
      var who = on ? (pickedBy[card.dataset.id] || 'Picked') : 'Pick';
      if (btn.pick.lastChild.textContent !== who) btn.pick.lastChild.textContent = who;
      ['ordered', 'owned', 'dislike'].forEach(function (k) {
        var m = mark(card, k), isOn = !!(m && m.classList.contains('on'));
        if (btn[k].classList.contains('on') !== isOn) btn[k].classList.toggle('on', isOn);
      });
    }
    card.__sync = sync; sync();
    new MutationObserver(sync).observe(card, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
  });

  // who picked each thing, shown under the gift icon
  if (!mine && slug && window.GC) GC.rpc('gifts_picks', { l: slug }).then(function (j) {
    if (!j || !j.ok) return;
    Object.keys(j.by || {}).forEach(function (id) { if (!pickedBy[id]) pickedBy[id] = j.by[id]; });
    main.querySelectorAll('.card').forEach(function (c) { if (c.__sync) c.__sync(); });
  }).catch(function () {});
})();
