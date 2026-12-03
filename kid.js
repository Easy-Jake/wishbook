// Kid mode for a list: no prices, no stores, and nothing about what anyone has picked.
// A kid taps the heart on what they would love; each heart is saved under their name.
(function () {
  'use strict';
  var slug = window.GIFT_SLUG, main = document.getElementById('main'), kid = window.GC && GC.kid();
  if (!slug || !main || !kid) return;
  var st = document.createElement('style');
  st.textContent = [
    '.price, .pickbtn, .bar, .toptotal, #filterChip, .askbtn, .askform, .qa, .links, .note, .why, .origin, .badge, .sheet, .choice-head, #vPrice, .marks, .markline, .likeline, #foot { display: none !important; }',
    '.choice { border: 0; padding: 0; margin: 0 0 14px; }',
    '.part span { display: none; }',
    'body { padding-bottom: calc(76px + env(safe-area-inset-bottom)); }',
    '.heart { width: 100%; font: inherit; font-size: 19px; font-weight: 700; padding: 15px; border-radius: 6px; border: 2px solid #d92b2b; background: transparent; color: #b3201f; cursor: pointer; margin-top: auto; }',
    '.heart.on { background: #d92b2b; color: #fff; }',
    '.card.loved { box-shadow: 0 0 0 3px #d92b2b, 0 0 22px rgba(217,43,43,.55); background: #fff7d1; }',
    '.kidbar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; background: #071210; border-top: 2px solid #1c3a2c; padding: 14px 16px calc(14px + env(safe-area-inset-bottom)); font-size: 20px; font-weight: 700; color: #f2c318; text-align: center; }',
  ].join('\n');
  document.head.appendChild(st);

  var sub = document.getElementById('sub');
  if (sub) sub.textContent = 'Hi ' + kid + '! Tap a picture to see it big. Tap the heart on anything you would love.';
  var bar = document.createElement('div'); bar.className = 'kidbar'; document.body.appendChild(bar);

  var mine = {};
  function count() {
    var n = Object.keys(mine).length;
    bar.textContent = n ? '♥ ' + n + (n === 1 ? ' thing' : ' things') + ' you would love' : 'Tap a heart on anything you would love';
  }
  function draw(card) {
    var on = !!mine[card.dataset.id], b = card.querySelector('.heart');
    card.classList.toggle('loved', on);
    if (b) { b.classList.toggle('on', on); b.textContent = on ? '♥ I would love this!' : '♡ I would love this'; }
  }
  main.querySelectorAll('.card').forEach(function (card) {
    var body = card.querySelector('.body'); if (!body) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'heart';
    b.addEventListener('click', function () {
      var id = card.dataset.id, on = !mine[id];
      if (on) mine[id] = 1; else delete mine[id];
      draw(card); count();
      GC.rpc('gifts_mark', { l: slug, item: id, mark: 'like', is_on: on, who: kid }).then(function (j) { if (!j || !j.ok) throw new Error('no'); })
        .catch(function () { if (on) delete mine[id]; else mine[id] = 1; draw(card); count(); window.alert('That did not save. Tap it again.'); });
    });
    body.appendChild(b); draw(card);
  });
  count();
  GC.rpc('gifts_marks', { l: slug }).then(function (j) {
    if (!j || !j.ok) return;
    Object.keys(j.likes || {}).forEach(function (id) { if (j.likes[id].some(function (n) { return String(n).toLowerCase() === kid.toLowerCase(); })) mine[id] = 1; });
    main.querySelectorAll('.card').forEach(draw); count();
  }).catch(function () {});
})();
