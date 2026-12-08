// Gift cards laid out the way a shop lays out a product: picture, name, price (smaller than the name),
// two lines of what it is, then one wide "Pick" button with three smaller boxes under it for Ordered,
// Has it and Not this. The note, the stores and "Ask a question" sit behind one "More" line.
// On your own list the wide button and the three boxes are not used: you keep your own three buttons.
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
    // the name leads; the price is smaller than it
    '.card .name { font-size: 20px; }',
    '.card .price { font-size: 16.5px; font-weight: 700; }',
    shut + '.note, ' + shut + '.why, ' + shut + '.links, ' + shut + '.askbtn, ' + shut + '.askform, ' + shut + '.qa { display: none; }',
    shut + '.blurb { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }',
    '.morebtn { align-self: flex-start; font: inherit; font-size: 15px; font-weight: 700; padding: 4px 0; border: 0; background: transparent; color: #8a5a12; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }',
    '.card.folded .morebtn, .card.folded .pickbig { display: none; }',
    '.card .links { flex-direction: column; gap: 4px; }',
    '.card .links a { border: 0; background: transparent; padding: 4px 0; border-radius: 0; box-shadow: none; text-decoration: underline; text-underline-offset: 3px; }',
    '.card .askbtn { width: auto; align-self: flex-start; border: 0; border-radius: 0; padding: 4px 0; text-align: left; text-decoration: underline; text-underline-offset: 3px; }',
    // the wide button and the three boxes replace the old button and marks
    mine ? '' : '.card .pickbtn, .card .marks { display: none !important; }',
    '.pickbig { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; margin-top: 4px; padding: 15px 12px; border-radius: 8px; border: 2px solid #2b1d14; background: #2b1d14; color: #fff7e6; font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; -webkit-tap-highlight-color: transparent; }',
    '.pickbig.on { background: #f2c318; border-color: #c99a00; color: #2b1d14; }',
    '.pickbig svg, .gacts svg { width: 22px; height: 22px; flex: 0 0 auto; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }',
    '.gacts { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }',
    '.gacts button { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 11px 4px; border-radius: 8px; border: 1.5px solid #cdbb95; background: transparent; color: #4a3b2c; font: inherit; font-size: 14px; font-weight: 700; line-height: 1.1; cursor: pointer; -webkit-tap-highlight-color: transparent; }',
    '.gacts svg { width: 19px; height: 19px; }',
    '.gacts button[data-a=ordered].on { background: #1f9a4c; border-color: #1f9a4c; color: #fff; }',
    '.gacts button[data-a=owned].on { background: #2463d6; border-color: #2463d6; color: #fff; }',
    '.gacts button[data-a=dislike].on { background: #5b4a37; border-color: #5b4a37; color: #fff; }',
    '.pickbig:active, .gacts button:active { transform: scale(.98); }',
  ].join('\n');
  document.head.appendChild(st);

  var ICON = {
    pick: '<path d="M4 8.5h16v4H4z"/><path d="M5.5 12.5h13V21h-13z"/><path d="M12 8.5V21"/><path d="M12 8.5C10 4 6 5 7.2 8.5"/><path d="M12 8.5C14 4 18 5 16.8 8.5"/>',
    ordered: '<path d="M3.5 7.5 12 3.5l8.5 4v9.5L12 21l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4"/><path d="M12 11.5V21"/>',
    owned: '<path d="M4 11.5 12 4.5l8 7V20.5H4z"/><path d="m9 14.5 2.3 2.3 4-4.3"/>',
    dislike: '<circle cx="12" cy="12" r="8.5"/><path d="m6.2 6.2 11.6 11.6"/>',
  };
  var SMALL = [{ a: 'ordered', off: 'Ordered' }, { a: 'owned', off: 'Has it' }, { a: 'dislike', off: 'Not this' }];
  var pickedBy = {};
  function mark(card, k) { return card.querySelector('.marks button[data-k=' + k + ']'); }
  function svg(a) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[a] + '</svg><span></span>'; }

  main.querySelectorAll('.card').forEach(function (card) {
    var body = card.querySelector('.body'); if (!body) return;
    // the "More" line, last on the card
    var b = document.createElement('button'); b.type = 'button'; b.className = 'morebtn';
    function label() { b.textContent = card.classList.contains('open') ? 'Less ▴' : (mine ? 'More about this ▾' : 'More: stores, notes, ask a question ▾'); }
    b.addEventListener('click', function () { card.classList.toggle('open'); label(); });
    label();
    var after = body.querySelector('.blurb') || body.querySelector('.price') || body.querySelector('.name');
    if (mine) { if (after && after.nextSibling) body.insertBefore(b, after.nextSibling); else body.appendChild(b); return; }

    // one wide Pick button, then three smaller boxes, straight under the price and the two lines about it
    var big = document.createElement('button'); big.type = 'button'; big.className = 'pickbig'; big.innerHTML = svg('pick');
    big.addEventListener('click', function () {
      var p = card.querySelector('.pickbtn'); if (!p) return;
      if (!card.classList.contains('picked')) pickedBy[card.dataset.id] = (window.GC && GC.who()) || '';
      p.click();
    });
    var row = document.createElement('div'); row.className = 'gacts'; var btn = {};
    SMALL.forEach(function (x) {
      var el = document.createElement('button'); el.type = 'button'; el.dataset.a = x.a; el.innerHTML = svg(x.a);
      el.lastChild.textContent = x.off;
      el.addEventListener('click', function () { var m = mark(card, x.a); if (m) m.click(); });
      row.appendChild(el); btn[x.a] = el;
    });
    var ref = after ? after.nextSibling : null;
    body.insertBefore(big, ref); body.insertBefore(row, ref); body.insertBefore(b, ref);

    function sync() {
      var on = card.classList.contains('picked');
      if (big.classList.contains('on') !== on) big.classList.toggle('on', on);
      var who = pickedBy[card.dataset.id], t = on ? ('✓ Picked' + (who ? ' by ' + who : '') + ' · tap to undo') : 'Pick this';
      if (big.lastChild.textContent !== t) big.lastChild.textContent = t;
      SMALL.forEach(function (x) {
        var m = mark(card, x.a), isOn = !!(m && m.classList.contains('on'));
        if (btn[x.a].classList.contains('on') !== isOn) btn[x.a].classList.toggle('on', isOn);
      });
    }
    card.__sync = sync; sync();
    new MutationObserver(sync).observe(card, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
  });

  // ---- best price seen: looked up by the home computer for picked gifts each night, or when "Check price" is tapped
  if (!mine && slug && window.GC) {
    var ps = document.createElement('style');
    ps.textContent = [
      '.bestprice { font-size: 14.5px; line-height: 1.35; padding: 7px 10px; border-radius: 6px; background: #e4f3e8; color: #14532b; }',
      '.bestprice a { color: inherit; font-weight: 800; }',
      '.bestprice.wait { background: #efe3c6; color: #5b4a37; }',
      '.pricebtn { align-self: flex-start; font: inherit; font-size: 15px; font-weight: 600; padding: 4px 0; border: 0; background: transparent; color: #6d5c49; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }',
      shut + '.pricebtn { display: none; }',
    ].join('\n');
    document.head.appendChild(ps);
    var money = function (n) { return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
    var day = function (s) { return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
    var drawPrice = function (card, p) {
      var body = card.querySelector('.body'), line = body.querySelector('.bestprice');
      if (!p) { if (line) line.remove(); return; }
      if (!line) { line = document.createElement('div'); var pr = body.querySelector('.price'); body.insertBefore(line, pr ? pr.nextSibling : body.firstChild); }
      line.className = 'bestprice' + (p.status === 'done' ? '' : ' wait'); line.textContent = '';
      if (p.status === 'new') { line.textContent = 'Checking the price… a minute or two, while the home computer is on.'; return; }
      if (p.status === 'none' || p.price == null) { line.textContent = 'Looked on ' + day(p.checked) + ': no clear match for this exact thing.'; return; }
      line.appendChild(document.createTextNode('Best price seen: '));
      var a = document.createElement('a'); a.textContent = money(p.price) + ' at ' + p.shop; a.target = '_blank'; a.rel = 'noopener';
      if (/^https:\/\//.test(p.url || '')) a.href = p.url; line.appendChild(a);
      line.appendChild(document.createTextNode(' · checked ' + day(p.checked) + (p.prev != null && Number(p.prev) > Number(p.price) ? ' · down from ' + money(p.prev) : '')));
    };
    var poll = null, tries = 0;
    var loadPrices = function () {
      return GC.rpc('gifts_prices', { l: slug }).then(function (j) {
        if (!j || !j.ok) return;
        var waiting = false;
        main.querySelectorAll('.card').forEach(function (c) { var p = j.prices[c.dataset.id]; drawPrice(c, p); if (p && p.status === 'new') waiting = true; });
        clearTimeout(poll);
        if (waiting && tries++ < 30) poll = setTimeout(loadPrices, 20000);
      }).catch(function () {});
    };
    main.querySelectorAll('.card').forEach(function (card) {
      var body = card.querySelector('.body'), links = body && body.querySelector('.links'); if (!body) return;
      var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'pricebtn'; cb.textContent = 'Check for a better price';
      cb.addEventListener('click', function () {
        cb.disabled = true;
        GC.rpc('gifts_price_ask', { l: slug, item: card.dataset.id }).then(function (j) {
          cb.disabled = false;
          if (!j || !j.ok) { window.alert(j && j.why === 'busy' ? 'Too many price checks today. Try again tomorrow.' : 'That did not go through. Try again.'); return; }
          tries = 0; drawPrice(card, { status: 'new' }); clearTimeout(poll); poll = setTimeout(loadPrices, 20000);
        }).catch(function () { cb.disabled = false; window.alert('That did not go through. Check the connection and try again.'); });
      });
      if (links && links.nextSibling) body.insertBefore(cb, links.nextSibling); else body.appendChild(cb);
    });
    loadPrices();
  }

  // who picked each thing, shown on the wide button
  if (!mine && slug && window.GC) GC.rpc('gifts_picks', { l: slug }).then(function (j) {
    if (!j || !j.ok) return;
    Object.keys(j.by || {}).forEach(function (id) { if (!pickedBy[id]) pickedBy[id] = j.by[id]; });
    main.querySelectorAll('.card').forEach(function (c) { if (c.__sync) c.__sync(); });
  }).catch(function () {});
})();
