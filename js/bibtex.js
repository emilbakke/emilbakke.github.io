/* "BibTeX" buttons: copy one entry from /files/publications.bib to the clipboard. */
(function () {
  var source = '/files/publications.bib', entries;

  // Loaded up front so the copy happens directly in the click (some browsers require that).
  fetch(source).then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (text) {
    entries = {};
    text.trim().split(/\n\s*\n(?=@)/).forEach(function (e) {
      entries[e.match(/^@\w+\{([^,]+),/)[1]] = e;
    });
  }).catch(function () {});

  document.querySelectorAll('[data-bib]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var entry = entries && entries[link.dataset.bib];
      if (!entry || !navigator.clipboard) return; // falls back to opening the .bib file
      event.preventDefault();
      navigator.clipboard.writeText(entry).then(function () {
        link.textContent = 'Copied!';
        setTimeout(function () { link.textContent = 'BibTeX'; }, 1500);
      }, function () { window.location.href = source; });
    });
  });
})();
