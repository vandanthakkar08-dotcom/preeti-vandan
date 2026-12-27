/* The film: one fixed stage, one long timeline, driven by the guest's own scroll. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const scenes = $$('.scene');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (matchMedia('(hover: hover) and (pointer: fine)').matches) $('.cue span').textContent = 'Scroll to open the doors';
const film = !calm && window.gsap && window.ScrollTrigger;

/* ---------- pictures: current scene first, then the rest in order ---------- */
const fetched = new Set();
function load(i) {
  const s = scenes[i];
  if (!s || fetched.has(i)) return Promise.resolve();
  fetched.add(i);
  return Promise.all($$('img[data-src]', s).map(im => new Promise(ok => {
    im.onload = im.onerror = ok;
    im.src = im.dataset.src;
  })));
}
const ready = im => im.complete ? 0 : new Promise(ok => { im.addEventListener('load', ok); im.addEventListener('error', ok); });

/* ---------- the painting gives way to the words: measure them, then size the art ---------- */
function fit() {
  const side = matchMedia('(min-aspect-ratio:11/10) and (max-height:560px)').matches;
  scenes.forEach(s => {
    const cap = $('.cap', s), box = cap || $('.ways', s);
    if (!box) return;                             /* a painting that already says everything */
    const room = innerHeight * (!cap ? .97 : side ? .94 : .46);
    box.style.zoom = ''; box.style.minHeight = '0';
    const need = box.getBoundingClientRect().height, z = Math.min(1, room / need);
    if (z < 1) box.style.zoom = z.toFixed(3);
    box.style.minHeight = '';
    if (!side && cap) s.style.setProperty('--cap', Math.ceil(need * z + 14) + 'px');
  });
}

/* ---------- days to go ---------- */
{
  const now = new Date(), d = Math.round((Date.UTC(2027, 1, 11) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  if (d > 0) { $('#days').hidden = false; $('#days').textContent = d === 1 ? 'Tomorrow is the day' : `${d} days to go`; }
}

/* ---------- music: silent until asked, never autoplays ---------- */
{
  const b = $('#music'), a = $('#song'), LOUD = .75;
  let want = false, level = 0, raf = 0, gain = null;
  a.volume = .5;
  const settable = a.volume === .5;               /* iPhones ignore volume, so fade through Web Audio there */
  const apply = v => { level = v; if (gain) gain.gain.value = v; else if (settable) a.volume = v; };
  const fade = (goal, done) => {
    cancelAnimationFrame(raf);
    const from = level, t0 = performance.now(), ms = 1100 * Math.abs(goal - from) / LOUD;
    const step = now => {
      const k = ms ? Math.min(1, Math.max(0, now - t0) / ms) : 1;
      apply(from + (goal - from) * k);
      if (k < 1) raf = requestAnimationFrame(step); else done && done();
    };
    raf = requestAnimationFrame(step);
  };
  const show = () => {
    const say = want ? 'Pause music' : 'Play music';
    b.classList.toggle('on', want); b.setAttribute('aria-label', say); $('span', b).textContent = say;
  };
  const start = () => a.play().then(() => { if (want) fade(LOUD); }).catch(e => { if (e.name !== 'AbortError') { want = false; show(); } });
  b.addEventListener('click', () => {
    want = !want; show();
    if (!want) return fade(0, () => a.pause());
    if (!settable && !gain) try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      gain = ctx.createGain(); ctx.createMediaElementSource(a).connect(gain).connect(ctx.destination); gain.gain.value = 0;
    } catch (e) { gain = null; }
    if (gain) gain.context.resume();
    apply(level); start();
  });
  document.addEventListener('visibilitychange', () => {   /* silent while the guest is in another app */
    if (!want) return;
    if (document.hidden) { cancelAnimationFrame(raf); apply(0); a.pause(); } else { if (gain) gain.context.resume(); start(); }
  });
}

if (!film) {                                   /* calm version: a simple scroll of the paintings */
  $$('img[data-src]').forEach(im => { if (im.classList.contains('full')) { im.loading = 'lazy'; im.src = im.dataset.src; } });
  $('#loader').classList.add('done');
  $('#music').classList.add('small');
  fit(); document.fonts.ready.then(fit); addEventListener('resize', fit);
  return;
}

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
history.scrollRestoration = 'manual';
root.classList.add('cine');

/* ---------- the jharokha arch that opens on to a new scene ---------- */
const arch = (() => {                          /* unit shape: centred, about 1 wide and 1.5 tall */
  const guide = [], n = 7;
  for (let i = 0; i <= n; i++) { const t = i / n, a = Math.PI * (1 - t / 2); guide.push([.5 * Math.cos(a), -.18 - .57 * Math.sin(a) ** 1.12]); }
  const left = [[-.5, .75]];
  for (let i = 0; i < n; i++) {
    const [ax, ay] = guide[i], [bx, by] = guide[i + 1], mx = (ax + bx) / 2, my = (ay + by) / 2, dx = (bx - ax) / 2, dy = (by - ay) / 2;
    for (let k = 0; k <= 7; k++) { const q = Math.PI * (1 - k / 7); left.push([mx + dx * Math.cos(q) + dy * Math.sin(q) * .75, my + dy * Math.cos(q) - dx * Math.sin(q) * .75]); }
  }
  return left.concat(left.map(([x, y]) => [-x, y]).reverse());
})();
$$('#rim path').forEach(p => p.setAttribute('d', 'M' + arch.map(q => q.map(v => v.toFixed(4)).join(' ')).join('L') + 'Z'));

/* ---------- fairy lights for nightfall ---------- */
{
  let h = '';
  for (const [y, sag, n, o] of [[2, 26, 11, 0], [16, 34, 13, 1]]) {
    h += `<path d="M-2 ${y}Q50 ${y + sag * 2} 102 ${y}" fill="none" stroke="#7b5a35" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`;
  }
  $('#bulbs').innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${h}</svg>` + [[2, 26, 11], [16, 34, 13]].map(([y, sag, n]) =>
    Array.from({ length: n }, (_, i) => { const t = (i + .5) / n, py = y + 4 * sag * t * (1 - t);
      return `<i style="position:absolute;left:${(t * 104 - 2).toFixed(1)}%;top:${(py * .38).toFixed(2)}%;width:46px;height:46px;margin:-17px 0 0 -23px;border-radius:50%;background:radial-gradient(closest-side,#fffbe6 0 14%,rgba(255,205,110,.75) 22%,rgba(255,170,70,.22) 55%,transparent)"></i>`; }).join('')).join('');
}

/* ---------- petals: one light canvas ---------- */
const petals = (() => {
  const c = $('#petals'), x = c.getContext('2d'), kinds = {
    pink: ['#f7a9bd', '#fbd3da', '#fff0ea'], marigold: ['#ffb30f', '#ff9500', '#ffd23c'], rose: ['#b5142a', '#d63a48', '#fff3e4'], gold: ['#ffe6a0', '#ffd27a']
  }, art = {};
  for (const k in kinds) art[k] = kinds[k].map(col => {
    const s = document.createElement('canvas'); s.width = s.height = 48; const g = s.getContext('2d'); g.translate(24, 24);
    const f = g.createRadialGradient(0, 14, 2, 0, 0, 24);
    if (k === 'gold') { const r = g.createRadialGradient(0, 0, 0, 0, 0, 12); r.addColorStop(0, col); r.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = r; g.fillRect(-24, -24, 48, 48); return s; }
    f.addColorStop(0, k === 'pink' ? '#e97f9c' : col); f.addColorStop(.55, col); f.addColorStop(1, '#fff'); g.fillStyle = f;
    g.beginPath(); g.moveTo(0, 20);
    k === 'marigold' ? (g.bezierCurveTo(-9, 8, -10, -14, -5, -19), g.lineTo(0, -16), g.lineTo(5, -19), g.bezierCurveTo(10, -14, 9, 8, 0, 20))
      : (g.bezierCurveTo(-20, 8, -17, -16, -4, -19), g.quadraticCurveTo(0, -13, 4, -19), g.bezierCurveTo(17, -16, 20, 8, 0, 20));
    g.fill(); return s;
  });
  let W, H, kind = 'pink', amount = 0, last = 0, push = 0;
  const R = Math.random, P = Array.from({ length: innerWidth < 700 ? 16 : 28 }, (_, i) => ({ x: R(), y: R(), z: .45 + R() * .75, a: R() * 7, s: .4 + R(), i, k: 'pink' }));
  const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  size();
  gsap.ticker.add(t => {
    const dt = Math.min(.05, t - last); last = t; if (document.hidden) return;
    x.clearRect(0, 0, W, H); push *= .93;
    P.forEach((p, n) => {
      p.y += (p.k === 'gold' ? -.012 : .045) * p.z * dt * (1 + Math.min(6, Math.abs(push) * .02)) ; p.x += Math.sin(t * p.s * .7 + p.i) * .012 * dt; p.a += p.s * dt * .8;
      if (p.y > 1.06 || p.y < -.08) { p.y = p.y > 1 ? -.06 : 1.05; p.x = R(); p.k = kind; }
      if (n / P.length > amount) { if (p.y < 0 || p.y > 1) return; p.f = Math.max(0, (p.f || 0) - dt); } else p.f = Math.min(1, (p.f || 0) + dt);
      if (p.k !== kind && p.f > .02 && n % 2) p.f -= dt * 2; if (p.f <= .02) p.k = kind;
      if (!p.f) return;
      const im = art[p.k][n % art[p.k].length], q = 24 * p.z;
      x.save(); x.globalAlpha = p.f * (p.k === 'gold' ? .7 : .88) * (W < 700 ? Math.max(0, Math.min(1, (.76 - p.y) / .1)) : 1); x.translate(p.x * W, p.y * H); x.rotate(p.a * .6 + p.i); x.scale(1, .35 + .65 * Math.abs(Math.cos(p.a)));
      x.drawImage(im, -q / 2, -q / 2, q, q); x.restore();
    });
  });
  return { size, set(k, a) { kind = k; amount = a; }, push(v) { push = v; } };
})();
const weather = [['pink', .55], ['pink', .6], ['pink', .5], ['pink', .45], ['marigold', 1], ['rose', .7], ['gold', 1], ['pink', .8], ['gold', 0]];

/* ---------- the timeline ---------- */
/* focus = where the close-up looks (fraction of the painting), zoom = how much closer than "fills the screen" */
const shots = [
  { focus: [.5, .53], zoom: 1 }, { focus: [.6, .2], zoom: 1.12 }, { focus: [.5, .3], zoom: 1.18 }, { focus: [.66, .25], zoom: 1.15 },
  { focus: [.5, .55], zoom: 1.12 }, { focus: [.5, .27], zoom: 1.12 }, { focus: [.5, .24], zoom: 1.12 }, { focus: [.5, .22], zoom: 1.12 }
];                                              /* scene 9 has no painting, so no shot */
const IN = .9, STEP = 2.6;                    /* screens of scroll: transition length, and scene to scene */
const T = scenes.map((_, i) => i ? 2.55 + .35 + IN + (i - 1) * STEP : 0);   /* moment each scene is fully on */
const rest = [0, 2.55, ...T.slice(1).map(t => t + 1.3)];
const LAST = scenes.length - 1, END = rest[LAST + 1];
const swap = i => T[i] - IN * [1, .45, 1, .98, .46, .5, .5, 1, .45][i];               /* when each scene is switched on, hidden behind its veil */
let master, trigger, VW, VH, wide, place = 0, settled = false;               /* place = how far the guest has come, 0 to 1 */

const edge = (el, k) => el.style.getPropertyValue('--' + k);
function closeUp(i, extra = 1) {
  const a = $('.art', scenes[i]), l = a.offsetLeft, t = a.offsetTop, w = a.offsetWidth, h = a.offsetHeight, [fx, fy] = shots[i].focus;
  if (!i && wide) {                             /* on wide screens keep the arch and Ganesha in view above the doors */
    const k = VH * 1.42 * extra / h;
    return { scale: k, x: VW / 2 - l - w * k / 2, y: VH * .5 - t - .385 * h * k };
  }
  const s = Math.max(VW / w, VH / h) * shots[i].zoom * extra, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  return { scale: s, x: clamp(VW / 2 - l - fx * w * s, VW - l - w * s, -l), y: clamp(VH * .46 - t - fy * h * s, VH - t - h * s, -t) };
}

function build() {
  const keep = place;
  settled = false;
  if (trigger) { trigger.kill(); master.kill(); gsap.set('.art,.leaf,.light,.gap,.spill,.arch,.layer,.full,.cap .r,.cap,.line,.ways h2,.ways .lead,.ways li,.rays,.hang,.veil,.cue,.fx,.scene,#garlands img,#cloth div,#bulbs i', { clearProps: 'all' }); }
  fit(); VW = innerWidth; VH = $('.stage').clientHeight; wide = matchMedia('(min-width:600px) and (min-aspect-ratio:11/10)').matches;
  $('#reel').style.height = (END + .35) * innerHeight + innerHeight + 'px';
  petals.size();
  /* enough strands to hide the screen */
  const g = $('#garlands'), sw = VH * 1.18 * .076; g.innerHTML = '';
  for (let i = 0, n = Math.ceil(VW / Math.max(18, sw * .62)); i < n; i++) g.insertAdjacentHTML('beforeend', '<img src="img/marigold.webp" alt="">');

  const m = master = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  gsap.set(scenes[0], { autoAlpha: 1 });
  scenes.forEach((s, i) => gsap.set(s, { zIndex: i }));
  gsap.set('.veil,#petals,.cue', { zIndex: 20 });

  /* -- scene 1: the doors -- */
  {
    const s = scenes[0], a = $('.art', s), near = closeUp(0), P = a.offsetWidth * 2.1;
    gsap.set('.leaf', { transformPerspective: P });
    m.fromTo(a, near, { ...closeUp(0, 1.1), duration: 1.05, ease: 'sine.in' }, 0)
     .to(a, { x: 0, y: 0, scale: 1, duration: 1.05, ease: 'power2.inOut' }, 1.1)
     .to('.cue', { autoAlpha: 0, duration: .25 }, .05)
     .to('.gap', { opacity: 0, scaleX: 3, duration: .3 }, .12)
     .fromTo('.leaf.l', { rotationY: 0, '--shade': 0 }, { rotationY: 86, '--shade': .5, duration: 1.15, ease: 'power1.inOut' }, .08)
     .fromTo('.leaf.r', { rotationY: 0, '--shade': 0 }, { rotationY: -86, '--shade': .5, duration: 1.15, ease: 'power1.inOut' }, .08)
     .to('.spill', { opacity: 1, duration: .8, ease: 'sine.inOut' }, .3)
     .to('.light', { opacity: 0, duration: .8 }, .95)
     .to('.spill', { opacity: 0, duration: .85, ease: 'sine.inOut' }, 1.15)
     .to('.doors,.arch', { autoAlpha: 0, duration: .25 }, 1.25)
     .fromTo($$('.cap .r', s), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' }, 2.16);
  }

  /* -- scenes 2 to 8: close-up, pull back, everything lands on the approved painting -- */
  for (let i = 1; i < 8; i++) {
    const s = scenes[i], t = T[i], a = $('.art', s), from = closeUp(i), q = c => $(c, a), panel = q('.panel');
    m.set(s, { autoAlpha: 1 }, swap(i))
     .fromTo(a, { ...from }, { x: 0, y: 0, scale: 1, duration: 1.2, ease: 'sine.inOut' }, t - .42)
     .fromTo(q('.back'), { scale: 1.1 }, { scale: 1, duration: 1.2, ease: 'sine.inOut' }, t - .42)
     .fromTo(q('.couple'), { scale: 1.07, yPercent: 2.2 }, { scale: 1, yPercent: 0, duration: 1.15, ease: 'sine.inOut' }, t - .42)
     .fromTo(q('.full'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .1 }, t + (i === 2 ? .8 : .99))
     .set([q('.back'), q('.couple'), panel], { autoAlpha: 0 }, t + 1.1);
    if (q('.fx')) m.fromTo(q('.fx'), { opacity: 0 }, { opacity: 1, duration: .35 }, t + .6);
    if (i === 4) m.fromTo(panel, { yPercent: -46, rotation: -5, transformOrigin: '50% 0%' }, { yPercent: 0, rotation: 0, duration: .85, ease: 'back.out(1.3)' }, t - .15);
    else if (i === 2) m.fromTo(panel, { scale: .7 }, { scale: 1, duration: .95, ease: 'power2.out' }, t - .3).fromTo(panel, { opacity: 0 }, { opacity: 1, duration: .3 }, t - .3);
    else m.fromTo(panel, { yPercent: 20 }, { yPercent: 0, duration: 1.15, ease: 'power2.out' }, t - .5).fromTo(panel, { opacity: 0 }, { opacity: 1, duration: .25 }, t - .5);
    const lines = $$('.line', a), words = $$('.cap .r', s);
    lines.forEach((l, k) => {                     /* the painted words write themselves in, one line at a time */
      const at = t + .28 + .46 * k / Math.max(1, lines.length - 1);
      m.fromTo(l, { clipPath: `inset(${edge(l, 't')} ${100 - parseFloat(edge(l, 'l'))}% ${edge(l, 'b')} ${edge(l, 'l')})` },
        { clipPath: `inset(${edge(l, 't')} ${edge(l, 'r')} ${edge(l, 'b')} ${edge(l, 'l')})`, duration: .22, ease: 'sine.inOut' }, at);
    });
    if (words.length) m.fromTo(words, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .26, stagger: .05, ease: 'power2.out' }, t + .92);
    const hang = $$('.hang', s);
    if (hang.length) {
      const rose = hang[0].classList.contains('roses');
      m.fromTo(hang, rose ? { scale: 2.5, yPercent: 30, x: k => (k % 2 ? 1 : -1) * VW * .1 } : { yPercent: -8, scale: 1.7 }, rose ? { scale: 1, yPercent: 0, x: 0, duration: 1.2, ease: 'sine.inOut' } : { yPercent: 0, scale: 1, duration: 1.2, ease: 'sine.inOut' }, t - .42);
      if (!wide) m.to(hang, { autoAlpha: 0, yPercent: rose ? 60 : -40, duration: .4 }, t + .4);
    }
    m.set(s, { autoAlpha: 0 }, [4, 5, 6, 8].includes(i + 1) ? swap(i + 1) : T[i + 1]);
  }
  m.set(scenes[0], { autoAlpha: 0 }, T[1] - IN * .45);

  /* -- the journeys between scenes -- */
  const at = i => T[i] - IN;
  /* 1 > 2  into the light of the monogram */
  { const a = $('.art', scenes[0]), w = a.offsetWidth, h = a.offsetHeight, z = 2.7;
    m.to(a, { scale: z, x: VW / 2 - a.offsetLeft - .5 * w * z, y: VH / 2 - a.offsetTop - .36 * h * z, duration: IN * .6, ease: 'power2.in' }, at(1))
     .to($('.cap', scenes[0]), { opacity: 0, duration: .2 }, at(1) - .2)
     .fromTo('#bloom', { autoAlpha: 0 }, { autoAlpha: 1, duration: IN * .42, ease: 'power1.in' }, at(1) + .12)
     .to('#bloom', { autoAlpha: 0, duration: .55, ease: 'sine.inOut' }, at(1) + IN * .62)
     .fromTo('#blessings .rays', { opacity: 0, rotation: -14 }, { opacity: .95, rotation: 0, duration: .7 }, T[1] - .5)
     .to('#blessings .rays', { opacity: 0, rotation: 16, duration: .7 }, T[1] + .2); }
  /* 2 > 3 and 7 > 8  through a jharokha arch */
  const cover = Math.max(VW * 1.55, VH * 1.25) * 1.5;
  const iris = i => {
    const p = { s: 0 }, el = scenes[i], rim = $('#rim'), paths = $$('#rim path');
    const draw = () => {
      const k = p.s, cx = VW / 2, cy = VH * .5;
      if (k >= cover * .999 || k <= 0) { el.style.clipPath = k <= 0 ? 'inset(50%)' : 'none'; return; }
      el.style.clipPath = 'polygon(' + arch.map(([x, y]) => `${(cx + x * k).toFixed(1)}px ${(cy + y * k).toFixed(1)}px`).join(',') + ')';
      paths.forEach(n => n.setAttribute('transform', `translate(${cx} ${cy}) scale(${k})`));
    };
    m.set('#arch', { autoAlpha: 1 }, at(i)).fromTo(p, { s: 0 }, { s: cover, duration: IN, ease: 'power2.in', onUpdate: draw, immediateRender: false }, at(i)).set('#arch', { autoAlpha: 0 }, T[i]);
    m.to($('.art', scenes[i - 1]), { scale: 1.12, x: -$('.art', scenes[i - 1]).offsetWidth * .06, y: -$('.art', scenes[i - 1]).offsetHeight * .06, duration: IN, ease: 'sine.in' }, at(i));
  };
  iris(2); iris(7);
  /* 3 > 4  a single diya in the dark */
  { const p = { r: 0 }, el = scenes[3], R = Math.hypot(VW, VH);
    m.fromTo('#ember', { autoAlpha: 0 }, { autoAlpha: 1, duration: IN * .4 }, at(3)).set('#ember', { zIndex: 2 }, 0).set('#ember', { autoAlpha: 0 }, T[3])
     .fromTo(p, { r: 0 }, { r: R, duration: IN * .68, ease: 'power2.in', immediateRender: false, onUpdate() { const v = p.r;
        const mask = v >= R * .999 ? 'none' : `radial-gradient(circle at 50% 42%,#000 ${v * .72}px,rgba(0,0,0,.35) ${v * .9}px,transparent ${v}px)`;
        el.style.webkitMaskImage = mask; el.style.maskImage = mask; } }, at(3) + IN * .32); }
  /* 4 > 5  marigold garlands and a cloud of turmeric */
  { const str = $$('#garlands img'), c = at(4);
    m.set('#garlands', { autoAlpha: 1 }, c)
     .fromTo(str, { yPercent: -104 }, { yPercent: -4, duration: IN * .36, ease: 'power1.out', stagger: { amount: IN * .12, from: 'edges' } }, c)
     .fromTo('#turmeric', { autoAlpha: 0 }, { autoAlpha: 1, duration: IN * .3 }, c + IN * .2)
     .to('#turmeric', { autoAlpha: 0, duration: IN * .45 }, c + IN * .56)
     .to(str, { yPercent: -106, duration: IN * .5, ease: 'power1.in', stagger: { amount: IN * .22, from: 'center' } }, c + IN * .54)
     .set('#garlands', { autoAlpha: 0 }, c + IN * 1.3); }
  /* 5 > 6  the red and gold Gharchola */
  { const c = at(5);
    m.set('#cloth', { autoAlpha: 1 }, c)
     .fromTo('#cloth .l', { xPercent: -106, scaleX: 1 }, { xPercent: 0, duration: IN * .46, ease: 'power2.out' }, c)
     .fromTo('#cloth .r', { xPercent: 106, scaleX: 1 }, { xPercent: 0, duration: IN * .46, ease: 'power2.out' }, c)
     .to('#cloth .l', { xPercent: -104, scaleX: .55, duration: IN * .62, ease: 'power2.in' }, c + IN * .55)
     .to('#cloth .r', { xPercent: 104, scaleX: .55, duration: IN * .62, ease: 'power2.in' }, c + IN * .55)
     .set('#cloth', { autoAlpha: 0 }, c + IN * 1.2); }
  /* 6 > 7  night falls and the lights come on */
  { const c = at(6);
    m.fromTo('#dusk', { autoAlpha: 0 }, { autoAlpha: 1, duration: IN * .45 }, c)
     .set('#bulbs', { autoAlpha: 1 }, c)
     .fromTo('#bulbs i', { opacity: 0, scale: .3 }, { opacity: 1, scale: 1, duration: .1, stagger: { amount: IN * .55, from: 'start' } }, c + IN * .12)
     .fromTo('#bulbs svg', { opacity: 0 }, { opacity: 1, duration: .2 }, c)
     .to('#dusk', { autoAlpha: 0, duration: .75, ease: 'sine.inOut' }, c + IN * .72)
     .to('#bulbs', { autoAlpha: 0, duration: .45 }, T[6] + .35); }

  /* 8 > 9  a last golden glow, and the envelopes rise */
  { const c = at(8), s = scenes[8];
    m.to('#bloom', { autoAlpha: 1, duration: IN * .42, ease: 'power1.in' }, c)
     .set(s, { autoAlpha: 1 }, swap(8))
     .to('#bloom', { autoAlpha: 0, duration: .6, ease: 'sine.inOut' }, c + IN * .6)
     .fromTo($$('.ways h2,.ways .lead', s), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .35, stagger: .08, ease: 'power2.out' }, T[8] - .1)
     .fromTo($$('.ways li', s), { autoAlpha: 0, y: VH * .22, rotation: k => (k - 1) * 5 }, { autoAlpha: 1, y: 0, rotation: 0, duration: .6, stagger: .15, ease: 'power3.out' }, T[8] + .1); }

  /* words leave just before the painting moves again */
  for (let i = 1; i < 8; i++) if ($('.cap', scenes[i])) m.to($('.cap', scenes[i]), { opacity: 0, duration: .2 }, at(i + 1) - .2);
  m.set({}, {}, END + .35);

  let now = -1;
  /* redraw each painting crisply once it has come to rest */
  scenes.forEach((s, i) => { const a = $('.art', s); if (a) m.set(a, { willChange: 'auto' }, i ? T[i] + .8 : 2.16).set(a, { willChange: 'transform' }, at(i + 1) - .02); });
  const total = END + .35;
  trigger = ScrollTrigger.create({
    trigger: '#reel', start: 'top top', end: 'bottom bottom', animation: m, scrub: .55, invalidateOnRefresh: false,
    snap: {                                     /* settles on a finished scene; never holds a guest who keeps moving */
      snapTo(v, self) {
        const t = v * total;
        if (t < .04) return v;                                 /* the doors wait for the guest */
        let k = rest.findIndex(r => r > t); if (k < 0) k = rest.length;
        const lo = rest[Math.max(0, k - 1)], hi = rest[Math.min(rest.length - 1, k)];
        if (t - lo < .32 && lo > 0) return v;                 /* lingering on a scene: leave it alone */
        if (hi - t < .12) return v;
        return (self && self.direction < 0 ? lo : hi) / total;
      },
      delay: .16, duration: { min: .5, max: 2 }, ease: 'sine.inOut', inertia: false
    },
    onUpdate(self) {
      if (settled) place = self.progress;
      const t = self.progress * total; petals.push(self.getVelocity() / 50);
      let i = 0; while (i < LAST && t > T[i + 1] - IN * .4) i++;
      $('#music').classList.toggle('small', t > .3);
      if (i !== now) { now = i; petals.set(...weather[i]); scenes.forEach((s, n) => { s.inert = n !== i; }); load(i); load(i + 1); }
    }
  });
  petals.set(...weather[0]);
  ScrollTrigger.refresh();
  if (keep) { trigger.scroll(trigger.start + keep * (trigger.end - trigger.start)); m.progress(keep); }
  place = keep; settled = true;
}

/* ---------- curtain up ---------- */
(async () => {
  const bar = $('#loader i'), first = $$('.backdrop img,.leaf img,.arch', scenes[0]); let n = 0;      /* only what the closed doors need */
  scrollTo(0, 0); root.style.overflow = 'hidden';
  await Promise.race([Promise.all(first.map(async im => { await ready(im); bar.style.transform = `scaleX(${++n / first.length})`; })), new Promise(r => setTimeout(r, 12000))]);
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]);
  build();
  root.style.overflow = '';
  $('#loader').classList.add('done');
  for (let i = 0; i <= LAST; i++) await load(i);
  new Image().src = 'img/gharchola.webp';
})();
let w0 = innerWidth, h0 = innerHeight, timer;
addEventListener('resize', () => {
  if (innerWidth === w0 && Math.abs(innerHeight - h0) < 170) return;     /* only the address bar moved */
  settled = false; clearTimeout(timer); timer = setTimeout(() => { w0 = innerWidth; h0 = innerHeight; if (trigger) build(); }, 220);
});
window.__film = { rest, T, IN, get total() { return END + .35; } };
})();
