/* Storyboard player for the demo ads (fictional businesses). */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');

/* demo ads, scripted from the demo storyboards (fictional businesses) */
const DEMOS = [
  { who: 'Grace', av: 'G', len: '20 seconds', shots: [
    { t: 2, bg: '#D6F23A', slot: 'Grace on the front walk', say: 'Agents, this ad took six photos.', hi: 'six photos', os: '' },
    { t: 4, bg: '#E8E9E6', slot: 'Your photo: kitchen', say: 'Just listed: three bedrooms, two baths and a screened pool in Tampa.', hi: 'Just listed', os: '3 bd · 2 ba · pool' },
    { t: 4, bg: '#FFFFFF', slot: 'Your photo: screened pool', say: 'Open kitchen, big island, and a primary suite with room to breathe.', hi: 'room to breathe', os: 'Sample Realty · Agent name · phone' },
    { t: 3, bg: '#FFB8D2', slot: 'Your photo: primary suite', say: 'Tour it Saturday.', hi: 'Saturday', os: 'Sample Realty · Agent name · phone' },
    { t: 4, bg: '#FF4D17', slot: 'Grace smiles to camera', say: 'Want one for your next listing? Free sample this week.', hi: 'Free sample', os: 'Free sample, link in bio. AI spokesperson.' } ] },
  { who: 'Grace', av: 'G', len: '20 seconds', shots: [
    { t: 2, bg: '#FF4D17', slot: 'Grace on a dock at golden hour', say: "Boat rental owners, this one's for your slow weeknights.", hi: 'slow weeknights', os: '' },
    { t: 5, bg: '#FFFFFF', slot: 'Your photo: pontoon at sunset', say: 'Two hours on the bay at sunset. Captain included, room for ten.', hi: 'at sunset', os: 'Sample Boat Co. · Book online' },
    { t: 4, bg: '#D6F23A', slot: 'Your photo: friends on deck', say: 'Bring your own snacks. Weeknight spots still open.', hi: 'still open', os: 'Sample Boat Co. · Book online' },
    { t: 4, bg: '#FFB8D2', slot: 'Grace points to camera', say: 'Want this for your fleet? Free sample this week.', hi: 'Free sample', os: 'Link in bio. AI spokesperson.' } ] },
  { who: 'Dan', av: 'D', len: '20 seconds', shots: [
    { t: 2, bg: '#E8E9E6', slot: 'Dan beside an outdoor AC unit', say: 'AC running nonstop?', hi: 'nonstop', os: '' },
    { t: 5, bg: '#FFFFFF', slot: 'Your photo: thermostat', say: 'If it runs all day and the house still feels sticky, a tune-up checks refrigerant, coils and drains.', hi: 'tune-up', os: 'Tune-up · Sample Air · License # here' },
    { t: 4, bg: '#D6F23A', slot: 'Your photo: AC condenser', say: 'Before it quits on you. Sample Air does it in about an hour.', hi: 'about an hour', os: 'Tune-up · Sample Air · License # here' },
    { t: 4, bg: '#FF4D17', slot: 'Dan nods to camera', say: "HVAC owners, I'll make yours. Free sample.", hi: 'Free sample', os: 'Link in bio. AI spokesperson.' } ] }
];

const screen = $('#screen'), scene = $('#scene'), slot = $('#slot'), cap = $('#cap'), os = $('#onscreen'), segs = $('#segs');
const av = $('#av'), whoName = $('#whoName'), plen = $('#plen'), playBtn = $('#play'), tabs = $$('.p-tabs [role=tab]');
let d = 0, k = 0, timer = 0, wordT = [], playing = !RM.matches, inView = true;

function words(text, hi) {
  cap.textContent = '';
  const hiWords = new Set((hi || '').split(' '));
  const parts = text.split(' ');
  parts.forEach((w, i) => {
    const s = document.createElement('span'); s.className = 'w' + (hiWords.has(w.replace(/[.,?!:]/g, '')) ? ' hi' : '');
    s.textContent = w + (i < parts.length - 1 ? ' ' : '');
    cap.append(s);
  });
  const ws = $$('.w', cap);
  wordT.forEach(clearTimeout); wordT = [];
  if (RM.matches) { ws.forEach(s => s.classList.add('in')); return; }
  ws.forEach((s, i) => wordT.push(setTimeout(() => s.classList.add('in'), 90 * i)));
}

function show(i) {
  const demo = DEMOS[d]; k = (i + demo.shots.length) % demo.shots.length;
  const sh = demo.shots[k];
  screen.style.setProperty('--dur', sh.t + 's');
  scene.style.setProperty('--bg', sh.bg);
  scene.classList.remove('go'); void scene.offsetWidth; scene.classList.add('go');
  slot.textContent = sh.slot;
  words(sh.say, sh.hi);
  os.textContent = sh.os;
  $$('i', segs).forEach((el, j) => { el.className = j < k ? 'done' : j === k ? 'on' : ''; });
  clearTimeout(timer);
  if (playing && inView) timer = setTimeout(() => show(k + 1), sh.t * 1000);
}

function load(n) {
  d = n; const demo = DEMOS[d];
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === d); t.tabIndex = j === d ? 0 : -1; });
  av.textContent = demo.av; av.classList.toggle('d', demo.av === 'D'); whoName.textContent = demo.who;
  plen.textContent = demo.len;
  segs.textContent = ''; demo.shots.forEach(() => segs.append(document.createElement('i')));
  show(0);
}

function setPlaying(p) {
  playing = p; screen.classList.toggle('paused', !p);
  playBtn.textContent = p ? '❚❚' : '▶'; playBtn.setAttribute('aria-label', p ? 'Pause' : 'Play');
  clearTimeout(timer); if (p) show(k);
}

tabs.forEach((t, j) => t.addEventListener('click', () => load(j)));
$('.p-tabs').addEventListener('keydown', e => {
  const m = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!m) return;
  e.preventDefault(); const n = (d + m + DEMOS.length) % DEMOS.length; load(n); tabs[n].focus();
});
$('#prev').addEventListener('click', () => show(k - 1));
$('#next').addEventListener('click', () => show(k + 1));
playBtn.addEventListener('click', () => setPlaying(!playing));
new IntersectionObserver(es => { inView = es[0].isIntersecting; clearTimeout(timer); if (inView && playing) show(k); }).observe(screen);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else if (playing && inView) show(k); });
setPlaying(playing);
load(0);
