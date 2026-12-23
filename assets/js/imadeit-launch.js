/* ===== Settings ===== */
var CHECKOUT_URL = '';       /* Stripe Payment Link for the build; blank = button stays off */
var FOUNDING_SPOTS_LEFT = 10; /* set to 0 when the 10 founding spots are gone */

(function () {
  var founding = FOUNDING_SPOTS_LEFT > 0;
  var price = founding ? '$99' : '$149';
  document.querySelectorAll('[data-price]').forEach(function (el) { el.textContent = price; });
  document.querySelectorAll('[data-spots]').forEach(function (el) { el.textContent = FOUNDING_SPOTS_LEFT; });
  if (!founding) {
    document.querySelectorAll('[data-spots-wrap],[data-founding-badge],[data-was]').forEach(function (el) { el.remove(); });
  }
  var agree = document.querySelector('[data-agree]');
  var buy = document.querySelector('[data-buy]');
  var note = document.querySelector('[data-buy-note]');
  if (!CHECKOUT_URL) { note.textContent = 'Checkout opens on launch day.'; }
  function sync() {
    var on = agree.checked && !!CHECKOUT_URL;
    buy.setAttribute('aria-disabled', on ? 'false' : 'true');
    buy.href = on ? CHECKOUT_URL : '#';
  }
  agree.addEventListener('change', sync);
  sync();
})();
