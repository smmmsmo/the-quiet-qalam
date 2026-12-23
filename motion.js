// The movement on this page. Visitors who ask their device for less motion get a still page.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function loop(fn) { // fn(seconds since start, seconds since last frame)
    if (still) { fn(0, 0); return; }
    var start = performance.now(), last = start;
    requestAnimationFrame(function f(now) {
      fn(Math.max(0, now - start) / 1000, Math.min(.05, Math.max(0, now - last) / 1000)); last = now; requestAnimationFrame(f);
    });
  }
  function fit(c) { // sharp canvas at any screen density
    var x = c.getContext('2d'), o = { x: x, w: 0, h: 0 };
    function size() {
      var d = Math.min(devicePixelRatio || 1, 2);
      o.w = c.clientWidth; o.h = c.clientHeight; c.width = o.w * d; c.height = o.h * d; x.setTransform(d, 0, 0, d, 0, 0);
      if (o.redraw) o.redraw();
    }
    addEventListener('resize', size); size(); return o;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var mouse = { x: -999, y: -999 };
  addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  // The headline arrives word by word, like ink.
  var h = $('h1 span'), words = h.textContent.split(' ');
  if (!still) {
    $('h1').setAttribute('aria-label', h.textContent); h.setAttribute('aria-hidden', 'true'); h.textContent = '';
    words.forEach(function (w, i) { var s = document.createElement('span'); s.className = 'ink'; s.textContent = w; s.style.animationDelay = .3 + i * .35 + 's'; h.appendChild(s); h.appendChild(document.createTextNode(' ')); });
  }
  // Slow golden dust in the light.
  var c = document.createElement('canvas'); c.className = 'dust'; c.setAttribute('aria-hidden', 'true'); $('.hero').prepend(c);
  var o = fit(c), dust = []; for (var i = 0; i < 60; i++) dust.push({ x: Math.random(), y: Math.random(), r: rnd(1, 3.4), p: rnd(0, 6), v: rnd(.008, .025) });
  function motes(t) {
    o.x.clearRect(0, 0, o.w, o.h); o.x.fillStyle = '#d08a1c';
    dust.forEach(function (d) {
      var y = ((d.y - t * d.v) % 1 + 1) % 1, x = d.x + Math.sin(t * .3 + d.p) * .02;
      o.x.globalAlpha = (.25 + .35 * Math.sin(t + d.p) * Math.sin(t + d.p)) * Math.min(1, y * 5); o.x.beginPath(); o.x.arc(x * o.w, y * o.h, d.r, 0, 7); o.x.fill();
    });
  }
  // A star pattern that draws itself as you scroll, and keeps turning.
  var svg = $('.rosette'), NS = 'http://www.w3.org/2000/svg', rings = [];
  [[16, 5, 190, '#222f66'], [16, 7, 190, '#d08a1c'], [8, 3, 108, '#222f66'], [8, 2, 76, '#d08a1c']].forEach(function (r) {
    var p = document.createElementNS(NS, 'path'), d = '';
    for (var k = 0; k < r[0]; k++) {
      var a = k / r[0] * 2 * Math.PI, b = (k + r[1]) / r[0] * 2 * Math.PI;
      d += 'M' + r[2] * Math.cos(a) + ' ' + r[2] * Math.sin(a) + 'L' + r[2] * Math.cos(b) + ' ' + r[2] * Math.sin(b);
    }
    p.setAttribute('d', d); p.setAttribute('stroke', r[3]); p.setAttribute('pathLength', 1000); p.setAttribute('stroke-dasharray', 1000 / r[0]);
    svg.appendChild(p); rings.push({ p: p, seg: 1000 / r[0] });
  });
  var shown = 0;
  loop(function (t) {
    motes(t);
    var b = svg.getBoundingClientRect(), want = still ? 1 : Math.max(0, Math.min(1, (innerHeight - b.top) / (b.height * .95)));
    shown = still ? 1 : Math.max(shown, shown + (want - shown) * .04);
    rings.forEach(function (r, i) {
      r.p.setAttribute('stroke-dasharray', r.seg * shown + ' ' + r.seg * (1 - shown));
      r.p.setAttribute('transform', 'rotate(' + (t * (i % 2 ? -2.4 : 1.8)) + ')');
    });
  });
  if (still) o.redraw = function () { motes(0); };
})();
