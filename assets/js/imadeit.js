/* ===== Settings ===== */
/* Signups go to the "IMadeIt Waitlist" Google Sheet (info@streakbizsolutions.com) via its Apps Script web app.
   This link can only ADD a row; it cannot read the sheet. */
var SHEET_URL = 'https://script.google.com/macros/s/AKfycbwgcQapCU-s5IZKC7UWLesxaByA_dXaeEqZpMlcTRPlZgKdO-Rgxxr9OruhwpZUtowZ/exec';

(function () {
  function done(slot, already) {
    var msg = document.createElement('div');
    msg.className = 'done';
    msg.setAttribute('role', 'status');
    msg.textContent = already ? "You're already on the list. We'll email you when beta spots open."
                              : "You're on the list. We'll email you when beta spots open.";
    slot.innerHTML = '';
    slot.appendChild(msg);
  }
  function source() {
    var p = new URLSearchParams(location.search), parts = [];
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (p.get(k)) parts.push(k.slice(4) + '=' + p.get(k)); });
    if (!parts.length && document.referrer) parts.push('ref=' + document.referrer);
    return parts.join('&').slice(0, 200) || null;
  }
  document.querySelectorAll('form[data-waitlist]').forEach(function (form) {
    var slot = form.parentNode, err = slot.querySelector('.err');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.email.value.trim().toLowerCase();
      function bad(msg, el) { err.textContent = msg; err.hidden = false; el.focus(); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad('Please enter a valid email address.', form.email);
      err.hidden = true;
      if (form._gotcha.value) { done(slot); return; }
      var btn = form.querySelector('button'); btn.disabled = true; btn.textContent = 'Joining…';
      var body = new URLSearchParams({ email: email, source: source() || '', user_agent: navigator.userAgent.slice(0, 500) });
      fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body: body })
        .then(function () { done(slot, false); })
        .catch(function () { btn.disabled = false; btn.textContent = 'Join the waitlist'; err.textContent = "We couldn't save that just now. Please try again in a minute."; err.hidden = false; });
    });
  });
})();
