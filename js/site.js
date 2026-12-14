/* Runs in <head> so the saved theme applies before anything is painted. */
(function () {
  var root = document.documentElement, ID = 'G-JZJ3HDTH7J';
  try { if (localStorage.getItem('theme') === 'light') root.classList.add('light-theme'); } catch (e) {}

  // Google Analytics, on the live site only, so local previews are not counted.
  if (location.hostname === 'emilbakke.github.io') {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', ID);
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var theme = document.getElementById('theme');
    function label() {
      var light = root.classList.contains('light-theme');
      theme.textContent = light ? 'Dark' : 'Light';
      theme.title = light ? 'Come to the dark side' : 'Join the light side';
      theme.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
      document.querySelector('meta[name="theme-color"]').content = light ? '#f6f7fc' : '#14163c';
    }
    theme.addEventListener('click', function () {
      root.classList.toggle('light-theme');
      try { localStorage.setItem('theme', root.classList.contains('light-theme') ? 'light' : 'dark'); } catch (e) {}
      label();
    });
    label();

    var menu = document.querySelector('nav');
    function stuck() { menu.classList.toggle('stuck', window.scrollY > 8); }
    window.addEventListener('scroll', stuck, { passive: true });
    stuck();

    var portrait = document.querySelector('.portrait');
    if (portrait) portrait.addEventListener('click', function () { portrait.setAttribute('aria-pressed', portrait.getAttribute('aria-pressed') !== 'true'); });

    var buttons = document.querySelectorAll('[data-bib]'), bib = {};
    if (!buttons.length) return;
    fetch('/files/publications.bib?v=2').then(function (r) { return r.text(); }).then(function (text) {
      text.trim().split(/\n\s*\n(?=@)/).forEach(function (e) { bib[e.match(/\{([^,]+),/)[1]] = e; });
    });
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var pre = b.closest('li').querySelector('pre');
        pre.textContent = bib[b.dataset.bib] || 'The citation could not be loaded.';
        pre.hidden = !pre.hidden;
        b.setAttribute('aria-expanded', !pre.hidden);
        if (pre.hidden || !bib[b.dataset.bib] || !navigator.clipboard) return;
        navigator.clipboard.writeText(pre.textContent).then(function () {
          b.textContent = 'Copied';
          setTimeout(function () { b.textContent = 'BibTeX'; }, 1500);
        }, function () {});
      });
    });
  });
})();
