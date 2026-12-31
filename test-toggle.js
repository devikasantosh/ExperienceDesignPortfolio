/* User-testing toggle. Loaded in the <head> of every page.
   Open any page with ?test=1 to show the panel.
   Share links: ?theme=dark|light  &grid=s|m|l  &len=long|short */
(function () {
  // long and short file for each page. Add 'playground-short.html' here when you have it.
  var PAGES = {
    index:      { long: 'index.html',      short: 'index-light-short.html', dark: 'table-new.css',  light: 'index-light.css' },
    playground: { long: 'playground.html', short: null,                     dark: 'playground.css', light: 'playground-light.css' },
    about:      { long: 'about.html',      short: null }
  };
  var SIZES = { s: 40, m: 80, l: 130 };
  var OPTIONS = { theme: ['dark', 'light'], grid: ['s', 'm', 'l'], len: ['long', 'short'] };

  var file = location.pathname.split('/').pop() || 'index.html';
  var key = /^playground/.test(file) ? 'playground' : /^about/.test(file) ? 'about' : 'index';
  var page = PAGES[key];
  var query = new URLSearchParams(location.search);

  var state = {};
  try { state = JSON.parse(sessionStorage.getItem('uxtest')) || {}; } catch (e) {}
  Object.keys(OPTIONS).forEach(function (k) {
    if (OPTIONS[k].indexOf(query.get(k)) > -1) state[k] = query.get(k);
  });
  if (query.has('test')) state.panel = query.get('test') !== '0';
  function save() { try { sessionStorage.setItem('uxtest', JSON.stringify(state)); } catch (e) {} }
  save();

  function urlFor(name) {
    var q = new URLSearchParams();
    Object.keys(OPTIONS).forEach(function (k) { if (state[k]) q.set(k, state[k]); });
    if (state.panel) q.set('test', '1');
    var s = q.toString();
    return name + (s ? '?' + s : '') + location.hash;
  }

  // long / short are separate files
  var wanted = state.len && page[state.len];
  if (wanted && wanted !== file) { location.replace(urlFor(wanted)); return; }

  var sheet = page.dark && document.querySelector(
    'link[href="' + page.dark + '"], link[href="' + page.light + '"]');
  function theme() {
    if (!sheet) return 'light';
    return sheet.getAttribute('href') === page.light ? 'light' : 'dark';
  }

  var style = document.createElement('style');
  document.head.appendChild(style);

  function apply() {
    if (sheet && state.theme) sheet.setAttribute('href', page[state.theme]);
    var n = SIZES[state.grid];
    var t = theme();
    if (!n && !state.theme) { style.textContent = ''; return; }
    var fade = key === 'playground' && t === 'light';   // its grid lives on body::before
    n = n || (t === 'dark' ? 40 : key === 'about' ? 130 : 80);
    var alpha = t === 'dark' ? 0.12 : key === 'about' ? 0.4 : fade ? 0.35 : 0.14;
    var width = key === 'about' ? 1.5 : 1;
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='" + n + "' height='" + n + "'>" +
      "<path d='M0 " + width / 2 + "H" + n + "M" + width / 2 + " 0V" + n + "' fill='none' stroke='" +
      (t === 'dark' ? 'white' : 'black') + "' stroke-opacity='" + alpha + "' stroke-width='" + width + "'/></svg>";
    style.textContent = (fade ? 'body::before' : 'body') +
      '{background-image:url("data:image/svg+xml,' + encodeURIComponent(svg) + '")!important;' +
      'background-size:' + n + 'px ' + n + 'px!important}';
  }
  apply();

  document.addEventListener('DOMContentLoaded', function () {
    if (!state.panel) return;
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;background:#fff;color:#111;' +
      'padding:10px;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.35);font:12px system-ui,sans-serif';

    function button(label, on, enabled, click) {
      var b = document.createElement('button');
      b.textContent = label;
      b.disabled = !enabled;
      b.style.cssText = 'margin:2px;padding:4px 9px;border:1px solid #111;border-radius:6px;cursor:pointer;' +
        'font:inherit;background:' + (on ? '#111' : '#fff') + ';color:' + (on ? '#fff' : '#111') +
        (enabled ? '' : ';opacity:.3;cursor:default');
      b.onclick = click;
      return b;
    }
    function row(name, k, labels, current, enabled) {
      var r = document.createElement('div');
      r.append(name + ' ');
      OPTIONS[k].forEach(function (v, i) {
        r.append(button(labels[i], current === v, enabled, function () {
          state[k] = v; save();
          if (k === 'len') location.assign(urlFor(page[v]));
          else { history.replaceState(null, '', urlFor(file)); apply(); draw(); }
        }));
      });
      return r;
    }
    function draw() {
      box.replaceChildren(
        row('Theme', 'theme', ['Dark', 'Light'], theme(), !!sheet),
        row('Grid', 'grid', ['Small', 'Medium', 'Large'], state.grid, true),
        row('Length', 'len', ['Long', 'Short'], file === page.short ? 'short' : 'long', !!page.short),
        button('Hide panel', false, true, function () {
          state.panel = false; save(); history.replaceState(null, '', urlFor(file)); box.remove();
        }),
        button('Reset', false, true, function () {
          try { sessionStorage.removeItem('uxtest'); } catch (e) {}
          location.assign(page.long + '?test=1' + location.hash);
        })
      );
    }
    draw();
    document.body.appendChild(box);
  });
})();
