/* Dark theme by default; visitors can switch to light, and the choice is remembered. */
(function () {
  var root = document.documentElement;

  function isLight() { return root.classList.contains('light-theme'); }

  function saved() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }

  // Runs in <head>, before the page is painted, to avoid a flash of the wrong theme.
  if (saved() === 'light') root.classList.add('light-theme');

  document.addEventListener('DOMContentLoaded', function () {
    var button = document.getElementById('theme-toggle');
    var meta = document.querySelector('meta[name="theme-color"]');

    function update() {
      var label = isLight() ? 'Switch to dark theme' : 'Switch to light theme';
      button.setAttribute('aria-label', label);
      button.title = isLight() ? 'Come to the dark side' : 'Join the light side';
      button.firstElementChild.className = 'fa ' + (isLight() ? 'fa-moon-o' : 'fa-sun-o');
      if (meta) meta.content = isLight() ? '#660bf8' : '#1c1b24';
    }

    if (!button) return;
    button.hidden = false;
    update();
    button.addEventListener('click', function () {
      root.classList.toggle('light-theme');
      try { localStorage.setItem('theme', isLight() ? 'light' : 'dark'); } catch (e) {}
      update();
    });
  });
})();
