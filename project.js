/* Same-height rows: widths follow each image's shape, so every image in a row is the same height. */
(function () {
  document.querySelectorAll('.as-row--fit').forEach(function (row) {
    var figs = [].slice.call(row.querySelectorAll('figure'));
    function fit() {
      figs.forEach(function (f) {
        var im = f.querySelector('img');
        if (im && im.naturalWidth && im.naturalHeight) {
          f.style.flexGrow = im.naturalWidth / im.naturalHeight;
        }
      });
    }
    figs.forEach(function (f) {
      var im = f.querySelector('img');
      if (im) im.addEventListener('load', fit);
    });
    fit();
  });
})();

/* Highlight active sidebar link */
const links = [...document.querySelectorAll('.side a:not(.group)')];
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.hash === '#' + e.target.id)); keepInView(); });
}, { rootMargin: '-25% 0px -65% 0px' });
links.forEach(l => { const s = document.querySelector(l.hash); if (s) io.observe(s); });

/* On phones the sidebar is a sideways bar: slide it so the current section stays in view */
function keepInView() {
  const link = links.find(l => l.classList.contains('active'));
  const bar = link && link.closest('.side');
  if (!bar || bar.scrollWidth <= bar.clientWidth) return;   // not a sideways bar (desktop)
  const l = link.getBoundingClientRect(), b = bar.getBoundingClientRect();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  bar.scrollTo({ left: bar.scrollLeft + (l.left + l.width / 2) - (b.left + b.width / 2), behavior: reduce ? 'auto' : 'smooth' });
}

/* Image viewer lightbox */
(function () {
  function initLightbox() {
    var imgs = [].slice.call(document.querySelectorAll('main img:not(.as-icon):not(.project-gif):not(a img):not(button img)'));
    if (!imgs.length) return;
    var MAX_SCALE = 5;
    var box = document.createElement('div');
    box.className = 'as-lightbox';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Image viewer');
    box.innerHTML =
      '<button type="button" class="as-lightbox__close" aria-label="Close">&times;</button>' +
      '<button type="button" class="as-lightbox__prev" aria-label="Previous image">&#10094;</button>' +
      '<figure><div class="as-lightbox__stage"><img alt=""></div><figcaption></figcaption></figure>' +
      '<button type="button" class="as-lightbox__next" aria-label="Next image">&#10095;</button>';
    document.body.appendChild(box);

    var stage = box.querySelector('.as-lightbox__stage');
    var big = box.querySelector('img');
    var cap = box.querySelector('figcaption');
    var closeBtn = box.querySelector('.as-lightbox__close');
    var current = 0, lastFocus = null, s = 1, tx = 0, ty = 0;
    var dragging = false, moved = false, px = 0, py = 0, ptx = 0, pty = 0;

    function clampPan() {
      var mx = Math.max(0, (big.offsetWidth * s - stage.clientWidth) / 2);
      var my = Math.max(0, (big.offsetHeight * s - stage.clientHeight) / 2);
      tx = Math.min(mx, Math.max(-mx, tx));
      ty = Math.min(my, Math.max(-my, ty));
    }
    function apply(animate) {
      box.classList.toggle('is-zoomed', s > 1.001);
      box.classList.toggle('no-anim', !animate);
      big.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
    }
    function zoomTo(next, qx, qy, centre) {
      next = Math.min(MAX_SCALE, Math.max(1, next));
      var ux = (qx - tx) / s, uy = (qy - ty) / s;
      s = next;
      if (centre) { tx = -s * ux; ty = -s * uy; }
      else { tx = qx - s * ux; ty = qy - s * uy; }
      if (s <= 1.001) { s = 1; tx = 0; ty = 0; }
      clampPan(); apply(true);
    }
    function stagePoint(e) {
      var r = stage.getBoundingClientRect();
      return { x: e.clientX - (r.left + r.width / 2), y: e.clientY - (r.top + r.height / 2) };
    }
    function captionFor(im) {
      var fig = im.closest('figure');
      var el = fig ? fig.querySelector('figcaption') : null;
      var node = fig || im;
      if (!el && node.nextElementSibling && node.nextElementSibling.tagName === 'FIGCAPTION') el = node.nextElementSibling;
      if (!el) {
        var next = (im.closest('.as-pair, .as-row, .as-compare') || node).nextElementSibling;
        while (next && (next.tagName === 'IMG' || next.tagName === 'BR')) next = next.nextElementSibling;
        if (next && next.matches('figcaption, p[style*="text-align: center"]')) el = next;
      }
      return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
    }
    function show(n) {
      current = (n + imgs.length) % imgs.length;
      var im = imgs[current];
      s = 1; tx = 0; ty = 0; apply(false);
      big.src = im.currentSrc || im.src;
      big.alt = im.alt;
      cap.textContent = captionFor(im);
    }
    function open(n) {
      lastFocus = document.activeElement;
      show(n); box.hidden = false; document.body.style.overflow = 'hidden'; closeBtn.focus();
    }
    function close() {
      box.hidden = true; s = 1; tx = 0; ty = 0; apply(false); document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    imgs.forEach(function (im, n) {
      im.tabIndex = 0; im.setAttribute('role', 'button'); im.setAttribute('aria-label', 'Enlarge image: ' + im.alt);
      im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); } });
    });
    document.addEventListener('click', function (e) {
      var im = e.target.closest ? e.target.closest('img') : null;
      var n = imgs.indexOf(im);
      if (n < 0) return;
      e.preventDefault(); e.stopImmediatePropagation(); open(n);
    }, true);
    stage.addEventListener('click', function (e) {
      if (moved) { moved = false; return; }
      if (s > 1) { zoomTo(1, 0, 0, false); return; }
      if (e.target !== big) { close(); return; }
      var p = stagePoint(e);
      var natural = big.naturalWidth ? big.naturalWidth / big.offsetWidth : 2;
      zoomTo(Math.max(2, natural), p.x, p.y, true);
    });
    stage.addEventListener('wheel', function (e) {
      e.preventDefault(); var p = stagePoint(e); zoomTo(s * Math.exp(-e.deltaY * 0.0015), p.x, p.y, false);
    }, { passive: false });
    stage.addEventListener('pointerdown', function (e) {
      moved = false; if (s <= 1) return;
      dragging = true; px = e.clientX; py = e.clientY; ptx = tx; pty = ty;
      stage.setPointerCapture(e.pointerId); box.classList.add('is-dragging');
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - px, dy = e.clientY - py;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      tx = ptx + dx; ty = pty + dy; clampPan(); apply(false);
    });
    function endDrag() { dragging = false; box.classList.remove('is-dragging'); }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    closeBtn.addEventListener('click', close);
    box.querySelector('.as-lightbox__prev').addEventListener('click', function () { show(current - 1); });
    box.querySelector('.as-lightbox__next').addEventListener('click', function () { show(current + 1); });
    box.addEventListener('click', function (e) { if (!e.target.closest('.as-lightbox__stage, button')) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLightbox);
  } else {
    initLightbox();
  }
})();

/* Sidebar smooth scroll */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.side a[href^="#"]') : null;
    if (!a) return;
    var target = document.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault(); e.stopImmediatePropagation();
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    try { history.replaceState(null, '', a.getAttribute('href')); } catch (err) { }
    setTimeout(function () { target.scrollIntoView({ behavior: 'auto', block: 'start' }); }, 900);
  }, true);
})();
