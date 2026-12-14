/* Toy illustration for the AI imitation page. Not the model or data from the paper.
   Each dot is an article. A rewrite lands halfway between a random source article on the
   topic and a shared "AI style" point; diversity is the mean distance between all dots. */
(function () {
  var box = document.getElementById('imitation-toy');
  if (!box) return;
  var N = 40, STYLE = [.5, -.35], PULL = .5, SPREAD = { similar: .11, varied: .4 };
  var canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
  var slider = box.querySelector('input[type=range]'), share = box.querySelector('[data-share]'), result = box.querySelector('[data-result]');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var human, ai, pos, setting = 'similar', frame = null;

  function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); }
  function clamp(v) { return Math.max(-.92, Math.min(.92, v)); }
  function diversity(p) {
    var sum = 0, n = 0;
    for (var i = 0; i < p.length; i++) for (var j = 0; j < i; j++, n++) sum += Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
    return sum / n;
  }
  function count() { return Math.round(slider.value / 100 * N); }
  function target(i) { return i < count() ? ai[i] : human[i]; }

  function newTopic() {
    var s = SPREAD[setting];
    human = []; ai = [];
    for (var i = 0; i < N; i++) human.push([clamp(gauss() * s), clamp(gauss() * s)]);
    for (i = 0; i < N; i++) {
      var j = (i + 1 + Math.floor(Math.random() * (N - 1))) % N; // any article but its own
      ai.push(human[j].map(function (v, k) { return v * (1 - PULL) + STYLE[k] * PULL; }));
    }
    if (!pos) pos = human.map(function (p) { return p.slice(); });
  }

  function draw() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var light = document.documentElement.classList.contains('light-theme'), scale = h / 2, k = count();
    pos.forEach(function (p, i) {
      var x = w / 2 + p[0] * scale, y = h / 2 + p[1] * scale;
      ctx.globalAlpha = .85;
      ctx.beginPath();
      if (i < k) { ctx.fillStyle = light ? '#660bf8' : '#b49bff'; ctx.rect(x - 5, y - 5, 10, 10); }
      else { ctx.fillStyle = light ? '#6b7280' : '#c9c6d3'; ctx.arc(x, y, 5, 0, 6.2832); }
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function step() {
    var moving = false;
    pos.forEach(function (p, i) {
      var t = target(i);
      for (var k = 0; k < 2; k++) {
        var d = t[k] - p[k];
        if (still.matches || Math.abs(d) < .002) p[k] = t[k]; else { p[k] += d * .12; moving = true; }
      }
    });
    draw();
    frame = moving ? requestAnimationFrame(step) : null;
  }

  function update() {
    var change = Math.round((diversity(human.map(function (_, i) { return target(i); })) / diversity(human) - 1) * 100);
    share.textContent = slider.value + '%';
    result.textContent = change === 0 ? 'Diversity: unchanged' : 'Diversity: ' + Math.abs(change) + '% ' + (change > 0 ? 'higher' : 'lower') + ' than with human articles only';
    if (!frame) frame = requestAnimationFrame(step);
  }

  slider.addEventListener('input', update);
  function choose(next) {
    setting = next;
    box.querySelectorAll('[data-setting]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.setting === next); });
    newTopic(); update();
  }
  box.querySelectorAll('[data-setting]').forEach(function (button) {
    button.addEventListener('click', function () { choose(button.dataset.setting); });
  });
  // A new topic is equally likely to start out with similar or varied coverage.
  box.querySelector('[data-new]').addEventListener('click', function () { choose(Math.random() < .5 ? 'similar' : 'varied'); });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', draw);
  box.hidden = false;
  newTopic(); update();
})();
