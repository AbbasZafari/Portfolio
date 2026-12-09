/* runs before the page body: on English links, show the English name and title straight away */
(function () {
  var q = /[?&]lang=(en|fa)\b/.exec(location.search), saved = null;
  try { saved = localStorage.getItem('pf-ui-lang'); } catch (e) {}
  var lang = q ? q[1] : saved;
  if (lang !== 'en') return;
  var m = function (n) { var el = document.querySelector('meta[name="' + n + '"]'); return el ? el.content : ''; };
  var title = m('pf-title-en'), name = m('pf-name-en');
  document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr';
  if (title) document.title = title;
  if (name) document.addEventListener('DOMContentLoaded', function () { var b = document.getElementById('brand'); if (b) b.textContent = name; });
})();
