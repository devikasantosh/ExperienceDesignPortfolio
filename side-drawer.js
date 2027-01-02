/* Phones: the sidebar becomes a drawer, opened by a button that names the current section */
(function () {
  var side = document.querySelector('.side');
  if (!side) return;
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'side-toggle';
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span aria-hidden="true">&#9776;</span> <span></span>';
  var shade = document.createElement('div');
  shade.className = 'side-shade';
  side.before(btn, shade);
  side.parentElement.classList.add('has-drawer');

  function label() {
    var a = side.querySelector('a.active') || side.querySelector('a:not(.group)');
    if (a) btn.lastElementChild.textContent = a.textContent;
  }
  function set(open) {
    side.classList.toggle('open', open);
    shade.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) setTimeout(function () { var a = side.querySelector('a.active') || side.querySelector('a'); if (a) a.focus(); }, 60);
  }
  label();
  new MutationObserver(label).observe(side, { subtree: true, attributes: true, attributeFilter: ['class'] });
  btn.addEventListener('click', function () { set(true); });
  shade.addEventListener('click', function () { set(false); });
  // on window, so it runs before the smooth-scroll handler stops the click
  window.addEventListener('click', function (e) {
    if (side.classList.contains('open') && e.target.closest('.side a')) set(false);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && side.classList.contains('open')) { set(false); btn.focus(); }
  });
  window.matchMedia('(min-width: 801px)').addEventListener('change', function () { set(false); });
})();
