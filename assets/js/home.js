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
picks.forEach((b, i) => b.addEventListener('click', () => {
  if (pics[i].classList.contains('on')) return;
  pics.forEach((p) => { p.classList.toggle('was', p.classList.contains('on')); p.classList.remove('on'); });
  void pics[i].offsetWidth; pics[i].classList.add('on'); picks.forEach((x, n) => x.setAttribute('aria-pressed', n === i));
}));

/* example ad: a real MP4 if the <video> has a source, otherwise the still frames */
const ad = $('.ad'), vid = ad.querySelector('video'), btn = ad.querySelector('button'), badge = ad.querySelector('.pp');
let play = !calm, vis = false;
const label = () => { badge.textContent = play ? 'Pause' : 'Play'; };
if (vid.querySelector('source')) {
  ad.querySelector('.frames').remove(); vid.load();
  const sync = () => { if (play && vis) vid.play().catch(() => { play = false; label(); }); else vid.pause(); };
  btn.addEventListener('click', () => { play = !play; label(); sync(); });
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; sync(); }).observe(ad);
} else {
  const cuts = $$('.ad .frames img'), ticks = $$('.ticks i'), line = $('.ad b span'), say = ['This sauce has one job.', 'Make Tuesday interesting.', 'Find Slow Burn near you.'];
  let k = 0, t = 0, last = 0;
  const tick = (n) => {
    if (!vis) return; const d = Math.max(0, n - last) / 3000; last = n;
    if (play) {
      t += d;
      if (t >= 1) { t = 0; cuts[k].classList.remove('on'); k = (k + 1) % 3; cuts[k].classList.add('on'); line.textContent = say[k]; }
      ticks.forEach((q, i) => q.style.setProperty('--t', i < k ? 1 : i === k ? t : 0));
    }
    requestAnimationFrame(tick);
  };
  btn.addEventListener('click', () => { play = !play; label(); });
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) { last = performance.now(); requestAnimationFrame(tick); } }).observe(ad);
}
label(); btn.hidden = false;

/* 3D hero: only where WebGL works. Without it the page stays as plain, readable HTML. */
if (document.createElement('canvas').getContext('webgl2')) requestAnimationFrame(() => import('./hero.js').catch(() => document.documentElement.classList.remove('ready')));
