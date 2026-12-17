/* ===== Projects: drop your video files in assets/video/ and set the paths here ===== */
const PROJECTS = {
  ps: { title: 'Panty & Stocking Title Sequence', poster: 'assets/video/ps-poster.jpg', video: 'assets/video/panty-stocking.mp4', caseStudy: '#panty-stocking',
        blurb: 'For this project, I created a title sequence inspired by Panty & Stocking with Garterbelt. I wanted to capture the show’s bold, chaotic, and playful personality in a fast-paced motion piece that still feels visually organized.' },
  gm: { title: 'GENTLE MONSTER Brand Identity', poster: 'assets/video/gm-poster.jpg', video: 'assets/video/gentle-monster.mp4', caseStudy: '#gentle-monster',
        blurb: 'A motion-based brand identity for GENTLE MONSTER: cold, metallic and futuristic, built around chrome forms, star-like glints and bold type, designed in horizontal, vertical and square formats. Music: “Gala” by XG.' },
  cc: { title: 'Creative Collision: Gravity', poster: 'assets/video/cc-poster.jpg', video: 'assets/video/creative-collision-gravity.mp4', caseStudy: '#creative-collision',
        blurb: 'A 19.62-second multimedia piece made in three days by a mixed-year group of ten designers at Creative Collision, for the prompt “Gravity”, asking “What is gravity?” through 3D, 2D, film, collage and animation.' },
};

/* ===== Router ===== */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const views = { home: 'view-home', case: 'view-case', caseGm: 'view-case-gm', caseCc: 'view-case-cc', stub: 'view-stub', about: 'view-about', contact: 'view-contact', resume: 'view-resume' };
const STUBS = {
  about: ['About', 'This page is still being built. Check back soon.'],
  'b-sides': ['B-Sides', 'Side projects and experiments are on their way.'],
  resume: ['Resume', 'My resume will live here soon.'],
  contact: ['Contact', 'Contact details are coming soon.'],
};
const win = document.getElementById('win'), slot = document.getElementById('win-slot'), scrim = document.getElementById('scrim');
const roller = document.getElementById('roller');
let expanded = false, closeTimer = 0;

function showView(id) { for (const v of Object.values(views)) document.getElementById(v).hidden = v !== id; }
function setNav(r) {
  document.querySelectorAll('.nav a').forEach(a => a.removeAttribute('aria-current'));
  const map = { portfolio: 'portfolio', 'panty-stocking': 'portfolio', 'gentle-monster': 'portfolio', 'creative-collision': 'portfolio', about: 'about', 'b-sides': 'b-sides', resume: 'resume', contact: 'contact' };
  const hit = document.querySelector(`.nav a[href="#${map[r] || ''}"]`);
  if (hit) hit.setAttribute('aria-current', 'page');
}

/* Title bar text rolls: the old line slides out, the new one slides in behind it */
function roll(text, dir = 'up', instant = false) {
  const spans = roller.querySelectorAll('span');
  const cur = spans[spans.length - 1];
  if (cur && cur.textContent === text) return;
  spans.forEach(sp => { if (sp !== cur) sp.remove(); });
  const n = document.createElement('span'); n.textContent = text; roller.append(n);
  if (expanded && roller.closest('#win').classList.contains('expanded')) requestAnimationFrame(fitRoller);
  if (!cur) return;
  if (instant || reduceMotion) { cur.remove(); return; }
  const d = dir === 'up' ? 1 : -1, opt = { duration: 460, easing: 'cubic-bezier(.65,0,.25,1)' };
  cur.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-110 * d}%)` }], { ...opt, fill: 'forwards' }).onfinish = () => cur.remove();
  n.animate([{ transform: `translateY(${110 * d}%)` }, { transform: 'translateY(0)' }], opt);
}

/* Long titles shrink just enough to fit the bar instead of getting cut off */
function fitRoller() {
  roller.style.transition = 'none';
  roller.style.fontSize = '';
  if (!expanded) { void roller.offsetWidth; roller.style.transition = ''; return; }
  const sp = roller.querySelector('span:last-child');
  let fs = parseFloat(getComputedStyle(roller).fontSize);
  while (sp && sp.scrollWidth > sp.clientWidth + 1 && fs > 22) { fs -= 2; roller.style.fontSize = fs + 'px'; }
  void roller.offsetWidth; roller.style.transition = '';
}
addEventListener('resize', () => { if (expanded) fitRoller(); });

/* The welcome window grows into the portfolio window, and shrinks back */
function targetRect() {
  // the window always lives below the status bar, with its bottom edge in view
  const tb = document.querySelector('.topbar').getBoundingClientRect().bottom;
  const bb = 0;
  if (win.classList.contains('full')) {
    const m = 8;
    return { left: m, top: tb + m, width: innerWidth - 2 * m, height: innerHeight - tb - bb - 2 * m };
  }
  const g = Math.max(16, Math.min(44, innerWidth * .03));   // the same side gutter as the home screen, top bar to bottom edge
  return { left: g, top: tb, width: innerWidth - 2 * g, height: innerHeight - tb - bb };
}
function place(r) { Object.assign(win.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); }
// remember where the portfolio was opened from, so the window can pop out of that spot
let popFrom = null;
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#portfolio"]');
  if (a) { const r = a.getBoundingClientRect(); popFrom = [r.left + r.width / 2, r.top + r.height / 2]; }
}, true);
/* the wipe: one bright scan line moves across the screen; on one side of it is the portfolio, on the other the home view */
const wipeLine = document.createElement('div');
wipeLine.className = 'wipe-line'; wipeLine.setAttribute('aria-hidden', 'true'); document.body.append(wipeLine);
function wipe(from, to, dur) {
  const homeV = document.getElementById(views.home);
  const tb = document.querySelector('.topbar').getBoundingClientRect().bottom, h = innerHeight - tb;
  const ease = 'cubic-bezier(.7,0,.3,1)', opt = { duration: dur, easing: ease, fill: 'forwards', id: 'wipe' };
  [win, homeV].forEach(e => e.getAnimations().filter(a => a.id === 'wipe').forEach(a => a.cancel()));
  const a = win.animate([{ clipPath: `inset(0 0 ${(1 - from) * 100}% 0)` }, { clipPath: `inset(0 0 ${(1 - to) * 100}% 0)` }], opt);
  homeV.animate([{ clipPath: `inset(${from * 100}% 0 0 0)` }, { clipPath: `inset(${to * 100}% 0 0 0)` }], opt);
  wipeLine.animate([{ top: tb + from * h + 'px', opacity: 1 }, { top: tb + to * h + 'px', opacity: 1, offset: .88 }, { top: tb + to * h + 'px', opacity: 0 }],
    { duration: dur * 1.14, easing: ease });
  return a.finished.catch(() => {});
}
/* what comes in behind the line: the title decodes out of noise, then the tags and the projects, one by one */
let revealIv = 0;
function revealPortfolio() {
  const head = win.querySelector('.port-head'), title = head.querySelector('h2'), tags = win.querySelector('.port-jump');
  const cards = [...win.querySelectorAll('#grid .card')];
  const rise = (el, delay, from) => el && el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }],
    { duration: 560, delay, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  rise(head, 90, 'scaleX(.94)'); rise(tags, 260, 'translateY(10px)');
  win.querySelectorAll('.sec-head').forEach((h, k) => rise(h, 320 + k * 420, 'translateY(18px)'));
  cards.forEach((c, k) => rise(c, 380 + k * 120, 'translateY(34px)'));
  rise(win.querySelector('.soon-tile'), 820, 'translateY(34px)');
  // each thumbnail flickers on like a monitor
  cards.forEach((c, k) => { const th = c.querySelector('.thumb'); th && th.animate(
    [{ opacity: 0, filter: 'brightness(3)' }, { opacity: 1, filter: 'brightness(2.2)', offset: .2 }, { filter: 'brightness(.35)', offset: .4 },
     { filter: 'brightness(1.7)', offset: .55 }, { filter: 'brightness(.8)', offset: .7 }, { opacity: 1, filter: 'none' }],
    { duration: 640, delay: 480 + k * 120, fill: 'backwards' }); });
  const NAME = 'PORTFOLIO', G = '#%&@$?*+=/<>01';
  let f = 0; clearInterval(revealIv);
  revealIv = setInterval(() => {
    const n = Math.floor(++f * .42);
    title.textContent = [...NAME].map((ch, i) => i < n ? ch : G[Math.random() * G.length | 0]).join('');
    if (n >= NAME.length) { clearInterval(revealIv); title.textContent = NAME; }
  }, 40);
}
function openPortfolio(direct) {
  if (expanded) return;
  clearTimeout(closeTimer); win.getAnimations().forEach(a => a.cancel());
  // from another page (About, a case study…) the portfolio wipes in straight over that page, without a stop at home first
  const settle = () => { showView(views.home); window.scrollTo(0, 0); };
  if (!direct || reduceMotion) settle();
  else win.classList.add('solid');   // covers the page underneath while the line sweeps down
  win.hidden = false;
  win.classList.add('floating', 'expanded');
  place(targetRect());
  expanded = true;
  roll('Portfolio', 'up', true);
  requestAnimationFrame(fitRoller);
  document.body.classList.add('locked');
  if (reduceMotion) document.body.classList.add('pf-open');
  else { wipe(0, 1, 780).then(() => { if (direct) { settle(); win.classList.remove('solid'); } if (expanded) document.body.classList.add('pf-open'); }); revealPortfolio(); }
  popFrom = null;
  playThumbs();
  setTimeout(() => win.focus({ preventScroll: true }), 80);
}
function closePortfolio(instant) {
  if (!expanded) return;
  win.classList.remove('solid');
  expanded = false;
  closeProject(true);
  pauseThumbs();
  document.body.classList.remove('pf-open');
  const finish = () => {
    win.getAnimations().forEach(a => a.cancel());
    document.getElementById(views.home).getAnimations().forEach(a => a.cancel());
    win.classList.remove('floating', 'expanded', 'full'); win.hidden = true; win.removeAttribute('style');
    roller.style.fontSize = ''; document.body.classList.remove('locked');
  };
  if (instant || reduceMotion) return finish();
  // the scan line sweeps back up, handing the screen back to the home view
  wipe(1, 0, 640);
  closeTimer = setTimeout(finish, 660);
}
addEventListener('resize', () => { if (expanded) { win.style.transition = 'none'; place(targetRect()); void win.offsetWidth; win.style.transition = ''; } });

function route() {
  const r = (location.hash || '#home').slice(1) || 'home';
  setNav(r);
  if (r === 'portfolio') {
    if (document.getElementById(views.home).hidden) openPortfolio(true);
    else openPortfolio();
    return;
  }
  if (expanded) {
    if (r === 'home') { closePortfolio(false); return; }
    closePortfolio(true);
  }
  if (r === 'panty-stocking') { showView(views.case); window.scrollTo(0, 0); }
  else if (r === 'gentle-monster') { showView(views.caseGm); window.scrollTo(0, 0); }
  else if (r === 'creative-collision') { showView(views.caseCc); window.scrollTo(0, 0); }
  else if (r === 'about') { showView(views.about); window.scrollTo(0, 0); revealAbout(); }
  else if (r === 'contact') { showView(views.contact); window.scrollTo(0, 0); revealContact(); }
  else if (r === 'resume') { showView(views.resume); window.scrollTo(0, 0); revealResume(); }
  else if (STUBS[r]) {
    document.getElementById('stub-title').textContent = STUBS[r][0];
    document.getElementById('stub-copy').textContent = STUBS[r][1];
    showView(views.stub); window.scrollTo(0, 0);
  } else showView(views.home);
}
/* ===== About ===== */
// a portrait: drop a photo at assets/portrait.jpg and it takes the logo's place in the frame
(function portrait() {
  const fig = document.getElementById('portrait'), im = new Image();
  im.onload = () => {
    im.className = 'photo'; im.alt = 'Portrait of Zi Yang Zhang';
    fig.insertBefore(im, fig.firstChild); fig.querySelector('.ph').remove();
  };
  im.src = 'assets/portrait.jpg';
})();
// a project row can open that work straight from here
document.querySelectorAll('.work-row[data-open]').forEach(a => a.addEventListener('click', () => {
  const key = a.dataset.open;
  setTimeout(() => { if (expanded && PROJECTS[key]) openProject(key); }, 900);
}));
// arriving on About: the name decodes out of noise, then everything else rises in, top to bottom
let aboutIv = 0;
function revealResume() {
  const view = document.getElementById('view-resume'), title = document.getElementById('resume-title');
  const NAME = 'Zi Yang Zhang', G = '#%&@$?*+=/<>01';
  if (reduceMotion) { title.textContent = NAME; return; }
  let f = 0; const iv = setInterval(() => {
    const n = Math.floor(++f * .5);
    title.textContent = [...NAME].map((ch, i) => (i < n || ch === ' ') ? ch : G[Math.random() * G.length | 0]).join('');
    if (n >= NAME.length) { clearInterval(iv); title.textContent = NAME; }
  }, 38);
  [view.querySelector('.about-lede'), view.querySelector('.rs-links'), ...view.querySelectorAll('.rx, .rs-side .about-sec')].forEach((el, k) =>
    el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 100 + k * 55, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
function revealAbout() {
  const view = document.getElementById(views.about), title = document.getElementById('about-title');
  const NAME = 'Zi Yang Zhang', G = '#%&@$?*+=/<>01';
  clearInterval(aboutIv);
  if (reduceMotion) { title.textContent = NAME; return; }
  let f = 0;
  aboutIv = setInterval(() => {
    const n = Math.floor(++f * .5);
    title.textContent = [...NAME].map((ch, i) => (i < n || ch === ' ') ? ch : G[Math.random() * G.length | 0]).join('');
    if (n >= NAME.length) { clearInterval(aboutIv); title.textContent = NAME; }
  }, 38);
  const parts = [view.querySelector('.portrait'), view.querySelector('.about-lede'), view.querySelector('.about-copy'), view.querySelector('.meta'),
    ...view.querySelectorAll('.discipline'), ...view.querySelectorAll('.work-row'), view.querySelector('.about-cta')];
  parts.forEach((el, k) => el && el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
    { duration: 560, delay: 120 + k * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  const th = view.querySelector('.portrait');
  th && th.animate([{ filter: 'brightness(2.6)' }, { filter: 'brightness(.4)', offset: .3 }, { filter: 'brightness(1.5)', offset: .5 }, { filter: 'none' }],
    { duration: 640, delay: 160 });
}
/* ===== Contact ===== */
// ---- edit these: your email and any links (leave links empty to hide that list) ----
const CONTACT = {
  email: 'zhangjacky2524@gmail.com',
  links: [
    // ['Instagram', 'https://instagram.com/yourname'],
    ['LinkedIn', 'https://www.linkedin.com/in/ziyangzhang0103'],
  ],
};
const CHANNELS = [
  { name: 'Job opportunity', freq: 88.1, subject: 'Job opportunity' },
  { name: 'Collaborate', freq: 96.3, subject: 'Let’s collaborate' },
  { name: 'Commission', freq: 104.7, subject: 'Commission request' },
];
const $c = id => document.getElementById(id);
async function copyText(text, btn, label) {
  try { await navigator.clipboard.writeText(text); btn.textContent = '[ Copied ]'; SFX.ok(); }
  catch { btn.textContent = '[ Select & copy ]'; }
  setTimeout(() => { btn.textContent = label; }, 1800);
}
{
  const dm = $c('direct-mail'); dm.textContent = CONTACT.email; dm.href = 'mailto:' + CONTACT.email;
  $c('sent-addr').textContent = CONTACT.email;
  $c('direct-copy').addEventListener('click', e => copyText(CONTACT.email, e.currentTarget, '[ Copy email ]'));
  const ul = $c('elsewhere');
  if (!CONTACT.links.length) { $c('c-else-wrap').hidden = true; document.querySelector('.direct').classList.add('solo'); }
  if (matchMedia('(hover: none)').matches) $c('scope-hint').textContent = 'Tap to switch channel · type to make noise';
  for (const [name, url] of CONTACT.links) {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    const n = document.createElement('span'); n.textContent = name;
    const h = document.createElement('span'); h.className = 'label'; h.textContent = url.replace(/^https?:\/\/(www\.)?/, '') + '  ↗';
    a.append(n, h); li.append(a); ul.append(li);
  }
}

// the scope: a live waveform. Each channel has its own shape, the pointer tunes it, typing kicks it
const SC = { ch: 0, amp: .35, kick: 0, tune: .5, tx: 0, t: 0, run: false, bits: [] };
const scopeEl = $c('scope'), scv = $c('scope-cv'), sctx = scv.getContext('2d');
function sizeScope() { const r = scopeEl.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); scv.width = Math.max(1, r.width * d | 0); scv.height = Math.max(1, r.height * d | 0); }
const scopeRO = new ResizeObserver(sizeScope); scopeRO.observe(scopeEl);
function wave(ch, x, t) {
  if (ch === 0) return Math.sin(x * 2 + t * 2.2);                                             // a clean carrier
  if (ch === 1) return Math.sin(x * 1.3 + t * 1.6) * .6 + Math.sin(x * 3.1 - t * 2.4) * .4;  // two voices weaving
  const u = (((x / Math.PI) % 2) + 2) % 2 - 1;
  return Math.sin(x * 2.6 + t * 3) * Math.exp(-u * u * 3);   // little hello pulses
}
function drawScope() {
  const w = scv.width, h = scv.height, d = w / scopeEl.clientWidth || 1;
  sctx.clearRect(0, 0, w, h);
  sctx.strokeStyle = 'rgba(232,235,230,.06)'; sctx.lineWidth = 1;
  for (let i = 1; i < 10; i++) { const x = w * i / 10 | 0; sctx.beginPath(); sctx.moveTo(x + .5, 0); sctx.lineTo(x + .5, h); sctx.stroke(); }
  for (let i = 1; i < 6; i++) { const y = h * i / 6 | 0; sctx.beginPath(); sctx.moveTo(0, y + .5); sctx.lineTo(w, y + .5); sctx.stroke(); }
  sctx.strokeStyle = 'rgba(232,235,230,.16)'; sctx.beginPath(); sctx.moveTo(0, h / 2 + .5); sctx.lineTo(w, h / 2 + .5); sctx.stroke();
  const cyc = 1.5 + SC.tune * 4.5, A = h * .38 * Math.min(1, SC.amp + SC.kick + SC.tx * .7);
  const draw = (alpha, lw, off) => {
    sctx.strokeStyle = `rgba(232,235,230,${alpha})`; sctx.lineWidth = lw * d; sctx.beginPath();
    for (let px = 0; px <= w; px += 2 * d) {
      const x = px / w * Math.PI * 2 * cyc;
      let y = wave(SC.ch, x, SC.t - off);
      if (SC.kick > .02) y += (Math.random() - .5) * SC.kick * 1.2;
      if (SC.tx > 0) y += Math.sign(Math.sin(x * 6 + SC.t * 9)) * SC.tx * .5;
      px ? sctx.lineTo(px, h / 2 - y * A) : sctx.moveTo(px, h / 2 - y * A);
    }
    sctx.stroke();
  };
  draw(.12, 6, .06); draw(.25, 3, .03); draw(.95, 1.4, 0);
  // characters you send stream across as bits
  sctx.font = `${11 * d}px "IBM Plex Mono", monospace`; sctx.fillStyle = 'rgba(232,235,230,.7)';
  for (const b of SC.bits) sctx.fillText(b.c, b.x * w, h / 2 + b.y * h * .4);
}
function stepScope(now) {
  if (!SC.run) return;
  const dt = Math.min(.05, (now - (SC.last || now)) / 1000); SC.last = now;
  SC.t += dt; SC.kick *= Math.pow(.02, dt);
  for (const b of SC.bits) b.x += dt * b.v;
  SC.bits = SC.bits.filter(b => b.x < 1.05);
  drawScope(); requestAnimationFrame(stepScope);
}
function startScope() { if (SC.run) return; SC.run = true; SC.last = 0; sizeScope(); if (reduceMotion) { SC.run = false; drawScope(); } else requestAnimationFrame(stepScope); }
function stopScope() { SC.run = false; }
function setBars(n) { [...$c('c-bars').children].forEach((b, i) => b.classList.toggle('on', i < n)); }
function setChannel(i) {
  SC.ch = i; SC.kick = .6;
  document.querySelectorAll('.tuner button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.ch === i)));
  $c('c-chan').textContent = CHANNELS[i].name; $c('c-freq').textContent = CHANNELS[i].freq.toFixed(1);
  setBars(3 + (i % 2)); if (reduceMotion) drawScope();
  SFX.tune(i);
}
document.querySelectorAll('.tuner button').forEach(b => b.addEventListener('click', () => setChannel(+b.dataset.ch)));
scopeEl.addEventListener('pointermove', e => {
  const r = scopeEl.getBoundingClientRect(); SC.tune = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  SC.amp = .2 + (1 - Math.abs((e.clientY - r.top) / r.height - .5) * 2) * .35;
  const f = CHANNELS[SC.ch].freq + (SC.tune - .5) * 2;
  $c('c-freq').textContent = f.toFixed(1); setBars(1 + Math.round(4 * (1 - Math.abs(SC.tune - .5) * 2)));
  $c('scope-hint').style.opacity = 0;
  SFX.droneStart(SC.ch); SFX.droneSet(SC.tune, SC.amp, [...$c('c-bars').children].filter(b => b.classList.contains('on')).length);
});
scopeEl.addEventListener('pointerleave', () => { SFX.droneStop(); SC.tune = .5; SC.amp = .35; $c('c-freq').textContent = CHANNELS[SC.ch].freq.toFixed(1); setBars(3 + (SC.ch % 2)); });
scopeEl.addEventListener('click', () => { setChannel((SC.ch + 1) % 3); setTimeout(() => SFX.droneStart(SC.ch), 30); });
const msgEl = $c('c-msg');
for (const id of ['c-name', 'c-email', 'c-msg']) $c(id).addEventListener('input', e => {
  SC.kick = Math.min(1, SC.kick + .35); e.target.closest('.field').classList.remove('bad'); SFX.key();
  if (id === 'c-msg') $c('c-count').textContent = `${msgEl.value.length} / 1000`;
});

// transmit: the message turns to bits and streams through the scope, then it's ready to send
let draft = { subject: '', body: '' };
$c('composer').addEventListener('submit', e => {
  e.preventDefault();
  const name = $c('c-name').value.trim(), mail = $c('c-email').value.trim(), msg = msgEl.value.trim();
  let ok = true;
  if (!name) { $c('c-name').closest('.field').classList.add('bad'); ok = false; }
  if (!msg) { msgEl.closest('.field').classList.add('bad'); ok = false; }
  if (!ok) { SC.kick = 1; SFX.err(); (name ? msgEl : $c('c-name')).focus(); return; }
  draft.subject = `${CHANNELS[SC.ch].subject} from ${name}`;
  draft.body = `${msg}\n\n${name}${mail ? '\n' + mail : ''}`;
  $c('sent-mail').href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;
  const tx = $c('tx'); tx.disabled = true; tx.textContent = '[ Transmitting… ]';
  const bar = $c('tx-bar'), T = reduceMotion ? 0 : 1800, t0 = performance.now();
  const txt = (name + ': ' + msg).slice(0, 60);
  SFX.transmit(T);
  for (let k = 0; k < txt.length && !reduceMotion; k++) setTimeout(() => {
    const code = txt.charCodeAt(k).toString(2).padStart(8, '0');
    for (let j = 0; j < 8; j += 2) SC.bits.push({ c: code.slice(j, j + 2), x: -.05 - j * .012, y: (Math.random() - .5) * 1.6, v: .55 + Math.random() * .35 });
  }, k * (T / Math.max(1, txt.length)) * .8);
  (function tick(now) {
    const k = T ? Math.min(1, (now - t0) / T) : 1;
    SC.tx = Math.sin(k * Math.PI) * .9; bar.style.transform = `scaleX(${k})`; setBars(1 + Math.round(k * 4));
    if (k < 1) return requestAnimationFrame(tick);
    SC.tx = 0; tx.disabled = false; tx.textContent = '[ Transmit ]';
    const sent = $c('sent'); sent.hidden = false;
    if (!reduceMotion) sent.animate([{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    $c('sent-copy').focus({ preventScroll: true });
  })(performance.now());
});
$c('sent-copy').addEventListener('click', e => copyText(`To: ${CONTACT.email}\nSubject: ${draft.subject}\n\n${draft.body}`, e.currentTarget, '[ Copy message ]'));
$c('sent-again').addEventListener('click', () => {
  $c('composer').reset(); $c('c-count').textContent = '0 / 1000'; $c('tx-bar').style.transform = 'scaleX(0)';
  $c('sent').hidden = true; $c('c-name').focus();
});

let contactIv = 0;
function revealContact() {
  startScope();
  const view = $c('view-contact'), title = $c('contact-title'), TXT = 'Send a signal', G = '#%&@$?*+=/<>01';
  clearInterval(contactIv);
  if (reduceMotion) { title.textContent = TXT; return; }
  let f = 0;
  contactIv = setInterval(() => {
    const n = Math.floor(++f * .5);
    title.textContent = [...TXT].map((ch, i) => (i < n || ch === ' ') ? ch : G[Math.random() * G.length | 0]).join('');
    if (n >= TXT.length) { clearInterval(contactIv); title.textContent = TXT; }
  }, 38);
  [view.querySelector('.contact-lede'), view.querySelector('.console'), ...view.querySelectorAll('.direct .about-sec')].forEach((el, k) =>
    el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 120 + k * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  SC.kick = 1;
}
window.addEventListener('hashchange', () => { if (location.hash.slice(1) !== 'contact') { stopScope(); SFX.droneStop(); } });
window.addEventListener('hashchange', route);
scrim.addEventListener('click', () => { location.hash = 'home'; });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !expanded) return;
  if (!document.getElementById('project').hidden) closeProject(); else location.hash = 'home';
});

/* ===== Portfolio cards → project (title rolls up into the project name) ===== */
const grid = document.getElementById('grid'), project = document.getElementById('project'), media = document.getElementById('media');
const caseLink = document.getElementById('case-link');
grid.addEventListener('click', e => {
  const j = e.target.closest('[data-jump]');
  if (j) { document.getElementById(j.dataset.jump).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); return; }
  const c = e.target.closest('.card'); if (c) openProject(c.dataset.project);
});
document.getElementById('back').addEventListener('click', () => closeProject());
/* Thumbnails play silently while the portfolio is open; sound only starts once you click into a work */
const thumbs = [...grid.querySelectorAll('video.tv')];
function playThumbs() {
  if (reduceMotion) return;
  for (const v of thumbs) {
    if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; }
    v.muted = true;
    v.play().catch(() => {});
  }
}
function pauseThumbs() { for (const v of thumbs) v.pause(); }
// teaser: each thumbnail only loops its first few seconds, so the rest is saved for clicking in
const TEASER = 4;
for (const v of thumbs) {
  v.loop = false;
  const back = () => { v.currentTime = 0; if (!v.paused || expanded) v.play().catch(() => {}); };
  v.addEventListener('timeupdate', () => { if (v.currentTime >= TEASER) back(); });
  v.addEventListener('ended', back);
}
let openKey = null;
function openProject(key) {
  const p = PROJECTS[key];
  openKey = key;
  const card = grid.querySelector(`.card[data-project="${key}"]`);
  const thumb = card.querySelector('video');
  const from = card.querySelector('.thumb').getBoundingClientRect();
  const startAt = thumb && thumb.currentTime ? thumb.currentTime : 0;
  pauseThumbs();
  media.innerHTML = '';
  if (p.video) {
    const v = document.createElement('video');
    // start where the silent thumbnail was (#t= is a media fragment: begin playback at that second)
    Object.assign(v, { src: p.video + (startAt > .3 ? `#t=${startAt.toFixed(2)}` : ''), poster: p.poster, controls: true, playsInline: true, loop: true, preload: 'auto' });
    v.muted = false;
    v.addEventListener('playing', () => { if (startAt > .3 && v.currentTime + .6 < startAt) v.currentTime = startAt; }, { once: true });
    v.addEventListener('error', () => { media.innerHTML = `<img src="${p.poster}" alt="">`; });
    media.append(v);
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  } else media.innerHTML = `<img src="${p.poster}" alt="${p.title}">`;
  document.getElementById('project-blurb').textContent = p.blurb;
  roll(p.title, 'up');
  caseLink.hidden = !p.caseStudy; if (p.caseStudy) caseLink.href = p.caseStudy;
  grid.hidden = true; project.hidden = false;
  document.getElementById('port-layer').scrollTop = 0;
  // the thumbnail flies into the player while the window opens out to the whole screen
  win.classList.add('full');  // switch to the open-work layout first so the flight measures its real landing spot
  flyFrom(media, from);
  fadeIn([document.getElementById('back'), document.getElementById('project-blurb')], 380);
  setFull(true);
  setTimeout(fitRoller, 720);
  document.getElementById('back').focus({ preventScroll: true });
}

/* ---- motion helpers for opening and closing a work ---- */
const MORPH = { duration: 700, easing: 'cubic-bezier(.22,1.2,.36,1)' };
function setFull(on) {
  win.classList.toggle('full', on);
  if (expanded) place(targetRect());
}
// FLIP: start the element where `from` was and let it settle into its own place
function flyFrom(el, from) {
  if (reduceMotion || !from || !from.width) return;
  const to = el.getBoundingClientRect();
  if (!to.width || !to.height) return;
  el.animate([
    { transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
    { transformOrigin: '0 0', transform: 'none' },
  ], MORPH);
}
function fadeIn(els, delay = 0) {
  if (reduceMotion) return;
  for (const el of els) if (el) el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay, easing: 'ease-out', fill: 'backwards' });
}
function stopVideo() { const v = media.querySelector('video'); if (v) v.pause(); }
function closeProject(silent) {
  const wasOpen = !project.hidden;
  const v = media.querySelector('video');
  if (wasOpen && v && openKey) {  // hand the moment back to the silent thumbnail
    const thumb = grid.querySelector(`.card[data-project="${openKey}"] video`);
    if (thumb && v.currentTime) { try { thumb.currentTime = v.currentTime; } catch (e) {} }
  }
  const key = openKey, from = wasOpen && !silent ? media.getBoundingClientRect() : null;
  stopVideo(); project.hidden = true; grid.hidden = false; caseLink.hidden = true; openKey = null;
  setFull(false);
  if (wasOpen && !silent) {
    roll('Portfolio', 'down'); if (expanded) playThumbs();
    // the player shrinks back into its card while the window steps back from the edges
    const card = grid.querySelector(`.card[data-project="${key}"]`);
    if (card) {
      flyFrom(card.querySelector('.thumb'), from);
      fadeIn([card.querySelector('span'), ...[...grid.querySelectorAll('.card')].filter(c => c !== card)], 300);
    }
    setTimeout(fitRoller, 720);
  }
}

/* ===== Case study video: sits paused on the title card until you press play ===== */
document.querySelectorAll('.case .hero').forEach(hero => {
  const v = hero.querySelector('video'), btn = hero.querySelector('.play-btn');
  btn.addEventListener('click', () => { v.controls = true; v.play().catch(() => { v.controls = false; }); });
  v.addEventListener('play', () => { btn.hidden = true; });
  v.addEventListener('pause', () => { btn.hidden = false; });
  v.addEventListener('ended', () => { btn.hidden = false; v.controls = false; v.currentTime = 0; v.load(); });
});
function resetCaseVideo() { document.querySelectorAll('.case .hero video').forEach(v => { if (!v.paused) v.pause(); }); }
window.addEventListener('hashchange', resetCaseVideo);

/* ===== Typewriter ticker ===== */
(function ticker() {
  const el = document.getElementById('ticker-text');
  const prefix = 'Hi, I’m ';
  const words = ['Zi', 'a Motion Designer', 'a UI/UX Designer', 'a 3D Designer'];
  const box = el.closest('.ticker');
  function reserve() {
    const cur = el.textContent; box.style.minHeight = '0px';
    let tallest = 0;
    for (const w of words) { el.textContent = prefix + w; tallest = Math.max(tallest, box.offsetHeight); }
    el.textContent = cur; box.style.minHeight = tallest + 'px';
  }
  reserve();
  addEventListener('resize', reserve);
  if (document.fonts) document.fonts.ready.then(reserve);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let i = 0, n = words[0].length, dir = -1;
  let timer = 0;
  const go = ms => { clearTimeout(timer); timer = setTimeout(step, ms); };
  const step = () => {
    const w = words[i];
    el.textContent = prefix + w.slice(0, n);
    if (dir < 0) {
      if (n > 0) { n--; return go(45); }
      i = (i + 1) % words.length; dir = 1; return go(220);
    }
    if (n < words[i].length) { n++; return go(80); }
    dir = -1; go(i === 0 ? 2200 : 1700);
  };
  const homeShowing = () => !document.getElementById('loader') && !document.getElementById('view-home').hidden && !expanded;
  function restart() {
    clearTimeout(timer); i = 0; n = words[0].length; dir = -1;
    el.textContent = prefix + words[0];
    if (homeShowing()) go(2200);
  }
  restart();
  // the loading screen: wait for it to go, then begin from "Hi, I'm Zi"
  if (document.getElementById('loader')) {
    const mo = new MutationObserver(() => { if (!document.getElementById('loader')) { mo.disconnect(); restart(); } });
    mo.observe(document.body, { childList: true });
  }
  addEventListener('hashchange', () => setTimeout(() => {
    const r = (location.hash || '#home').slice(1) || 'home';
    if (r === 'home') restart(); else if (!homeShowing()) clearTimeout(timer);
  }, 0));
})();
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

/* ===== Home: a cursor-lit dot grid and a glitchy hello ===== */
(function homeFx() {
  // hovering the welcome window scrambles its title, then it decodes back left to right
  const WELCOME = 'Welcome to my Portfolio', GLYPHS = '#%&@$?*+=/<>01';
  let scramble = 0;
  const homeWin = document.getElementById('home-win'), homeTitle = document.getElementById('home-title');
  homeWin.addEventListener('pointerenter', e => {
    if (expanded || reduceMotion || e.pointerType === 'touch') return;
    const sp = homeTitle.querySelector('span:last-child');
    if (!sp || sp.textContent !== WELCOME) return;
    clearInterval(scramble);
    let f = 0;
    scramble = setInterval(() => {
      const done = Math.floor(++f * 1.3);
      if (expanded || done >= WELCOME.length) { clearInterval(scramble); if (!expanded) sp.textContent = WELCOME; return; }
      sp.textContent = [...WELCOME].map((ch, i) => (i < done || ch === ' ') ? ch : GLYPHS[Math.random() * GLYPHS.length | 0]).join('');
    }, 34);
  });

  // a faint dot grid that lights up around the cursor, leaves a pixel trail, and ripples when you click
  const home = document.getElementById('view-home'), cv = document.getElementById('pixfield'), ctx = cv.getContext('2d');
  const CELL = 14, R = 170;
  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, heat = new Float32Array(0);
  let px = 0, py = 0, inside = false, raf = 0, lastT = 0, ripples = [];
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = home.clientWidth; H = home.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL); heat = new Float32Array(cols * rows); kick();
  }
  new ResizeObserver(size).observe(home);
  const local = e => { const r = home.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function warm(x, y, v) {
    const c = Math.floor(x / CELL), r = Math.floor(y / CELL);
    if (c >= 0 && r >= 0 && c < cols && r < rows) heat[r * cols + c] = Math.max(heat[r * cols + c], v);
  }
  home.addEventListener('pointermove', e => {
    const [x, y] = local(e);
    if (!reduceMotion && inside) {
      const n = Math.ceil(Math.hypot(x - px, y - py) / (CELL / 2));
      for (let i = 1; i <= n; i++) warm(px + (x - px) * i / n, py + (y - py) * i / n, 1);
      if (Math.random() < .35) warm(x + (Math.random() - .5) * CELL * 4, y + (Math.random() - .5) * CELL * 4, .6);
    }
    px = x; py = y; inside = true; kick();
  });
  home.addEventListener('pointerleave', () => { inside = false; kick(); });
  home.addEventListener('click', e => {
    if (reduceMotion || e.target.closest('a, button, .window')) return;
    const [x, y] = local(e); ripples.push({ x, y, t: 0 }); kick();
  });
  function kick() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(draw); } }
  function dot(c, r, size, a) {
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
    ctx.fillRect(c * CELL + (CELL - size) / 2, r * CELL + (CELL - size) / 2, size, size);
  }
  function draw(now) {
    raf = 0;
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    let busy = false;
    if (inside) {
      const c0 = Math.max(0, Math.floor((px - R) / CELL)), c1 = Math.min(cols - 1, Math.ceil((px + R) / CELL));
      const r0 = Math.max(0, Math.floor((py - R) / CELL)), r1 = Math.min(rows - 1, Math.ceil((py + R) / CELL));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const d = Math.hypot(c * CELL + CELL / 2 - px, r * CELL + CELL / 2 - py);
        if (d < R) dot(c, r, 2, Math.pow(1 - d / R, 1.5) * .5);
      }
    }
    for (let i = 0; i < heat.length; i++) {
      if (heat[i] <= 0) continue;
      dot(i % cols, Math.floor(i / cols), 6, heat[i] * .85);
      heat[i] = Math.max(0, heat[i] - dt * 1.7); busy = true;
    }
    ripples = ripples.filter(rp => (rp.t += dt) < .9);
    for (const rp of ripples) {
      const rad = rp.t * 460, a = (1 - rp.t / .9) * .9;
      const c0 = Math.max(0, Math.floor((rp.x - rad - CELL) / CELL)), c1 = Math.min(cols - 1, Math.ceil((rp.x + rad + CELL) / CELL));
      const r0 = Math.max(0, Math.floor((rp.y - rad - CELL) / CELL)), r1 = Math.min(rows - 1, Math.ceil((rp.y + rad + CELL) / CELL));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const d = Math.hypot(c * CELL + CELL / 2 - rp.x, r * CELL + CELL / 2 - rp.y);
        if (Math.abs(d - rad) < CELL * .6) dot(c, r, 6, a);
      }
      busy = true;
    }
    if (busy) kick();
  }
})();




/* ===== Console furniture: live clock and ticking readouts ===== */
(function hudConsole() {
  const pad = n => String(n).padStart(2, '0');
  const dEl = document.getElementById('clock-date'), tEl = document.getElementById('clock-time');
  function clock() {
    const d = new Date();
    const h = d.getHours(), h12 = h % 12 || 12;
    dEl.textContent = `[${pad(d.getMonth() + 1)}] [${pad(d.getDate())}] [${d.getFullYear()}] CE · `;
    tEl.textContent = `${pad(h12)}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${h < 12 ? 'AM' : 'PM'}`;
  }
  clock(); setInterval(clock, 1000);

  // readouts drift like a live feed: a digit or two changes every so often
  const nums = [...document.querySelectorAll('[data-digits]')];
  const shuffle = el => {
    const s = [...el.textContent];
    const k = Math.random() * s.length | 0; s[k] = String(Math.random() * 10 | 0);
    el.textContent = s.join('');
  };
  if (!reduceMotion) setInterval(() => { if (!document.hidden) nums.forEach(el => { if (Math.random() < .45) shuffle(el); }); }, 900);

  // loading screen: the lily runs it; if the flower can't (no 3D, reduced motion), it simply fades once the page has loaded
  const L = document.getElementById('loader');
  if (L) {
    document.body.classList.add('loading');
    // the boot log: each step appears as loading passes it, and the one before ticks to OK
    const BOOT = [[0, 'ZYZ_OS 2026 · BOOT'], [8, 'MOUNTING PORTFOLIO'], [22, 'LOADING TYPEFACES'], [38, 'GROWING SPECIMEN 01 · LILIUM'],
      [58, 'CALIBRATING STUDIO LIGHT'], [76, 'RELEASING LEPIDOPTERA'], [92, 'COMPOSING CONSOLE'], [100, 'READY']];
    let bootN = 0;
    const ol = document.getElementById('boot'), pEl = document.getElementById('loader-pct'), fEl = document.getElementById('loader-fill'), cEl = document.getElementById('loader-count');
    window.__loaderProgress = pc => {
      const s3 = String(pc).padStart(3, '0');
      pEl.textContent = `LOADING ${s3}%`; fEl.style.transform = `scaleX(${pc / 100})`; cEl.textContent = s3;
      while (bootN < BOOT.length && pc >= BOOT[bootN][0]) {
        const prev = ol.lastElementChild;
        if (prev && bootN > 1) { const ok = document.createElement('b'); ok.textContent = 'OK'; prev.append(ok); }
        const li = document.createElement('li'); li.textContent = BOOT[bootN][1];
        if (BOOT[bootN][1] === 'READY') li.className = 'ready';
        ol.append(li); bootN++;
      }
    };
    window.__loaderProgress(0);
    // the name decodes out of noise
    const nm = document.getElementById('loader-name'), NAME = nm.textContent, G = '#%&@$?*+=/<>01';
    if (!reduceMotion) { let f = 0; const iv = setInterval(() => { const n = Math.floor(++f * .7); nm.textContent = [...NAME].map((ch, i) => (i < n || ch === ' ') ? ch : G[Math.random() * G.length | 0]).join(''); if (n >= NAME.length) { clearInterval(iv); nm.textContent = NAME; } }, 45); }
    const done = force => {
      if (!document.getElementById('loader') || (window.__lilyIntro && !force)) return;
      window.__loaderProgress(100);
      L.classList.add('out'); document.body.classList.remove('loading');
      setTimeout(() => L.remove(), 900);
    };
    if (document.readyState === 'complete') setTimeout(() => done(false), 500); else addEventListener('load', () => setTimeout(() => done(false), 500));
    // safety net: if the flower never gets going, don't leave anyone stuck here
    setTimeout(() => { if (!window.__lilyStarted) done(true); }, 12000);
    setTimeout(() => done(true), 45000);
  }
})();

/* ===== Home: a lit 3D lily that blooms inside the console, under a tracking overlay ===== */
(function lily3d() {
  const home = document.getElementById('view-home'), cv = document.getElementById('bloom');
  if (!cv) return;
  if (!window.THREE) { cv.hidden = true; return; }
  const layer = cv.parentElement, ctx = cv.getContext('2d');
  const gl = document.createElement('canvas'); gl.className = 'bloom-gl'; gl.setAttribute('aria-hidden', 'true');
  layer.insertBefore(gl, cv);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: gl, alpha: true, antialias: true }); }
  catch (e) { gl.remove(); cv.hidden = true; return; }
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .85;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;   // petals shade each other

  const BLOOM = 9;   // seconds from a closed bud to a fully open flower
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp01 = x => Math.min(1, Math.max(0, x));
  const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
  const rnd = (a, b) => a + Math.random() * (b - a);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(27, 1, .1, 50);
  camera.position.set(0, 2.95, 5.5); camera.lookAt(0, .4, 0);
  // studio light: soft key from the upper left, a strong rim from behind, a faint fill from below
  scene.add(new THREE.HemisphereLight(0xffffff, 0x0c0c0c, .25));
  const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-2.6, 4.2, 3); scene.add(key);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4;
  key.shadow.bias = -.0006; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .5, far: 12 });
  const back = new THREE.SpotLight(0xffffff, 1.4, 10, .7, .8); back.position.set(-.4, .3, -3); back.target.position.set(0, .5, 0); scene.add(back, back.target);   // light passing through the petals
  const rim = new THREE.DirectionalLight(0xffffff, 1.9); rim.position.set(1.8, 2.2, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xffffff, .5, 12); fill.position.set(2.2, -1.2, 2.4); scene.add(fill);
  // a soft studio environment (a few glowing softboxes) so the waxy surfaces pick up real highlights
  function studioEnv(r) {
    const pm = new THREE.PMREMGenerator(r), env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: 0x030303, side: THREE.BackSide })));
    const box = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    box(6, 4, -6, 8, 5, 2.6); box(4, 6, 6, 3, -7, 1.8); box(10, 1.2, 0, -6, 4, .35); box(2, 8, -8, 1, -3, 1.2);
    const tex = pm.fromScene(env, .03).texture; pm.dispose(); return tex;
  }
  scene.environment = studioEnv(renderer);

  /* ---- tepal surfaces: colour and relief maps, inside (throat + freckles) and outside (plain) ---- */
  function tepalMaps(inner) {
    const w = 512, h = 1024;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const bc = document.createElement('canvas'); bc.width = w; bc.height = h; const bg = bc.getContext('2d');
    bg.fillStyle = '#808080'; bg.fillRect(0, 0, w, h);
    // canvas bottom = base of the tepal, top = tip
    const lg = g.createLinearGradient(0, h, 0, 0);
    if (inner) { lg.addColorStop(0, '#0b0b0b'); lg.addColorStop(.14, '#262625'); lg.addColorStop(.38, '#7b7b77'); lg.addColorStop(.7, '#cfcfca'); lg.addColorStop(1, '#ebebe6'); }
    else { lg.addColorStop(0, '#323331'); lg.addColorStop(.28, '#848581'); lg.addColorStop(.7, '#c6c6c1'); lg.addColorStop(1, '#dfdfda'); }
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
    // soft mottling, like real petal tissue
    for (let k = 0; k < 900; k++) {
      const x = Math.random() * w, y = Math.random() * h, r = 6 + Math.random() * 26;
      g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${.012 + Math.random() * .02})`;
      g.beginPath(); g.ellipse(x, y, r * .6, r * 1.6, 0, 0, Math.PI * 2); g.fill();
    }
    // thin translucent margins
    const eg = g.createLinearGradient(0, 0, w, 0);
    eg.addColorStop(0, 'rgba(255,255,255,.24)'); eg.addColorStop(.14, 'rgba(255,255,255,0)'); eg.addColorStop(.86, 'rgba(255,255,255,0)'); eg.addColorStop(1, 'rgba(255,255,255,.24)');
    g.fillStyle = eg; g.fillRect(0, 0, w, h);
    // midrib: a dark groove in colour and relief
    const mg = g.createLinearGradient(0, h, 0, 0);
    mg.addColorStop(0, 'rgba(0,0,0,.6)'); mg.addColorStop(.6, 'rgba(0,0,0,.18)'); mg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = mg; g.fillRect(w / 2 - 9, 0, 18, h);
    const rb = bg.createLinearGradient(w / 2 - 14, 0, w / 2 + 14, 0);
    rb.addColorStop(0, '#808080'); rb.addColorStop(.5, '#3a3a3a'); rb.addColorStop(1, '#808080');
    bg.fillStyle = rb; bg.fillRect(w / 2 - 14, 0, 28, h);
    // veins fanning from the base, each slightly wavering
    for (let k = 0; k <= 70; k++) {
      const sd = k / 70 * 2 - 1, wob = (Math.random() - .5) * 18;
      const path = ctx2 => { ctx2.beginPath(); ctx2.moveTo(w / 2 + sd * 26, h); ctx2.bezierCurveTo(w / 2 + sd * 140 + wob, h * .76, w / 2 + sd * 236 - wob, h * .4, w / 2 + sd * 206, h * .02); };
      g.strokeStyle = k % 2 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.08)'; g.lineWidth = 1.4; path(g); g.stroke();
      bg.strokeStyle = 'rgba(40,40,40,.5)'; bg.lineWidth = 2; path(bg); bg.stroke();
    }
    // freckles: many fine raised spots clustered at the throat, fading out toward the tip
    if (inner) for (let k = 0; k < 520; k++) {
      const y = h - (90 + Math.pow(Math.random(), 1.6) * 470);
      const spread = .35 + (h - y) / h * .7;
      const x = w / 2 + (Math.random() * 2 - 1) * w * .42 * spread;
      const r = 1.2 + Math.random() * 3.6 * (1 - (h - y) / h * .6);
      g.fillStyle = `rgba(6,6,6,${.5 + Math.random() * .45})`;
      g.beginPath(); g.ellipse(x, y, r, r * 1.8, 0, 0, Math.PI * 2); g.fill();
      bg.fillStyle = '#e8e8e8'; bg.beginPath(); bg.ellipse(x, y, r * .9, r * 1.6, 0, 0, Math.PI * 2); bg.fill();
    }
    const img = g.getImageData(0, 0, w, h), d = img.data;   // fine grain
    for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(img, 0, 0);
    const map = new THREE.CanvasTexture(c), bump = new THREE.CanvasTexture(bc);
    map.encoding = THREE.sRGBEncoding;
    map.anisotropy = bump.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return { map, bump };
  }
  const IN = tepalMaps(true), OUT = tepalMaps(false);
  // a waxy petal: soft sheen, a thin clearcoat, and a little light let through
  const petal = (m, side) => new THREE.MeshPhysicalMaterial({
    map: m.map, bumpMap: m.bump, bumpScale: .02, roughness: .55, metalness: 0,
    clearcoat: .22, clearcoatRoughness: .45, sheen: new THREE.Color(0x2e2e2e),
    emissive: 0x1a1a1a, emissiveMap: m.map, side, shadowSide: THREE.DoubleSide, vertexColors: true, envMapIntensity: .75,
  });
  const innerMat = petal(IN, THREE.BackSide), outerMat = petal(OUT, THREE.FrontSide);
  const leafMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0e0d, roughness: .5, clearcoat: .3, clearcoatRoughness: .5, metalness: 0, side: THREE.DoubleSide });
  const stemMat = new THREE.MeshPhysicalMaterial({ color: 0x141514, roughness: .45, clearcoat: .25 });
  const antherTex = (() => {   // pollen grains dusting each anther
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#242423'; g.fillRect(0, 0, 128, 128);
    for (let k = 0; k < 900; k++) { const v = 40 + Math.random() * 90 | 0; g.fillStyle = `rgb(${v},${v},${v - 4})`; g.fillRect(Math.random() * 128, Math.random() * 128, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; return tx;
  })();
  const antherMat = new THREE.MeshStandardMaterial({ map: antherTex, bumpMap: antherTex, bumpScale: .004, roughness: .95 });
  const stigmaMat = new THREE.MeshStandardMaterial({ color: 0xd2d2ce, roughness: .4 });
  const filMat = new THREE.MeshStandardMaterial({ color: 0xc9c9c4, roughness: .5 });

  /* ---- a curved surface grid, reshaped every frame ---- */
  const NU = 76, NV = 28;
  function surface() {
    const g = new THREE.BufferGeometry(), n = (NU + 1) * (NV + 1);
    const uv = new Float32Array(n * 2), idx = [];
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
      const k = i * (NV + 1) + j; uv[k * 2] = j / NV; uv[k * 2 + 1] = i / NU;
      if (i < NU && j < NV) { const c = k + NV + 1; idx.push(k, c, k + 1, k + 1, c, c + 1); }
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const col = new Float32Array(n * 3);   // the throat sits in shadow; it brightens toward the tip
    for (let i = 0; i <= NU; i++) { const ao = .36 + .64 * smooth(i / NU / .42); for (let j = 0; j <= NV; j++) { const k = (i * (NV + 1) + j) * 3; col[k] = col[k + 1] = col[k + 2] = ao; } }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }
  // P: phi (around the stem), r0 (attachment radius), y0, len, wid, spread (angle from vertical once open),
  // recurve (how far the tip curls back), cup (how far the edges fold in), ruffle
  function shape(geo, P, o) {
    const pos = geo.attributes.position.array;
    const swell = smooth(o / .25);   // the bud fattens before the tepals part
    const L = P.len * lerp(.9, 1, o), Wd = P.wid * lerp(.6, .68, swell) * lerp(1, 1.47, smooth((o - .15) / .85));
    const base = lerp(P.budAngle, P.spread + (P.spreadJit || 0), o), rec = (P.recurve + (P.recJit || 0)) * Math.pow(o, 1.7), cup = lerp(P.budCup, P.cup, o);
    const cp = Math.cos(P.phi), sp = Math.sin(P.phi), du = L / NU;
    // closed bud: each tepal wraps around the axis on its own layer, edges overlapping like shingles,
    // so nothing passes through anything; this wrap gives way to the open shape as the tepals part
    const kb = P.bud ? 1 - smooth(o / .45) : 0;
    const Lb = P.bud ? P.len * P.bud.len : 0, Rb = P.bud ? P.bud.rad * lerp(1, 1.12, swell) : 0;
    let r = P.r0, y = P.y0;
    for (let i = 0; i <= NU; i++) {
      const u = i / NU, a = base + rec * u * u;
      if (i) { r += Math.sin(a) * du; y += Math.cos(a) * du; }
      const hw = Wd * Math.pow(Math.sin(Math.PI * Math.pow(u, P.taper)), .85);
      const nr = -Math.cos(a), ny = Math.sin(a);   // toward the flower's centre
      const tw = P.twist * u * u * o;               // tips turn a little on their axis
      const ct = Math.cos(tw), st = Math.sin(tw);
      for (let j = 0; j <= NV; j++) {
        const v = j / NV * 2 - 1, av = Math.abs(v);
        let x = v * hw;
        const wave = (Math.sin(u * 19 + v * 2.1 + P.seed) * .7 + Math.sin(u * 41 + P.seed * 2) * .3) * av * av * av;
        let d = cup * hw * v * v + P.keel * hw * av * (1 - u * .6) + P.ruffle * o * wave * hw;
        const x2 = x * ct - d * st * .4; d = d * ct + x * st * .4; x = x2;
        const R = r + nr * d, Y = y + ny * d, k = (i * (NV + 1) + j) * 3;
        pos[k] = R * cp - x * sp; pos[k + 1] = Y; pos[k + 2] = R * sp + x * cp;
        if (kb > 0) {
          const f = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 1.6))), .8);   // slim base, swollen upper third, pointed tip
          const rr = (P.r0 * (1 - u) + Rb * f) * (1 + .055 * (v + 1) / 2 + P.bud.keel * (1 - v * v));
          const th = P.phi + v * P.bud.span / 2;
          pos[k] = lerp(pos[k], rr * Math.cos(th), kb);
          pos[k + 1] = lerp(pos[k + 1], P.y0 + u * Lb, kb);
          pos[k + 2] = lerp(pos[k + 2], rr * Math.sin(th), kb);
        }
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  }

  const flower = new THREE.Group(); scene.add(flower);
  const headTilt = new THREE.Group(); headTilt.rotation.x = .42; flower.add(headTilt);
  const head = new THREE.Group(); headTilt.add(head);
  // six tepals: three outer, three broader inner ones between them
  const TEPALS = [...Array(6)].map((_, i) => {
    const outer = i % 2 === 0;
    const P = {
      phi: i * Math.PI / 3 + rnd(-.06, .06), r0: outer ? .05 : .035, y0: outer ? 0 : .01,
      len: outer ? 1.02 : .96, wid: outer ? .27 : .33, taper: outer ? .72 : .66,
      budAngle: outer ? .1 : .06, spread: outer ? 1.16 : 1.03, recurve: outer ? 1.6 : 1.4,
      budCup: outer ? .5 : .42, cup: outer ? .2 : .26, ruffle: outer ? .08 : .14,
      bud: outer ? { rad: .135, span: 2.3, len: .97, keel: .04 } : { rad: .118, span: 2.25, len: .91, keel: .02 },
      keel: outer ? .1 : .14, twist: rnd(-.35, .35), seed: rnd(0, 6.3),
      spreadJit: rnd(-.07, .07), recJit: rnd(-.2, .2),
      delay: (outer ? 0 : .08) + rnd(0, .1), outer,
    };
    const geo = surface(), mesh = new THREE.Mesh(geo, innerMat), back = new THREE.Mesh(geo, outerMat);
    mesh.castShadow = true; mesh.receiveShadow = true; back.receiveShadow = true;
    mesh.userData.tepal = back.userData.tepal = i;
    head.add(mesh, back);
    return { P, geo, mesh, back, spring: { x: 0, v: 0 } };
  });
  // stem, ovary and two leaves
  const stemCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(.06, -2.6, -.05), new THREE.Vector3(.04, -1.6, .02), new THREE.Vector3(-.02, -.7, .03), new THREE.Vector3(0, -.05, 0)]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 40, .04, 12), stemMat); stem.castShadow = stem.receiveShadow = true; flower.add(stem);
  const ovary = new THREE.Mesh(new THREE.SphereGeometry(.075, 18, 12), stemMat); ovary.scale.set(1, 1.5, 1); ovary.position.y = .02; head.add(ovary);
  // narrow lance-shaped leaves spiralling up the stem, the way a real lily grows them
  [...Array(9)].forEach((_, k) => {
    const P = { phi: k * 2.4 + .3, r0: .035, y0: -.32 - k * .25, len: rnd(.5, .78) * (1 - k * .03), wid: rnd(.04, .055), taper: .45,
      budAngle: .9, spread: rnd(.8, 1.05), recurve: rnd(.5, .9), budCup: .4, cup: .42, ruffle: .02, keel: .3, twist: rnd(-.4, .4), seed: rnd(0, 6) };
    const geo = surface(); shape(geo, P, 1);
    const m = new THREE.Mesh(geo, leafMat); m.castShadow = m.receiveShadow = true; flower.add(m);
  });
  // a second, still-closed bud on its own stalk
  {
    const ped = new THREE.CatmullRomCurve3([new THREE.Vector3(.03, -1.02, 0), new THREE.Vector3(.2, -.85, .05), new THREE.Vector3(.36, -.55, .1), new THREE.Vector3(.42, -.3, .12)]);
    const stalk = new THREE.Mesh(new THREE.TubeGeometry(ped, 24, .022, 10), stemMat); stalk.castShadow = stalk.receiveShadow = true; flower.add(stalk);
    const bud = new THREE.Group(); bud.position.set(.42, -.3, .12); bud.rotation.z = -.32; bud.scale.setScalar(.46); flower.add(bud);
    for (let k = 0; k < 6; k++) {
      const outer = k % 2 === 0;
      const P = { phi: k * Math.PI / 3, r0: outer ? .05 : .035, y0: 0, len: outer ? 1.02 : .96, wid: outer ? .27 : .33, taper: outer ? .72 : .66,
        budAngle: outer ? .1 : .06, spread: 1, recurve: 0, budCup: outer ? .5 : .42, cup: .9, ruffle: 0, keel: .06, twist: 0, seed: k,
        bud: outer ? { rad: .135, span: 2.3, len: .97, keel: .04 } : { rad: .118, span: 2.25, len: .91, keel: .02 } };
      if (!outer) continue;   // only the outer layer of the side bud is ever seen
      const geo = surface(); shape(geo, P, 0);
      const m = new THREE.Mesh(geo, outerMat); m.castShadow = m.receiveShadow = true; bud.add(m);
    }
  }
  // stamens: rounded filaments with dark anthers, and the pistil; rebuilt each frame as they grow
  const STAMENS = [...Array(6)].map((_, i) => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), filMat); mesh.castShadow = true;
    const anther = new THREE.Mesh(new THREE.SphereGeometry(.026, 14, 10), antherMat);
    anther.scale.set(1, .55, 2.6);
    anther.castShadow = true; anther.userData.pollen = true;
    head.add(mesh, anther);
    return { mesh, anther, phi: i * Math.PI / 3 + Math.PI / 6 + rnd(-.1, .1), len: rnd(.82, .92), lean: rnd(.4, .52), rad: .0085 };
  });
  const pistil = { mesh: new THREE.Mesh(new THREE.BufferGeometry(), filMat), phi: 0, len: .9, lean: .08, rad: .013 };
  const stigma = new THREE.Mesh(new THREE.SphereGeometry(.02, 16, 12), stigmaMat); stigma.scale.set(1.2, .8, 1.2);
  for (let k = 0; k < 3; k++) {   // three rounded lobes, as a lily's stigma has
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(.017, 14, 10), stigmaMat), a = k * Math.PI * 2 / 3;
    lobe.position.set(Math.cos(a) * .016, .006, Math.sin(a) * .016); lobe.userData.pollen = true; stigma.add(lobe);
  }
  pistil.mesh.castShadow = true; stigma.userData.pollen = true; head.add(pistil.mesh, stigma);

  // dew: a few clear drops resting on the inner faces once the flower is open
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .34, envMapIntensity: 2.8 });
  const dropGeo = new THREE.SphereGeometry(1, 22, 16), upY = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3();
  const DROPS = [...Array(9)].map(() => { const m = new THREE.Mesh(dropGeo, dropMat); head.add(m); return { m, i: Math.random() * 6 | 0, u: rnd(.42, .86), v: rnd(-.6, .6), r: rnd(.012, .028) }; });
  function placeDrops(b) {
    for (const d of DROPS) {
      const T = TEPALS[d.i];
      const k = (Math.round(d.u * NU) * (NV + 1) + Math.round((d.v + 1) / 2 * NV)) * 3;
      const p = T.geo.attributes.position.array, n = T.geo.attributes.normal.array;
      nrm.set(-n[k], -n[k + 1], -n[k + 2]).normalize();
      d.m.position.set(p[k] + nrm.x * d.r * .45, p[k + 1] + nrm.y * d.r * .45, p[k + 2] + nrm.z * d.r * .45);
      d.m.quaternion.setFromUnitVectors(upY, nrm);
      const sc = d.r * smooth((b - .75) / .25);
      d.m.scale.set(sc, sc * .55, sc); d.m.visible = sc > 0;
    }
  }

  // pollen: tap the centre and a puff of dust drifts off the anthers and falls
  const PN = 180, pPos = new Float32Array(PN * 3).fill(-99), pVel = new Float32Array(PN * 3), pLife = new Float32Array(PN);
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pollen = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xc4c4bf, size: .02, transparent: true, opacity: .85, depthWrite: false }));
  pollen.frustumCulled = false; pollen.visible = false; scene.add(pollen);
  let pNext = 0;
  const wp = new THREE.Vector3();
  function burst(n) {
    for (const st of STAMENS) {
      st.anther.getWorldPosition(wp);
      for (let k = 0; k < n; k++) {
        const q = pNext++ % PN;
        pPos[q * 3] = wp.x; pPos[q * 3 + 1] = wp.y; pPos[q * 3 + 2] = wp.z;
        pVel[q * 3] = rnd(-.3, .3); pVel[q * 3 + 1] = rnd(0, .4); pVel[q * 3 + 2] = rnd(-.3, .3); pLife[q] = rnd(1.8, 3.2);
      }
    }
  }
  function stepPollen(dt) {
    let alive = false;
    for (let q = 0; q < PN; q++) {
      if (pLife[q] <= 0) { pPos[q * 3 + 1] = -99; continue; }
      alive = true; pLife[q] -= dt;
      pVel[q * 3 + 1] -= .42 * dt; pVel[q * 3] = pVel[q * 3] * .985 + Math.sin(t * 2 + q) * .03 * dt; pVel[q * 3 + 2] *= .985;
      for (let a = 0; a < 3; a++) pPos[q * 3 + a] += pVel[q * 3 + a] * dt;
    }
    pGeo.attributes.position.needsUpdate = true; pollen.visible = alive;
  }
  function filament(f, o) {
    const L = f.len * lerp(.35, 1, o), du = L / 12, pts = [];
    let r = 0, y = .06, a = 0;
    for (let i = 0; i <= 12; i++) {
      const u = i / 12; a = lerp(.05, f.lean, o) + .55 * u * u * o;
      if (i) { r += Math.sin(a) * du; y += Math.cos(a) * du; }
      pts.push(new THREE.Vector3(r * Math.cos(f.phi), y, r * Math.sin(f.phi)));
    }
    f.mesh.geometry.dispose();
    f.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, f.rad, 6);
    f.pts = pts;
    const e = pts[12]; return [e.x, e.y, e.z, a];
  }


  /* ---- a butterfly that roams around the flower and comes in to land ---- */
  // modelled on a scarce swallowtail: pale wings with dark tiger wedges, real venation, a soft scale texture, long tails
  const FORE = [[0, .1], [.12, .2], [.3, .32], [.55, .43], [.8, .48], [.96, .44], [.97, .36], [.9, .22], [.78, .08], [.6, -.02], [.36, -.04], [.14, -.02], [.02, .03]];
  const HIND = [[0, .05], [.2, .06], [.42, .01], [.58, -.1], [.66, -.24], [.62, -.36], [.55, -.45], [.5, -.56], [.53, -.74], [.47, -.79], [.43, -.6], [.36, -.53], [.24, -.46], [.12, -.33], [.04, -.17], [0, -.04]];
  function wingTexture(fore) {
    const Wc = 1024, Hc = fore ? 1024 : 1331, z0 = fore ? -.5 : -.8, zs = fore ? 1 : 1.3;
    const mk = () => { const c = document.createElement('canvas'); c.width = Wc; c.height = Hc; return [c, c.getContext('2d')]; };
    const [c, g] = mk(), [mc, m] = mk();
    const P = (x, z) => [x * Wc, (z - z0) / zs * Hc];   // wing plane (x outward, z forward) → canvas
    const pts = fore ? FORE : HIND;
    const outline = ctx2 => {   // a smooth closed curve through the outline points
      const q = pts.map(([x, z]) => P(x, z));
      ctx2.beginPath(); ctx2.moveTo((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2);
      for (let k = 1; k <= q.length; k++) { const a = q[k % q.length], b = q[(k + 1) % q.length]; ctx2.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      ctx2.closePath();
    };
    const poly = (ctx2, list) => { ctx2.beginPath(); list.forEach(([x, z], k) => k ? ctx2.lineTo(...P(x, z)) : ctx2.moveTo(...P(x, z))); ctx2.closePath(); ctx2.fill(); };
    const curve = (ctx2, a, b, bend = 0) => { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2 + bend; ctx2.beginPath(); ctx2.moveTo(...P(...a)); ctx2.quadraticCurveTo(...P(mx, mz), ...P(...b)); ctx2.stroke(); };

    // membrane: soft cream, greying toward the hairy wing root
    outline(g); g.save(); g.clip();
    const [rx, ry] = P(0, fore ? .07 : .02), rg = g.createRadialGradient(rx, ry, 0, rx, ry, Wc * .9);
    rg.addColorStop(0, '#5a5955'); rg.addColorStop(.14, '#b9b8b2'); rg.addColorStop(.38, '#e6e5df'); rg.addColorStop(1, '#efeee8');
    g.fillStyle = rg; g.fillRect(0, 0, Wc, Hc);

    // markings, drawn on their own layer and softened, the way scales blur a pattern's edges
    m.fillStyle = '#121211'; m.strokeStyle = '#121211'; m.lineJoin = m.lineCap = 'round';
    if (fore) {
      // six dark wedges dropping from the leading edge, broad at the top and tapering away
      poly(m, [[.03, .16], [.11, .26], [.1, .05], [.03, .04]]);
      poly(m, [[.17, .29], [.25, .34], [.24, .12], [.21, -.03], [.17, -.03], [.18, .12]]);
      poly(m, [[.33, .37], [.4, .4], [.36, .22], [.33, .21]]);
      poly(m, [[.45, .42], [.53, .45], [.5, .3], [.46, .17], [.42, .14], [.43, .28]]);
      poly(m, [[.6, .46], [.66, .47], [.62, .36], [.58, .34]]);
      poly(m, [[.72, .48], [.77, .48], [.74, .4], [.71, .39]]);
      // dark outer margin with a pale submarginal band inside it
      m.save(); outline(m); m.clip(); outline(m); m.lineWidth = 84; m.stroke(); m.restore();
      m.fillStyle = 'rgba(232,231,225,.9)';
      for (let k = 0; k < 9; k++) {   // pale wedge-dashes of the submarginal band
        const tt = k / 8, x = lerp(.93, .62, tt), z = lerp(.4, .01, tt);
        m.save(); m.translate(...P(x, z)); m.rotate(-.6 - tt * .5); m.fillRect(-14, -5, 28, 10); m.restore();
      }
    } else {
      // a dark band along the inner edge, continuing the forewing's last wedge
      poly(m, [[.03, .0], [.08, -.01], [.17, -.2], [.27, -.4], [.24, -.43], [.12, -.24], [.03, -.06]]);
      // a dark submarginal band with pale blue-grey lunules set in it
      m.save(); outline(m); m.clip(); outline(m); m.lineWidth = 96; m.stroke(); m.restore();
      m.fillStyle = 'rgba(190,196,200,.97)';
      [[.565, -.13], [.61, -.24], [.58, -.35], [.515, -.44]].forEach(([x, z], k) => {
        m.save(); m.translate(...P(x, z)); m.rotate(1 + k * .45); m.beginPath(); m.ellipse(0, 0, 30, 11, 0, 0, Math.PI * 2); m.fill(); m.restore();
      });
      // the anal eyespot: pale crescent over a mid-grey ring around a black core
      const [ex, ey] = P(.35, -.48);
      m.fillStyle = '#d7d6d0'; m.beginPath(); m.ellipse(ex, ey, 44, 36, .5, 0, Math.PI * 2); m.fill();
      m.fillStyle = '#86888a'; m.beginPath(); m.ellipse(ex, ey + 6, 34, 26, .5, 0, Math.PI * 2); m.fill();
      m.fillStyle = '#0c0c0c'; m.beginPath(); m.ellipse(ex + 2, ey + 9, 18, 13, .5, 0, Math.PI * 2); m.fill();
      // tails: dark, with a pale tip
      m.fillStyle = '#121211'; poly(m, [[.46, -.56], [.53, -.58], [.53, -.72], [.47, -.73]]);
      m.fillStyle = 'rgba(236,235,229,.95)'; poly(m, [[.475, -.72], [.53, -.715], [.53, -.79], [.47, -.79]]);
    }
    g.filter = 'blur(2px)'; g.drawImage(mc, 0, 0); g.filter = 'none';

    // venation: veins branch from the discal cell out to the margin, as on a real wing
    g.strokeStyle = 'rgba(18,18,17,.72)'; g.lineWidth = 2.6;
    if (fore) {
      const cellEnd = [.47, .22];
      curve(g, [.02, .13], [.5, .42], .02);                      // subcosta
      curve(g, [.03, .12], [.47, .27], .01); curve(g, [.03, .06], [.44, .12], -.01);   // the discal cell
      curve(g, [.47, .27], [.44, .12]);                          // the cell's closing vein
      [[.3, .25, .62, .44], [.4, .265, .74, .465], [.47, .27, .86, .48], [.47, .26, .95, .43], [.47, .245, .97, .37]]
        .forEach(([a1, b1, a2, b2]) => curve(g, [a1, b1], [a2, b2], .015));   // radial veins to the apex
      [[...cellEnd, .94, .27], [.465, .18, .89, .2], [.45, .14, .82, .11], [.36, .11, .72, .04], [.24, .09, .55, -.015], [.02, .05, .36, -.035]]
        .forEach(([a1, b1, a2, b2]) => curve(g, [a1, b1], [a2, b2], -.01));
    } else {
      curve(g, [.02, .04], [.38, .02], .01); curve(g, [.02, .0], [.3, -.12], -.01); curve(g, [.38, .02], [.3, -.12]);   // the discal cell
      [[.38, .02, .5, .01], [.38, .0, .6, -.1], [.36, -.04, .65, -.24], [.33, -.08, .6, -.37], [.3, -.12, .55, -.46], [.28, -.13, .5, -.66], [.22, -.1, .38, -.53], [.02, -.02, .24, -.45]]
        .forEach(([a1, b1, a2, b2]) => curve(g, [a1, b1], [a2, b2], -.01));
    }
    // the hairy wing root
    g.strokeStyle = 'rgba(150,149,144,.25)'; g.lineWidth = 1.3;
    for (let k = 0; k < 260; k++) {
      const [hx, hy] = P(Math.random() * .16, (fore ? .07 : .0) + (Math.random() - .5) * .14), a2 = rnd(-.6, .6), L2 = rnd(10, 40);
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a2) * L2, hy + Math.sin(a2) * L2); g.stroke();
    }
    // scales: thousands of tiny overlapping tiles laid outward from the root, each a shade lighter or darker
    for (let k = 0; k < 26000; k++) {
      const x = Math.random(), zz = (fore ? -.06 : -.8) + Math.random() * (fore ? .56 : .87);
      const [px, py] = P(x, zz), ang = Math.atan2(py - ry, px - rx);
      const v = Math.random() < .5 ? 255 : 0;
      g.fillStyle = `rgba(${v},${v},${v},${.03 + Math.random() * .045})`;
      g.save(); g.translate(px, py); g.rotate(ang); g.fillRect(-3, -1.5, 6, 3); g.restore();
    }
    g.restore();
    // a fringe of tiny hairs around the margin, alternating light and dark
    const q = pts.map(([x, z]) => P(x, z)); g.lineWidth = 3;
    for (let k = 0; k < q.length; k++) {
      const a3 = q[k], b3 = q[(k + 1) % q.length], len = Math.hypot(b3[0] - a3[0], b3[1] - a3[1]);
      const nx = (b3[1] - a3[1]) / len, ny = -(b3[0] - a3[0]) / len;
      for (let d = 0; d < len; d += 9) {
        const px = a3[0] + (b3[0] - a3[0]) * d / len, py = a3[1] + (b3[1] - a3[1]) * d / len;
        g.strokeStyle = (d / 9 | 0) % 4 ? '#1a1a19' : '#a9a8a2';
        g.beginPath(); g.moveTo(px, py); g.lineTo(px - nx * 4, py - ny * 4); g.stroke();
      }
    }
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tx;
  }
  const bfly = new THREE.Group(); bfly.scale.setScalar(.31); scene.add(bfly);
  const rig = new THREE.Group(); bfly.add(rig);   // the body pitches a little with each wingbeat
  const wingMat = tex => new THREE.MeshPhysicalMaterial({
    map: tex, bumpMap: tex, bumpScale: .0035, alphaTest: .5, side: THREE.DoubleSide, roughness: .55, metalness: 0,
    sheen: new THREE.Color(0x3a3a3a), emissive: 0x2a2a2a, emissiveMap: tex, envMapIntensity: .7,   // thin membrane: a little light shows through
  });
  const foreTex = wingTexture(true), hindTex = wingTexture(false);
  const foreMat = wingMat(foreTex), hindMat = wingMat(hindTex);
  const depthMat = tex => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .5 });   // wing-shaped shadows
  // finely divided wing surfaces, so they can flex as they beat
  const wingGeo = (w, h, oz) => { const g = new THREE.PlaneGeometry(w, h, 16, Math.round(16 * h)); g.rotateX(-Math.PI / 2); g.translate(.5, 0, oz); g.userData.base = g.attributes.position.array.slice(); return g; };
  const foreGeo = wingGeo(1, 1, 0), hindGeo = wingGeo(1, 1.3, -.15);
  function flexWing(geo, flex, twist) {
    const p = geo.attributes.position.array, b0 = geo.userData.base;
    for (let k = 0; k < p.length; k += 3) {
      const x = b0[k], z = b0[k + 2];
      p[k + 1] = .03 * Math.sin(Math.PI * Math.min(1, x)) + flex * x * x + twist * x * z;   // a gentle camber, the tip lagging the stroke, a slight twist
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  }
  const WINGS = [1, -1].map(side => {
    const hinge = new THREE.Group(); hinge.scale.x = side; rig.add(hinge);
    const fh = new THREE.Group(), hh = new THREE.Group();
    const fw = new THREE.Mesh(foreGeo, foreMat), hw = new THREE.Mesh(hindGeo, hindMat);
    fw.customDepthMaterial = depthMat(foreTex); hw.customDepthMaterial = depthMat(hindTex);
    fw.position.set(.02, .004, 0); hw.position.set(.02, -.004, -.02);
    fh.add(fw); hh.add(hw); hinge.add(fh, hh);
    return { fh, hh };
  });

  // body: a furry thorax, a pale abdomen with a dark dorsal stripe, big glossy eyes, a coiled tongue, six legs
  const furTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#2a2a28'; g.fillRect(0, 0, 128, 128);
    for (let k = 0; k < 1600; k++) { const v = 20 + Math.random() * 110 | 0; g.strokeStyle = `rgba(${v},${v},${v - 3},.5)`; const x = Math.random() * 128, y = Math.random() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y + rnd(3, 7)); g.stroke(); }
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
  })();
  const fur = new THREE.MeshStandardMaterial({ map: furTex, bumpMap: furTex, bumpScale: .004, roughness: 1 });
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(.05, 24, 16), fur); thorax.scale.set(1, .95, 1.55); thorax.position.z = .05; rig.add(thorax);
  const bHead = new THREE.Mesh(new THREE.SphereGeometry(.032, 20, 14), fur); bHead.position.set(0, .004, .155); rig.add(bHead);
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, roughness: .3, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.2 });
  for (const sd of [1, -1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.021, 18, 14), eyeMat); eye.position.set(.025 * sd, .006, .165); rig.add(eye);
    const palp = new THREE.Mesh(new THREE.SphereGeometry(.01, 10, 8), fur); palp.scale.set(.8, .8, 2.6); palp.position.set(.009 * sd, -.016, .19); palp.rotation.x = -.5; rig.add(palp);
  }
  const abdTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#d6d5cf'; g.fillRect(0, 0, 256, 256);
    const dg = g.createLinearGradient(0, 0, 256, 0);   // u = 0 and 1 face up: the dark dorsal stripe
    dg.addColorStop(0, '#121211'); dg.addColorStop(.14, 'rgba(18,18,17,0)'); dg.addColorStop(.86, 'rgba(18,18,17,0)'); dg.addColorStop(1, '#121211');
    g.fillStyle = dg; g.fillRect(0, 0, 256, 256);
    for (let y = 22; y < 256; y += 30) { g.fillStyle = 'rgba(40,40,38,.35)'; g.fillRect(0, y, 256, 3); }   // segment rings
    for (let k = 0; k < 2500; k++) { const v = Math.random() < .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},.06)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 4); }
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; return tx;
  })();
  const abdPts = [...Array(14)].map((_, k) => { const tt = k / 13; return new THREE.Vector2(Math.max(.002, .036 * Math.pow(Math.sin(Math.PI * Math.min(1, .12 + tt * .95)), .7) * (1 - tt * .35)), tt * .44); });
  const abdGeo = new THREE.LatheGeometry(abdPts, 18); abdGeo.rotateX(-Math.PI / 2);
  const abd = new THREE.Mesh(abdGeo, new THREE.MeshStandardMaterial({ map: abdTex, roughness: .85 })); abd.position.z = -.01; abd.rotation.x = .06; rig.add(abd);
  // fine hairs on the thorax
  {
    const hp = [], n3 = new THREE.Vector3();
    for (let k = 0; k < 320; k++) {
      n3.set(rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1)).normalize();
      const sx = n3.x * .05, sy = n3.y * .048, sz = .05 + n3.z * .077, L2 = rnd(.015, .035);
      hp.push(sx, sy, sz, sx + n3.x * L2, sy + n3.y * L2 + .006, sz + n3.z * L2 - .012);
    }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3));
    rig.add(new THREE.LineSegments(hg, new THREE.LineBasicMaterial({ color: 0x77766f, transparent: true, opacity: .55 })));
  }
  const thin = new THREE.MeshStandardMaterial({ color: 0x1a1a19, roughness: .7 });
  // the tongue, coiled like a watch spring under the head
  {
    const sp2 = [];
    for (let k = 0; k <= 40; k++) { const th = k / 40 * Math.PI * 5, rr = .0015 + .0016 * th; sp2.push(new THREE.Vector3(0, -.03 - rr * Math.cos(th), .19 + rr * Math.sin(th))); }
    rig.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp2), 60, .0016, 5), thin));
  }
  // long antennae ending in clubs
  for (const sd of [1, -1]) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(.012 * sd, .022, .175), new THREE.Vector3(.04 * sd, .085, .3), new THREE.Vector3(.07 * sd, .13, .42), new THREE.Vector3(.082 * sd, .145, .45)]);
    rig.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, .0035, 5), thin));
    const club = new THREE.Mesh(new THREE.SphereGeometry(.0095, 10, 8), thin); club.scale.set(1, 1, 2); club.position.set(.082 * sd, .145, .45); rig.add(club);
  }
  // six jointed legs: tucked back in flight, reaching down to stand on the petal when it lands
  const LEGS = [];
  for (const sd of [1, -1]) for (const [hz, lean] of [[.085, .55], [.05, .05], [.015, -.45]]) {
    const hip = new THREE.Group(); hip.position.set(.022 * sd, -.035, hz); rig.add(hip);
    const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(.045 * sd, -.02, lean * .04), new THREE.Vector3(.06 * sd, -.075, lean * .07), new THREE.Vector3(.066 * sd, -.088, lean * .09)];
    hip.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 10, .0032, 4), thin));
    LEGS.push(hip);
  }
  bfly.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.fly = true; } });
  let prevAng = 0, legTuck = 1;

  const B = { lift: 0, stage: 0, tries: 0, state: 'wander', pos: new THREE.Vector3(1.5, 1.4, 1), vel: new THREE.Vector3(-.4, 0, -.3), wp: new THREE.Vector3(), timer: rnd(5, 8), phase: 0, spot: null, cool: 0, glide: 0, q: new THREE.Quaternion(), screen: null };
  const bM = new THREE.Matrix4(), bQ = new THREE.Quaternion(), nmat = new THREE.Matrix3(), bx = new THREE.Vector3(), by = new THREE.Vector3(), bz = new THREE.Vector3();
  const goal = new THREE.Vector3(), want = new THREE.Vector3(), sPos = new THREE.Vector3(), sN = new THREE.Vector3(), sF = new THREE.Vector3();
  const vp = new THREE.Vector3();
  const onScreen = (pt, m) => { vp.copy(pt).project(camera); const v3 = vp; return Math.abs(v3.x) < 1 - m && Math.abs(v3.y) < 1 - m * 1.2 && v3.z < 1; };
  function newWaypoint() {
    for (let k = 0; k < 20; k++) { B.wp.set(rnd(-1.15, 1.15), rnd(.3, 1.5), rnd(-.7, 1.1)); if (onScreen(B.wp, .3) && (!FN || nearest(B.wp) > .5)) return; }
    B.wp.set(rnd(-.5, .5), rnd(.6, 1.1), rnd(-.2, .5));
  }
  newWaypoint();
  // the flower as the butterfly senses it: points over every tepal, the stamens and pistil, the stem and the side bud
  const SU = 4, SV = 4, PER = (Math.floor(NU / SU) + 1) * (Math.floor(NV / SV) + 1);
  const STEM_L = [...Array(14)].map((_, k) => stemCurve.getPoint(k / 13));
  const BUD_L = [new THREE.Vector3(.42, -.3, .12), new THREE.Vector3(.36, -.15, .12), new THREE.Vector3(.31, -.02, .12)];
  const NPT = 6 * PER + 7 * 13 + STEM_L.length + BUD_L.length;
  const FP = new Float32Array(NPT * 3), FT = new Int8Array(NPT);   // positions, and which tepal (or -1) each point belongs to
  let FN = 0;
  const tp = new THREE.Vector3();
  function senseFlower() {
    let n = 0;
    const put = (v, tag) => { FP[n * 3] = v.x; FP[n * 3 + 1] = v.y; FP[n * 3 + 2] = v.z; FT[n] = tag; n++; };
    TEPALS.forEach((T, i) => {
      const p = T.geo.attributes.position.array;
      for (let ii = 0; ii <= NU; ii += SU) for (let jj = 0; jj <= NV; jj += SV) {
        const k = (ii * (NV + 1) + jj) * 3; put(tp.set(p[k], p[k + 1], p[k + 2]).applyMatrix4(head.matrixWorld), i);
      }
    });
    for (const f of [...STAMENS, pistil]) if (f.pts && f.mesh.visible !== false) for (const q of f.pts) put(tp.copy(q).applyMatrix4(head.matrixWorld), -1);
    for (const q of STEM_L) put(tp.copy(q).applyMatrix4(flower.matrixWorld), -1);
    for (const q of BUD_L) put(tp.copy(q).applyMatrix4(flower.matrixWorld), -1);
    FN = n;
  }
  // distance from a point to the nearest part of the flower, optionally ignoring one tepal near a landing spot
  const near0 = new THREE.Vector3();
  function nearest(pt, skipI = -9, ctr = null, skipR = 0) {
    let best = 1e9;
    for (let k = 0; k < FN; k++) {
      const x = FP[k * 3], y = FP[k * 3 + 1], z = FP[k * 3 + 2];
      if (FT[k] === skipI && ctr && (x - ctr.x) ** 2 + (y - ctr.y) ** 2 + (z - ctr.z) ** 2 < skipR * skipR) continue;
      const d2 = (pt.x - x) ** 2 + (pt.y - y) ** 2 + (pt.z - z) ** 2;
      if (d2 < best) { best = d2; near0.set(x, y, z); }
    }
    return Math.sqrt(best);
  }
  // keep clear of the flower: a soft push inside `clear`, and never closer than `hard`
  const push = new THREE.Vector3(), away = new THREE.Vector3();
  function avoid(dt, clear, hard, skipI = -9, ctr = null, skipR = 0) {
    push.set(0, 0, 0);
    let minD = 1e9;
    for (let k = 0; k < FN; k++) {
      const x = FP[k * 3], y = FP[k * 3 + 1], z = FP[k * 3 + 2];
      if (FT[k] === skipI && ctr && (x - ctr.x) ** 2 + (y - ctr.y) ** 2 + (z - ctr.z) ** 2 < skipR * skipR) continue;
      const dx = B.pos.x - x, dy = B.pos.y - y, dz = B.pos.z - z, d = Math.hypot(dx, dy, dz);
      if (d < clear && d > 1e-5) { const w = (clear - d) / clear; push.x += dx / d * w; push.y += dy / d * w; push.z += dz / d * w; }
      if (d < minD) { minD = d; away.set(dx, dy, dz); }
    }
    if (push.lengthSq()) { B.vel.addScaledVector(push, dt * 10); B.pos.addScaledVector(push, dt * .5); }
    if (minD < hard && minD > 1e-5) B.pos.addScaledVector(away.normalize(), hard - minD);
  }

  // where a landing spot on a tepal is right now: position, the upward-facing normal, and the direction toward the tip
  function spotNow(sp) {
    const T = TEPALS[sp.i], p = T.geo.attributes.position.array, n = T.geo.attributes.normal.array;
    const ii = Math.round(sp.u * NU), jj = Math.round((sp.v + 1) / 2 * NV), k = (ii * (NV + 1) + jj) * 3, k2 = (Math.min(NU, ii + 3) * (NV + 1) + jj) * 3;
    sPos.set(p[k], p[k + 1], p[k + 2]).applyMatrix4(T.mesh.matrixWorld);
    sF.set(p[k2], p[k2 + 1], p[k2 + 2]).applyMatrix4(T.mesh.matrixWorld).sub(sPos).normalize();
    nmat.getNormalMatrix(T.mesh.matrixWorld);
    sN.set(-n[k], -n[k + 1], -n[k + 2]).applyMatrix3(nmat).normalize();
    if (sN.y < 0) sN.negate();
  }
  const lastGoal = new THREE.Vector3(), goalVel = new THREE.Vector3();
  function steer(target, speed, dt, k, track) {
    want.copy(target).sub(B.pos); const d = want.length(); if (d > 1e-4) want.multiplyScalar(speed / d);
    if (track) want.add(goalVel);   // keep pace with the petal as the flower turns
    if (B.state !== 'approach') want.y += Math.sin(t * 6.5 + 1) * .3;   // the up-and-down bob of real butterfly flight
    B.vel.lerp(want, Math.min(1, dt * k));
    B.pos.addScaledVector(B.vel, dt);
  }
  const col = new THREE.Vector3(), spotC = new THREE.Vector3();
  function pickSpot() {
    for (let k = 0; k < 40; k++) {
      const sp = { i: Math.random() * 6 | 0, u: rnd(.5, .8), v: rnd(-.3, .3) };
      spotNow(sp);
      if (sN.y < .45) continue;   // it has to be a surface it can stand on
      spotC.copy(sPos);
      let ok = true;
      for (const h of [.08, .16, .26, .36, .46, .56]) {   // room to come down, for its folded wings to stand, and open air to hover in above
        col.copy(spotC).addScaledVector(sN, h);
        if (nearest(col, sp.i, spotC, .5) < (h < .3 ? .18 : .27)) { ok = false; break; }
      }
      if (ok) return sp;
    }
    return null;
  }
  function takeoff(power, startled) {
    if (B.state === 'perch') { spotNow(B.spot); TEPALS[B.spot.i].spring.v += .8; B.vel.copy(sN).multiplyScalar(power); B.pos.addScaledVector(sN, .05); }
    B.lift = .5; B.stage = 0;
    B.vel.add(new THREE.Vector3(rnd(-.5, .5), rnd(.2, .6), rnd(-.5, .5)).multiplyScalar(power));
    B.state = startled ? 'flee' : 'wander'; B.timer = startled ? 1.8 : rnd(7, 12); B.cool = startled ? 7 : 2.5;
    newWaypoint();
  }
  function stepButterfly(dt, b) {
    senseFlower();
    B.cool -= dt;
    if (B.state === 'wander' || B.state === 'flee') {
      B.timer -= dt;
      if (B.pos.distanceTo(B.wp) < .3 || !onScreen(B.wp, .22)) newWaypoint();
      if (!onScreen(B.pos, .1)) B.wp.set(0, .85, .2);   // drifting off the edge: turn back toward the flower
      if (B.state === 'flee' && B.timer <= 0) { B.state = 'wander'; B.timer = rnd(6, 11); }
      if (B.state === 'wander' && B.timer <= 0 && b > .85 && B.cool <= 0 && !intro && !landing) {
        const sp = pickSpot();
        if (sp) { B.state = 'approach'; B.spot = sp; B.stage = 0; B.tries = 0; } else B.timer = rnd(2, 4);
      }
      B.glide = Math.max(0, B.glide - dt); if (B.state === 'wander' && !B.glide && Math.random() < dt * .25) B.glide = rnd(.4, .9);
      steer(B.wp, B.state === 'flee' ? 1.7 : .8, dt, 2.2);
      avoid(dt, .34, .17);
      B.phase += dt * (B.state === 'flee' ? 8 : B.glide ? 1.4 : 5) * Math.PI * 2;
    } else if (B.state === 'approach') {
      spotNow(B.spot); spotC.copy(sPos);
      // first hover above the spot, then come straight down onto it
      goal.copy(sPos).addScaledVector(sN, B.stage ? .05 : .5);
      if (dt > 0 && B.tries > 0) goalVel.copy(goal).sub(lastGoal).divideScalar(dt); else goalVel.set(0, 0, 0);
      lastGoal.copy(goal);
      const d = B.pos.distanceTo(goal);
      B.tries += dt;
      if (B.tries > 10) {   // couldn't get in cleanly: lift away and try again later
        B.state = 'wander'; B.timer = rnd(3, 6); B.stage = 0; B.lift = .5; B.pos.addScaledVector(sN, .05); newWaypoint();
      }
      steer(goal, B.stage ? Math.max(.12, Math.min(.3, d * 1.6)) : Math.max(.2, Math.min(.85, d * 1.5)), dt, 3.6, true);
      if (B.stage) avoid(dt, .16, .07, B.spot.i, spotC, .55); else avoid(dt, lerp(.22, .34, Math.min(1, d / .5)), .15, B.spot.i, spotC, .3);
      B.phase += dt * lerp(3, 5, Math.min(1, d)) * Math.PI * 2;
      if (!B.stage && d < .1) { B.stage = 1; lastGoal.copy(sPos).addScaledVector(sN, .05); }
      if (B.stage && d < .035) { B.state = 'perch'; B.timer = rnd(5, 9); TEPALS[B.spot.i].spring.v -= 1; }   // the petal dips under its weight
    } else {
      spotNow(B.spot);
      goal.copy(sPos).addScaledVector(sN, .027); B.pos.lerp(goal, Math.min(1, dt * 8)); B.vel.set(0, 0, 0);
      B.timer -= dt; B.phase += dt * .28 * Math.PI * 2;
      spotC.copy(sPos); col.copy(sPos).addScaledVector(sN, .26);
      if (!reduceMotion && nearest(col, B.spot.i, spotC, .5) < .05) B.timer = 0;
      if (B.timer <= 0 && !reduceMotion) takeoff(.9, false);
    }
    // face the way it's flying, or stand on the petal facing its tip
    if (B.state === 'perch' || (B.state === 'approach' && B.stage)) { bz.copy(sF).addScaledVector(sN, -sF.dot(sN)).normalize(); by.copy(sN); }
    else if (B.vel.lengthSq() > 1e-4) { bz.set(B.vel.x, B.vel.y * .35, B.vel.z).normalize(); by.set(0, 1, 0); }
    bx.crossVectors(by, bz).normalize(); by.crossVectors(bz, bx);
    bM.makeBasis(bx, by, bz); bQ.setFromRotationMatrix(bM);
    B.q.slerp(bQ, Math.min(1, dt * (B.state === 'perch' ? 6 : 5)) || 1);
    bfly.position.copy(B.pos); bfly.quaternion.copy(B.q);
    const flying = B.state !== 'perch';
    if (flying && !B.glide) bfly.position.y += Math.cos(B.phase) * .012;   // each downstroke lifts it a little
    let holdK = 0;
    if (B.lift > 0) { B.lift -= dt; holdK = smooth(B.lift / .5); }   // just lifted off: short strokes until it's clear of the petal
    if (B.state === 'approach' && B.stage) holdK = Math.max(holdK, smooth(1 - B.pos.distanceTo(goal) / .6));   // touching down: wings lift into a raised V
    poseWings(dt, B.state === 'perch', B.glide, B.phase, holdK);
  }
  // wings: fast beats in flight, held up and slowly fanning at rest; a snappy downstroke, a softer upstroke,
  // the hindwings a beat behind, the wings flexing with the stroke, the body pitching, legs tucked or reaching
  function poseWings(dt, perched, glide, phase, holdK) {
    const beat = ph => { const v = Math.sin(ph); return Math.sign(v) * Math.pow(Math.abs(v), .7); };
    let ang = perched ? Math.min(1.45, 1.18 + Math.sin(phase) * .3) : glide ? .2 + Math.sin(phase) * .1 : .3 + beat(phase) * 1.05;
    let angH = perched ? ang * .96 : glide ? ang : .3 + beat(phase - .45) * 1.0;
    if (holdK > 0) { const held = 1.05 + Math.sin(phase) * .22; ang = lerp(ang, held, holdK); angH = lerp(angH, held * .96, holdK); }
    for (const w of WINGS) { w.fh.rotation.z = ang; w.hh.rotation.z = angH; }
    const dA = dt > 0 ? (ang - prevAng) / dt : 0; prevAng = ang;
    const fl = Math.max(-.14, Math.min(.14, -dA * .0045));
    flexWing(foreGeo, fl, fl * .35); flexWing(hindGeo, fl * 1.25, fl * .5);
    rig.rotation.x = !perched && !glide ? Math.sin(phase + .9) * .1 : 0;
    legTuck += ((perched ? 0 : 1) - legTuck) * Math.min(1, dt * 5);
    for (const L of LEGS) { L.rotation.x = legTuck * 1.15; L.scale.setScalar(1 - legTuck * .25); }
  }
  if (reduceMotion) { B.state = 'perch'; B.spot = { i: 0, u: .55, v: 0 }; }

  let W = 300, H = 330, dpr = 1, t = 0, last = 0, raf = 0, near = 0, nearT = 0, boxes = [], acc = 0, nextId = 1;
  let drag = null, yaw = 0, yawV = 0, tilt = 0, hover = -1, lockAge = 0, zoom = 1, scrubbing = false, msg = null;
  const KEY0 = key.position.clone(), keyAim = KEY0.clone(), CAM0 = camera.position.clone(), LOOK = new THREE.Vector3(0, .4, 0);
  const v3 = new THREE.Vector3();
  const loader = document.getElementById('loader');
  let intro = !!loader && !reduceMotion, landing = false, loaded = document.readyState === 'complete';
  let introStart = null; const INTRO = 3.4;   // the loading-screen bloom takes about this many seconds
  if (intro) window.__lilyIntro = true;
  addEventListener('load', () => { loaded = true; });
  if (document.fonts) document.fonts.ready.then(() => { if (document.readyState === 'complete') loaded = true; });

  function layout() {
    if (intro) {   // centre stage on the loading screen
      const S = Math.min(innerWidth * .78, innerHeight * .58, 540);
      W = S; H = S * 1.08; dpr = Math.min(2, devicePixelRatio || 1);
      renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
      camera.aspect = W / H; camera.updateProjectionMatrix();
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      for (const c of [cv, gl]) { c.style.width = W + 'px'; c.style.height = H + 'px'; c.classList.add('intro'); }
      const tr = `translate(${Math.round(innerWidth / 2 - W / 2)}px, ${Math.round(innerHeight * .44 - H * .46)}px)`;
      cv.style.transform = tr; gl.style.transform = tr;
      return;
    }
    const lr = layer.getBoundingClientRect();
    if (!lr.width || !lr.height) return;
    const phone = lr.width < 640;
    const S = phone ? Math.min(lr.width * .9, 420) : Math.min((lr.height - 56) / 1.08, lr.width * .5, 900);
    W = S; H = S * 1.08; dpr = Math.min(2, devicePixelRatio || 1);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    for (const c of [cv, gl]) { c.style.width = W + 'px'; c.style.height = H + 'px'; }
    // keep the whole frame, bloom bar included, clear of the window's bottom edge
    const fx = phone ? lr.width / 2 : lr.width * .72, fy = phone ? 64 + H * .46 : Math.min(lr.height * .53, lr.height - 36 - H * .54);
    const tr = `translate(${Math.round(fx - W / 2)}px, ${Math.round(fy - H * .46)}px)`;
    cv.style.transform = tr; gl.style.transform = tr;
    again.style.transform = `translate(${Math.round(Math.min(fx + W / 2, lr.width - 30) - again.offsetWidth - 10)}px, ${Math.round(Math.max(fy - H * .46 + 10, 72))}px)`;   // kept clear of the name ruler
    scrub.style.width = (W - 12) + 'px';
    scrub.style.transform = `translate(${Math.round(fx - W / 2 + 6)}px, ${Math.round(fy - H * .46 + H - 12 - 18 - 9)}px)`;
    if (reduceMotion) draw(0);
  }
  const again = document.createElement('button');
  again.className = 'bloom-again label'; again.type = 'button'; again.textContent = '↻ Rebloom';
  again.addEventListener('click', () => { t = 0; boxes = []; yawV = 0; if (reduceMotion) draw(0); });
  const scrub = document.createElement('input');
  Object.assign(scrub, { type: 'range', min: 0, max: 100, step: .5, value: 0, className: 'bloom-scrub' });
  scrub.setAttribute('aria-label', 'Bloom: drag to open or close the lily');
  scrub.addEventListener('input', () => { scrubbing = true; t = scrub.value / 100 * BLOOM; if (reduceMotion) draw(0); });
  const endScrub = () => { scrubbing = false; };
  scrub.addEventListener('change', endScrub); scrub.addEventListener('pointerup', endScrub); scrub.addEventListener('blur', endScrub);
  layer.append(again, scrub);
  addEventListener('resize', () => { if (intro) layout(); });
  function endIntro() {
    intro = false; landing = true;
    const old = gl.getBoundingClientRect();
    for (const c of [cv, gl]) { c.classList.remove('intro'); c.classList.add('landing'); }
    layout();
    const now = gl.getBoundingClientRect();
    if (now.width && old.width) {   // glide from centre stage into its place in the console
      const dx = old.left - now.left, dy = old.top - now.top, k = old.width / now.width;
      for (const c of [gl, cv]) c.animate([{ transform: `translate(${dx}px, ${dy}px) ${c.style.transform} scale(${k})` }, { transform: c.style.transform }], { duration: 1150, easing: 'cubic-bezier(.65,0,.25,1)' });
    }
    if (loader.isConnected) { loader.classList.add('out'); document.body.classList.remove('loading'); }
    setTimeout(() => { loader.remove(); window.__lilyIntro = false; }, 900);
    setTimeout(() => { landing = false; for (const c of [cv, gl]) c.classList.remove('landing'); }, 1200);
  }
  new ResizeObserver(layout).observe(layer);

  // screen position of a point on a tepal (for the tracking boxes)
  function onTepal(i, u, v) {
    const T = TEPALS[i]; if (!T) return null;
    const ii = Math.round(u * NU), jj = Math.round((v + 1) / 2 * NV), k = (ii * (NV + 1) + jj) * 3, p = T.geo.attributes.position.array;
    v3.set(p[k], p[k + 1], p[k + 2]).applyMatrix4(T.mesh.matrixWorld).project(camera);
    return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H];
  }
  function spawn() {
    const big = Math.random() < .12, s = W / 600;
    boxes.push({
      i: Math.random() * 6 | 0, u: rnd(.2, 1), v: rnd(-.8, .8), big,
      w: big ? rnd(120, 260) * s : rnd(8, 60 * s), h: big ? rnd(100, 220) * s : rnd(8, 52 * s),
      age: 0, life: big ? rnd(.6, 1.6) : rnd(.3, 1.4),
      label: `${['tpl', 'trk', 'nd', 'obj'][Math.random() * 4 | 0]}_${String(nextId++ % 1000).padStart(3, '0')} .${rnd(55, 99) | 0}`,
      link: Math.random() < .25,
    });
  }
  function paintOverlay(b, dt) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // faint horizontal scanlines across the flower
    ctx.fillStyle = 'rgba(0,0,0,.16)';
    for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
    const rate = (b < .1 ? 3 : 9 + b * 8) + near * 34, cap = 18 + near * 40;
    acc += rate * dt;
    while (acc >= 1) { acc--; if (boxes.length < cap) spawn(); }
    boxes = boxes.filter(x => (x.age += dt) < x.life);
    ctx.lineWidth = 1; ctx.font = '8px "IBM Plex Mono", ui-monospace, monospace'; ctx.textBaseline = 'bottom';
    let prev = null;
    for (const x of boxes) {
      const pt = onTepal(x.i, x.u, x.v); if (!pt) continue;
      const [px, py] = pt, k = x.age / x.life;
      const a = (k < .1 ? k / .1 : k > .8 ? (1 - k) / .2 : 1) * (x.big ? .32 : .72);
      if ((x.age * 24 | 0) % 9 === 0 || a <= 0) { prev = pt; continue; }
      const L = Math.round(px - x.w / 2) + .5, T = Math.round(py - x.h / 2) + .5;
      ctx.strokeStyle = `rgba(232,235,230,${a})`; ctx.strokeRect(L, T, Math.round(x.w), Math.round(x.h));
      if (!x.big) {
        ctx.fillStyle = `rgba(232,235,230,${a})`; ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2);
      }
      if (x.link && prev) {
        ctx.strokeStyle = `rgba(232,235,230,${a * .3})`;
        ctx.beginPath(); ctx.moveTo(Math.round(px) + .5, Math.round(py) + .5); ctx.lineTo(Math.round(prev[0]) + .5, Math.round(py) + .5); ctx.lineTo(Math.round(prev[0]) + .5, Math.round(prev[1]) + .5); ctx.stroke();
      }
      prev = pt;
    }
    if (intro) return;
    // hovering a petal locks the tracker onto it
    if (hover >= 0) {
      const T = TEPALS[hover], p = T.geo.attributes.position.array;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let k = 0; k < p.length; k += 3 * 7) {
        v3.set(p[k], p[k + 1], p[k + 2]).applyMatrix4(T.mesh.matrixWorld).project(camera);
        const sx = (v3.x + 1) / 2 * W, sy = (1 - v3.y) / 2 * H;
        x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
      }
      const g = 1 + .35 * (1 - smooth(lockAge / .25)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const hw = (x1 - x0) / 2 * g + 6, hh = (y1 - y0) / 2 * g + 6, L = Math.round(cx - hw) + .5, Tp = Math.round(cy - hh) + .5, R = Math.round(cx + hw) + .5, B = Math.round(cy + hh) + .5, c = 10;
      ctx.strokeStyle = 'rgba(232,235,230,.95)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L, Tp + c); ctx.lineTo(L, Tp); ctx.lineTo(L + c, Tp); ctx.moveTo(R - c, Tp); ctx.lineTo(R, Tp); ctx.lineTo(R, Tp + c);
      ctx.moveTo(L, B - c); ctx.lineTo(L, B); ctx.lineTo(L + c, B); ctx.moveTo(R - c, B); ctx.lineTo(R, B); ctx.lineTo(R, B - c);
      ctx.moveTo(cx - 5, cy + .5); ctx.lineTo(cx + 5, cy + .5); ctx.moveTo(cx + .5, cy - 5); ctx.lineTo(cx + .5, cy + 5);
      ctx.stroke();
    }
    // the tracker follows the butterfly
    v3.copy(B.pos).project(camera);
    const bxs = (v3.x + 1) / 2 * W, bys = (1 - v3.y) / 2 * H;
    B.screen = v3.z < 1 ? [bxs, bys] : null;
    if (B.screen && bxs > -20 && bxs < W + 20 && bys > -20 && bys < H + 20) {
      const L = Math.round(bxs - 22) + .5, Tp = Math.round(bys - 16) + .5, R = Math.round(bxs + 22) + .5, Bt = Math.round(bys + 16) + .5, c = 6;
      ctx.strokeStyle = 'rgba(232,235,230,.85)'; ctx.lineWidth = 1; ctx.beginPath();
      ctx.moveTo(L, Tp + c); ctx.lineTo(L, Tp); ctx.lineTo(L + c, Tp); ctx.moveTo(R - c, Tp); ctx.lineTo(R, Tp); ctx.lineTo(R, Tp + c);
      ctx.moveTo(L, Bt - c); ctx.lineTo(L, Bt); ctx.lineTo(L + c, Bt); ctx.moveTo(R - c, Bt); ctx.lineTo(R, Bt); ctx.lineTo(R, Bt - c); ctx.stroke();
    }
    // the bloom readout: how open the flower is
    ctx.font = '9px "IBM Plex Mono", ui-monospace, monospace'; ctx.textBaseline = 'alphabetic';
    const y = Math.round(H - 12);
    ctx.fillStyle = 'rgba(232,235,230,.5)';
    const pct = `BLOOM ${String(Math.round(b * 100)).padStart(3, '0')}%`;
    ctx.fillText(pct, Math.round(W - 10 - ctx.measureText(pct).width), y);
    if (!scrubbing && Math.abs(scrub.value - b * 100) > .4) scrub.value = (b * 100).toFixed(1);
    ctx.fillStyle = 'rgba(232,235,230,.18)'; ctx.fillRect(10, y - 18, W - 20, 1);
    ctx.fillStyle = 'rgba(232,235,230,.7)'; ctx.fillRect(10, y - 18, Math.round((W - 20) * b), 1);
  }

  function draw(dt) {
    const b = reduceMotion && !scrubbing && t === 0 ? 1 : clamp01(t / BLOOM);
    const breathe = reduceMotion ? 0 : Math.sin(t * 1.1) * .012 * b;
    for (const T of TEPALS) {
      let o = smooth((b - T.P.delay) / (1 - T.P.delay));
      if (o > .9) o = Math.min(1.02, o + breathe * Math.sin(T.P.seed + t * .7));
      o = Math.max(0, Math.min(1.2, o + T.spring.x * Math.max(.25, o)));
      shape(T.geo, T.P, o); T.geo.computeBoundingSphere();
    }
    placeDrops(b);
    const so = smooth((b - .45) / .55);
    for (const s of STAMENS) {
      const [x, y, z, a] = filament(s, so);
      s.anther.position.set(x, y, z); s.anther.rotation.set(0, -s.phi, Math.PI / 2 - a); s.anther.visible = so > .05;
    }
    const [px, py, pz] = filament(pistil, so); stigma.position.set(px, py, pz); stigma.visible = so > .05;
    // a slow turntable, with the faint sway of a stem
    head.rotation.y = (reduceMotion ? .5 : .5 + t * .16) + yaw;
    headTilt.rotation.x = .42 + tilt;
    flower.rotation.y = reduceMotion ? 0 : Math.sin(t * .21) * .12;
    flower.rotation.z = reduceMotion ? 0 : Math.sin(t * .5) * .035;
    flower.rotation.x = reduceMotion ? 0 : Math.sin(t * .37) * .02;
    scene.updateMatrixWorld();
    bfly.visible = !intro || b > .3;   // it flutters in while the flower opens
    stepButterfly(reduceMotion ? 0 : dt, b);
    renderer.render(scene, camera);
    paintOverlay(b, reduceMotion ? 0 : dt);
  }

  const shown = () => intro || landing || !home.hidden && !win.classList.contains('expanded') && !document.hidden && W > 0;
  function frame(now) {
    raf = 0;
    if (!shown()) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (intro) {   // the loading bloom follows the clock from the first frame shown, without ever jumping ahead
      if (introStart === null) { introStart = now; window.__lilyStarted = true; }
      t = Math.min(BLOOM, (now - introStart) / 1000 / INTRO * BLOOM, t + BLOOM * .06);
    }
    else if (!scrubbing) t += dt;
    if (intro) {   // loading progress: the bloom, held back until the page has actually finished loading
      const b = clamp01(t / BLOOM), pc = Math.round(Math.min(b, loaded ? 1 : .94) * 100);
      if (window.__loaderProgress) window.__loaderProgress(pc);
      if ((b >= 1 && loaded && (now - introStart) / 1000 > INTRO + .5) || !loader.isConnected || loader.classList.contains('out')) endIntro();
    }
    near += (nearT - near) * Math.min(1, dt * 4);
    key.position.lerp(keyAim, Math.min(1, dt * 3));
    camera.position.copy(LOOK).addScaledVector(CAM0.clone().sub(LOOK), zoom); camera.lookAt(LOOK);
    if (!drag) { yaw += yawV * dt; yawV *= Math.exp(-2.4 * dt); }
    lockAge += dt;
    TEPALS.forEach((T, i) => {   // a damped spring per petal: hover lifts it a touch, a tap makes it wobble
      const sp = T.spring, aim = hover === i ? .07 : 0;
      sp.v += (70 * (aim - sp.x) - 6.5 * sp.v) * dt; sp.x += sp.v * dt;
    });
    stepPollen(dt);
    draw(dt);
    raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (home.hidden && !intro && !landing) { t = 0; boxes = []; return; }   // coming back home replays the bloom
    if (shown() && !raf && !reduceMotion) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const targets = [...TEPALS.flatMap(T => [T.mesh, T.back]), ...STAMENS.map(s => s.anther), stigma, ...stigma.children];
  bfly.traverse(o => { if (o.isMesh) targets.push(o); });
  function pick(e) {
    const r = gl.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(targets.filter(o => o.visible), false)[0];
    return hit ? hit.object.userData : null;
  }
  gl.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId, at: performance.now() };
    gl.setPointerCapture(e.pointerId);
  });
  gl.addEventListener('wheel', e => {   // scroll over the flower to move in or out
    e.preventDefault();
    zoom = Math.max(.55, Math.min(1.5, zoom * Math.exp(e.deltaY * .0012)));
    if (reduceMotion) draw(0);
  }, { passive: false });
  let lastMove = null;
  gl.addEventListener('pointermove', e => {
    const r0 = gl.getBoundingClientRect();
    // the key light leans toward the cursor
    keyAim.set(((e.clientX - r0.left) / r0.width - .5) * 7, 3.2 - ((e.clientY - r0.top) / r0.height - .5) * 4, 3);
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 4) { drag.moved = true; gl.classList.add('dragging'); hover = -1; }
      if (drag.moved) {
        const now = performance.now(), dts = Math.max(.008, (now - drag.at) / 1000);
        yaw += dx * .011; yawV = dx * .011 / dts; tilt = Math.max(-.4, Math.min(.55, tilt + dy * .006));
        drag.x = e.clientX; drag.y = e.clientY; drag.at = now;
        if (reduceMotion) draw(0);
      }
      return;
    }
    const u = pick(e), h = u && u.tepal !== undefined ? u.tepal : -1;
    if (h !== hover) { hover = h; lockAge = 0; }
    gl.classList.toggle('over', !!u);
    // sweeping the cursor quickly through the petals stirs them like a breath of wind
    const now = performance.now();
    if (lastMove && h >= 0 && !reduceMotion) {
      const sp = Math.hypot(e.clientX - lastMove.x, e.clientY - lastMove.y) / Math.max(1, now - lastMove.t);
      if (sp > .6) for (let k = -1; k <= 1; k++) TEPALS[(h + k + 6) % 6].spring.v += Math.min(1.4, sp * .35) * (k ? .45 : 1);
    }
    if (lastMove && B.screen && !reduceMotion && B.cool <= 0) {   // a quick sweep past the butterfly shoos it
      const sp = Math.hypot(e.clientX - lastMove.x, e.clientY - lastMove.y) / Math.max(1, now - lastMove.t);
      const r1 = gl.getBoundingClientRect();
      if (sp > .5 && Math.hypot(e.clientX - r1.left - B.screen[0], e.clientY - r1.top - B.screen[1]) < 40) takeoff(1.5, true);
    }
    lastMove = { x: e.clientX, y: e.clientY, t: now };
  });
  const release = e => {
    if (!drag || e.pointerId !== drag.id) return;
    gl.classList.remove('dragging');
    if (!drag.moved) {
      const u = pick(e);
      if (u && u.fly && !reduceMotion) takeoff(1.6, true);   // startled, it flutters off
      else if (u && u.tepal !== undefined && !reduceMotion) TEPALS[u.tepal].spring.v += 2.4;   // a flick
      else if (u && u.pollen && !reduceMotion) burst(12);
    } else if (performance.now() - drag.at > 90) yawV = 0;   // held still before letting go: no fling
    drag = null;
  };
  gl.addEventListener('pointerup', release);
  gl.addEventListener('pointercancel', release);
  gl.addEventListener('pointerleave', () => { keyAim.copy(KEY0); lastMove = null; if (!drag) { hover = -1; gl.classList.remove('over'); } });

  home.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    const d = Math.hypot(e.clientX - (r.left + W / 2), e.clientY - (r.top + H * .46));
    nearT = d < W * .6 ? 1 - d / (W * .6) : 0;
  });
  home.addEventListener('pointerleave', () => { nearT = 0; });
  addEventListener('hashchange', () => setTimeout(wake, 30));
  document.addEventListener('visibilitychange', wake);
  setInterval(wake, 400);

  /* ---- in the portfolio: the butterfly leaves the flower and follows you onto the projects ---- */
  // a transparent layer over the whole screen with its own renderer and a camera measured in screen pixels
  const ov = document.createElement('canvas'); ov.className = 'fly-layer'; ov.setAttribute('aria-hidden', 'true');
  document.body.append(ov);
  let ovR = null, ovOn = false, ovRaf = 0, ovLast = 0, OW = 0, OH = 0, hoverCard = null;
  const flyScene = new THREE.Scene();
  flyScene.add(new THREE.HemisphereLight(0xffffff, 0x111111, .5));
  { const k = new THREE.DirectionalLight(0xffffff, 2.1); k.position.set(-1, 1.3, 2.2); flyScene.add(k);
    const r2 = new THREE.DirectionalLight(0xffffff, 1); r2.position.set(1.2, .4, -1.5); flyScene.add(r2); }
  const ovCam = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 6000); ovCam.position.set(0, 0, 3000);
  // y runs upward here, so a point on screen (x, y) lives at (x, -y)
  const O = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), wp: new THREE.Vector3(), phase: 0, mode: 'fly', card: null, glide: 0, hold: 0, face: -1, q: new THREE.Quaternion() };
  const flySize = () => Math.max(38, Math.min(60, innerWidth * .04));   // wing length on screen, in px
  const barBottom = () => document.querySelector('.topbar').getBoundingClientRect().bottom;
  function ovSize() {
    OW = innerWidth; OH = innerHeight;
    ovR.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ovR.setSize(OW, OH, false);
    ov.style.width = OW + 'px'; ov.style.height = OH + 'px';
    Object.assign(ovCam, { left: 0, right: OW, top: 0, bottom: -OH }); ovCam.updateProjectionMatrix();
    if (ovOn) bfly.scale.setScalar(flySize());
  }
  addEventListener('resize', () => { if (ovOn) ovSize(); });
  const newOvWaypoint = () => O.wp.set(rnd(80, OW - 80), -rnd(barBottom() + 70, OH - 80), 0);
  function ovStart() {
    if (ovOn || reduceMotion) return;
    if (!ovR) {
      try {
        ovR = new THREE.WebGLRenderer({ canvas: ov, alpha: true, antialias: true });
        ovR.setClearColor(0x000000, 0); ovR.outputEncoding = THREE.sRGBEncoding;
        ovR.toneMapping = THREE.ACESFilmicToneMapping; ovR.toneMappingExposure = .9;
        flyScene.environment = studioEnv(ovR);
      } catch (e) { ovR = null; return; }
    }
    ovSize();
    // pick up from wherever it was flying on the home screen
    let sx = OW * .72, sy = OH * .4;
    const gr = gl.getBoundingClientRect();
    if (gr.width) {
      v3.copy(B.pos).project(camera);
      const x = gr.left + (v3.x + 1) / 2 * gr.width, y = gr.top + (1 - v3.y) / 2 * gr.height;
      if (x > 0 && x < OW && y > 0 && y < OH) { sx = x; sy = y; }
    }
    O.pos.set(sx, -sy, 0); O.vel.set(0, 80, 0); O.mode = 'fly'; O.card = null; O.hold = .3; newOvWaypoint();
    scene.remove(bfly); flyScene.add(bfly); bfly.scale.setScalar(flySize()); bfly.visible = true;
    ovOn = true; ov.classList.add('on'); ovLast = performance.now(); ovRaf = requestAnimationFrame(ovFrame);
  }
  function ovStop() {
    if (!ovOn) return;
    ovOn = false; cancelAnimationFrame(ovRaf); ovRaf = 0; ov.classList.remove('on', 'hush');
    flyScene.remove(bfly); scene.add(bfly); bfly.scale.setScalar(.31);
    hoverCard = null;
  }
  function steerO(target, speed, dt, k, bob) {
    want.copy(target).sub(O.pos); const d = want.length(); if (d > .001) want.multiplyScalar(speed / d);
    if (bob) want.y += Math.sin(O.phase * .22) * 70;   // the up-and-down of real butterfly flight
    O.vel.lerp(want, Math.min(1, dt * k)); O.pos.addScaledVector(O.vel, dt);
  }
  function ovFrame(now) {
    ovRaf = 0;
    if (!ovOn) return;
    const dt = Math.min(.05, (now - ovLast) / 1000); ovLast = now;
    const playing = !document.getElementById('project').hidden;
    ov.classList.toggle('hush', playing);   // out of the way while a video is open
    const card = playing ? null : hoverCard;
    let holdK = 0;
    if (card) {
      // land on the top edge of the project you're over, near its right end, facing back toward the middle
      const r = card.getBoundingClientRect(), sz = bfly.scale.x;
      O.wp.set(r.left + r.width * .8, -r.top + sz * .065, 0); O.face = -1;
      const d = O.pos.distanceTo(O.wp);
      if (O.mode === 'perch' && O.card === card) { O.pos.copy(O.wp); O.phase += dt * .28 * Math.PI * 2; }
      else {
        if (O.card !== card) O.mode = 'land';
        O.card = card;
        steerO(O.wp, Math.max(70, Math.min(820, d * 3.4)), dt, 5);
        O.phase += dt * lerp(3, 5.5, Math.min(1, d / 220)) * Math.PI * 2;
        holdK = smooth(1 - d / 110);   // wings lift into a raised V as it comes in
        if (d < 2.5) { O.mode = 'perch'; O.pos.copy(O.wp); }
      }
    } else {
      if (O.mode !== 'fly') { O.mode = 'fly'; O.card = null; O.vel.set(rnd(-90, 90), 230, 0); O.hold = .45; newOvWaypoint(); }
      if (O.pos.distanceTo(O.wp) < 60) newOvWaypoint();
      O.glide = Math.max(0, O.glide - dt);
      if (!O.glide && Math.random() < dt * .3) O.glide = rnd(.35, .8);
      steerO(O.wp, 200, dt, 2.2, true);
      O.phase += dt * (O.glide ? 1.4 : 5) * Math.PI * 2;
      if (O.hold > 0) { O.hold -= dt; holdK = smooth(O.hold / .45); }
    }
    const perched = O.mode === 'perch';
    // seen from above in flight; side-on, wings folded, a little turned toward you when it lands
    if (perched || (O.mode === 'land' && holdK > .6)) { bz.set(O.face, 0, .55).normalize(); by.set(0, 1, 0); }
    else { bz.set(O.vel.x, O.vel.y, 0); if (bz.lengthSq() < 1e-6) bz.set(1, 0, 0); bz.normalize(); by.set(0, .55, 1); }
    bx.crossVectors(by, bz).normalize(); by.crossVectors(bz, bx);
    bM.makeBasis(bx, by, bz); bQ.setFromRotationMatrix(bM);
    O.q.slerp(bQ, Math.min(1, dt * 7));
    bfly.position.copy(O.pos); bfly.quaternion.copy(O.q);
    if (!perched && !O.glide) bfly.position.y += Math.cos(O.phase) * 4;   // each downstroke lifts it a little
    poseWings(dt, perched, O.mode === 'fly' && O.glide > 0, O.phase, holdK);
    ovR.render(flyScene, ovCam);
    ovRaf = requestAnimationFrame(ovFrame);
  }
  document.querySelectorAll('#grid .card').forEach(c => {
    c.addEventListener('pointerenter', () => { hoverCard = c; });
    c.addEventListener('focus', () => { hoverCard = c; });
    c.addEventListener('pointerleave', () => { if (hoverCard === c) hoverCard = null; });
    c.addEventListener('blur', () => { if (hoverCard === c) hoverCard = null; });
  });
  // the layer runs exactly while the portfolio is open
  new MutationObserver(() => { win.classList.contains('expanded') ? ovStart() : ovStop(); })
    .observe(win, { attributes: true, attributeFilter: ['class'] });

  requestAnimationFrame(() => { layout(); wake(); });
})();

/* ===== Sound: the ruler ticks click as the cursor passes, and the long ticks ring a soft note.
   Browsers keep audio silent until the first click or key press on the page, so it wakes up then. */
const SFX = (() => {
  let ctx = null, out = null, dly = null, verb = null, noise = null, on = true, stat = true, lastMinor = 0, lastMajor = 0, lastKey = 0;
  try { on = localStorage.getItem('zyz-sound') !== 'off'; stat = localStorage.getItem('zyz-static') !== 'off'; } catch {}
  const btn = document.getElementById('snd'), txt = document.getElementById('snd-txt');
  const show = () => { btn.setAttribute('aria-pressed', String(on)); txt.textContent = on ? 'On' : 'Off'; };
  const live = () => on && ctx && ctx.state === 'running';
  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; comp.connect(ctx.destination);
      out = ctx.createGain(); out.gain.value = 1; out.connect(comp);
      // a dark echo: dotted-eighth delay that loses a little treble each repeat
      dly = ctx.createDelay(1); dly.delayTime.value = .27;
      const fb = ctx.createGain(), dtone = ctx.createBiquadFilter(), dwet = ctx.createGain();
      fb.gain.value = .38; dtone.type = 'lowpass'; dtone.frequency.value = 2200; dwet.gain.value = .5;
      dly.connect(dtone); dtone.connect(fb); fb.connect(dly); dtone.connect(dwet); dwet.connect(out);
      // a wide, airy room made from decaying stereo noise
      verb = ctx.createConvolver();
      const len = Math.floor(ctx.sampleRate * 2.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      verb.buffer = ir; const vwet = ctx.createGain(); vwet.gain.value = .5; verb.connect(vwet); vwet.connect(out);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  // route a voice: dry to the output, plus sends into the echo and the room
  function bus(node, d = 0, v = 0) {
    node.connect(out);
    if (d) { const g = ctx.createGain(); g.gain.value = d; node.connect(g); g.connect(dly); }
    if (v) { const g = ctx.createGain(); g.gain.value = v; node.connect(g); g.connect(verb); }
  }
  function env(t, vol, atk, dur) { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + dur); return g; }
  // FM bell: a sine whose brightness (modulation) dies away faster than its body. Glassy, a bit sci-fi.
  function fm(f, t, { dur = 1.2, vol = .08, ratio = 3.5, index = 2.4, d = .35, v = .4, pan = 0 } = {}) {
    const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = env(t, vol, .004, dur);
    car.frequency.value = f; mod.frequency.value = f * ratio;
    mg.gain.setValueAtTime(f * index, t); mg.gain.exponentialRampToValueAtTime(f * .02, t + dur * .55);
    mod.connect(mg); mg.connect(car.frequency); car.connect(g);
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) { p.pan.value = pan; g.connect(p); bus(p, d, v); } else bus(g, d, v);
    car.start(t); mod.start(t); car.stop(t + dur + .05); mod.stop(t + dur + .05);
  }
  function blip(f, t, { type = 'sine', dur = .06, vol = .05, to = 0, d = .2, v = .15, lp = 0 } = {}) {
    const o = ctx.createOscillator(), g = env(t, vol, .002, dur); o.type = type;
    o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    let n = g; if (lp) { const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp; g.connect(f2); n = f2; }
    o.connect(g); bus(n, d, v); o.start(t); o.stop(t + dur + .02);
  }
  function hiss(t, { dur = .1, vol = .08, from = 3000, to = 3000, q = 4, d = 0, v = .1 } = {}) {
    const src = ctx.createBufferSource(); src.buffer = noise; src.playbackRate.value = .8 + Math.random() * .4;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q;
    bp.frequency.setValueAtTime(from, t); bp.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = env(t, vol, .003, dur); src.connect(bp); bp.connect(g); bus(g, d, v);
    src.start(t, Math.random() * .5); src.stop(t + dur + .02);
  }
  const PENTA = [0, 3, 5, 7, 10];   // minor pentatonic: darker, and any sweep still sounds like a phrase
  const note = (frac, base = 220) => { const n = Math.max(0, Math.min(14, Math.floor(frac * 15))); return base * Math.pow(2, (Math.floor(n / 5) * 12 + PENTA[n % 5]) / 12); };
  const pulse = () => { btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); };

  // ---- the ruler: each tick is a tiny falling digital blip; the long ticks strike an FM bell that echoes away
  function tick(major, frac) {
    if (!live()) return;
    const t = ctx.currentTime, now = performance.now();
    if (now - lastMinor < 16) return; lastMinor = now;
    blip(2600 + frac * 2200, t, { dur: .018, vol: major ? .07 : .045, to: 1500 + frac * 900, d: .12, v: .05 });
    if (!major || now - lastMajor < 45) return; lastMajor = now;
    const f = note(frac);
    fm(f, t, { pan: frac * 1.4 - .7 });
    blip(f / 2, t, { dur: .5, vol: .045, d: 0, v: .2 });   // a soft sub underneath, for weight
    pulse();
  }

  // ---- the contact scope: a live radio tone you play with the pointer, under a bed of static
  let dr = null;
  const DRONE = [
    { types: ['sine', 'triangle'], det: [0, 1200], lp: 1800, trem: 0 },     // CH 01: clean carrier
    { types: ['sawtooth', 'sawtooth'], det: [-9, 9], lp: 900, trem: 0 },    // CH 02: two voices beating together
    { types: ['square', 'sine'], det: [0, -1200], lp: 1400, trem: 5.5 },    // CH 03: little pulses
  ];
  function droneStart(ch) {
    if (!live()) return;
    if (dr) { droneCh(ch); return; }
    const t = ctx.currentTime, P = DRONE[ch];
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + .25);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = P.lp; lp.Q.value = 3;
    const am = ctx.createGain(); am.gain.value = 1;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = P.trem || 1; lg.gain.value = P.trem ? .5 : 0;
    lfo.connect(lg); lg.connect(am.gain); lfo.start(t);
    const oscs = P.types.map((ty, i) => { const o = ctx.createOscillator(); o.type = ty; o.frequency.value = 220; o.detune.value = P.det[i]; const og = ctx.createGain(); og.gain.value = i ? .4 : 1; o.connect(og); og.connect(lp); o.start(t); return o; });
    lp.connect(am); am.connect(g); bus(g, .25, .3);
    const st = ctx.createBufferSource(); st.buffer = noise; st.loop = true;
    const sbp = ctx.createBiquadFilter(); sbp.type = 'bandpass'; sbp.frequency.value = 2500; sbp.Q.value = .8;
    const sg = ctx.createGain(); sg.gain.value = 0; st.connect(sbp); sbp.connect(sg); bus(sg, 0, .15); st.start(t);
    dr = { g, lp, lfo, lg, oscs, st, sg, ch };
  }
  function droneSet(tune, amp, bars) {
    if (!dr) return;
    const t = ctx.currentTime, f = 110 * Math.pow(2, tune * 2.2);
    dr.oscs.forEach(o => o.frequency.setTargetAtTime(f, t, .05));
    dr.lp.frequency.setTargetAtTime(DRONE[dr.ch].lp * (.5 + amp * 2), t, .08);
    dr.g.gain.setTargetAtTime(.025 + amp * .07, t, .08);
    dr.bars = bars; dr.sg.gain.setTargetAtTime(stat ? (5 - bars) * .012 : 0, t, .08);   // weaker signal, more static
  }
  function droneCh(ch) {
    if (!dr) return;
    const t = ctx.currentTime, P = DRONE[ch]; dr.ch = ch;
    dr.oscs.forEach((o, i) => { o.type = P.types[i]; o.detune.setTargetAtTime(P.det[i], t, .03); });
    dr.lfo.frequency.setValueAtTime(P.trem || 1, t); dr.lg.gain.setTargetAtTime(P.trem ? .5 : 0, t, .03);
  }
  function droneStop() {
    if (!dr) return;
    const t = ctx.currentTime, d = dr; dr = null;
    d.g.gain.cancelScheduledValues(t); d.g.gain.setTargetAtTime(0, t, .08); d.sg.gain.setTargetAtTime(0, t, .06);
    setTimeout(() => { d.oscs.forEach(o => o.stop()); d.lfo.stop(); d.st.stop(); }, 600);
  }
  // switching channel: the dial sweeps through static and lands with a chirp
  function tune(ch) {
    if (!live()) return;
    const t = ctx.currentTime;
    if (stat) {   // the dial sweeps through static and lands with a chirp
      hiss(t, { dur: .22, vol: .12, from: 5000, to: 600, q: 6, v: .2 });
      blip([660, 880, 1320][ch], t + .16, { type: 'square', dur: .05, vol: .03, lp: 3000, d: .3 });
      blip([990, 1320, 1980][ch], t + .22, { type: 'square', dur: .07, vol: .03, lp: 3000, d: .3 });
    } else {      // static off: a clean blip and a soft bell
      const f = [440, 523.25, 659.25][ch];
      blip(f, t, { dur: .05, vol: .05, d: .25, v: .15 });
      fm(f * 1.5, t + .07, { dur: .7, vol: .05, ratio: 2, index: 1.2, d: .3, v: .3 });
    }
    droneCh(ch);
  }
  // typing: a short crackle on the line
  function key() {
    if (!live()) return;
    const now = performance.now(); if (now - lastKey < 28) return; lastKey = now;
    if (stat) hiss(ctx.currentTime, { dur: .03 + Math.random() * .03, vol: .11, from: 3500 + Math.random() * 3000, to: 2000, q: 10, v: .05 });
    else { const f = 1800 + Math.random() * 900; blip(f, ctx.currentTime, { dur: .022, vol: .035, to: f * .7, d: .08, v: .04 }); }
  }
  function err() {
    if (!live()) return;
    const t = ctx.currentTime;
    blip(150, t, { type: 'square', dur: .09, vol: .06, lp: 900, d: 0, v: .1 });
    blip(110, t + .11, { type: 'square', dur: .14, vol: .06, lp: 700, d: 0, v: .1 });
  }
  // transmit: modem chatter climbing through a rising whoosh, then a two-note "received" chime
  function transmit(T) {
    if (!live()) return;
    const t = ctx.currentTime, sec = T / 1000;
    if (sec > 0) {
      if (stat) hiss(t, { dur: sec, vol: .07, from: 300, to: 6000, q: 2, d: .2, v: .3 });
      else blip(220, t, { type: 'triangle', dur: sec, vol: .03, to: 880, lp: 2500, d: .2, v: .3 });
      for (let x = 0; x < sec - .05; x += .045) {
        const k = x / sec, f = [1200, 1800, 2400, 3000][Math.random() * 4 | 0] * (1 + k * .5);
        blip(f, t + x, { type: 'square', dur: .03, vol: .022 + k * .015, lp: 4000, d: .1, v: .05 });
      }
    }
    chime(t + sec + .05);
  }
  function chime(t = ctx.currentTime) {
    if (!live()) return;
    fm(659.25, t, { dur: 1.4, vol: .07, ratio: 2, index: 1.5, d: .4, v: .5, pan: -.3 });
    fm(987.77, t + .12, { dur: 1.8, vol: .07, ratio: 2, index: 1.5, d: .4, v: .5, pan: .3 });
    pulse();
  }
  function ok() {   // a quick double blip, for copy buttons
    if (!live()) return;
    const t = ctx.currentTime;
    blip(1760, t, { dur: .04, vol: .05, d: .25 }); blip(2637, t + .06, { dur: .06, vol: .05, d: .25 });
  }

  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, wake, { passive: true }));
  btn.addEventListener('click', () => {
    wake(); on = !on; show();
    try { localStorage.setItem('zyz-sound', on ? 'on' : 'off'); } catch {}
    if (on) setTimeout(() => { const t = ctx.currentTime; fm(440, t, { dur: .9, vol: .06 }); fm(659.25, t + .1, { dur: 1.2, vol: .06 }); pulse(); }, 30);
    else droneStop();
  });
  show();
  // the console's Static switch: turns off the noise layer, the tones stay
  const sBtn = document.getElementById('static-btn'), sTxt = document.getElementById('static-txt');
  const showStat = () => { sBtn.setAttribute('aria-pressed', String(stat)); sTxt.textContent = stat ? 'On' : 'Off'; };
  sBtn.addEventListener('click', e => {
    e.stopPropagation(); wake(); stat = !stat; showStat();
    try { localStorage.setItem('zyz-static', stat ? 'on' : 'off'); } catch {}
    if (dr) dr.sg.gain.setTargetAtTime(stat ? (5 - (dr.bars ?? 3)) * .012 : 0, ctx.currentTime, .05);
    if (live()) { if (stat) hiss(ctx.currentTime, { dur: .18, vol: .1, from: 1200, to: 4000, q: 3, v: .1 }); else blip(880, ctx.currentTime, { dur: .05, vol: .05, d: .2 }); }
  });
  showStat();
  return { tick, droneStart, droneSet, droneCh, droneStop, tune, key, err, transmit, chime, ok };
})();

/* ===== Rulers: the tick marks beside the name ripple like a sound wave around the cursor ===== */
(function rulerWaves() {
  const STEP = 11, MAJOR = 5, BASE = 7, BASE_MAJOR = 16, CANVAS_H = 54;
  const AMP = 30, SPREAD = 62;   // how tall the wave grows, and how far it reaches either side of the pointer
  const R = [];
  document.querySelectorAll('.ruler i').forEach(el => {
    const cv = document.createElement('canvas');
    cv.className = 'ruler-cv'; cv.setAttribute('aria-hidden', 'true');
    el.append(cv); el.classList.add('live');
    R.push({ el, cv, ctx: cv.getContext('2d'), mirror: el === el.parentElement.lastElementChild, x: null, w: 0, h: [], glow: [], tk: null });
  });
  if (!R.length) return;
  const fg = () => getComputedStyle(document.documentElement).getPropertyValue('--fg').trim() || '#e8ebe6';
  let col = fg(), raf = 0, last = 0, clock = 0;

  function size(r) {
    const w = r.el.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
    r.w = w; r.dpr = dpr;
    r.cv.width = Math.max(1, Math.round(w * dpr)); r.cv.height = Math.round(CANVAS_H * dpr);
    const n = Math.floor(w / STEP) + 1;
    r.h = Array.from({ length: n }, (_, k) => r.h[k] ?? (k % MAJOR ? BASE : BASE_MAJOR));
    r.glow = Array.from({ length: n }, (_, k) => r.glow[k] ?? 0);
    paint(r, 0);
  }
  function paint(r, dt) {
    const c = r.ctx, H = CANVAS_H;
    c.setTransform(r.dpr, 0, 0, r.dpr, 0, 0); c.clearRect(0, 0, r.w, H);
    c.fillStyle = col;
    let busy = false;
    for (let k = 0; k < r.h.length; k++) {
      const x = k * STEP, base = k % MAJOR ? BASE : BASE_MAJOR;
      let target = base, g = 0;
      if (r.x !== null) {
        const dx = x - r.x;
        g = Math.exp(-(dx * dx) / (2 * SPREAD * SPREAD));
        // a travelling ripple: peaks roll outward from the pointer, tallest right under it
        const ripple = reduceMotion ? 1 : .55 + .45 * Math.sin(clock * 9 - Math.abs(dx) * .09);
        target = base + AMP * g * ripple * (k % MAJOR ? 1 : 1.15);
      }
      const k1 = Math.min(1, dt * 14);
      r.h[k] += (target - r.h[k]) * (dt ? k1 : 1);
      r.glow[k] += (g - r.glow[k]) * (dt ? k1 : 1);
      if (Math.abs(target - r.h[k]) > .2 || Math.abs(g - r.glow[k]) > .01) busy = true;
      c.globalAlpha = .8 + .2 * r.glow[k];
      c.fillRect(Math.round(x), H - r.h[k], 1, r.h[k]);
    }
    c.globalAlpha = 1;
    return busy || r.x !== null;
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
    let busy = false;
    for (const r of R) if (paint(r, dt)) busy = true;
    if (busy) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  // listen on the whole ruler row, so the name between the two halves counts too
  new Set(R.map(r => r.el.parentElement)).forEach(row => {
    const mine = R.filter(r => r.el.parentElement === row);
    row.addEventListener('pointermove', e => {
      for (const r of mine) {
        const b = r.el.getBoundingClientRect();
        const lx = r.mirror ? b.right - e.clientX : e.clientX - b.left;   // the right half is drawn mirrored
        r.x = lx > -SPREAD * 1.5 && lx < r.w + SPREAD * 1.5 ? lx : null;
        // crossing onto a new tick makes it click; every fifth (long) tick rings a note, higher to the right
        const k = lx >= -2 && lx <= r.w + 2 ? Math.round(lx / STEP) : null;
        if (k !== null && r.tk !== null && k !== r.tk) SFX.tick(k % MAJOR === 0 || Math.abs(k - r.tk) > 1 && Math.floor(k / MAJOR) !== Math.floor(r.tk / MAJOR), e.clientX / innerWidth);
        r.tk = k;
      }
      kick();
    });
    row.addEventListener('pointerleave', () => { for (const r of mine) { r.x = null; r.tk = null; } kick(); });
  });
  const ro = new ResizeObserver(entries => { for (const en of entries) { const r = R.find(q => q.el === en.target); if (r) size(r); } });
  R.forEach(r => { ro.observe(r.el); size(r); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { col = fg(); R.forEach(r => paint(r, 0)); });
})();

route();
