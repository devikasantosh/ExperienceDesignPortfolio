/* Floating back-to-top button, bottom right. Appears only after scrolling past about one screen. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.to-top{position:fixed;right:calc(18px + env(safe-area-inset-right,0px));bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:45;' +
    'width:46px;height:46px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:#c677a5;color:#fff;cursor:pointer;' +
    'box-shadow:0 4px 14px rgba(0,0,0,.28);opacity:0;visibility:hidden;transform:translateY(10px);transition:opacity .25s,transform .25s,visibility .25s,background .2s}' +
    '.to-top.show{opacity:1;visibility:visible;transform:none}' +
    '.to-top:hover{background:#a8286d}.to-top:focus-visible{outline:3px solid #a8286d;outline-offset:3px}' +
    '@media (prefers-reduced-motion:reduce){.to-top{transition:none}}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(btn);

  function update() { btn.classList.toggle('show', window.scrollY > window.innerHeight); }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  btn.addEventListener('click', function () {
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();
