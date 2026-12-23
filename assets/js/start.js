/* Start a project form. */
// Web3Forms emails each request to info@opstower.ai. The access key is public by design: it can only send to that inbox.
const ENDPOINT = 'https://api.web3forms.com/submit';
const ACCESS_KEY = '6c30d230-b098-47de-9fae-b3fbb1e849c2';
const started = Date.now();
const f = document.getElementById('f');
const err = document.getElementById('err');

// Pre-pick a service from the link, e.g. /start?service=Marketing%20photos
const pre = new URLSearchParams(location.search).get('service');
if (pre) { const r = f.querySelector(`input[name=service][value="${CSS.escape(pre)}"]`); if (r) r.checked = true; }

function showService() {
  const v = (f.querySelector('input[name=service]:checked') || {}).value;
  document.querySelectorAll('.svc').forEach(s => { s.classList.toggle('on', s.dataset.svc === v); s.disabled = s.dataset.svc !== v; });
}
f.addEventListener('change', e => { if (e.target.name === 'service') showService(); });
showService();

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
  const fd = new FormData(f);
  const service = fd.get('service');
  if (!service) return fail('Pick what we can help with.', f.querySelector('input[name=service]'));
  for (const id of ['lane', 'business', 'name', 'email']) {
    const el = document.getElementById(id);
    if (!el.value.trim()) return fail('Please add ' + NAMES[id] + '.', el);
  }
  if (!document.getElementById('email').checkValidity()) return fail('That email doesn\'t look right.', document.getElementById('email'));
  if (document.getElementById('sms_consent').checked && !document.getElementById('phone').value.trim()) return fail('Add a phone number, or untick the texting box.', document.getElementById('phone'));
  if (!document.getElementById('ai_consent').checked) return fail('Please tick the box about AI-made work.', document.getElementById('ai_consent'));

  const data = {};
  for (const [k, v] of fd.entries()) {
    if (k === 'ad_channels' || k === 'photo_styles') (data[k] = data[k] || []).push(v);
    else data[k] = typeof v === 'string' ? v.trim() : v;
  }
  data.ai_consent = !!data.ai_consent; data.sms_consent = !!data.sms_consent;
  data.elapsed_ms = Date.now() - started;
  data.source = new URLSearchParams(location.search).get('src') || 'Website form';

  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    // Bots that fill the hidden field see the thank-you page, but nothing is sent.
    if (!data.hp) {
      const LABELS = { service: 'Service', lane: 'Business type', business: 'Business', location: 'Area', website: 'Website or social',
        ad_promote: 'Ads should promote', ad_channels: 'Ad channels', ad_footage: 'Photos or video', photo_subject: 'Photos should show',
        photo_styles: 'Photo styles', photo_count: 'How many images', photo_use: 'Where used', site_current: 'Current site', site_goal: 'Site goal',
        ops_team: 'Team size', ops_tools: 'Tools', ops_problem: 'Biggest problem', gbp_link: 'Google profile', notes: 'Great result',
        timing: 'Start', heard: 'Heard about us', phone: 'Phone' };
      const body = { access_key: ACCESS_KEY, subject: 'Start a project: ' + data.service + ' for ' + data.business, from_name: 'OpsTower website',
        name: data.name, email: data.email };
      for (const [k, l] of Object.entries(LABELS)) if (data[k] && String(data[k]).length) body[l] = [].concat(data[k]).join(', ');
      body['OK to text'] = data.sms_consent ? 'Yes (wording v1)' : 'No';
      body['Understands AI-made work is labeled'] = 'Yes';
      body['Source'] = data.source;
      body['Seconds to fill in'] = Math.round(data.elapsed_ms / 1000);
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      const out = await res.json();
      if (!res.ok || !out.success) throw new Error('not sent');
    }
    document.getElementById('formView').hidden = true;
    const done = document.getElementById('doneView');
    done.classList.add('on'); done.focus(); scrollTo(0, 0);
  } catch (x) {
    btn.disabled = false; btn.textContent = 'Send my request';
    fail('That didn\'t send. Check your connection and try again, or email info@opstower.ai.');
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
