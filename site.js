// Fills in the latest release from the public GitHub API, and the copy button.
// Without the API the page still works: every link points at the latest release page.
(function () {
  var repo = document.body.dataset.repo;
  var api = 'https://api.github.com/repos/' + repo + '/releases';

  var copy = document.getElementById('copy');
  copy.addEventListener('click', function () {
    var text = document.getElementById('cmd').textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
      .then(function () { copy.textContent = 'Copied'; })
      .catch(function () { copy.textContent = 'Select and copy'; });
    setTimeout(function () { copy.textContent = 'Copy'; }, 2000);
  });

  var platforms = [
    ['linux-x86_64', 'Linux', 'Intel / AMD 64-bit'],
    ['linux-arm64', 'Linux', 'arm64'],
    ['macos-x86_64', 'macOS', 'Intel'],
    ['macos-arm64', 'macOS', 'Apple silicon'],
  ];
  function tile(plat, asset, fallback) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = asset ? asset.browser_download_url : fallback;
    var s = document.createElement('strong'); s.textContent = plat[1];
    var d = document.createElement('span');
    d.textContent = plat[2] + (asset ? ' (' + (asset.size / 1048576).toFixed(1) + ' MB)' : '');
    a.appendChild(s); a.appendChild(d); li.appendChild(a);
    return li;
  }

  fetch(api, { headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (all) {
      var releases = all.filter(function (r) { return !r.draft && !r.prerelease; });
      if (!releases.length) return;
      var latest = releases[0];
      var version = latest.tag_name.replace(/^ai-task-manager-/, '');
      var line = document.getElementById('latest-line');
      line.textContent = 'Latest release: ' + version + ' (' + (latest.published_at || '').slice(0, 10) + '). ';
      var notes = document.createElement('a');
      notes.href = latest.html_url; notes.textContent = 'Release notes';
      line.appendChild(notes);

      var tiles = document.getElementById('assets');
      tiles.textContent = '';
      platforms.forEach(function (p) {
        var asset = latest.assets.filter(function (a) { return a.name.indexOf(p[0]) !== -1 && /\.tar\.gz$/.test(a.name); })[0];
        tiles.appendChild(tile(p, asset, latest.html_url));
      });

      var list = document.getElementById('release-list');
      list.textContent = '';
      releases.slice(1).forEach(function (r) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = r.html_url; a.textContent = r.tag_name.replace(/^ai-task-manager-/, '');
        var d = document.createElement('span'); d.className = 'date'; d.textContent = (r.published_at || '').slice(0, 10);
        li.appendChild(a); li.appendChild(d); list.appendChild(li);
      });
      if (!list.children.length) list.innerHTML = '<li class="muted">No earlier releases.</li>';
    })
    .catch(function () {
      document.getElementById('release-list').innerHTML = '<li class="muted">See all releases on GitHub.</li>';
    });
})();
