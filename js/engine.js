/* محرّك الرسوم: أدوات SVG، شخصيات قابلة للتحريك، ومشغّل خط زمني */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // ---------- أدوات الزمن ----------
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = {
    linear: (p) => p,
    inOut: (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2),
    out: (p) => 1 - Math.pow(1 - p, 3),
    in: (p) => p * p * p,
    back: (p) => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  };
  /** قيمة متدرّجة بين إطارات مفتاحية [[t, v], ...] */
  function kf(t, frames, e) {
    const fn = e || ease.inOut;
    if (t <= frames[0][0]) return frames[0][1];
    for (let i = 0; i < frames.length - 1; i++) {
      const a = frames[i], b = frames[i + 1];
      if (t <= b[0]) return lerp(a[1], b[1], fn(clamp01((t - a[0]) / (b[0] - a[0] || 1))));
    }
    return frames[frames.length - 1][1];
  }
  /** قيمة متقطّعة: آخر إطار بدأ */
  function step(t, frames) {
    let v = frames[0][1];
    for (const f of frames) if (t >= f[0]) v = f[1];
    return v;
  }
  /** تذبذب يظهر ويختفي بنعومة داخل مدى زمني */
  function osc(t, t0, t1, freq, amp, phase) {
    if (t < t0 || t > t1) return 0;
    const fade = Math.min(1, (t - t0) / 0.25, (t1 - t) / 0.25);
    return Math.sin((t - t0) * freq * Math.PI * 2 + (phase || 0)) * amp * fade;
  }
  const prog = (t, t0, t1, e) => (e || ease.inOut)(clamp01((t - t0) / (t1 - t0)));

  // ---------- تعابير الوجه ----------
  // b = [إزاحة رأسية, دوران] للحاجب الأيمن والأيسر، eye = تكبير العين
  const EXPR = {
    neutral:    { m: 'M-8 0 Q0 2 8 0', bL: [0, 0], bR: [0, 0], eye: 1 },
    smile:      { m: 'M-11 -2 Q0 9 11 -2', bL: [-2, 0], bR: [-2, 0], eye: 1 },
    joy:        { m: 'M-12 -3 Q0 16 12 -3 Z', fill: true, bL: [-4, -4], bR: [-4, 4], eye: 1.05 },
    laugh:      { m: 'M-11 -3 Q0 14 11 -3 Z', fill: true, bL: [-4, 0], bR: [-4, 0], eye: 0.35 },
    sad:        { m: 'M-9 5 Q0 -3 9 5', bL: [-1, -16], bR: [-1, 16], eye: 0.9 },
    angry:      { m: 'M-9 4 Q0 -1 9 4', bL: [3, 20], bR: [3, -20], eye: 0.9 },
    calm:       { m: 'M-7 1 Q0 4 7 1', bL: [0, 0], bR: [0, 0], eye: 1 },
    talk:       { m: 'M-7 0 Q0 7 7 0 Z', fill: true, bL: [-1, 0], bR: [-1, 0], eye: 1 },
    surprise:   { m: 'M-5 2 a5 7 0 1 0 10 0 a5 7 0 1 0 -10 0 Z', fill: true, bL: [-8, 0], bR: [-8, 0], eye: 1.35 },
    fear:       { m: 'M-8 4 Q0 -3 8 4 Q0 1 -8 4 Z', fill: true, bL: [-6, -14], bR: [-6, 14], eye: 1.3 },
    disgust:    { m: 'M-10 3 Q-5 -2 0 2 Q5 6 10 -1', bL: [3, 14], bR: [-2, -6], eye: 0.7, wrinkle: 1 },
    frustrated: { m: 'M-9 4 Q0 0 9 4', bL: [2, 12], bR: [2, -12], eye: 0.85 },
    sigh:       { m: 'M-4 3 a4 3 0 1 0 8 0 a4 3 0 1 0 -8 0 Z', fill: true, bL: [0, -10], bR: [0, 10], eye: 0.55 },
    worried:    { m: 'M-7 3 Q0 0 7 3', bL: [-2, -11], bR: [-2, 11], eye: 1 },
    shy:        { m: 'M-6 1 Q0 4 6 1', bL: [-1, -9], bR: [-1, 9], eye: 0.85 },
    proud:      { m: 'M-12 -3 Q0 11 12 -3', bL: [-3, 0], bR: [-3, 0], eye: 0.8 },
  };

  // ---------- بناء الشخصية ----------
  /**
   * شخصية طفل مرسومة من الأمام، نقطة الأصل بين القدمين.
   * o: {skin, hair, style: short|ponytail|hijab|curly|bob, shirt, pants, shoes, skirt, scarf}
   */
  function makeKid(parent, o) {
    const ink = '#3a2c3a';
    const k = { o };
    k.g = el('g', {}, parent);
    k.legs = el('g', {}, k.g);
    const mkLeg = (x, shoeDx) => {
      const g = el('g', {}, k.legs);
      el('rect', { x, y: -72, width: 13, height: 68, rx: 6, fill: o.pants }, g);
      el('ellipse', { cx: x + 6.5 + shoeDx, cy: -3, rx: 11, ry: 6, fill: o.shoes || '#4a4a58' }, g);
      return g;
    };
    k.legL = mkLeg(-15, 2);
    k.legR = mkLeg(2, 2);
    k.upper = el('g', {}, k.g);
    const mkArm = (sx) => {
      const g = el('g', {}, k.upper);
      const seg = el('g', {}, g);
      el('rect', { x: -5.5, y: -4, width: 11, height: 30, rx: 5.5, fill: o.sleeve || o.shirt }, seg);
      el('rect', { x: -5, y: 22, width: 10, height: 28, rx: 5, fill: o.skin }, seg);
      const hand = el('g', {}, g);
      el('circle', { r: 7.5, fill: o.skin }, hand);
      const fist = el('g', { opacity: 0, stroke: ink, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, hand);
      el('path', { d: 'M-4 -2 L-4 2 M0 -3 L0 2 M4 -2 L4 2', fill: 'none' }, fist);
      return { g, seg, hand, fist, sx };
    };
    k.armL = mkArm(-21);
    // الجسم
    if (o.skirt) {
      el('path', { d: 'M-22 -132 Q0 -138 22 -132 L30 -60 Q0 -54 -30 -60 Z', fill: o.shirt }, k.upper);
    } else {
      el('rect', { x: -25, y: -134, width: 50, height: 68, rx: 15, fill: o.shirt }, k.upper);
    }
    if (o.stripe) el('rect', { x: -25, y: -104, width: 50, height: 7, fill: o.stripe, opacity: 0.85 }, k.upper);
    k.prop = el('g', {}, k.upper); // عناصر تحملها الشخصية (خلف الذراع الأمامية)
    k.armR = mkArm(21);
    el('rect', { x: -6, y: -142, width: 12, height: 12, fill: o.skin }, k.upper);
    // الرأس
    k.head = el('g', {}, k.upper);
    const hc = o.hair;
    if (o.style === 'hijab') {
      el('path', { d: 'M-40 8 Q-44 -44 0 -46 Q44 -44 40 8 Q42 34 22 40 L-22 40 Q-42 34 -40 8 Z', fill: o.scarf }, k.head);
    }
    if (o.style === 'ponytail') {
      k.pony = el('path', { d: 'M24 -22 Q50 -18 46 14 Q40 30 34 8 Q36 -6 22 -10 Z', fill: hc }, k.head);
    }
    if (o.style === 'bob') el('path', { d: 'M-37 -4 Q-40 -40 0 -40 Q40 -40 37 -4 L37 18 L-37 18 Z', fill: hc }, k.head);
    el('circle', { cx: -33, cy: 2, r: 6, fill: o.skin }, k.head);
    el('circle', { cx: 33, cy: 2, r: 6, fill: o.skin }, k.head);
    el('circle', { r: 33, fill: o.skin }, k.head);
    const hairFront = {
      short: 'M-33 -6 Q-34 -38 0 -36 Q34 -38 33 -6 Q22 -22 4 -20 Q-14 -26 -33 -6 Z',
      ponytail: 'M-33 -4 Q-34 -38 0 -36 Q34 -38 33 -4 Q20 -24 -2 -20 Q-20 -18 -33 -4 Z',
      curly: 'M-36 -2 Q-44 -20 -32 -30 Q-30 -46 -12 -40 Q0 -50 12 -40 Q30 -46 32 -30 Q44 -20 36 -2 Q26 -20 10 -22 Q-8 -24 -18 -18 Q-28 -14 -36 -2 Z',
      bob: 'M-34 0 Q-36 -38 0 -36 Q36 -38 34 0 Q24 -22 0 -24 Q-24 -22 -34 0 Z',
      hijab: 'M-33 -2 Q-32 -38 0 -38 Q32 -38 33 -2 Q30 -30 0 -30 Q-30 -30 -33 -2 Z',
    };
    el('path', { d: hairFront[o.style] || hairFront.short, fill: o.style === 'hijab' ? o.scarf : hc }, k.head);
    if (o.style === 'hijab') {
      el('path', { d: 'M-33 4 Q-36 36 0 40 Q36 36 33 4 L36 30 Q20 46 0 46 Q-20 46 -36 30 Z', fill: o.scarf }, k.head);
    }
    // العينان
    const mkEye = (x) => {
      const pos = el('g', { transform: `translate(${x},0)` }, k.head);
      const s = el('g', {}, pos);
      el('ellipse', { rx: 6.5, ry: 7.5, fill: '#fff' }, s);
      const pupil = el('g', {}, s);
      el('circle', { r: 3.9, fill: '#2b2233' }, pupil);
      el('circle', { cx: 1.4, cy: -1.8, r: 1.2, fill: '#fff' }, pupil);
      return { s, pupil };
    };
    k.eyeL = mkEye(-12);
    k.eyeR = mkEye(12);
    const mkBrow = (x) => {
      const pos = el('g', { transform: `translate(${x},-14)` }, k.head);
      const g = el('g', {}, pos);
      el('path', { d: 'M-6 1 Q0 -2 6 1', fill: 'none', stroke: o.brow || hc, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      return g;
    };
    k.browL = mkBrow(-12);
    k.browR = mkBrow(12);
    k.blush = el('g', { opacity: 0 }, k.head);
    el('ellipse', { cx: -20, cy: 11, rx: 7, ry: 4.5, fill: '#ff7f86' }, k.blush);
    el('ellipse', { cx: 20, cy: 11, rx: 7, ry: 4.5, fill: '#ff7f86' }, k.blush);
    el('path', { d: 'M-2 6 Q0 9 2 6', fill: 'none', stroke: ink, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.6 }, k.head);
    k.wrinkle = el('path', { d: 'M-6 1 l3 2 M6 1 l-3 2', stroke: ink, 'stroke-width': 1.4, fill: 'none', opacity: 0 }, k.head);
    k.mouthG = el('g', { transform: 'translate(0,16)' }, k.head);
    k.mouth = el('path', { d: EXPR.neutral.m, fill: 'none', stroke: ink, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, k.mouthG);
    k.tear = el('path', { d: 'M-15 8 q-3 6 0 8 q3 -2 0 -8 Z', fill: '#9fd3ff', opacity: 0 }, k.head);
    k._expr = null;
    return k;
  }

  function setExpr(k, name) {
    if (k._expr === name) return;
    const e = EXPR[name] || EXPR.neutral;
    k._expr = name;
    k.mouth.setAttribute('d', e.m);
    k.mouth.setAttribute('fill', e.fill ? '#6e2a35' : 'none');
    k.browL.setAttribute('transform', `translate(0,${e.bL[0]}) rotate(${e.bL[1]})`);
    k.browR.setAttribute('transform', `translate(0,${e.bR[0]}) rotate(${e.bR[1]})`);
    k._eye = e.eye;
    k.wrinkle.setAttribute('opacity', e.wrinkle ? 1 : 0);
  }

  /**
   * p: {x,y,s,flip,rot,armL,armR,lenL,lenR,legL,legR,head,headY,look:[x,y],expr,blink,blush,fistL,fistR,tear,opacity}
   */
  function pose(k, p) {
    const s = p.s == null ? 1 : p.s;
    const f = p.flip == null ? 1 : p.flip;
    k.g.setAttribute('transform', `translate(${p.x || 0},${p.y == null ? 380 : p.y}) scale(${s * f},${s})`);
    if (p.opacity != null) k.g.setAttribute('opacity', p.opacity);
    k.upper.setAttribute('transform', `rotate(${p.rot || 0},0,-72)`);
    k.legL.setAttribute('transform', `rotate(${p.legL || 0},-8,-72)`);
    k.legR.setAttribute('transform', `rotate(${p.legR || 0},8,-72)`);
    const arm = (a, ang, len, fist) => {
      const L = len == null ? 1 : len;
      a.g.setAttribute('transform', `translate(${a.sx},-124) rotate(${ang || 0})`);
      a.seg.setAttribute('transform', `scale(1,${L})`);
      const fs = 1 + 0.18 * (fist || 0);
      a.hand.setAttribute('transform', `translate(0,${52 * L}) scale(${fs})`);
      a.fist.setAttribute('opacity', fist || 0);
    };
    arm(k.armL, p.armL, p.lenL, p.fistL);
    arm(k.armR, p.armR, p.lenR, p.fistR);
    k.head.setAttribute('transform', `translate(0,${-170 + (p.headY || 0)}) rotate(${p.head || 0})`);
    setExpr(k, p.expr || 'neutral');
    const eye = (k._eye || 1);
    const bl = 1 - (p.blink || 0) * 0.92;
    const sc = `scale(${Math.min(1.25, eye)},${eye * bl})`;
    k.eyeL.s.setAttribute('transform', sc);
    k.eyeR.s.setAttribute('transform', sc);
    const lk = p.look || [0, 0];
    const pt = `translate(${lk[0]},${lk[1]})`;
    k.eyeL.pupil.setAttribute('transform', pt);
    k.eyeR.pupil.setAttribute('transform', pt);
    k.blush.setAttribute('opacity', p.blush || 0);
    k.tear.setAttribute('opacity', p.tear || 0);
  }

  /** زاوية وطول ذراع حتى تصل اليد إلى نقطة (tx,ty) في المشهد */
  function aim(p, side, tx, ty) {
    const s = p.s == null ? 1 : p.s, f = p.flip == null ? 1 : p.flip;
    const r = ((p.rot || 0) * Math.PI) / 180;
    const dx0 = side === 'L' ? -21 : 21, dy0 = -124 + 72;
    const lx = dx0 * Math.cos(r) - dy0 * Math.sin(r);
    const ly = dx0 * Math.sin(r) + dy0 * Math.cos(r) - 72;
    const wx = (p.x || 0) + lx * s * f, wy = (p.y == null ? 380 : p.y) + ly * s;
    const vx = (tx - wx) / (s * f), vy = (ty - wy) / s;
    const ang = (Math.atan2(-vx, vy) * 180) / Math.PI - (p.rot || 0);
    return { ang, len: Math.hypot(vx, vy) / 52 };
  }

  /** رمشة طبيعية كل بضع ثوانٍ */
  function blinkAt(t, offset) {
    const c = (t + (offset || 0)) % 3.7;
    return c > 3.55 ? 1 : 0;
  }
  /** حركة المشي: أرجحة الساقين */
  function walk(t, t0, t1, freq, amp) {
    if (t < t0 || t > t1) return { l: 0, r: 0, bob: 0 };
    const ph = (t - t0) * freq * Math.PI * 2;
    const fade = Math.min(1, (t - t0) / 0.15, (t1 - t) / 0.15);
    return { l: Math.sin(ph) * amp * fade, r: -Math.sin(ph) * amp * fade, bob: -Math.abs(Math.cos(ph)) * 4 * fade };
  }

  // ---------- عناصر خلفية مشتركة ----------
  function defs(svg, uid) {
    const d = el('defs', {}, svg);
    const sky = el('linearGradient', { id: uid + 'sky', x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    el('stop', { offset: '0', 'stop-color': '#cfe3f1' }, sky);
    el('stop', { offset: '1', 'stop-color': '#f1f4f2' }, sky);
    const wall = el('linearGradient', { id: uid + 'wall', x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    el('stop', { offset: '0', 'stop-color': '#efe7dc' }, wall);
    el('stop', { offset: '1', 'stop-color': '#e3d8ca' }, wall);
    return d;
  }
  function tree(g, x, y, s) {
    el('rect', { x: x - 7 * s, y: y - 70 * s, width: 14 * s, height: 70 * s, fill: '#8c6a4f' }, g);
    el('circle', { cx: x, cy: y - 95 * s, r: 42 * s, fill: '#9cc58f' }, g);
    el('circle', { cx: x - 30 * s, cy: y - 75 * s, r: 28 * s, fill: '#8dba80' }, g);
    el('circle', { cx: x + 30 * s, cy: y - 78 * s, r: 30 * s, fill: '#a6cd98' }, g);
  }
  function cloud(g, x, y, s) {
    const c = el('g', { opacity: 0.9 }, g);
    el('ellipse', { cx: x, cy: y, rx: 40 * s, ry: 14 * s, fill: '#fff' }, c);
    el('ellipse', { cx: x - 18 * s, cy: y - 8 * s, rx: 20 * s, ry: 14 * s, fill: '#fff' }, c);
    el('ellipse', { cx: x + 12 * s, cy: y - 12 * s, rx: 22 * s, ry: 16 * s, fill: '#fff' }, c);
    return c;
  }
  function schoolYard(svg, uid) {
    const g = el('g', {}, svg);
    el('rect', { width: 800, height: 450, fill: `url(#${uid}sky)` }, g);
    cloud(g, 150, 60, 1); cloud(g, 620, 45, 0.8);
    el('rect', { x: 0, y: 140, width: 800, height: 170, fill: '#e9dccb' }, g);
    el('rect', { x: 0, y: 132, width: 800, height: 12, fill: '#c9b59c' }, g);
    for (let i = 0; i < 7; i++) {
      el('rect', { x: 40 + i * 110, y: 168, width: 62, height: 52, rx: 6, fill: '#bcd6e6', stroke: '#fff', 'stroke-width': 4 }, g);
    }
    el('rect', { x: 360, y: 232, width: 80, height: 78, rx: 6, fill: '#a88a6c' }, g);
    el('rect', { x: 0, y: 305, width: 800, height: 145, fill: '#ddd5c6' }, g);
    el('path', { d: 'M0 330 L800 330', stroke: '#cfc5b3', 'stroke-width': 3 }, g);
    return g;
  }
  function classroom(svg, uid, opt) {
    const g = el('g', {}, svg);
    el('rect', { width: 800, height: 450, fill: `url(#${uid}wall)` }, g);
    if (!opt || opt.board !== false) {
      el('rect', { x: 230, y: 60, width: 340, height: 150, rx: 8, fill: '#4f6b5f', stroke: '#b49a7c', 'stroke-width': 8 }, g);
      el('path', { d: 'M270 110 q20 -16 40 0 t40 0 M270 150 l120 0', stroke: '#e8efe9', 'stroke-width': 3, fill: 'none', opacity: 0.6 }, g);
    }
    el('rect', { x: 0, y: 330, width: 800, height: 120, fill: '#cdb18e' }, g);
    el('rect', { x: 0, y: 326, width: 800, height: 8, fill: '#b9996f' }, g);
    return g;
  }
  function table(parent, x, y, w, h, color) {
    const g = el('g', {}, parent);
    el('rect', { x, y, width: w, height: 14, rx: 4, fill: color || '#c79a6b' }, g);
    el('rect', { x: x + 8, y: y + 12, width: w - 16, height: h, fill: color ? shade(color) : '#b3875a' }, g);
    return g;
  }
  function shade(c) { return c === '#d8c3a5' ? '#c4ad8d' : '#a77c52'; }

  // ---------- مشغّل الخط الزمني ----------
  /**
   * يبني مشهدًا داخل حاوية ويشغّل مداه الزمني.
   * hooks: {onCue(cue), speedFn() -> عدد, waitSpeech() -> Promise}
   */
  class Player {
    constructor(container, hooks) {
      this.container = container;
      this.hooks = hooks || {};
      this.scene = null;
      this.raf = 0;
      this.token = 0;
      this.ctx = {};
      this.t = 0;
    }
    load(scene) {
      this.stop();
      this.container.innerHTML = '';
      this.scene = scene;
      const svg = el('svg', { viewBox: '0 0 800 450', preserveAspectRatio: 'xMidYMid slice', role: 'img', 'aria-label': scene.title }, this.container);
      this.svg = svg;
      const uid = 'm' + Math.random().toString(36).slice(2, 7);
      defs(svg, uid);
      this.R = scene.build(svg, uid);
      this.ctx = {};
      this.render(0);
    }
    render(t) {
      this.t = t;
      this.scene.update(t, this.R, this.ctx);
    }
    /** تشغيل من from إلى to بالثواني */
    play(from, to, ctx) {
      this.stop();
      const my = ++this.token;
      this.ctx = ctx || {};
      const cues = (this.ctx.noCues ? [] : this.scene.cues || []).concat(this.ctx.extraCues || []);
      return new Promise((resolve) => {
        let last = performance.now();
        let t = from;
        let prevT = from - 0.0001;
        const tick = (now) => {
          if (my !== this.token) return resolve(false);
          const dt = Math.min(0.1, (now - last) / 1000);
          last = now;
          t += dt * (this.hooks.speedFn ? this.hooks.speedFn() : 1);
          const tt = Math.min(t, to);
          for (const c of cues) if (c.t > prevT && c.t <= tt && this.hooks.onCue) this.hooks.onCue(c, this.scene);
          prevT = tt;
          this.render(tt);
          if (t >= to) {
            this.raf = 0;
            const w = this.hooks.waitSpeech ? this.hooks.waitSpeech() : Promise.resolve();
            w.then(() => resolve(my === this.token));
            return;
          }
          this.raf = requestAnimationFrame(tick);
        };
        this.render(from);
        this.raf = requestAnimationFrame(tick);
      });
    }
    stop() {
      this.token++;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  /** لقطة ثابتة صغيرة من ذكرى (لرف الذكريات) */
  function snapshot(container, scene, t) {
    container.innerHTML = '';
    const svg = el('svg', { viewBox: '0 0 800 450', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, container);
    const uid = 's' + Math.random().toString(36).slice(2, 7);
    defs(svg, uid);
    const R = scene.build(svg, uid);
    scene.update(t, R, {});
    return svg;
  }

  window.Engine = {
    el, kf, step, osc, prog, lerp, clamp01, ease,
    makeKid, pose, setExpr, blinkAt, walk, aim,
    tree, cloud, schoolYard, classroom, table,
    Player, snapshot,
  };
})();
