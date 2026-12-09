# Scroll layers: build a 3D scrolling website from still pictures

Use this when the user attaches pictures and asks for a 3D scrolling website. Some pictures have see-through backgrounds. They are stacked in one fixed screen, and scrolling moves the camera and the pictures. No video, no 3D models, no AI features in the site, no API key.

## 1. Files
- Copy `scroll-layers.css` and `scroll-layers.js` from the end of this document into `public/`, unchanged, and load them from `index.html` with normal tags (`<script src="/scroll-layers.js" defer>`). They do the moving. Do not turn the site into React components: write it as plain HTML, CSS and a small script in `index.html`.
- The attached pictures are web-ready. Put the real files in `public/layers/` with their own names and use them as they are. `spin.webp` holds 16 views of the object, 4 x 4.
- Never draw, generate or replace a picture. If a file is missing, stop and say which one.

## 2. The opening: one screen that moves
```html
<body data-rests="0,0.3,1">
<main class="stage">
  <div class="frame">
    <img class="layer" src="/layers/back.webp" alt="..." data-mouse=".5" data-k='[[0,{"s":1}],[1,{"s":1.5}]]'>
    <h1 class="layer title" data-mouse="1" data-k='[[0,{"o":1}],[0.2,{"y":-70}],[0.22,{"o":0}]]'>Name</h1>
    <img class="layer" src="/layers/front.webp" alt="..." data-mouse="1.6" data-k='[[0,{"o":1}],[0.2,{"y":-100}],[0.21,{"o":0}]]'>
  </div>
  <section class="copy" data-k='[[0.2,{"o":0,"y":10}],[0.25,{"o":1,"y":0}],[0.35,{"o":1}],[0.38,{"o":0}]]'><h2>...</h2><p>...</p></section>
</main>
<div class="track"></div>
<div class="page"> the rest of the website </div>
```
- `data-k` is a list of moments. The first number is how far through the story you are (0 start, 1 end). `s` size, `x` and `y` move in % of the frame, `r` turn in degrees, `o` opacity, `b` blur in px, `f` view of the spin (16 is one full turn). A value carries on until it changes. Every element with `data-k` needs class `layer` (pictures) or `copy` (words over the pictures).
- `--scroll` on `:root` sets the length of the story: about `1000vh` for four scenes.
- Order in the HTML is depth: back picture first, big title second, objects in front of it. Back pictures move least, near ones most.
- All full-frame pictures share one canvas. Two pictures of the same object (with a part, and without it) line up exactly if they have the same position, size and `transform-origin`. Show the whole one, then swap it for the two halves at the same moment and move one half away.
- Small cut-outs on their own square canvas (`fruit-1.webp`) go inside a full-frame layer, in the middle, so they turn around their own centre and `x` and `y` still mean % of the frame:
```html
<div class="layer" data-k='[[0.1,{"o":1,"x":-30,"y":-80,"s":1,"r":0}],[0.3,{"y":80,"r":200}],[0.31,{"o":0}]]'><img src="/layers/fruit-1.webp" alt="" style="position:absolute;width:14%;left:43%;top:37.5%"></div>
```
  Use each file as often as you like at different sizes, speeds and turns.
- A round thing seen from above can turn with `r` for as long as the scene lasts. To hide a cut, dive: grow `s` to about 8 until one colour fills the screen, swap, and shrink the next picture from a size where the same colour fills the screen. Set `transform-origin` to the middle of that colour on both.
- To shrink a group of objects, give every one of them the same class with the same `width`, `height`, `left` and `top`.
- A spin:
```html
<div class="layer" data-views="16" data-k='[[0.2,{"o":1,"f":0}],[0.5,{"f":32}]]'><i class="spin" style="left:27.8%;top:54.2%;width:44.5%;height:36.9%;background-image:url(/layers/spin.webp)"></i></div>
```
  Place `.spin` so view 1 covers the still picture of the same object, then swap one for the other in a single step.
- One main object on screen at a time. Let the last one leave before the next comes in.
- Never cross-fade two big pictures. Swap them while they match, while they move fast, or while something covers them.
- Words go in the calm part of the picture. If the picture behind is bright, darken the picture a little while the words are up. No boxes behind text.
- Phones crop a wide picture hard. In `@media (max-aspect-ratio: 4/5)` make the objects smaller than the frame (`width:52%; height:52%; left:24%; top:41%`), put words above them and make the title smaller.

## 3. The rest of the website
The story is the opening, not the whole site. In `.page`, after the story, build four to six normal sections that work like a real shop or booking site.
- Everything someone needs to decide: close-up details, facts, choices, price, questions, footer.
- Reuse the pictures large and cropped close, or one view from the spin. Not the same picture at the same size twice.
- Every button works: choices can be picked, the basket counts and opens, questions open, menu links scroll to their section.
- Same fonts and colours as the story. Change the layout from section to section. No rows of matching cards, no small capital labels above headings, no gradients on text, no icons from a set.
- Pick fonts and colours from the pictures. Short plain sentences. No invented reviews, awards or customer numbers. If the brand is made up, say it is a demo in the footer.

## 4. Check before you finish
Open `/?p=0`, `/?p=0.1` and so on to `/?p=1`: each shows the story frozen at that point. Look for two copies of one object, pictures that end in mid-air, gaps at the edges and words that are hard to read. Check a phone width too.

## 5. scroll-layers.css
```css
/* Engine styles. The look of the site goes in the page's own <style>. */
* { box-sizing: border-box; margin: 0 }
html { background: var(--bg, #05080f) }
body { color: var(--ink, #fff); overflow-x: hidden }
.track { height: var(--scroll, 800vh) }
.stage { position: fixed; inset: 0; overflow: hidden; background: var(--bg, #05080f); opacity: 0; transition: opacity .6s }
.ready .stage { opacity: 1 }
/* One 16:9 box that always covers the window, a little oversized so moving layers never show an edge. */
.frame { --w: max(106vw, 188.5vh); position: absolute; width: var(--w); height: calc(var(--w) * .5625); left: 50%; top: 50%;
  margin-left: calc(var(--w) / -2); margin-top: calc(var(--w) * -.28125) }
@supports (height: 1dvh) { .frame { --w: max(106vw, 188.5dvh) } }
.layer { position: absolute; inset: 0; width: 100%; height: 100%; display: block; will-change: transform; visibility: hidden; pointer-events: none; user-select: none }
.copy { position: absolute; visibility: hidden }
.spin { position: absolute; background-size: 400% auto; background-position: calc(var(--fx, 0) * 100%) calc(var(--fy, 0) * 100%) }
/* The rest of the site: solid sections after .track, scrolling up over the last scene. */
.page { position: relative; z-index: 2; background: var(--bg, #05080f) }
```

## 6. scroll-layers.js
```js
// Scroll layers: every element with data-k moves as a pure function of scroll progress p (0 to 1).
// data-k = [[p, {s: scale, x: % of stage, y: % of stage, r: degrees, o: opacity, b: blur px, c: % hidden on each side, f: view number of a spin}], ...]; missing values carry over.
// Spin: give the element data-views="16" and put an <i class="spin"> in it whose background is the grid the picture checker (picture-checker.html) makes; f counts up, one turn = 16.
// Testing: ?p=0.4 freezes the page at 40%, ?still=1 turns the easing and the mouse movement off.
(() => {
  const q = new URLSearchParams(location.search), frozen = q.has('p') ? +q.get('p') : null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('calm');
  const still = q.has('still') || calm || frozen !== null;
  const rests = (document.body.dataset.rests || '0,1').split(',').map(Number);
  const base = { s: 1, x: 0, y: 0, r: 0, o: 1, b: 0, c: 0, f: 0 };
  const els = [...document.querySelectorAll('[data-k]')].map(el => {
    let last = { ...base };
    const k = JSON.parse(el.dataset.k).map(([p, v]) => [p, last = { ...last, ...v }]);
    return { el, k, m: +(el.dataset.mouse || 0), n: +(el.dataset.views || 0), copy: el.classList.contains('copy') };
  });
  const ease = t => t * t * (3 - 2 * t);
  const at = (k, p) => {
    if (p <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) if (p <= k[i][0]) {
      const [p0, a] = k[i - 1], [p1, b] = k[i], t = ease((p - p0) / (p1 - p0 || 1)), o = {};
      for (const n in a) o[n] = n === 's' ? a.s * Math.pow(b.s / a.s, t) : a[n] + (b[n] - a[n]) * t;
      return o;
    }
    return k[k.length - 1][1];
  };
  let p = 0, mx = 0, my = 0, tx = 0, ty = 0, drawn = '';
  // The story runs over .track only; anything after it (.page) is a normal web page that slides up over the last scene.
  const track = document.querySelector('.track'), range = () => Math.max(1, (track ? track.offsetTop + track.offsetHeight : document.documentElement.scrollHeight) - innerHeight);
  const target = () => {
    if (frozen !== null) return frozen;
    const v = Math.min(1, scrollY / range());
    return calm ? rests.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a) : v;
  };
  const draw = () => {
    const key = p.toFixed(5) + mx.toFixed(3) + my.toFixed(3);
    if (key === drawn) return; drawn = key;
    for (const { el, k, m, n, copy } of els) {
      const v = at(k, p), on = v.o > .004;
      el.style.visibility = on ? 'visible' : 'hidden';
      if (copy) el.inert = v.o < .5;
      if (!on) continue;
      el.style.opacity = v.o;
      el.style.transform = `translate3d(${v.x + mx * m}%, ${v.y + my * m}%, 0) scale(${v.s}) rotate(${v.r}deg)`;
      el.style.clipPath = v.c > .05 ? `inset(${v.c * .4}% calc(${v.c}% - var(--shift, 0%)) 0 calc(${v.c}% + var(--shift, 0%)))` : 'none';
      if (n) { const f = (Math.round(v.f) % n + n) % n; el.style.setProperty('--fx', f % 4 / 3); el.style.setProperty('--fy', Math.floor(f / 4) / (Math.ceil(n / 4) - 1)); }
      el.style.filter = v.b > .2 ? `blur(${v.b}px)` : 'none';
    }
    document.documentElement.style.setProperty('--p', p);
  };
  const tick = () => {
    const t = target();
    p = still ? t : Math.abs(t - p) < .00005 ? t : p + (t - p) * .11;
    if (!still) { mx += (tx - mx) * .06; my += (ty - my) * .06; }
    draw(); requestAnimationFrame(tick);
  };
  if (!still && matchMedia('(pointer: fine)').matches)
    addEventListener('pointermove', e => { tx = .5 - e.clientX / innerWidth; ty = .5 - e.clientY / innerHeight; }, { passive: true });
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () =>
    scrollTo({ top: +b.dataset.go * range(), behavior: calm ? 'auto' : 'smooth' })));
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.open).showModal()));
  const imgs = [...document.querySelectorAll('.stage img')];
  Promise.all([document.fonts.ready, ...imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))])
    .then(() => { p = target(); document.body.classList.add('ready'); });
  p = target(); tick();
})();
```
