/* Opt-outs go to the same "IMadeIt Waitlist" Apps Script web app as signups, with action=optout.
   The script must handle that action (see the snippet in the PR) or this page would add a row instead. */
var SHEET_URL = 'https://script.google.com/macros/s/AKfycbwgcQapCU-s5IZKC7UWLesxaByA_dXaeEqZpMlcTRPlZgKdO-Rgxxr9OruhwpZUtowZ/exec';

(function () {
  var form = document.getElementById('optout'), err = document.getElementById('err'), done = document.getElementById('done');
  var pre = new URLSearchParams(location.search).get('email');
  if (pre) form.email.value = pre.trim();
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = form.email.value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email address.'; err.hidden = false; form.email.focus(); return; }
    err.hidden = true;
    if (form.website.value) { form.hidden = true; done.hidden = false; return; }
    var btn = form.querySelector('button'); btn.disabled = true; btn.textContent = 'Working…';
    var body = new URLSearchParams({ action: 'optout', email: email, requested: new Date().toISOString() });
    fetch(SHEET_URL, { method: 'POST', body: body })
      .then(function (r) { if (!r.ok) throw new Error('bad status'); return r.text(); })
      .then(function (t) { if (t.trim() !== 'ok') throw new Error('unexpected reply'); form.hidden = true; done.hidden = false; })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Stop emails';
        err.textContent = "We couldn't confirm that just now, so please don't assume it went through. Try again, or email info@opstower.ai.";
        err.hidden = false;
      });
  });
})();
