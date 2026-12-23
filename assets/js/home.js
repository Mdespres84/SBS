/* Homepage below the hero: light, scroll-tied, no 3D. Loads the 3D hero after first paint. */
const $$ = (s) => [...document.querySelectorAll(s)], $ = (s) => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v) => Math.max(0, Math.min(1, v));
const secs = $$('.s'), head = $('header'), msgs = $$('.m'), nums = $$('.agree strong'), agree = $('.agree'), site = $('.site'), swap = $('.swap');
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { rootMargin: '0px 0px -22% 0px' });
secs.forEach((s) => io.observe(s));
/* 0 when the thing enters the screen, 1 when its middle reaches the middle */
const through = (el) => { const r = el.getBoundingClientRect(); return clamp((innerHeight - r.top) / (innerHeight / 2 + r.height / 2)); };
let cur;
function onScroll() {
  let s = null; for (const x of secs) if (x.getBoundingClientRect().top <= 40) s = x;
  if (s !== cur) {
    cur = s; const d = !!s && s.classList.contains('dark');
    head.style.setProperty('--hb', s ? s.style.getPropertyValue('--b') : 'transparent');
    head.style.setProperty('--hi', d ? '#fff' : '#0E0E0E'); head.classList.toggle('inv', d);
    $$('header nav a').forEach((a) => a.toggleAttribute('aria-current', !!s && a.hash === '#' + s.id));
  }
  /* logo dot turns white on orange: the orange sections, and the end of the fly-through */
  head.classList.toggle('on-orange', s ? s.style.getPropertyValue('--b') === 'var(--o)' : !calm && document.documentElement.classList.contains('ready') && scrollY > ($('.hero').offsetHeight - innerHeight) * 0.65);
  if (calm) { msgs.forEach((m) => m.classList.add('show')); return; }
  const c = through($('.chat')); msgs.forEach((m, i) => m.classList.toggle('show', c > 0.42 + i * 0.15));
  site.style.setProperty('--p', clamp(through(site) * 1.25).toFixed(3));
  const a = clamp((through(agree) - 0.5) / 0.42); nums.forEach((n) => { n.textContent = Math.round(+n.dataset.n + (45 - n.dataset.n) * a); }); agree.classList.toggle('ok', a === 1);
  const r = swap.getBoundingClientRect(), mid = clamp((innerHeight - r.top) / (innerHeight + r.height)); swap.style.setProperty('--w', (1 - Math.pow(1 - clamp((mid - 0.24) / 0.2), 3)).toFixed(3)); swap.style.setProperty('--s', clamp((mid - 0.42) / 0.4).toFixed(3));
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

/* photo scenes */
const pics = $$('.shots img'), picks = $$('.pick button');
/* the hidden scenes load as the section gets near, so a tap never shows a blank */
new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { pics.forEach((p) => { p.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '600px' }).observe($('.shots'));
picks.forEach((b, i) => b.addEventListener('click', () => {
  if (pics[i].classList.contains('on')) return;
  pics.forEach((p) => { p.classList.toggle('was', p.classList.contains('on')); p.classList.remove('on'); });
  void pics[i].offsetWidth; pics[i].classList.add('on'); picks.forEach((x, n) => x.setAttribute('aria-pressed', n === i));
}));

/* example ad: plays with sound while on screen. Browsers refuse sound before the visitor's first tap,
   so then it plays silently (captions are burned in) until the first click anywhere on the page. */
const ad = $('.ad'), vid = ad.querySelector('video'), btn = ad.querySelector('.pl'), badge = ad.querySelector('.pp'), snd = ad.querySelector('.snd');
let play = !calm, vis = false, sound = true, heard = false;
const label = () => {
  badge.textContent = play ? 'Pause' : 'Play'; btn.setAttribute('aria-label', (play ? 'Pause' : 'Play') + ' the example ad');
  const off = sound && vid.muted && play; snd.textContent = off ? 'Tap for sound' : sound ? 'Mute' : 'Unmute'; snd.classList.toggle('ask', off);
};
const refused = (e) => e.name === 'NotAllowedError';
const start = () => {
  vid.muted = !sound;
  vid.play().then(() => { if (!vid.muted) heard = true; label(); }).catch((e) => {
    if (!refused(e)) return;
    if (vid.muted) { play = false; label(); return; }
    vid.muted = true; vid.play().then(label).catch((x) => { if (refused(x)) { play = false; label(); } });
  });
};
const sync = () => { if (play && vis) { if (vid.paused) start(); } else vid.pause(); };
const waiting = () => sound && vid.muted && play && vis; /* playing silently only because the browser refused sound */
const setSound = (on) => {
  sound = on; vid.muted = !on;
  if (sound && !heard) { vid.currentTime = 0; heard = true; } /* first time with sound: hear it from the start */
  if (sound && !play) { play = true; sync(); }
  label();
};
snd.addEventListener('click', () => setSound(vid.muted));
btn.addEventListener('click', () => { if (waiting()) { setSound(true); return; } play = !play; label(); sync(); });
/* the first click or key anywhere lets the browser play sound, so use it if the ad is on screen */
const wake = (e) => { if (!ad.contains(e.target) && waiting() && e.key !== 'Escape' && !e.target.closest?.('a')) setSound(true); };
document.addEventListener('click', wake); document.addEventListener('keydown', wake);
vid.load(); new IntersectionObserver((e) => { vis = e[0].isIntersecting; sync(); }, { threshold: 0.35 }).observe(ad);
vid.muted = false; label(); btn.hidden = snd.hidden = false;

/* 3D hero: only where WebGL works. Without it the page stays as plain, readable HTML. */
if (document.createElement('canvas').getContext('webgl2')) requestAnimationFrame(() => import('./hero.js').catch(() => document.documentElement.classList.remove('ready')));
