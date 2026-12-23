/* Tap a size: the frame reshapes. */
const crop = document.querySelector('.crop'), buttons = [...document.querySelectorAll('.sizer button')];
buttons.forEach((b) => b.addEventListener('click', () => {
  crop.style.setProperty('--ar', b.dataset.ar); crop.style.setProperty('--cw', b.dataset.w);
  buttons.forEach((x) => x.setAttribute('aria-pressed', x === b));
}));
