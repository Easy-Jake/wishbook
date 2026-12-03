// The big-bulb look for the Christmas pages. One motif: a strand of fat coloured bulbs.
// Loaded after each page's own script; changes looks only, never what the page does.
(function () {
  'use strict';
  var COLORS = ['#d92b2b', '#1f9a4c', '#2463d6', '#f0861a', '#f2c318'];
  var here = document.currentScript ? document.currentScript.src.replace(/xmas\.js.*$/, '') : '';
  var GLASS = 'M12 8C5.5 11.5 3 19.5 5 27.5 6.8 34.5 10 39 12 39.6 14 39 17.2 34.5 19 27.5 21 19.5 18.500 11.5 12 8Z';
  var MASK = "url(\"data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 40"><rect x="8" y="0" width="8" height="9" rx="2"/><path d="' + GLASS + '"/></svg>') + "\")";

  var css = [
    "@font-face { font-family: 'Strand'; src: url('" + here + "fonts/Lobster-Regular.ttf') format('truetype'); font-display: swap; }",
    ":root { --bg: #0b1a17; --card: #f7edd8; --ink: #f6eedd; --soft: #a9b8ad; --line: #24413a; --accent: #d92b2b; --gold: #f2c318; --green: #1f9a4c; --picked: #fff7d1; --c: #d92b2b; }",
    "body { background: #0b1a17 radial-gradient(120% 420px at 50% -80px, #1d3a31 0%, #0b1a17 70%) no-repeat; }",
    // the strand across the top
    ".strand { display: block; width: 100%; height: 88px; overflow: visible; }",
    ".strand .wire { fill: none; stroke: #1c3a2c; stroke-width: 2.5; }",
    ".strand .sock { fill: #2f6b45; }",
    ".strand .glass { fill: color-mix(in srgb, var(--c) 30%, #141a18); }",
    ".strand .shine { fill: none; stroke: #fff; stroke-width: 1.6; stroke-linecap: round; opacity: .12; }",
    ".strand .lit .glass { fill: var(--c); filter: drop-shadow(0 0 7px var(--c)); }",
    ".strand .lit .shine { opacity: .55; }",
    // feeling in the script face, facts stay in the plain one
    "header.top { padding-top: 0; }",
    "header.top h1, section > h2, .part b, .sheet h2, main.front h1, a.kid b { font-family: 'Strand', 'Brush Script MT', cursive; font-weight: 400; letter-spacing: 0; }",
    "header.top h1 { font-size: 40px; line-height: 1.05; color: #f6eedd; text-shadow: 2px 2px 0 #a51f1f; padding: 0 0 2px; }",
    "header.top p { color: var(--soft); }",
    ".stick { background: rgba(11,26,23,.97); }",
    ".chip { background: #12261f; color: #f6eedd; border-color: #24413a; }",
    ".chip.on { background: #f6eedd; color: #0b1a17; }",
    ".chip.filter.on { color: #0b1a17; }",
    // each section carries one bulb colour
    "section > h2 { font-size: 31px; line-height: 1.1; margin: 26px 4px 2px; display: flex; align-items: center; gap: 10px; color: #f6eedd; }",
    "section > h2::before, .pickbtn::before { content: ''; flex: 0 0 auto; width: 15px; height: 25px; background: var(--c); -webkit-mask: " + MASK + " center / contain no-repeat; mask: " + MASK + " center / contain no-repeat; }",
    "section > h2::before { filter: drop-shadow(0 0 5px var(--c)); transform: rotate(-12deg); }",
    ".part { background: var(--c); color: #fff; border-radius: 4px; margin: 34px -12px 8px; padding: 18px 20px; }",
    ".part b { font-size: 34px; line-height: 1.05; }",
    ".part span { opacity: .95; }",
    ".choice { border-color: #2c4d43; border-radius: 10px; }",
    ".choice > .choice-head { color: #f2c318; }",
    // cards: cream catalogue paper, dark ink
    ".card { --ink: #2b1d14; --soft: #6d5c49; --line: #dccba6; --gold: #b3201f; color: var(--ink); border-radius: 10px; border-color: #e6d7b6; }",
    ".card.picked { border-color: var(--c); background: var(--picked); box-shadow: 0 0 0 2px var(--c), 0 0 22px color-mix(in srgb, var(--c) 55%, transparent); }",
    ".pic.none { background: #eadcbd; }",
    ".badge { border-radius: 3px; background: #1f9a4c; }",
    ".badge.top { background: #f2c318; color: #2b1d14; }",
    ".links a { background: #fffaf0; border-color: #dccba6; color: #2b1d14; border-radius: 6px; }",
    ".askbtn { border-radius: 6px; }",
    ".askform textarea, .qitem { background: #fffaf0; }",
    ".askform button { background: #1f9a4c; color: #fff; border-radius: 6px; }",
    ".qitem .q { color: #1f6b3b; }",
    // picking lights a bulb
    ".pickbtn { display: flex; align-items: center; justify-content: center; gap: 10px; border-radius: 6px; border-color: #2b1d14; color: #2b1d14; }",
    ".pickbtn::before { background: #b9ab8d; }",
    ".card.picked .pickbtn { background: #2b1d14; color: #fff7d1; border-color: #2b1d14; }",
    ".card.picked .pickbtn::before { background: var(--c); filter: drop-shadow(0 0 5px var(--c)); }",
    // bottom bar: one small bulb lit per pick
    ".bar { background: #071210; border-top: 2px solid #1c3a2c; }",
    ".bar button, .sheet .acts button, .sheet .acts a { border-radius: 6px; }",
    ".picklights { position: absolute; left: 6px; right: 6px; top: 0; height: 20px; display: flex; justify-content: space-between; pointer-events: none; }",
    ".picklights i { width: 10px; height: 17px; background: #1c2e29; -webkit-mask: " + MASK + " center / contain no-repeat; mask: " + MASK + " center / contain no-repeat; }",
    ".picklights i.on { background: var(--c); filter: drop-shadow(0 0 4px var(--c)); }",
    ".bar .sum { padding-top: 10px; } .bar button { margin-top: 10px; }",
    ".sheet { background: #0b1a17; } .sheet h2 { font-size: 36px; }",
    ".sheet .row img { border-radius: 4px; }",
    // front page
    "main.front h1 { font-size: 46px; line-height: 1.05; text-shadow: 2px 2px 0 #a51f1f; margin-top: 0; }",
    "a.kid { background: #f7edd8 !important; color: #2b1d14 !important; border: 0 !important; border-left: 10px solid var(--c) !important; border-radius: 6px !important; }",
    "a.kid b { font-size: 34px !important; line-height: 1.1; }",
    "a.kid span { color: #6d5c49 !important; } a.kid em { color: #b3201f !important; }",
    "a.kid .mini { display: flex; gap: 5px; margin-top: 10px; } a.kid .mini i { width: 13px; height: 22px; background: #d5c6a3; -webkit-mask: " + MASK + " center / contain no-repeat; mask: " + MASK + " center / contain no-repeat; } a.kid .mini i.on:nth-child(5n+1) { background: #d92b2b; } a.kid .mini i.on:nth-child(5n+2) { background: #1f9a4c; } a.kid .mini i.on:nth-child(5n+3) { background: #2463d6; } a.kid .mini i.on:nth-child(5n+4) { background: #f0861a; } a.kid .mini i.on:nth-child(5n) { background: #f2c318; }",
    "@media (prefers-reduced-motion: reduce) { .strand .glass { transition: none; } }",
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---- the strand
  function strand(host) {
    var W = Math.max(280, Math.min(host.clientWidth || window.innerWidth, 1100));
    var n = Math.max(6, Math.round(W / 64)), step = W / n, s = '';
    var d = 'M0 8';
    for (var i = 0; i < n; i++) d += ' Q' + (i * step + step / 2).toFixed(1) + ' 30 ' + ((i + 1) * step).toFixed(1) + ' 8';
    s += '<path class="wire" d="' + d + '"/>';
    for (var j = 0; j < n; j++) {
      var x = j * step + step / 2, rot = (j % 2 ? 9 : -9) + (j % 3 === 0 ? 4 : 0);
      s += '<g class="b" style="--c:' + COLORS[j % COLORS.length] + '" transform="translate(' + (x - 12).toFixed(1) + ' 17) rotate(' + rot + ' 12 0) scale(1.5)" transform-origin="12 0">' +
        '<rect class="sock" x="8" y="0" width="8" height="9" rx="2"/><path class="glass" d="' + GLASS + '"/>' +
        '<path class="shine" d="M8.500 17C7.300 20 7 23.500 7.600 27"/></g>';
    }
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'strand'); svg.setAttribute('viewBox', '0 0 ' + W + ' 88'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = s;
    return svg;
  }
  function lightUp(svg) {
    var bulbs = svg.querySelectorAll('.b');
    function all(on) { for (var i = 0; i < bulbs.length; i++) bulbs[i].classList.toggle('lit', on); }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return all(true);
    // dark for a beat, one false start, then the whole house
    setTimeout(function () { all(true); }, 550);
    setTimeout(function () { all(false); }, 640);
    setTimeout(function () { all(true); }, 900);
  }
  var top = document.querySelector('header.top') || document.querySelector('main');
  if (top) {
    if (top.tagName === 'MAIN') top.classList.add('front');
    var wrap = document.createElement('div');
    wrap.style.cssText = 'margin: 0 -16px 4px; overflow: hidden;';
    top.insertBefore(wrap, top.firstChild);
    var sv = strand(wrap); wrap.appendChild(sv); lightUp(sv);
    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () { var n = strand(wrap); wrap.replaceChild(n, wrap.firstChild); var b = n.querySelectorAll('.b'); for (var i = 0; i < b.length; i++) b[i].classList.add('lit'); }, 200);
    });
  }

  // ---- one bulb colour per section; where the page has parts, the colour changes with the part
  var secs = document.querySelectorAll('main > section'), ci = -1, hasParts = !!document.querySelector('.part');
  for (var k = 0; k < secs.length; k++) {
    if (!hasParts || secs[k].querySelector('.part')) ci++;
    secs[k].style.setProperty('--c', COLORS[Math.max(ci, 0) % COLORS.length]);
  }
  var kids = document.querySelectorAll('a.kid');
  for (var q = 0; q < kids.length; q++) kids[q].style.setProperty('--c', COLORS[q % COLORS.length]);

  // ---- bottom bar: a bulb for every pick
  var bar = document.querySelector('.bar'), main = document.getElementById('main');
  if (bar && main) {
    var row = document.createElement('div'); row.className = 'picklights'; bar.appendChild(row);
    var draw = function () {
      var picked = main.querySelectorAll('.card.picked');
      var slots = Math.max(8, Math.floor((bar.clientWidth - 12) / 24));
      var h = '';
      for (var i = 0; i < slots; i++) {
        var c = i < picked.length ? getComputedStyle(picked[i]).getPropertyValue('--c').trim() || COLORS[i % 5] : '';
        h += c ? '<i class="on" style="--c:' + c + '"></i>' : '<i></i>';
      }
      row.innerHTML = h;
    };
    var pend = 0;
    new MutationObserver(function () { if (!pend) pend = setTimeout(function () { pend = 0; draw(); }, 60); })
      .observe(main, { subtree: true, attributes: true, attributeFilter: ['class'] });
    draw();
  }
})();

// extra styles for the shared site
(function () { var s = document.createElement('style'); s.textContent = ".origin { align-self: flex-start; font-size: 13px; font-weight: 700; letter-spacing: .4px; text-transform: uppercase; padding: 3px 9px; border-radius: 3px; background: #e8dcc0; color: #5b4a37; } .origin.asked { background: #1f9a4c; color: #fff; } .why { margin: 0; font-size: 15px; padding: 9px 11px; background: #fffaf0; border-left: 4px solid var(--c); border-radius: 0 6px 6px 0; }"; document.head.appendChild(s); })();
