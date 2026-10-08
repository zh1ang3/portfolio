/* Zi Yang Zhang — portfolio console. Plain JavaScript, no build step. */
/* ===== Projects: drop your video files in assets/video/ and set the paths here ===== */
const PROJECTS = {
  ps: { title: 'Panty & Stocking Title Sequence', poster: 'assets/video/ps-poster.jpg', video: 'assets/video/panty-stocking.mp4', caseStudy: '#panty-stocking',
        blurb: 'For this project, I created a title sequence inspired by Panty & Stocking with Garterbelt. I wanted to capture the show’s bold, chaotic, and playful personality in a fast-paced motion piece that still feels visually organized.' },
  gm: { title: 'GENTLE MONSTER Brand Identity', poster: 'assets/video/gm-poster.jpg', video: 'assets/video/gentle-monster.mp4', caseStudy: null,
        blurb: 'Brand identity motion piece for GENTLE MONSTER.' },
};

/* ===== Router ===== */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const views = { home: 'view-home', case: 'view-case', stub: 'view-stub' };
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
  const map = { portfolio: 'portfolio', 'panty-stocking': 'portfolio', about: 'about', 'b-sides': 'b-sides', resume: 'resume', contact: 'contact' };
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
  const g = Math.max(16, Math.min(44, innerWidth * .03));
  const w = Math.min(1352, innerWidth - 2 * g), m = innerWidth < 640 ? 10 : 22;
  return { left: (innerWidth - w) / 2, top: tb + m, width: w, height: innerHeight - tb - bb - 2 * m };
}
function place(r) { Object.assign(win.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); }
function openPortfolio() {
  if (expanded) return;
  clearTimeout(closeTimer);
  showView(views.home);
  const r0 = win.getBoundingClientRect();
  slot.style.height = r0.height + 'px';
  win.style.transition = 'none';
  win.classList.add('floating'); place(r0);
  void win.offsetWidth; win.style.transition = '';
  expanded = true;
  requestAnimationFrame(() => { win.classList.add('expanded'); place(targetRect()); });
  setTimeout(fitRoller, 760);
  scrim.classList.add('on'); document.body.classList.add('locked');
  roll('Portfolio', 'up');
  playThumbs();
  setTimeout(() => document.getElementById('exit').focus({ preventScroll: true }), 400);
}
function closePortfolio(instant) {
  if (!expanded) return;
  expanded = false;
  closeProject(true);
  pauseThumbs();
  scrim.classList.remove('on');
  win.classList.remove('expanded');
  roller.style.fontSize = '';
  roll('Welcome to my Portfolio', 'down', instant);
  const finish = () => { win.classList.remove('floating'); win.removeAttribute('style'); slot.removeAttribute('style'); document.body.classList.remove('locked'); };
  if (instant || reduceMotion) return finish();
  place(slot.getBoundingClientRect());
  closeTimer = setTimeout(finish, 720);
}
addEventListener('resize', () => { if (expanded) { win.style.transition = 'none'; place(targetRect()); void win.offsetWidth; win.style.transition = ''; } });

function route() {
  const r = (location.hash || '#home').slice(1) || 'home';
  setNav(r);
  if (r === 'portfolio') {
    if (document.getElementById(views.home).hidden) { showView(views.home); window.scrollTo(0, 0); requestAnimationFrame(openPortfolio); }
    else openPortfolio();
    return;
  }
  if (expanded) {
    if (r === 'home') { closePortfolio(false); return; }
    closePortfolio(true);
  }
  if (r === 'panty-stocking') { showView(views.case); window.scrollTo(0, 0); }
  else if (STUBS[r]) {
    document.getElementById('stub-title').textContent = STUBS[r][0];
    document.getElementById('stub-copy').textContent = STUBS[r][1];
    showView(views.stub); window.scrollTo(0, 0);
  } else showView(views.home);
}
window.addEventListener('hashchange', route);
document.getElementById('exit').addEventListener('click', () => { location.hash = 'home'; });
scrim.addEventListener('click', () => { location.hash = 'home'; });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !expanded) return;
  if (!document.getElementById('project').hidden) closeProject(); else location.hash = 'home';
});

/* ===== Portfolio cards → project (title rolls up into the project name) ===== */
const grid = document.getElementById('grid'), project = document.getElementById('project'), media = document.getElementById('media');
const caseLink = document.getElementById('case-link');
grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) openProject(c.dataset.project); });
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
const caseVideo = document.getElementById('case-video'), casePlay = document.getElementById('case-play');
casePlay.addEventListener('click', () => { caseVideo.controls = true; caseVideo.play().catch(() => { caseVideo.controls = false; }); });
caseVideo.addEventListener('play', () => { casePlay.hidden = true; });
caseVideo.addEventListener('pause', () => { casePlay.hidden = false; });
caseVideo.addEventListener('ended', () => { casePlay.hidden = false; caseVideo.controls = false; caseVideo.currentTime = 0; caseVideo.load(); });
function resetCaseVideo() { if (!caseVideo.paused) caseVideo.pause(); }
window.addEventListener('hashchange', resetCaseVideo);

/* ===== Typewriter ticker ===== */
(function ticker() {
  const el = document.getElementById('ticker-text');
  const prefix = 'Hi, I’m ';
  const words = ['Zi', 'a Motion Designer', 'a UX Designer', 'a 3D Designer'];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let i = 0, n = words[0].length, dir = -1;
  const step = () => {
    const w = words[i];
    el.textContent = prefix + w.slice(0, n);
    if (dir < 0) {
      if (n > 0) { n--; return setTimeout(step, 45); }
      i = (i + 1) % words.length; dir = 1; return setTimeout(step, 220);
    }
    if (n < words[i].length) { n++; return setTimeout(step, 80); }
    dir = -1; setTimeout(step, i === 0 ? 2200 : 1700);
  };
  setTimeout(step, 1800);
})();
document.getElementById('year').textContent = new Date().getFullYear();

/* ===== Home: a cursor-lit dot grid and a glitchy hello ===== */
(function homeFx() {
  // hovering the welcome window scrambles its title, then it decodes back left to right
  const WELCOME = 'Welcome to my Portfolio', GLYPHS = '#%&@$?*+=/<>01';
  let scramble = 0;
  win.addEventListener('pointerenter', e => {
    if (expanded || reduceMotion || e.pointerType === 'touch') return;
    const sp = roller.querySelector('span:last-child');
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
  {
    const pm = new THREE.PMREMGenerator(renderer), env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: 0x030303, side: THREE.BackSide })));
    const box = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    box(6, 4, -6, 8, 5, 2.6); box(4, 6, 6, 3, -7, 1.8); box(10, 1.2, 0, -6, 4, .35); box(2, 8, -8, 1, -3, 1.2);
    scene.environment = pm.fromScene(env, .03).texture; pm.dispose();
  }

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
    // wings: fast beats in flight, held up and slowly fanning at rest
    // a snappy downstroke and a softer upstroke; the hindwings trail a beat behind
    const beat = ph => { const v = Math.sin(ph); return Math.sign(v) * Math.pow(Math.abs(v), .7); };
    let ang = B.state === 'perch' ? Math.min(1.45, 1.18 + Math.sin(B.phase) * .3) : B.glide ? .2 + Math.sin(B.phase) * .1 : .3 + beat(B.phase) * 1.05;
    let angH = B.state === 'perch' ? ang * .96 : B.glide ? ang : .3 + beat(B.phase - .45) * 1.0;
    if (B.lift > 0) {   // just lifted off: short strokes until it's clear of the petal
      B.lift -= dt; const k = smooth(B.lift / .5), held = 1.05 + Math.sin(B.phase) * .22;
      ang = lerp(ang, held, k); angH = lerp(angH, held * .96, k);
    }
    if (B.state === 'approach' && B.stage) {   // touching down: the strokes shorten and the wings lift into a raised V, clear of the petal
      const k = smooth(1 - B.pos.distanceTo(goal) / .6), held = 1.05 + Math.sin(B.phase) * .22;
      ang = lerp(ang, held, k); angH = lerp(angH, held * .96, k);
    }
    for (const w of WINGS) { w.fh.rotation.z = ang; w.hh.rotation.z = angH; }
    const dA = dt > 0 ? (ang - prevAng) / dt : 0; prevAng = ang;
    const fl = Math.max(-.14, Math.min(.14, -dA * .0045));
    flexWing(foreGeo, fl, fl * .35); flexWing(hindGeo, fl * 1.25, fl * .5);
    rig.rotation.x = flying && !B.glide ? Math.sin(B.phase + .9) * .1 : 0;
    legTuck += ((flying ? 1 : 0) - legTuck) * Math.min(1, dt * 5);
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
    const S = phone ? Math.min(lr.width * .9, 380) : Math.min((lr.height - 56) / 1.08, lr.width * .46, 600);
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
      ctx.font = '9px "IBM Plex Mono", ui-monospace, monospace'; ctx.textBaseline = 'bottom'; ctx.fillStyle = 'rgba(232,235,230,.95)';
      ctx.fillText(`LOCK · TEPAL 0${hover + 1} · ${T.P.outer ? 'OUTER' : 'INNER'}`, Math.max(4, L), Math.max(12, Tp - 4));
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
      const st = B.state === 'perch' ? `LANDED · TEPAL 0${B.spot.i + 1}` : B.state === 'approach' ? 'APPROACH' : B.state === 'flee' ? 'EVADE' : 'IN FLIGHT';
      ctx.font = '8px "IBM Plex Mono", ui-monospace, monospace'; ctx.textBaseline = 'bottom'; ctx.fillStyle = 'rgba(232,235,230,.85)';
      ctx.fillText(`LEPIDOPTERA · ${st}`, Math.max(2, Math.min(W - 150, L)), Tp - 3);
    }
    // specimen readout: what it is and how open it is
    ctx.font = '9px "IBM Plex Mono", ui-monospace, monospace'; ctx.textBaseline = 'alphabetic';
    const y = Math.round(H - 12);
    ctx.fillStyle = 'rgba(232,235,230,.32)';
    ctx.fillText(W > 420 ? 'DRAG TO TURN · TAP A PETAL · TAP THE CENTRE · TAP THE BUTTERFLY' : 'DRAG · TAP A PETAL · TAP THE BUTTERFLY', 10, y - 30);
    if (msg && msg.age < 2.2) {
      msg.age += dt;
      ctx.fillStyle = `rgba(232,235,230,${Math.min(1, (2.2 - msg.age) / .6)})`;
      ctx.fillText(msg.text, Math.round(msg.x), Math.round(msg.y - msg.age * 12));
    }
    ctx.fillStyle = 'rgba(232,235,230,.5)'; ctx.fillText('SPECIMEN 01 · LILIUM', 10, y);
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
  requestAnimationFrame(() => { layout(); wake(); });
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
    R.push({ el, cv, ctx: cv.getContext('2d'), mirror: el === el.parentElement.lastElementChild, x: null, w: 0, h: [], glow: [] });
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
      }
      kick();
    });
    row.addEventListener('pointerleave', () => { for (const r of mine) r.x = null; kick(); });
  });
  const ro = new ResizeObserver(entries => { for (const en of entries) { const r = R.find(q => q.el === en.target); if (r) size(r); } });
  R.forEach(r => { ro.observe(r.el); size(r); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { col = fg(); R.forEach(r => paint(r, 0)); });
})();

route();
