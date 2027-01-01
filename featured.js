/* Homepage layout: 3 featured postcards, "other projects" title, filter bar, then the other sections.
   Load after the script that builds the projects. */
(function () {
  var group = document.querySelector('.group#featured');
  var bar = document.querySelector('.filters');
  if (!group || !bar) return;

  // ===== EDIT ROLES HERE ===== text on the left side of each featured postcard
  var ROLES = {
    // Titanic  (\u00a0 is a space that never breaks onto a new line)
    'encore.html': 'Experience\u00a0Design, Narrative, Experiential Graphic Design, Prop Fabrication',
    // Little Owl
    'littleowl.html': 'UX, UI Design, Concept Art, Prototyping',
    // Mid-Way
    'midway.html': 'Production, Fabrication, Playtesting'
  };

  var css = document.createElement('style');
  css.textContent = [
    /* measurements taken from the Figma frame; 1cqw = 1% of one postcard's width */
    '.feat{--c:var(--museum);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;width:max(84vw,min(92vw,1200px));max-width:1600px;box-sizing:border-box;padding-right:2.2vw;margin:0 0 110px 50%;transform:translateX(-50%);scroll-margin-top:110px}',
    '.feat-title{grid-column:1/-1;margin:0}',
    '.pc-wrap{container-type:inline-size}',
    '.pc-feat{display:block;position:relative;height:98cqw;color:#222;text-decoration:none}',
    '.pc-feat:focus-visible{outline:3px solid var(--c);outline-offset:6px}',
    /* polaroid: same border on top and sides, deep bottom border */
    '.pc-pic{position:absolute;z-index:1;left:7cqw;top:7cqw;width:48.7cqw;height:49cqw;padding:4.1cqw 4.1cqw 13.7cqw;box-sizing:border-box;background:#e8c0d8;transform:rotate(-20.6deg);box-shadow:0 .8cqw 1.8cqw rgba(0,0,0,.3)}',
    '.pc-pic img{display:block;width:100%;height:100%;object-fit:cover}',
    '.pc-feat{transition:transform .25s}',
    '.pc-feat:hover,.pc-feat:focus-visible{transform:translateY(-8px) rotate(-1deg)}',
    '@media (prefers-reduced-motion:reduce){.pc-feat{transition:none}}',
    '.pc-back{position:absolute;left:15.6cqw;top:30cqw;right:0;bottom:0;background:#fdfbf4;border-radius:3.2cqw;box-shadow:0 .8cqw 2cqw rgba(0,0,0,.22)}',
    '.pc-roles{position:absolute;left:3.5cqw;bottom:5.4cqw;width:33cqw;font-size:max(11.5px,2.8cqw);line-height:1.54}',
    '.pc-text{position:absolute;left:38cqw;right:1cqw;top:21cqw;bottom:4.4cqw;padding-left:3cqw;border-left:1px solid #9c5a80;display:flex;flex-direction:column;justify-content:flex-end}',
    '.pc-text h3{font-size:max(14px,3.8cqw);line-height:1.4;color:#9c5a80;margin:0 0 .4cqw}',
    '.pc-text p{font-size:max(11.5px,2.8cqw);line-height:1.54;margin:0 0 1cqw;padding-right:1cqw}',
    '.pc-back .postmark{top:3.7cqw;right:3.4cqw;width:16.8cqw;height:16.8cqw}',
    '.pc-back .postmark .waves{display:block;right:88%;top:26%;width:58%;height:45%}',
    '.other-title{text-align:center;font-size:clamp(20px,2vw,28px);margin:0 0 30px;color:inherit}',
    '.other-title.feat-title{margin:0}',
    '@media (max-width:900px){.feat{grid-template-columns:minmax(0,1fr);width:100%;max-width:600px;padding:0;margin:0 auto 110px;transform:none}}'
  ].join('');
  document.head.appendChild(css);

  var feat = document.createElement('section');
  feat.className = 'feat';
  feat.id = 'featured';
  feat.setAttribute('aria-label', 'Featured projects');

  var featTitle = document.createElement('h2');
  featTitle.className = 'other-title feat-title';
  featTitle.textContent = 'featured projects';
  feat.appendChild(featTitle);

  var copies = document.createDocumentFragment();   // the same three also open the LBE section

  group.querySelectorAll('.card').forEach(function (card) {
    copies.appendChild(card.cloneNode(true));       // copy before the postcard takes its parts
    var href = card.getAttribute('href');
    var wrap = document.createElement('div');
    wrap.className = 'pc-wrap';
    wrap.innerHTML = '<a class="pc-feat"><span class="pc-pic"></span><span class="pc-back" style="display:block">' +
      '<span class="pc-roles" style="display:block"></span><span class="pc-text" style="display:block"></span></span></a>';
    wrap.querySelectorAll('[style]').forEach(function (el) { el.removeAttribute('style'); el.classList.add('pc-block'); });
    wrap.querySelector('a').href = href;
    var img = card.querySelector('img');
    if (img) { img.loading = 'eager'; wrap.querySelector('.pc-pic').appendChild(img); }
    wrap.querySelector('.pc-roles').textContent = ROLES[href] ||
      Array.from(card.querySelectorAll('.tags span'), function (s) { return s.textContent; }).join(', ');
    wrap.querySelector('.pc-text').append(card.querySelector('h3'), card.querySelector('p'));
    var h3 = wrap.querySelector('h3');              // keep "Pre-Show Experience" together on one line
    h3.innerHTML = h3.innerHTML.replace('Pre-Show Experience', '<span style="white-space:nowrap">Pre-Show Experience</span>');
    var stamp = card.querySelector('.postmark');
    if (stamp) wrap.querySelector('.pc-back').appendChild(stamp);
    feat.appendChild(wrap);
  });
  css.textContent = '.pc-block{display:block}' + css.textContent;

  var title = document.createElement('h2');
  title.className = 'other-title';
  title.textContent = 'other projects';
  var lbe = document.querySelector('.group#experience .cards');
  if (lbe) lbe.prepend(copies);
  group.remove();
  bar.before(feat, title);
  if (location.hash === '#featured') feat.scrollIntoView();
})();
