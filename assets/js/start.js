/* Start a project form. */
// Paste the Apps Script web app URL here when it's deployed. Until then the form runs in preview mode.
const ENDPOINT = 'PASTE_WEB_APP_URL';
const LIVE = /^https:\/\/script\.google\.com\/(a\/macros\/[^/]+\/|macros\/)s\/[\w-]+\/exec$/.test(ENDPOINT);
const started = Date.now();
const f = document.getElementById('f');
const err = document.getElementById('err');
const photosIn = document.getElementById('photos');
const thumbs = document.getElementById('thumbs');
let photos = [];

if (!LIVE) { document.getElementById('previewNote').hidden = false; document.getElementById('uploadRow').hidden = true; }

// Pre-pick a service from the link, e.g. /start?service=Marketing%20photos
const pre = new URLSearchParams(location.search).get('service');
if (pre) { const r = f.querySelector(`input[name=service][value="${CSS.escape(pre)}"]`); if (r) r.checked = true; }

function showService() {
  const v = (f.querySelector('input[name=service]:checked') || {}).value;
  document.querySelectorAll('.svc').forEach(s => { s.classList.toggle('on', s.dataset.svc === v); s.disabled = s.dataset.svc !== v; });
}
f.addEventListener('change', e => { if (e.target.name === 'service') showService(); });
showService();

// Shrink photos in the browser: longest side 1600px, JPEG.
function shrink(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve({ name: file.name.replace(/\.\w+$/, '') + '.jpg', type: 'image/jpeg', b64: c.toDataURL('image/jpeg', 0.82) });
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}
let pending = Promise.resolve();
photosIn.addEventListener('change', () => {
  pending = (async () => {
    const msg = document.getElementById('photoMsg');
    const all = [...photosIn.files];
    const out = [], skipped = [];
    for (const file of all.slice(0, 8)) {          // one at a time keeps phones from running out of memory
      const p = await shrink(file);
      if (p) out.push(p); else skipped.push(file.name);
    }
    if (all.length > 8) skipped.push((all.length - 8) + ' more (8 is the limit)');
    photos = out;
    thumbs.replaceChildren(...photos.map(p => Object.assign(document.createElement('img'), { src: p.b64, alt: '' })));
    msg.textContent = skipped.length ? 'Couldn\'t use: ' + skipped.join(', ') + '. Try JPEG or PNG.' : '';
    document.getElementById('rightsRow').hidden = photos.length === 0;
  })();
});

function fail(msg, el) {
  err.textContent = msg; err.hidden = false;
  f.querySelectorAll('[aria-invalid]').forEach(x => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
  if (el) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'err'); el.focus(); }
}
const NAMES = { lane: 'what kind of business it is', business: 'your business name', name: 'your name', email: 'your email' };

f.addEventListener('submit', async (e) => {
  e.preventDefault();
  err.hidden = true;
  const btn = document.getElementById('send');
  btn.disabled = true; btn.textContent = 'Getting photos ready…';
  await pending;
  btn.disabled = false; btn.textContent = 'Send my request';
  const fd = new FormData(f);
  const service = fd.get('service');
  if (!service) return fail('Pick what we can help with.', f.querySelector('input[name=service]'));
  for (const id of ['lane', 'business', 'name', 'email']) {
    const el = document.getElementById(id);
    if (!el.value.trim()) return fail('Please add ' + NAMES[id] + '.', el);
  }
  if (!document.getElementById('email').checkValidity()) return fail('That email doesn\'t look right.', document.getElementById('email'));
  if (photos.length && !document.getElementById('photo_rights').checked) return fail('Please confirm you can use the photos you uploaded.', document.getElementById('photo_rights'));
  if (document.getElementById('sms_consent').checked && !document.getElementById('phone').value.trim()) return fail('Add a phone number, or untick the texting box.', document.getElementById('phone'));
  if (!document.getElementById('ai_consent').checked) return fail('Please tick the box about AI-made work.', document.getElementById('ai_consent'));

  const data = {};
  for (const [k, v] of fd.entries()) {
    if (k === 'ad_channels' || k === 'photo_styles') (data[k] = data[k] || []).push(v);
    else data[k] = typeof v === 'string' ? v.trim() : v;
  }
  data.photo_rights = !!data.photo_rights; data.ai_consent = !!data.ai_consent; data.sms_consent = !!data.sms_consent;
  data.photos = photos;
  data.sms_wording = 'v1';
  data.elapsed_ms = Date.now() - started;
  data.source = new URLSearchParams(location.search).get('src') || 'Website form';

  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    if (LIVE) {
      // text/plain avoids a CORS preflight; Apps Script reads the JSON body.
      await fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
    } else {
      // Not connected yet: hand the answers to the visitor's email app (bots that fill the hidden field get nothing).
      if (!data.hp) {
        const LABELS = { service: 'Service', lane: 'Business type', business: 'Business', location: 'Area', website: 'Website or social',
          ad_promote: 'Ads should promote', ad_channels: 'Ad channels', ad_footage: 'Photos or video', photo_subject: 'Photos should show',
          photo_styles: 'Photo styles', photo_count: 'How many images', photo_use: 'Where used', site_current: 'Current site', site_goal: 'Site goal',
          ops_team: 'Team size', ops_tools: 'Tools', ops_problem: 'Biggest problem', gbp_link: 'Google profile', notes: 'Great result',
          timing: 'Start', heard: 'Heard about us', name: 'Name', email: 'Email', phone: 'Phone' };
        const lines = Object.entries(LABELS).filter(([k]) => data[k] && String(data[k]).length).map(([k, l]) => l + ': ' + [].concat(data[k]).join(', '));
        lines.push('OK to text: ' + (data.sms_consent ? 'Yes' : 'No'), 'Understands AI-made work is labeled: Yes', 'Source: ' + data.source);
        location.href = 'mailto:info@opstower.ai?subject=' + encodeURIComponent('Start a project: ' + data.service + ' for ' + data.business) + '&body=' + encodeURIComponent(lines.join('\n'));
      }
      document.querySelector('#doneView h2').textContent = 'Almost done.';
      document.getElementById('donePreview').hidden = false;
    }
    document.getElementById('formView').hidden = true;
    const done = document.getElementById('doneView');
    done.classList.add('on'); done.focus(); scrollTo(0, 0);
  } catch (x) {
    btn.disabled = false; btn.textContent = 'Send my request';
    fail('That didn\'t send. Check your connection and try again, or email us instead.');
  }
});

// Progress bar for the six required answers. Display only; nothing is stored or sent.
function meter() {
  const have = ['lane', 'business', 'name', 'email'].filter(id => document.getElementById(id).value.trim()).length
    + (f.querySelector('input[name=service]:checked') ? 1 : 0) + (document.getElementById('ai_consent').checked ? 1 : 0);
  document.getElementById('mBar').style.setProperty('--f', (have / 6 * 100) + '%');
  document.getElementById('mText').textContent = have + ' of 6 basics filled in';
}
f.addEventListener('input', meter); f.addEventListener('change', meter); meter();
