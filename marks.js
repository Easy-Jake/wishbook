// Three more decisions on every gift, saved for the whole family like picks:
// already owned, already ordered, and don't like. Each tap is logged with who and when.
(function () {
  'use strict';
  var slug = window.GIFT_SLUG, main = document.getElementById('main');
  if (!slug || !main || !window.GC || GC.kid()) return;
  var KINDS = [
    { k: 'ordered', off: 'Already ordered', on: '✓ Ordered', label: 'Ordered' },
    { k: 'owned', off: 'Already has it', on: '✓ Already has it', label: 'Already has it' },
    { k: 'dislike', off: "Don't like", on: "✕ Don't like", label: "Don't like" },
  ];
  var st = document.createElement('style');
  st.textContent = [
    '.marks { display: flex; gap: 6px; }',
    '.marks button { flex: 1; font: inherit; font-size: 13.5px; font-weight: 700; line-height: 1.2; padding: 10px 4px; border-radius: 6px; border: 1px solid #cdbb95; background: transparent; color: #6d5c49; cursor: pointer; }',
    '.marks button.on[data-k=ordered] { background: #1f9a4c; border-color: #1f9a4c; color: #fff; }',
    '.marks button.on[data-k=owned] { background: #2463d6; border-color: #2463d6; color: #fff; }',
    '.marks button.on[data-k=dislike] { background: #5b4a37; border-color: #5b4a37; color: #fff; }',
    '.markline { font-size: 14.5px; font-weight: 700; padding: 8px 11px; border-radius: 6px; background: #efe3c6; color: #2b1d14; }',
    '.markline.ordered { background: #d9efdf; color: #14532b; }',
    '.markline.owned { background: #dbe6fb; color: #173a80; }',
    '.noteline { font-size: 14.5px; padding: 8px 11px; border-radius: 6px; background: #fff7d1; color: #2b1d14; border-left: 4px solid #f2c318; }',
    '.likeline { font-size: 14.5px; font-weight: 700; padding: 8px 11px; border-radius: 6px; background: #fbdcdc; color: #8f1818; }',
    // a gift that is owned or not liked folds down to its name, so the list gets shorter
    '.card.folded .pic, .card.folded .blurb, .card.folded .note, .card.folded .why, .card.folded .links, .card.folded .askbtn, .card.folded .askform, .card.folded .qa, .card.folded .pickbtn, .card.folded .origin, .card.folded .price { display: none; }',
    '.card.folded { opacity: .78; }',
    '.card.folded .name { font-size: 16.5px; }',
  ].join('\n');
  document.head.appendChild(st);

  var state = {}, likes = {};   // item id -> { ordered: {who, at}, ... }; item id -> [names of kids who love it]
  function draw(card) {
    var id = card.dataset.id, m = state[id] || {}, body = card.querySelector('.body');
    if (!body) return;
    var line = body.querySelector('.markline');
    var on = KINDS.filter(function (x) { return m[x.k]; });
    if (on.length) {
      if (!line) { line = document.createElement('div'); body.insertBefore(line, body.children[1] || null); }
      line.className = 'markline ' + on[0].k;
      line.textContent = on.map(function (x) { return x.label + (m[x.k].who ? ' (' + m[x.k].who + ')' : ''); }).join(' · ');
    } else if (line) line.remove();
    var lv = body.querySelector('.likeline'), fans = likes[id] || [];
    if (fans.length) {
      if (!lv) { lv = document.createElement('div'); lv.className = 'likeline'; body.insertBefore(lv, body.children[1] || null); }
      lv.textContent = '♥ ' + fans.join(' and ') + (fans.length === 1 ? ' would love this' : ' would both love this');
    } else if (lv) lv.remove();
    card.classList.toggle('folded', !!(m.owned || m.dislike));
    card.classList.toggle('nope', !!m.dislike);
    card.querySelectorAll('.marks button').forEach(function (b) {
      var x = KINDS.filter(function (q) { return q.k === b.dataset.k; })[0], isOn = !!m[x.k];
      b.classList.toggle('on', isOn); b.textContent = isOn ? x.on : x.off;
    });
  }
  function drawAll() { main.querySelectorAll('.card').forEach(draw); }

  main.querySelectorAll('.card').forEach(function (card) {
    var body = card.querySelector('.body'); if (!body) return;
    var row = document.createElement('div'); row.className = 'marks';
    KINDS.forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.k = x.k; b.textContent = x.off;
      b.addEventListener('click', function () {
        var id = card.dataset.id, m = state[id] = state[id] || {}, turnOn = !m[x.k], who = GC.who();
        if (turnOn) m[x.k] = { who: who, at: new Date().toISOString() }; else delete m[x.k];
        draw(card);
        GC.rpc('gifts_mark', { l: slug, item: id, mark: x.k, is_on: turnOn, who: who }).then(function (j) {
          if (!j || !j.ok) throw new Error('no');
        }).catch(function () {
          if (turnOn) delete m[x.k]; else m[x.k] = { who: who };
          draw(card); window.alert('That did not save. Check the connection and tap it again.');
        });
      });
      row.appendChild(b);
    });
    body.appendChild(row);
  });

  // notes the person left on their own list ("size 10", "the green one")
  GC.rpc('gifts_qa', { l: slug }).then(function (j) {
    ((j && j.comments) || []).forEach(function (c) {
      var card = main.querySelector('.card[data-id="' + String(c.id).replace(/[^a-z0-9-]/g, '') + '"]'), body = card && card.querySelector('.body');
      if (!body) return;
      var d = document.createElement('div'); d.className = 'noteline'; d.textContent = (c.who || 'Note') + ' says: ' + c.body;
      body.insertBefore(d, body.children[1] || null);
    });
  }).catch(function () {});

  GC.rpc('gifts_marks', { l: slug }).then(function (j) { if (j && j.ok) { state = j.marks || {}; likes = j.likes || {}; drawAll(); } }).catch(function () {});
})();
