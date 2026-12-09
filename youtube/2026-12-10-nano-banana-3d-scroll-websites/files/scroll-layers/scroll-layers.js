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
  const imgs = [...document.querySelectorAll('.stage img')]; // only the opening; pictures further down may load later
  Promise.all([document.fonts.ready, ...imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))])
    .then(() => { p = target(); document.body.classList.add('ready'); });
  p = target(); tick();
})();
