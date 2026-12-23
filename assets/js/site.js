/* Shared: close the phone menu after a choice or with Escape. */
const m = document.querySelector('.menu');
if (m) {
  m.addEventListener('click', (e) => { if (e.target.closest('a')) m.open = false; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.open) { m.open = false; m.querySelector('summary').focus(); } });
}
