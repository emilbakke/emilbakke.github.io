/* A quiet network drifting behind the biography. */
(function () {
  var section = document.getElementById('about');
  if (!section || !window.requestAnimationFrame) return;
  var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.className = 'network-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  section.insertBefore(canvas, section.firstChild);

  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var LINK = 150, nodes = [], w = 0, h = 0, pointer = null, visible = true, frame = null, last = 0;

  function resize() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2), oldW = w, oldH = h;
    w = section.clientWidth; h = section.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    var count = Math.max(18, Math.min(80, Math.round(w * h / 17000)));
    nodes.forEach(function (n) { n.x *= w / oldW; n.y *= h / oldH; });
    while (nodes.length < count) nodes.push({
      x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 2,
      vx: (Math.random() - .5) * 14, vy: (Math.random() - .5) * 14
    });
    nodes.length = count;
    draw();
  }

  function line(a, b, reach, strength) {
    var d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > reach) return;
    ctx.globalAlpha = (1 - d / reach) * strength;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }

  function draw() {
    var light = document.documentElement.classList.contains('light-theme');
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = ctx.fillStyle = light ? '#660bf8' : '#b49bff';
    ctx.lineWidth = 1;
    nodes.forEach(function (n, i) {
      for (var j = 0; j < i; j++) line(n, nodes[j], LINK, light ? .16 : .2);
      if (pointer) line(n, pointer, 190, .5);
      ctx.globalAlpha = light ? .25 : .35;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.2832); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    var dt = Math.min((now - last) / 1000, .05); last = now;
    nodes.forEach(function (n) {
      n.x += n.vx * dt; n.y += n.vy * dt;
      if (n.x < 0 || n.x > w) { n.vx = Math.abs(n.vx) * (n.x < 0 ? 1 : -1); }
      if (n.y < 0 || n.y > h) { n.vy = Math.abs(n.vy) * (n.y < 0 ? 1 : -1); }
    });
    draw();
    frame = requestAnimationFrame(tick);
  }

  // Only animate while the section is on screen and the visitor accepts motion.
  function update() {
    var run = visible && !document.hidden && !still.matches;
    if (run && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    if (!run && frame) { cancelAnimationFrame(frame); frame = null; }
  }

  section.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || still.matches) return;
    var box = section.getBoundingClientRect();
    pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
  });
  section.addEventListener('pointerleave', function () { pointer = null; });
  document.addEventListener('visibilitychange', update);
  if (still.addEventListener) still.addEventListener('change', update);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; update(); }).observe(section);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  if (window.ResizeObserver) new ResizeObserver(resize).observe(section); else window.addEventListener('resize', resize);
  resize(); update();
})();
