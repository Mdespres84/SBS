# Scripts

- `hero.js` is the source of `assets/js/hero.js` (homepage 3D hero, three 0.170.0). Rebuild:
  `cd src && npm install && npm run build`
- `assets/js/home.js` and `assets/js/site.js` are plain files; edit them directly.
- Pages are plain HTML; there is no page build.
- `og.html` is the source of `assets/og.png`: open it in Chrome at 1200x630 and screenshot.

# Swapping the example visuals (assets/examples/)

- Video ad: in `index.html`, add `<source src="assets/examples/ad.mp4" type="video/mp4">` inside the
  `<video>` in `.ad` and replace the poster file named on it. The still frames and captions then drop out.
- Product photos: replace `photo-studio.jpg`, `photo-kitchen.jpg`, `photo-patio.jpg` (3:4).
- I Made It example: `imadeit-before.jpg` (résumé) and `imadeit-after.jpg` (tall page capture, 1000 px wide).
