(() => {
  const footer = document.getElementById('footer');
  if (!footer) return;
  const box    = document.getElementById('mailbox');
  const hint   = document.getElementById('hint');
  const GROUND = 30, LW = 46, LH = 33, MAX_LETTERS = 9;
  const COLORS = ['#c677a5', '#ddb9f7', '#b8f5ef', '#f6f5b0', '#dff7c4'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let inside = 0, tick = 0, doorTimer;

  const spiral = (cx, cy, k, turns) => { let d = ''; for (let t = 0; t <= turns * Math.PI * 2; t += .3) { const r = .4 + t * k; d += (d ? 'L' : 'M') + (cx + r * Math.cos(t)).toFixed(1) + ' ' + (cy + r * Math.sin(t)).toFixed(1); } return d; };
  const letterSVG = c => `<svg viewBox="0 0 56 40"><rect x="1" y="1" width="54" height="38" rx="4" fill="${c}"/>
    <rect x="38" y="5" width="13" height="15" rx="1.5" fill="rgba(0,0,0,.22)" stroke="#fff" stroke-width="1.6" stroke-dasharray="1.6 1.6"/>
    <path d="${spiral(44.5, 12.5, .28, 2.3)}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1" stroke-linecap="round"/>
    <path d="M6 25h24M6 30h17M6 35h21" stroke="#222" stroke-width="1.5" stroke-linecap="round" opacity=".6"/></svg>`;
  const rand = (a, b) => a + Math.random() * (b - a);
  const groundY = () => footer.clientHeight - GROUND - LH + rand(-4, 6);
  const doorPos = () => ({ x: box.offsetLeft + box.offsetWidth * .86, y: box.offsetTop + box.offsetHeight * .24 });

  function addLetter(x, y) {
    const el = document.createElement('div');
    el.className = 'letter';
    el.style.cssText = `left:${x}px; top:${y}px; --rot:${rand(-28, 28)}deg`;
    el.innerHTML = letterSVG(COLORS[tick++ % COLORS.length]);
    el.addEventListener('pointerdown', e => startDrag(e, el));
    footer.appendChild(el);
    const all = footer.querySelectorAll('.letter');
    if (all.length > MAX_LETTERS) all[0].remove();
    return el;
  }

  function openDoor(ms = 900) {
    box.classList.add('open', 'up');
    clearTimeout(doorTimer);
    doorTimer = setTimeout(() => { box.classList.remove('open'); if (!inside) box.classList.remove('up'); }, ms);
  }

  box.addEventListener('click', () => {
    hint.classList.add('gone');
    openDoor();
    if (inside > 0) inside--;
    const d = doorPos();
    const fx = box.offsetLeft + box.offsetWidth + rand(10, 150), fy = groundY();
    const el = addLetter(fx, fy);
    const rot = parseFloat(el.style.getPropertyValue('--rot'));
    const dx = d.x - fx, dy = d.y - fy;
    if (!reduce) el.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(.3)`, opacity: 0 },
      { transform: `translate(${dx * .45}px, ${dy - 70}px) rotate(${rot * .4}deg) scale(1)`, opacity: 1, offset: .45 },
      { transform: `translate(0, 0) rotate(${rot}deg) scale(1)`, opacity: 1 }
    ], { duration: 750, easing: 'cubic-bezier(.3,.6,.4,1)' });
  });

  function startDrag(e, el) {
    e.preventDefault(); hint.classList.add('gone');
    el.setPointerCapture(e.pointerId);
    el.classList.remove('fall'); el.classList.add('drag');
    const f = footer.getBoundingClientRect(), r = el.getBoundingClientRect();
    const offX = e.clientX - r.left, offY = e.clientY - r.top;
    const move = ev => {
      el.style.left = Math.min(footer.clientWidth - LW, Math.max(0, ev.clientX - f.left - offX)) + 'px';
      el.style.top  = Math.min(footer.clientHeight - LH, Math.max(0, ev.clientY - f.top - offY)) + 'px';
    };
    const up = ev => {
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      el.classList.remove('drag');
      const b = box.getBoundingClientRect(), pad = 12;
      const over = ev.clientX > b.left - pad && ev.clientX < b.right + pad && ev.clientY > b.top - pad && ev.clientY < b.bottom + pad;
      if (over) post(el);
      else { el.classList.add('fall'); el.style.top = groundY() + 'px'; }
    };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }

  function post(el) {
    inside++; openDoor(1100);
    const d = doorPos(), r = { x: el.offsetLeft, y: el.offsetTop };
    if (reduce) return el.remove();
    el.animate([
      { transform: `rotate(${el.style.getPropertyValue('--rot')}) scale(1.18)`, opacity: 1 },
      { transform: `translate(${d.x - r.x - 20}px, ${d.y - r.y - 10}px) rotate(0deg) scale(.35)`, opacity: 0 }
    ], { duration: 450, easing: 'ease-in', fill: 'forwards' }).onfinish = () => el.remove();
  }

  const FORM_ENDPOINT = '';
  const MAIL_TO = 'devikasantosh@gmail.com';
  const form = document.getElementById('pcForm'), statusEl = document.getElementById('pcStatus');
  const sendBtn = form.querySelector('.pc-send');
  const say = (txt, cls = '', ms = 0) => { statusEl.textContent = txt; statusEl.className = 'pc-hi ' + cls; if (ms) setTimeout(() => say('say hello!'), ms); };

  function mailAway() {
    const f = footer.getBoundingClientRect(), b = sendBtn.getBoundingClientRect();
    post(addLetter(b.left - f.left, b.top - f.top - 8));
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get('website')) return say('sent! thank you ♡', 'ok', 4000);
    sendBtn.disabled = true; say('sending…');
    try {
      if (FORM_ENDPOINT) {
        const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(r.status);
      } else {
        const name = fd.get('name') || 'a friend';
        location.href = 'mailto:' + MAIL_TO + '?subject=' + encodeURIComponent('hello from ' + name) +
          '&body=' + encodeURIComponent(fd.get('message') + '\n\n' + name + ' <' + fd.get('email') + '>');
      }
      form.reset(); mailAway(); say('sent! thank you ♡', 'ok', 5000);
    } catch (err) { say('oops, please try again', 'err', 5000); }
    sendBtn.disabled = false;
  });

  const seed = () => { const x0 = box.offsetLeft + box.offsetWidth + 6; [0, 1, 2].forEach(i => addLetter(x0 + i * 38 + rand(0, 10), groundY())); };
  document.fonts.ready.then(seed);
  addEventListener('resize', () => footer.querySelectorAll('.letter').forEach(l => { l.style.top = groundY() + 'px'; }));
})();