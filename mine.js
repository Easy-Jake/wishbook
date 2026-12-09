// Your own list: nothing about what anyone has picked or ordered is here, so presents stay a surprise.
// You can heart what you would love, say what you already have or do not want, and leave a note for the giver.
(function () {
  'use strict';
  var slug = window.GIFT_SLUG, main = document.getElementById('main');
  if (!slug || !main || !window.GC || GC.kid()) return;
  var me = GC.who(), inf = GC.info() || {};
  var KINDS = [
    { k: 'like', off: '♡ I would love this', on: '♥ I would love this' },
    { k: 'owned', off: 'I already have this', on: '✓ I already have this' },
    { k: 'dislike', off: 'Not for me', on: '✕ Not for me' },
  ];
  var st = document.createElement('style');
  st.textContent = [
    '.pickbtn, .bar, .toptotal, #filterChip, .sheet, .askbtn, .askform, .qa, .choice-head, .badge { display: none !important; }',
    inf.prices ? '' : '.price, #vPrice { display: none !important; }',
    '.marks { display: flex; gap: 6px; flex-wrap: wrap; }',
    '.marks button { flex: 1 1 30%; font: inherit; font-size: 13.5px; font-weight: 700; line-height: 1.2; padding: 10px 4px; border-radius: 6px; border: 1px solid #cdbb95; background: transparent; color: #6d5c49; cursor: pointer; }',
    '.marks button.on[data-k=like] { background: #d92b2b; border-color: #d92b2b; color: #fff; }',
    '.marks button.on[data-k=owned] { background: #2463d6; border-color: #2463d6; color: #fff; }',
    '.marks button.on[data-k=dislike] { background: #5b4a37; border-color: #5b4a37; color: #fff; }',
    '.marks button.note { flex-basis: 100%; border-style: dashed; }',
    '.noteline { font-size: 14.5px; padding: 8px 11px; border-radius: 6px; background: #fff7d1; color: #2b1d14; border-left: 4px solid #f2c318; }',
    '.card.loved { box-shadow: 0 0 0 3px #d92b2b, 0 0 22px rgba(217,43,43,.55); }',
    '.card.folded { opacity: .7; }',
  ].join('\n');
  document.head.appendChild(st);

  var sub = document.getElementById('sub');
  if (sub) sub.textContent = 'This is your own list, ' + me + ', so what anyone has picked or ordered stays a surprise. Heart what you would love, say what you already have, leave a note, and add more at the bottom.';

  var state = {};   // item id -> { like: true, owned: true, dislike: true }
  function draw(card) {
    var m = state[card.dataset.id] || {};
    card.classList.toggle('loved', !!m.like);
    card.classList.toggle('folded', !!(m.owned || m.dislike));
    card.classList.toggle('nope', !!m.dislike);
    card.querySelectorAll('.marks button[data-k]').forEach(function (b) {
      var x = KINDS.filter(function (q) { return q.k === b.dataset.k; })[0], isOn = !!m[x.k];
      b.classList.toggle('on', isOn); b.textContent = isOn ? x.on : x.off;
    });
  }
  function addNote(card, text) {
    var body = card.querySelector('.body'); if (!body) return;
    var d = document.createElement('div'); d.className = 'noteline'; d.textContent = 'Your note: ' + text;
    body.insertBefore(d, body.querySelector('.marks'));
  }
  main.querySelectorAll('.card').forEach(function (card) {
    var body = card.querySelector('.body'); if (!body) return;
    var row = document.createElement('div'); row.className = 'marks';
    KINDS.forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.k = x.k; b.textContent = x.off;
      b.addEventListener('click', function () {
        var id = card.dataset.id, m = state[id] = state[id] || {}, turnOn = !m[x.k];
        if (turnOn) m[x.k] = true; else delete m[x.k];
        draw(card);
        GC.rpc('gifts_mark', { l: slug, item: id, mark: x.k, is_on: turnOn, who: me }).then(function (j) {
          if (!j || !j.ok) throw new Error('no');
        }).catch(function () {
          if (turnOn) delete m[x.k]; else m[x.k] = true;
          draw(card); window.alert('That did not save. Check the connection and tap it again.');
        });
      });
      row.appendChild(b);
    });
    var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'note'; nb.textContent = '+ Leave a note for whoever is buying';
    nb.addEventListener('click', function () {
      var t = window.prompt('A note for whoever is buying this (size, colour, which one):');
      t = (t || '').trim(); if (t.length < 2) return;
      GC.rpc('gifts_comment', { l: slug, item: card.dataset.id, body: t }).then(function (j) {
        if (!j || !j.ok) throw new Error('no');
        addNote(card, t);
      }).catch(function () { window.alert('That note did not save. Try again.'); });
    });
    row.appendChild(nb);
    body.appendChild(row);
  });

  GC.rpc('gifts_marks', { l: slug }).then(function (j) {
    if (!j || !j.ok) return;
    Object.keys(j.marks || {}).forEach(function (id) { var m = state[id] = state[id] || {}; if (j.marks[id].owned) m.owned = true; if (j.marks[id].dislike) m.dislike = true; });
    Object.keys(j.likes || {}).forEach(function (id) { if ((j.likes[id] || []).length) (state[id] = state[id] || {}).like = true; });
    main.querySelectorAll('.card').forEach(draw);
  }).catch(function () {});
  GC.rpc('gifts_qa', { l: slug }).then(function (j) {
    ((j && j.comments) || []).forEach(function (c) {
      var card = main.querySelector('.card[data-id="' + String(c.id).replace(/[^a-z0-9-]/g, '') + '"]');
      if (card) addNote(card, c.body);
    });
  }).catch(function () {});
})();
