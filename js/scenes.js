/* الذكريات العشر: مشاهد SVG متحركة + بيانات الأسئلة والتلميحات */
(function () {
  'use strict';
  const E = window.Engine;
  const { el, kf, step, osc, prog, ease, makeKid, pose, blinkAt, walk, aim } = E;

  // ---------- الشخصيات ----------
  const HERO = { skin: '#eab98f', hair: '#3b2620', style: 'ponytail', shirt: '#f3f0ea', stripe: '#9aaabb', pants: '#465071', shoes: '#5c4b5c' };
  const BOY1 = { skin: '#a8714c', hair: '#1f1715', style: 'curly', shirt: '#d8c08a', pants: '#5b6170', shoes: '#4a4040' };
  const BOY2 = { skin: '#d9a477', hair: '#2a1d18', style: 'short', shirt: '#9fb8a4', pants: '#4d5566', shoes: '#3f3f4a' };
  const BOY3 = { skin: '#f0caa6', hair: '#6b4a32', style: 'short', shirt: '#c7a7c9', pants: '#56607a', shoes: '#4a4048' };
  const BOY4 = { skin: '#7d4e35', hair: '#161010', style: 'short', shirt: '#a9c2d6', pants: '#5a5a6a', shoes: '#3a3434' };
  const GIRL1 = { skin: '#d5a073', hair: '#2b1d18', style: 'hijab', scarf: '#c9b8d8', shirt: '#e6d3b0', pants: '#6b6f80', shoes: '#4e4450', skirt: true };
  const GIRL2 = { skin: '#f1cfb1', hair: '#7a4b2a', style: 'bob', shirt: '#b9d2c2', pants: '#5d6378', shoes: '#4e4450', skirt: true };
  const GIRL3 = { skin: '#9b6646', hair: '#1c1412', style: 'curly', shirt: '#e8c1a0', pants: '#585e72', shoes: '#4a3e44' };

  const sky = (g, uid) => el('rect', { width: 800, height: 450, fill: `url(#${uid}sky)` }, g);
  const ground = (g, y, c) => el('rect', { x: 0, y, width: 800, height: 450 - y, fill: c }, g);
  const look = (t, frames) => [kf(t, frames.map((f) => [f[0], f[1]])), kf(t, frames.map((f) => [f[0], f[2]]))];

  // =====================================================================
  // ١) الفرح
  const joy = {
    duration: 10, keyT: 7.2,
    build(svg, uid) {
      E.schoolYard(svg, uid);
      E.tree(svg, 730, 318, 1.05);
      // حجلة مرسومة على الأرض
      const hop = el('g', { opacity: 0.5, stroke: '#fff', 'stroke-width': 3, fill: 'none' }, svg);
      for (let i = 0; i < 4; i++) el('rect', { x: 420 + i * 46, y: 395, width: 42, height: 30 }, hop);
      return { friend: makeKid(svg, BOY1), hero: makeKid(svg, HERO) };
    },
    update(t, R) {
      const w1 = walk(t, 0, 2.2, 1.8, 22), run = walk(t, 4.1, 6.6, 3, 36);
      const jump = Math.sin(prog(t, 7.4, 8.1, ease.linear) * Math.PI) * 20;
      pose(R.hero, {
        x: kf(t, [[0, 900], [2.2, 610], [4.1, 610], [6.6, 330]], ease.linear),
        y: 380 + w1.bob + run.bob - jump, flip: -1,
        legL: w1.l + run.l, legR: w1.r + run.r,
        armL: osc(t, 0, 2.2, 1.8, 14) + osc(t, 4.1, 6.6, 3, 26),
        armR: kf(t, [[4.7, -osc(t, 0, 2.2, 1.8, 14)], [5.2, -150]]) + osc(t, 5.2, 9.8, 2.2, 18),
        head: osc(t, 2.2, 3.3, 0.9, 7), look: look(t, [[2.2, 0, 0], [2.6, -3, 0], [3.0, 3, 0]]),
        expr: step(t, [[0, 'neutral'], [3.3, 'smile'], [4.0, 'joy']]), blink: blinkAt(t),
      });
      const jump2 = Math.sin(prog(t, 7.6, 8.3, ease.linear) * Math.PI) * 16;
      pose(R.friend, {
        x: 200, y: 380 - jump2, flip: 1,
        armR: kf(t, [[5.6, 0], [6.1, -150]]) + osc(t, 6.1, 9.8, 2, 16),
        look: look(t, [[0, 0, 3], [4.4, 0, 3], [4.7, 3, 0]]),
        head: kf(t, [[0, 6], [4.4, 6], [4.8, 0]]),
        expr: step(t, [[0, 'neutral'], [4.8, 'smile'], [6.2, 'joy']]), blink: blinkAt(t, 1.3),
      });
    },
    cues: [
      { t: 0.3, kind: 'think', text: 'دخلتُ ساحة المدرسة صباحًا…' },
      { t: 2.9, kind: 'think', text: 'مَن هناك؟ إنه صديقي! غاب أيامًا…' },
      { t: 6.5, kind: 'say', text: 'أخيرًا سنلعب معًا من جديد!', final: true },
    ],
  };

  // =====================================================================
  // ٢) الحزن
  const sadness = {
    duration: 11.5, keyT: 9.8,
    build(svg, uid) {
      E.classroom(svg, uid);
      const door = el('g', {}, svg);
      el('rect', { x: 34, y: 160, width: 120, height: 172, fill: '#9b7b5c' }, door);
      el('rect', { x: 44, y: 170, width: 100, height: 162, fill: '#6f5b4a' }, door);
      el('rect', { x: 44, y: 170, width: 100, height: 162, fill: '#ece4d6', opacity: 0.25 }, door);
      const friend = makeKid(svg, BOY2);
      // حقيبة الظهر
      el('path', { d: 'M-18 -132 L-12 -80 M18 -132 L12 -80', stroke: '#6d5a4a', 'stroke-width': 5, 'stroke-linecap': 'round' }, friend.prop);
      const hero = makeKid(svg, HERO);
      E.table(svg, 500, 318, 250, 120);
      const paper = el('g', {}, svg);
      el('path', { d: 'M560 320 L700 320 L684 300 L574 300 Z', fill: '#fbfaf6', stroke: '#d8d0c0' }, paper);
      el('circle', { cx: 604, cy: 309, r: 4, fill: '#8aa4c8' }, paper);
      el('circle', { cx: 628, cy: 309, r: 4, fill: '#c89a6a' }, paper);
      el('path', { d: 'M604 313 l0 5 M628 313 l0 5 M608 314 L624 314', stroke: '#6b6b7a', 'stroke-width': 1.6 }, paper);
      el('circle', { cx: 668, cy: 306, r: 4, fill: '#f0d36b' }, paper);
      const finger = el('g', {}, svg);
      el('ellipse', { cx: 0, cy: 0, rx: 9, ry: 7, fill: HERO.skin }, finger);
      el('rect', { x: -2.5, y: -2, width: 5, height: 13, rx: 2.5, fill: HERO.skin }, finger);
      return { friend, hero, finger };
    },
    update(t, R) {
      const fw = walk(t, 3.2, 4.7, 1.8, 20);
      pose(R.friend, {
        x: kf(t, [[3.2, 175], [4.7, 70]], ease.linear), y: 380 + fw.bob, flip: t < 3.2 ? 1 : -1,
        opacity: kf(t, [[4.0, 1], [4.7, 0]]), legL: fw.l, legR: fw.r,
        armR: t < 3.2 ? kf(t, [[0.2, 0], [0.6, -140]]) + osc(t, 0.6, 3.0, 1.3, 16) : 0,
        look: [3, 0], expr: 'calm', blink: blinkAt(t, 0.8),
      });
      const hw = walk(t, 4.7, 6.6, 1.6, 20);
      const hp = {
        x: kf(t, [[4.7, 340], [6.6, 612]], ease.linear), y: kf(t, [[6.6, 380 + hw.bob], [7.2, 394]]), flip: 1,
        legL: hw.l, legR: hw.r,
        armL: kf(t, [[0.5, 0], [1.0, 120], [3.3, 120], [3.8, 0]]) + osc(t, 1.0, 3.3, 0.7, 12),
        head: kf(t, [[6.8, 0], [7.4, 9]]), headY: kf(t, [[6.8, 0], [7.4, 4]]),
        look: look(t, [[0, -3, 0], [4.4, -3, 0], [4.8, 0, 0], [7.0, 0, 0], [7.4, 1, 3]]),
        expr: step(t, [[0, 'calm'], [2.9, 'sad']]), blink: blinkAt(t, 0.4),
        tear: kf(t, [[9.0, 0], [9.6, 0.9]]),
      };
      const fx = 630 + osc(t, 7.6, 11.5, 0.45, 28);
      const a = aim(hp, 'R', fx, 306);
      R.finger.setAttribute('opacity', t >= 7.5 ? 1 : 0);
      R.finger.setAttribute('transform', `translate(${fx},304)`);
      hp.armR = kf(t, [[6.8, 0], [7.5, a.ang]], ease.linear);
      hp.lenR = kf(t, [[6.8, 1], [7.5, a.len]], ease.linear);
      if (t >= 7.5) { hp.armR = a.ang; hp.lenR = a.len; }
      pose(R.hero, hp);
    },
    cues: [
      { t: 0.3, kind: 'think', text: 'اليوم آخر يوم لصديقي معنا… سينتقل إلى مدرسة أخرى.' },
      { t: 4.9, kind: 'think', text: 'رسمتنا المشتركة ما زالت على الطاولة…' },
      { t: 8.0, kind: 'say', text: 'سأشتاق إلى جلوسنا معًا.', final: true },
    ],
  };

  // =====================================================================
  // ٣) الغضب
  const anger = {
    duration: 11, keyT: 8.2, resolution: [11.3, 17],
    build(svg, uid) {
      const g = el('g', {}, svg);
      sky(g, uid);
      E.cloud(g, 520, 70, 1);
      el('rect', { x: 0, y: 250, width: 800, height: 70, fill: '#d9cdb8' }, g);
      for (let i = 0; i < 20; i++) el('rect', { x: i * 42, y: 236, width: 10, height: 84, rx: 3, fill: '#c2b29a' }, g);
      ground(g, 312, '#bcd3a4');
      // الزحليقة
      const s = el('g', {}, g);
      el('rect', { x: 196, y: 214, width: 8, height: 168, fill: '#7f8fa6' }, s);
      el('rect', { x: 236, y: 214, width: 8, height: 168, fill: '#7f8fa6' }, s);
      for (let i = 0; i < 6; i++) el('rect', { x: 200, y: 236 + i * 26, width: 40, height: 5, fill: '#93a3b8' }, s);
      el('rect', { x: 150, y: 208, width: 96, height: 12, rx: 4, fill: '#8d9db3' }, s);
      el('path', { d: 'M160 214 Q120 220 100 290 Q84 350 30 366 L30 380 Q96 366 112 300 Q130 232 168 226 Z', fill: '#a9b9cc' }, s);
      el('path', { d: 'M280 392 L340 392', stroke: '#fff', 'stroke-width': 5, opacity: 0.8 }, g);
      return { c: makeKid(svg, BOY3), hero: makeKid(svg, HERO), d: makeKid(svg, BOY4) };
    },
    update(t, R) {
      const cw = walk(t, 0.6, 1.6, 1.8, 20);
      const climbing = t > 1.6 && t < 3.0;
      pose(R.c, {
        x: kf(t, [[0.6, 280], [1.6, 220]], ease.linear), y: kf(t, [[1.6, 380 + cw.bob], [3.0, 226]], ease.linear), flip: -1,
        opacity: kf(t, [[2.9, 1], [3.2, 0]]), legL: cw.l + (climbing ? osc(t, 1.6, 3, 2, 18) : 0), legR: cw.r - (climbing ? osc(t, 1.6, 3, 2, 18) : 0),
        armL: climbing ? 160 + osc(t, 1.6, 3, 2, 12) : 0, armR: climbing ? -160 - osc(t, 1.6, 3, 2, 12) : 0,
        look: [2, -1], expr: 'smile',
      });
      const dw = walk(t, 3.0, 4.6, 1.9, 22);
      const dTurn = t >= 13.3;
      const dw2 = walk(t, 15.0, 16.4, 1.8, 20);
      pose(R.d, {
        x: kf(t, [[3.0, 880], [4.6, 300], [15.0, 300], [16.4, 580]], ease.linear), y: 380 + dw.bob + dw2.bob,
        flip: dTurn ? 1 : -1, legL: dw.l + dw2.l, legR: dw.r + dw2.r,
        look: dTurn ? [3, 0] : [3, -1], head: dTurn ? 0 : -4,
        armR: kf(t, [[14.2, 0], [14.6, -40], [15.2, -40], [15.6, 0]]),
        expr: step(t, [[0, 'neutral'], [13.4, 'worried'], [14.2, 'talk'], [15.0, 'smile']]), blink: blinkAt(t, 2),
      });
      const fist = kf(t, [[5.0, 0], [5.6, 1], [11.6, 1], [12.3, 0]]);
      const hw = walk(t, 15.2, 16.4, 1.8, 20);
      pose(R.hero, {
        x: kf(t, [[2.8, 430], [3.3, 412], [3.9, 420], [15.2, 420], [16.4, 300]], ease.linear), y: 380 + hw.bob, flip: -1,
        rot: kf(t, [[3.8, 0], [4.2, -6], [4.8, 0], [6.2, 0], [6.8, 6], [11.2, 6], [11.8, 0]]) + osc(t, 6.8, 11, 0.8, 1.5),
        legR: osc(t, 0.2, 2.8, 2.2, 7) + hw.r, legL: hw.l,
        armL: kf(t, [[5.0, 0], [5.6, 14], [11.6, 14], [12.2, 0]]),
        armR: kf(t, [[5.0, 0], [5.6, -14], [11.6, -14], [12.1, -14], [12.6, -72], [13.6, -72], [14.2, -6]]),
        lenR: kf(t, [[12.1, 1], [12.6, 0.92]]),
        fistL: fist, fistR: fist,
        look: look(t, [[0, 3, -1], [3.0, 3, -1], [3.4, -2, 0], [4.4, 3, 0]]),
        expr: step(t, [[0, 'neutral'], [4.5, 'angry'], [11.5, 'calm'], [12.3, 'talk'], [13.5, 'calm'], [15.0, 'smile']]),
        blink: blinkAt(t, 1),
      });
    },
    cues: [
      { t: 0.3, kind: 'think', text: 'أنتظر دوري في الزحليقة… أنا التالي!' },
      { t: 4.6, kind: 'think', text: 'تقدّم أمامي وأخذ مكاني!' },
      { t: 7.0, kind: 'say', text: 'كنت أنتظر هنا. هذا دوري!', final: true },
    ],
    resolutionCues: [
      { t: 11.4, kind: 'think', text: 'أفتح قبضتي وأتنفّس بهدوء…' },
      { t: 12.4, kind: 'say', text: 'لو سمحت، كنتُ أنتظر هنا. هذا دوري.' },
      { t: 14.2, kind: 'say', who: 'زميلي', text: 'آسف، لم أنتبه. تفضّل!' },
    ],
  };

  // =====================================================================
  // ٤) الخوف
  const fear = {
    duration: 11, keyT: 7.4, bodyMoment: [5.0, 8.4], pulses: [6.3, 7.3],
    build(svg, uid) {
      const g = el('g', {}, svg);
      sky(g, uid);
      E.cloud(g, 600, 60, 0.9);
      el('rect', { x: 430, y: 150, width: 260, height: 170, fill: '#e6dccd' }, g);
      el('path', { d: 'M420 152 L560 80 L700 152 Z', fill: '#b9a28a' }, g);
      el('rect', { x: 470, y: 190, width: 50, height: 46, fill: '#c3d7e4', stroke: '#fff', 'stroke-width': 4 }, g);
      el('rect', { x: 600, y: 190, width: 50, height: 46, fill: '#c3d7e4', stroke: '#fff', 'stroke-width': 4 }, g);
      ground(g, 318, '#c3d8ab');
      // الكلب (خلف البوابة)
      const dog = el('g', {}, svg);
      const dogIn = el('g', {}, dog);
      el('ellipse', { cx: 182, cy: 186, rx: 34, ry: 28, fill: '#a67b5b' }, dogIn);
      el('ellipse', { cx: 154, cy: 176, rx: 11, ry: 22, fill: '#7d5a41', transform: 'rotate(20 154 176)' }, dogIn);
      el('ellipse', { cx: 210, cy: 176, rx: 11, ry: 22, fill: '#7d5a41', transform: 'rotate(-20 210 176)' }, dogIn);
      el('ellipse', { cx: 182, cy: 200, rx: 20, ry: 14, fill: '#c9a385' }, dogIn);
      el('circle', { cx: 182, cy: 192, r: 6, fill: '#2b2020' }, dogIn);
      el('circle', { cx: 170, cy: 178, r: 4, fill: '#2b2020' }, dogIn);
      el('circle', { cx: 194, cy: 178, r: 4, fill: '#2b2020' }, dogIn);
      const dogMouth = el('ellipse', { cx: 182, cy: 208, rx: 8, ry: 1, fill: '#6b2a30' }, dogIn);
      // السور والبوابة
      const fence = el('g', {}, svg);
      for (let i = 0; i < 10; i++) if (i < 3 || i > 5) el('path', { d: `M${i * 38 - 6} 330 L${i * 38 - 6} 232 L${i * 38 + 10} 222 L${i * 38 + 26} 232 L${i * 38 + 26} 330 Z`, fill: '#d8c3a5' }, fence);
      el('rect', { x: 0, y: 252, width: 380, height: 10, fill: '#c4ad8d' }, fence);
      el('rect', { x: 0, y: 300, width: 380, height: 10, fill: '#c4ad8d' }, fence);
      el('path', { d: 'M106 334 L106 214 Q182 190 258 214 L258 334 Z', fill: '#b99572' }, fence);
      for (let i = 0; i < 5; i++) el('path', { d: `M${120 + i * 28} 216 L${120 + i * 28} 332`, stroke: '#a3805f', 'stroke-width': 3 }, fence);
      el('circle', { cx: 240, cy: 275, r: 5, fill: '#7b6a5a' }, fence);
      const bark = el('g', { fill: 'none', stroke: '#6b6b7a', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('path', { d: 'M232 172 q12 8 0 20 M246 164 q18 14 0 34 M260 156 q24 20 0 48' }, bark);
      const ball = el('g', {}, svg);
      el('circle', { r: 16, fill: '#f2f2f2', stroke: '#9aa3b2', 'stroke-width': 2 }, ball);
      el('path', { d: 'M-16 0 Q0 -8 16 0 M0 -16 Q8 0 0 16', stroke: '#e07b5a', 'stroke-width': 3, fill: 'none' }, ball);
      const hero = makeKid(svg, HERO);
      const pulse = el('g', { fill: 'none', stroke: '#fff', 'stroke-width': 4 }, hero.prop);
      const p1 = el('circle', { cx: 8, cy: -108, r: 10, opacity: 0 }, pulse);
      const p2 = el('circle', { cx: 8, cy: -108, r: 10, opacity: 0 }, pulse);
      return { dogIn, dogMouth, bark, ball, hero, p1, p2 };
    },
    update(t, R, ctx) {
      const bx = kf(t, [[0.5, 520], [3.0, 232]], ease.out);
      R.ball.setAttribute('transform', `translate(${bx},364) rotate(${((bx - 520) / 16) * 57.3})`);
      const pop = kf(t, [[3.6, 70], [3.85, 0]], ease.back);
      R.dogIn.setAttribute('transform', `translate(0,${pop})`);
      const barkOn = [[3.85, 4.15], [4.4, 4.7], [6.3, 6.6], [8.6, 8.9]].some(([a, b]) => t >= a && t <= b);
      R.dogMouth.setAttribute('ry', barkOn ? 9 : 1);
      R.bark.setAttribute('opacity', barkOn ? 1 : 0);
      const w1 = walk(t, 1.0, 3.4, 1.7, 20), w2 = walk(t, 4.2, 5.1, 2.2, 18);
      const jolt = Math.sin(prog(t, 3.85, 4.15, ease.linear) * Math.PI) * 10;
      const hp = {
        x: kf(t, [[1.0, 610], [3.4, 388], [4.2, 388], [5.1, 470]], ease.linear) + osc(t, 6, 11, 7, 1.3),
        y: 380 + w1.bob + w2.bob - jolt, flip: -1,
        legL: w1.l + w2.l, legR: w1.r + w2.r,
        rot: kf(t, [[3.9, 0], [4.3, -7], [11, -5]]),
        armL: kf(t, [[3.85, 0], [4.15, 34], [5.2, 34], [5.8, 8]]),
        armR: kf(t, [[3.85, 0], [4.15, -34], [5.3, -34], [5.9, 44]]),
        lenR: kf(t, [[5.3, 1], [5.9, 0.62]]),
        look: look(t, [[0, 3, 1], [3.8, 3, 1], [3.9, 3, -1]]),
        expr: step(t, [[0, 'neutral'], [3.85, 'fear']]), blink: t < 3.8 ? blinkAt(t) : 0,
      };
      pose(R.hero, hp);
      const pulse = (c, t0) => {
        const p = ctx && ctx.pulses ? prog(t, t0, t0 + 0.7, ease.out) : 0;
        c.setAttribute('r', 10 + 46 * p);
        c.setAttribute('opacity', p > 0 && p < 1 ? (1 - p) * 0.95 : 0);
      };
      pulse(R.p1, this.pulses[0]);
      pulse(R.p2, this.pulses[1]);
    },
    cues: [
      { t: 0.3, kind: 'think', text: 'تدحرجت كرتي نحو البوابة… سأُحضرها.' },
      { t: 3.85, kind: 'sfx', sfx: 'bark', who: 'نباح كلب', text: 'هاو! هاو!' },
      { t: 4.4, kind: 'sfx', sfx: 'bark', silent: true },
      { t: 6.3, kind: 'sfx', sfx: 'bark', silent: true },
      { t: 7.2, kind: 'say', text: 'قلبي يدق بسرعة. أريد أن أبتعد قليلًا.', final: true },
    ],
  };

  // =====================================================================
  // ٥) الاشمئزاز
  const disgust = {
    duration: 10, keyT: 7.4,
    build(svg, uid) {
      const g = el('g', {}, svg);
      el('rect', { width: 800, height: 450, fill: `url(#${uid}wall)` }, g);
      for (let i = 0; i < 16; i++) el('rect', { x: i * 52, y: 210, width: 50, height: 50, fill: '#e7eef0', stroke: '#d4dde0' }, g);
      el('rect', { x: 560, y: 60, width: 170, height: 120, rx: 8, fill: '#cfe3f1', stroke: '#fff', 'stroke-width': 8 }, g);
      el('rect', { x: 80, y: 90, width: 140, height: 12, fill: '#c9a983' }, g);
      el('rect', { x: 96, y: 60, width: 22, height: 30, rx: 4, fill: '#d6c6a8' }, g);
      el('rect', { x: 130, y: 54, width: 18, height: 36, rx: 4, fill: '#b9cbbf' }, g);
      ground(g, 330, '#cdb18e');
      const hero = makeKid(svg, HERO);
      E.table(svg, 270, 322, 400, 120);
      const box = el('g', {}, svg);
      const fruits = el('g', {}, box);
      el('circle', { cx: -26, cy: -38, r: 14, fill: '#e9a35e' }, fruits);
      el('circle', { cx: 26, cy: -38, r: 14, fill: '#b9d36b' }, fruits);
      el('circle', { cx: 0, cy: -42, r: 15, fill: '#e8cf6b' }, fruits);
      const mold = el('g', {}, fruits);
      [[-5, -47, 5], [4, -44, 4], [-1, -38, 3.5], [7, -50, 3]].forEach(([x, y, r]) => {
        el('circle', { cx: x, cy: y, r: r + 1.5, fill: '#a7b39a', opacity: 0.8 }, mold);
        el('circle', { cx: x, cy: y, r, fill: '#77866a' }, mold);
      });
      el('rect', { x: -52, y: -38, width: 104, height: 38, rx: 6, fill: '#a9cddc', stroke: '#86afc2', 'stroke-width': 2 }, box);
      const lid = el('rect', { x: -54, y: -46, width: 108, height: 9, rx: 4, fill: '#86afc2' }, box);
      const smell = el('g', { fill: 'none', stroke: '#8d9a7c', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      const lines = [0, 1, 2].map(() => el('path', { d: 'M0 0 q6 -8 0 -16 q-6 -8 0 -16' }, smell));
      return { hero, box, lid, fruits, smell, lines };
    },
    update(t, R) {
      const bx = kf(t, [[5.3, 455], [6.3, 548]]);
      R.box.setAttribute('transform', `translate(${bx},322)`);
      const lp = prog(t, 1.0, 2.2);
      const ldx = 118 * lp, ldy = -46 * Math.sin(Math.PI * lp) + 37 * lp;
      R.lid.setAttribute('transform', `translate(${ldx},${ldy}) rotate(${-18 * Math.sin(Math.PI * lp)})`);
      const vis = kf(t, [[3.4, 0], [4.0, 1], [8.5, 1], [9.5, 0.4]]);
      R.lines.forEach((p, i) => {
        const c = ((t * 0.9 + i * 0.33) % 1);
        p.setAttribute('transform', `translate(${bx - 22 + i * 22},${290 - c * 46})`);
        p.setAttribute('opacity', vis * Math.sin(c * Math.PI));
      });
      const hp = {
        x: 380, y: 400, flip: 1,
        rot: kf(t, [[2.6, 0], [3.4, 9], [5.0, 9], [5.6, 0], [6.6, -9]]),
        head: kf(t, [[6.0, 0], [6.6, -13]]),
        look: look(t, [[0, 2, 1], [2.6, 3, 2], [6.0, 3, 2], [6.5, -3, 0]]),
        expr: step(t, [[0, 'neutral'], [4.0, 'disgust']]), blink: blinkAt(t, 0.5),
        armL: kf(t, [[6.4, 0], [6.9, 12]]),
      };
      // اليد تفتح الغطاء ثم تدفع العلبة
      const lidX = bx + ldx - 20, lidY = 322 - 42 + ldy;
      let target;
      if (t < 2.6) target = [lidX, lidY];
      else if (t < 5.1) target = [bx - 40, 312];
      else target = [bx - 54, 304];
      const a = aim(hp, 'R', target[0], target[1]);
      const reach = kf(t, [[0.5, 0], [1.0, 1], [2.4, 1], [2.9, 0], [5.0, 0], [5.4, 1], [6.4, 1], [6.9, 0]]);
      hp.armR = a.ang * reach; hp.lenR = 1 + (a.len - 1) * reach;
      pose(R.hero, hp);
    },
    cues: [
      { t: 0.3, kind: 'think', text: 'حان وقت الطعام… سأفتح علبة الفاكهة.' },
      { t: 3.7, kind: 'think', text: 'ما هذه البقع على الحبّة؟ وما هذه الرائحة؟' },
      { t: 6.6, kind: 'say', text: 'آه، لا أريد أن آكلها!', final: true },
    ],
  };

  // =====================================================================
  // ٦) المفاجأة
  const surprise = {
    duration: 10, keyT: 6.6,
    build(svg, uid) {
      const g = el('g', {}, svg);
      el('rect', { width: 800, height: 450, fill: `url(#${uid}wall)` }, g);
      el('rect', { x: 70, y: 70, width: 160, height: 120, rx: 8, fill: '#cfe3f1', stroke: '#fff', 'stroke-width': 8 }, g);
      el('rect', { x: 560, y: 120, width: 180, height: 10, fill: '#b89a78' }, g);
      ['#c7b8d8', '#b6cfc0', '#e3cfa0', '#c9d4e4'].forEach((c, i) => el('rect', { x: 572 + i * 26, y: 70, width: 20, height: 50, rx: 3, fill: c }, g));
      ground(g, 330, '#c9b08f');
      const hero = makeKid(svg, HERO);
      E.table(svg, 250, 322, 400, 120);
      const box = el('g', { transform: 'translate(480,322)' }, svg);
      const pencils = el('g', {}, box);
      ['#d48a7a', '#7fa6c9', '#9cc58f', '#e6c66a'].forEach((c, i) => el('path', { d: `M${-40 + i * 22} -24 l0 -8 l5 -6 l5 6 l0 8 Z`, fill: c }, pencils));
      el('rect', { x: -62, y: -26, width: 124, height: 26, rx: 5, fill: '#8fa9c4' }, box);
      const lid = el('rect', { x: -64, y: -33, width: 128, height: 8, rx: 4, fill: '#7b95b2' }, box);
      const bf = el('g', {}, svg);
      const wings = el('g', {}, bf);
      el('path', { d: 'M0 0 L-34 -26 L-30 8 Z', fill: '#f4c6d6', stroke: '#d9a2b6', 'stroke-width': 1.5 }, wings);
      el('path', { d: 'M0 0 L34 -26 L30 8 Z', fill: '#bfe0f2', stroke: '#93bfd8', 'stroke-width': 1.5 }, wings);
      el('path', { d: 'M0 0 L-22 20 L-6 4 Z M0 0 L22 20 L6 4 Z', fill: '#f6e4a8', stroke: '#d8c27e', 'stroke-width': 1 }, wings);
      el('path', { d: 'M0 -10 L0 14', stroke: '#6b5b6b', 'stroke-width': 3, 'stroke-linecap': 'round' }, bf);
      el('path', { d: 'M0 -10 q-4 -10 -9 -12 M0 -10 q4 -10 9 -12', stroke: '#6b5b6b', 'stroke-width': 1.5, fill: 'none' }, bf);
      return { hero, lid, bf, wings, pencils };
    },
    update(t, R) {
      const lp = prog(t, 1.6, 2.5);
      const ldx = 150 * lp, ldy = -50 * Math.sin(Math.PI * lp) + 25 * lp;
      R.lid.setAttribute('transform', `translate(${ldx},${ldy}) rotate(${-15 * Math.sin(Math.PI * lp)})`);
      R.pencils.setAttribute('opacity', t > 2.0 ? 1 : 0);
      let bx, by, sc;
      if (t < 2.7) { bx = 470; by = 305; sc = 0.3; }
      else if (t < 3.3) { const p = prog(t, 2.7, 3.3, ease.out); bx = 470 + 70 * p; by = 305 - 135 * p; sc = 0.3 + 0.7 * p; }
      else { const u = t - 3.3; bx = 540 + 80 * Math.sin(u * 0.9); by = 170 + 26 * Math.sin(u * 1.7); sc = 1; }
      R.bf.setAttribute('opacity', t < 2.65 ? 0 : 1);
      R.bf.setAttribute('transform', `translate(${bx},${by}) scale(${sc * 1.7}) rotate(${Math.sin(t * 2) * 10})`);
      R.wings.setAttribute('transform', `scale(${0.35 + 0.65 * Math.abs(Math.cos(t * 8))},1)`);
      const hp = {
        x: 380, y: 400, flip: 1,
        rot: kf(t, [[2.75, 0], [3.05, -6]]),
        armL: kf(t, [[2.75, 0], [3.1, 42]]),
        expr: step(t, [[0, 'neutral'], [2.75, 'surprise']]),
        blink: t < 2.6 ? blinkAt(t, 0.7) : 0,
      };
      const dx = bx - 380, dy = by - 230;
      hp.look = t < 2.7 ? [2, 2] : [Math.max(-3.5, Math.min(3.5, dx / 40)), Math.max(-3.5, Math.min(3.5, dy / 30))];
      const tx = 480 + ldx - 30, ty = 322 - 29 + ldy;
      const a = aim(hp, 'R', tx, ty);
      const reach = kf(t, [[1.1, 0], [1.6, 1], [2.6, 1]]);
      hp.armR = t < 2.6 ? a.ang * reach : kf(t, [[2.6, a.ang], [3.0, -48]]);
      hp.lenR = t < 2.6 ? 1 + (a.len - 1) * reach : kf(t, [[2.6, a.len], [3.0, 0.9]]);
      pose(R.hero, hp);
    },
    cues: [
      { t: 0.3, kind: 'think', text: 'سأُخرج قلمًا لأكمل رسمتي…' },
      { t: 6.0, kind: 'say', text: 'كيف وصلت الفراشة إلى هنا؟!', final: true },
    ],
  };

  // =====================================================================
  // ٧) الإحباط
  const BLOCKS = ['#e6c9a8', '#b8cfe0', '#d9c2dc', '#c6dcb4', '#f0dca0'];
  const FALL = [[-36, -90], [56, 25], [16, 180], [98, 70], [-78, -45]];
  const frustration = {
    duration: 12.5, keyT: 11,
    build(svg, uid) {
      const g = el('g', {}, svg);
      el('rect', { width: 800, height: 450, fill: `url(#${uid}wall)` }, g);
      el('rect', { x: 540, y: 70, width: 170, height: 110, rx: 8, fill: '#cfe3f1', stroke: '#fff', 'stroke-width': 8 }, g);
      ground(g, 330, '#c9b08f');
      el('ellipse', { cx: 420, cy: 420, rx: 330, ry: 26, fill: '#b9a2c4', opacity: 0.35 }, g);
      const hero = makeKid(svg, HERO);
      E.table(svg, 320, 340, 320, 110, '#d8c3a5');
      const blocks = BLOCKS.map((c) => {
        const b = el('g', {}, svg);
        el('rect', { x: -17, y: -12, width: 34, height: 24, rx: 3, fill: c, stroke: '#00000022', 'stroke-width': 1.5 }, b);
        el('rect', { x: -7, y: -5, width: 14, height: 10, rx: 2, fill: '#ffffff55' }, b);
        return b;
      });
      const puff = el('g', { fill: 'none', stroke: '#9aa3b2', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
      el('path', { d: 'M0 0 q8 -4 16 0 M4 8 q8 -4 16 0' }, puff);
      return { hero, blocks, puff };
    },
    // كم سقط المكعّب i عند الزمن t (0 = في البرج، 1 = على الطاولة)
    fallen(t, i) {
      const falls = [2.3, 6.2, 9.1], rebuilds = [[3.4, 5.2], [7.0, 8.4]];
      let v = 0;
      for (let k = 0; k < 3; k++) {
        if (t >= falls[k]) v = prog(t, falls[k] + i * 0.05, falls[k] + 0.6, ease.in);
        if (k < 2 && t >= rebuilds[k][0]) {
          const [a, b] = rebuilds[k];
          const n = i === 4 ? 4 : i, d = (b - a) / 5;
          v = 1 - prog(t, a + n * d, a + (n + 1) * d);
        }
      }
      return v;
    },
    update(t, R) {
      const baseX = 455, baseY = 340;
      const wob = osc(t, 1.6, 2.3, 4, 3) + osc(t, 5.7, 6.2, 4, 3) + osc(t, 8.8, 9.1, 5, 3);
      const placeWin = [[0.3, 1.6], [4.8, 5.6], [7.9, 8.8]];
      const hp = { x: 400, y: 402, flip: 1 };
      let handTarget = null;
      R.blocks.forEach((b, i) => {
        const sx = baseX, sy = baseY - 12 - 24 * i;
        const wr = (wob * Math.PI) / 180;
        const rx = baseX + (sx - baseX) * Math.cos(wr) - (sy - baseY) * Math.sin(wr);
        const ry = baseY + (sx - baseX) * Math.sin(wr) + (sy - baseY) * Math.cos(wr);
        let x = rx, y = ry, r = wob;
        const f = this.fallen(t, i);
        if (f > 0) {
          const fx = baseX + FALL[i][0], fy = baseY - 12;
          x = rx + (fx - rx) * Math.min(1, f * 1.1); y = ry + (fy - ry) * f; r = wob + FALL[i][1] * f;
        }
        if (i === 4) {
          for (const [a, bb] of placeWin) {
            if (t >= a && t <= bb) {
              const p = prog(t, a, bb);
              const hx = 432, hy = 190;
              x = hx + (sx - hx) * p; y = hy + (sy - hy) * p; r = 0;
              handTarget = [x - 4, y + 8];
            }
          }
          if (t < 0.3) { x = 432; y = 190; handTarget = [x - 4, y + 8]; }
        } else {
          for (const [a, bb] of [[3.4, 5.2], [7.0, 8.4]]) {
            const d = (bb - a) / 5;
            if (t >= a + i * d && t <= a + (i + 1) * d) handTarget = [x - 6, y + 6];
          }
        }
        b.setAttribute('transform', `translate(${x},${y}) rotate(${r})`);
      });
      hp.expr = step(t, [[0, 'calm'], [2.4, 'frustrated'], [3.3, 'neutral'], [6.3, 'frustrated'], [6.9, 'neutral'], [9.2, 'frustrated'], [9.8, 'sigh'], [11.0, 'frustrated']]);
      hp.headY = kf(t, [[9.8, 0], [10.2, -4], [10.8, 5]]);
      hp.head = kf(t, [[9.8, 0], [10.8, 6]]);
      hp.rot = kf(t, [[9.8, 0], [10.2, -3], [10.9, 4]]);
      hp.look = t > 9.6 ? [0, 3] : [3, -1];
      hp.blink = t > 9.8 && t < 10.6 ? 0.6 : blinkAt(t, 0.3);
      const rest = { ang: -8, len: 1 };
      const a = handTarget ? aim(hp, 'R', handTarget[0], handTarget[1]) : rest;
      hp.armR = a.ang; hp.lenR = a.len;
      hp.armL = kf(t, [[2.3, 0], [2.6, 24], [3.2, 0], [6.2, 0], [6.5, 24], [7.0, 0], [9.1, 0], [9.4, 26], [9.9, 0]]);
      pose(R.hero, hp);
      const puffO = kf(t, [[10.0, 0], [10.2, 1], [10.9, 0]]);
      R.puff.setAttribute('opacity', puffO);
      R.puff.setAttribute('transform', `translate(${352 - (t - 10) * 18},${247})`);
    },
    cues: [
      { t: 0.2, kind: 'think', text: 'بقي مكعّب واحد فقط…' },
      { t: 2.35, kind: 'sfx', sfx: 'clatter', silent: true },
      { t: 3.3, kind: 'think', text: 'سأحاول مرة ثانية.' },
      { t: 6.25, kind: 'sfx', sfx: 'clatter', silent: true },
      { t: 6.9, kind: 'think', text: 'وثالثة…' },
      { t: 9.15, kind: 'sfx', sfx: 'clatter', silent: true },
      { t: 10.0, kind: 'sfx', sfx: 'sigh', who: 'تنهيدة', text: 'هممم…' },
      { t: 10.6, kind: 'say', text: 'كلّما اقتربت من إنهائه سقط من جديد!', final: true },
    ],
  };

  // =====================================================================
  // ٨) الغيرة
  const jealousy = {
    duration: 12.5, keyT: 9.2,
    build(svg, uid) {
      const g = el('g', {}, svg);
      sky(g, uid);
      E.cloud(g, 300, 64, 1);
      el('rect', { x: 0, y: 160, width: 800, height: 150, fill: '#e5d9c8' }, g);
      for (let i = 0; i < 6; i++) el('rect', { x: 460 + i * 56, y: 186, width: 40, height: 44, rx: 5, fill: '#c3d7e4', stroke: '#fff', 'stroke-width': 3 }, g);
      ground(g, 308, '#d6cebf');
      E.tree(g, 740, 316, 0.9);
      const friend = makeKid(svg, GIRL1);
      const newGirl = makeKid(svg, GIRL2);
      E.table(svg, 90, 330, 330, 110, '#d8c3a5');
      const paper = el('g', {}, svg);
      el('path', { d: 'M196 332 L316 332 L304 316 L208 316 Z', fill: '#fbfaf6', stroke: '#d8d0c0' }, paper);
      el('path', { d: 'M222 326 q14 -10 28 0 t28 0', stroke: '#d48a7a', 'stroke-width': 2.5, fill: 'none' }, paper);
      el('circle', { cx: 290, cy: 322, r: 4, fill: '#e6c66a' }, paper);
      const hero = makeKid(svg, HERO);
      return { friend, newGirl, hero };
    },
    update(t, R) {
      const laughing = [[1.0, 2.3], [4.0, 5.6], [8.2, 9.8]].some(([a, b]) => t >= a && t <= b);
      const bounce = laughing ? Math.abs(Math.sin(t * 9)) * 3 : 0;
      const lean = kf(t, [[0, 2], [4.0, 6], [6, 3], [8.2, 6], [10, 3]]);
      const draw = (k, x, flip, side, ph) => {
        const p = { x, y: 398, flip, rot: lean, headY: -bounce, expr: laughing ? 'laugh' : 'smile', look: [3, laughing ? 0 : 2], blink: blinkAt(t, ph) };
        const tgt = aim(p, side, 256 + osc(t, 0, 12.5, 0.8, 18, ph), 322);
        if (side === 'R') { p.armR = tgt.ang; p.lenR = tgt.len; } else { p.armL = tgt.ang; p.lenL = tgt.len; }
        pose(k, p);
      };
      draw(R.friend, 190, 1, 'R', 0);
      draw(R.newGirl, 318, -1, 'R', 1.5);
      const w1 = walk(t, 0, 3.0, 1.6, 20), w2 = walk(t, 3.6, 4.2, 1.4, 14), w3 = walk(t, 5.2, 5.9, 1.4, 12);
      pose(R.hero, {
        x: kf(t, [[0, 880], [3.0, 565], [3.6, 565], [4.2, 528], [5.2, 528], [5.9, 552]], ease.linear),
        y: 380 + w1.bob + w2.bob + w3.bob, flip: -1,
        legL: w1.l + w2.l + w3.l, legR: w1.r + w2.r + w3.r,
        armL: kf(t, [[3.0, 0], [3.6, -34]]) + osc(t, 4.8, 12.5, 0.9, 6), lenL: kf(t, [[3.0, 1], [3.6, 0.8]]),
        armR: kf(t, [[3.0, 0], [3.6, 34]]) - osc(t, 4.8, 12.5, 0.9, 6), lenR: kf(t, [[3.0, 1], [3.6, 0.8]]),
        rot: kf(t, [[5.2, 0], [5.9, -3]]),
        head: kf(t, [[7.0, 0], [7.8, 7]]),
        look: look(t, [[0, 0, 0], [2.8, 3, 0], [6.5, 3, 0], [7.8, 3, 2]]),
        expr: step(t, [[0, 'neutral'], [3.1, 'worried']]), blink: blinkAt(t, 2.1),
      });
    },
    cues: [
      { t: 0.3, kind: 'think', text: 'إنها الفسحة! أين صديقتي؟' },
      { t: 3.5, kind: 'think', text: 'إنها تضحك مع الزميلة الجديدة… وترسمان معًا.' },
      { t: 7.3, kind: 'say', text: 'أحبّ أن أرسم معها أنا أيضًا. هل ما زالت تحب اللعب معي؟', final: true },
    ],
  };

  // =====================================================================
  // ٩) الخجل
  const shyness = {
    duration: 11.5, keyT: 8.4,
    build(svg, uid) {
      E.classroom(svg, uid);
      const kids = [
        [BOY2, 92, 1], [GIRL3, 200, 1], [GIRL2, 600, -1], [BOY4, 708, -1],
      ].map(([o, x, f]) => {
        const k = makeKid(svg, o);
        k._x = x; k._f = f;
        return k;
      });
      kids.forEach((k) => E.table(svg, k._x - 52, 352, 104, 100, '#d8c3a5'));
      const hero = makeKid(svg, HERO);
      const paper = el('g', {}, hero.prop);
      el('rect', { x: -36, y: -130, width: 72, height: 52, rx: 3, fill: '#fbfaf6', stroke: '#d8d0c0', 'stroke-width': 2 }, paper);
      el('circle', { cx: 20, cy: -118, r: 7, fill: '#efcf6b' }, paper);
      el('path', { d: 'M-24 -86 L-24 -104 L-12 -114 L0 -104 L0 -86 Z', fill: '#d9a48a' }, paper);
      el('path', { d: 'M4 -86 q12 -14 24 0', fill: '#9cc58f' }, paper);
      return { kids, hero, paper };
    },
    update(t, R) {
      R.kids.forEach((k, i) => {
        const t0 = 1.3 + i * 0.3;
        const turned = prog(t, t0, t0 + 0.5);
        const away = [[-3, 2], [-2, 2], [3, 1], [2, 2]][i];
        const to = k._f === 1 ? [3, -0.5] : [3, -0.5];
        pose(k, {
          x: k._x, y: 412, s: 0.82, flip: k._f,
          head: (1 - turned) * (i % 2 ? 8 : -8),
          look: [away[0] + (to[0] - away[0]) * turned, away[1] + (to[1] - away[1]) * turned],
          expr: 'neutral', blink: blinkAt(t, i * 0.9),
        });
      });
      const py = kf(t, [[3.2, 0], [5.2, 14]]);
      R.paper.setAttribute('transform', `translate(0,${py})`);
      const hp = {
        x: 400, y: 392, s: 1.05, flip: 1,
        rot: osc(t, 4, 11.5, 0.5, 2),
        armL: 12, armR: -12, lenL: 0.83 + py / 52, lenR: 0.83 + py / 52,
        legR: osc(t, 5.5, 11.5, 0.7, 5),
        headY: kf(t, [[3.4, 0], [5.4, 6]]), head: kf(t, [[3.4, 0], [5.4, -4]]),
        look: look(t, [[0, 0, 0], [1.4, -2, 0], [2.2, 2, 0], [3.0, -3, 0], [4.2, 0, 3]]),
        expr: step(t, [[0, 'smile'], [2.3, 'talk'], [3.1, 'shy']]),
        blush: kf(t, [[3.0, 0], [5.6, 1]]), blink: blinkAt(t, 0.2),
      };
      pose(R.hero, hp);
    },
    cues: [
      { t: 0.3, kind: 'think', text: 'جاء دوري لأعرض رسمتي أمام الصف.' },
      { t: 2.4, kind: 'say', small: true, text: 'هذه… هذه رسمتي…' },
      { t: 6.4, kind: 'say', text: 'تدرّبت على كلامي، لكنّ الجميع ينظر إليّ الآن.', final: true },
    ],
  };

  // =====================================================================
  // ١٠) الفخر
  const pride = {
    duration: 10.5, keyT: 8.6,
    build(svg, uid) {
      const g = el('g', {}, svg);
      el('rect', { width: 800, height: 450, fill: `url(#${uid}wall)` }, g);
      el('rect', { x: 110, y: 120, width: 150, height: 10, fill: '#b89a78' }, g);
      [140, 190, 240].forEach((x) => el('path', { d: `M${x} 130 q0 14 8 14`, stroke: '#8a7a6a', 'stroke-width': 4, fill: 'none' }, g));
      el('path', { d: 'M178 146 q-14 40 6 80 l36 0 q16 -40 2 -80 Z', fill: '#b6c4d6' }, g);
      el('rect', { x: 600, y: 90, width: 120, height: 210, rx: 6, fill: '#c9b08f' }, g);
      el('circle', { cx: 700, cy: 200, r: 6, fill: '#8a7a6a' }, g);
      ground(g, 330, '#cdb18e');
      el('rect', { x: 0, y: 326, width: 800, height: 6, fill: '#b9996f' }, g);
      const stool = el('g', {}, svg);
      el('rect', { x: 456, y: 332, width: 80, height: 12, rx: 4, fill: '#a5876a' }, stool);
      el('rect', { x: 464, y: 342, width: 10, height: 42, fill: '#8f7358' }, stool);
      el('rect', { x: 518, y: 342, width: 10, height: 42, fill: '#8f7358' }, stool);
      const hero = makeKid(svg, HERO);
      const laces = el('g', { stroke: '#fff', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, hero.legR);
      el('path', { d: 'M8 -6 q6 -8 12 0 M10 -6 q2 6 8 6' }, laces);
      const bow = el('g', { stroke: '#fff', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }, hero.legR);
      el('path', { d: 'M0 0 q-10 -10 -12 0 q2 6 12 0 q10 -10 12 0 q-2 6 -12 0 M0 0 l-4 8 M0 0 l5 8' }, bow);
      return { hero, laces, bow };
    },
    update(t, R) {
      R.laces.setAttribute('opacity', t > 0.4 && t < 4.4 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 5)) : 0);
      const bs = kf(t, [[4.3, 0], [4.9, 1]], ease.back);
      R.bow.setAttribute('transform', `translate(14,-8) scale(${bs})`);
      R.bow.setAttribute('opacity', bs > 0.01 ? 1 : 0);
      const hp = {
        x: 420, y: 380, flip: 1,
        legR: kf(t, [[0, -70], [6.0, -70], [6.8, 0]]),
        rot: kf(t, [[0, 46], [5.7, 46], [6.6, -4]]),
        head: kf(t, [[5.8, 8], [6.6, -6]]), headY: kf(t, [[6.0, 2], [6.6, -2]]),
        look: look(t, [[0, 1, 3], [5.8, 1, 3], [6.5, 0, -1]]),
        expr: step(t, [[0, 'calm'], [4.9, 'smile'], [6.5, 'proud']]),
        blink: t > 6.6 ? blinkAt(t, 0.9) : 0,
      };
      // اليدان عند الحذاء أثناء الربط
      const shoeX = 494 + osc(t, 0.4, 4.4, 1.6, 6), shoeY = 326;
      const aR = aim(hp, 'R', shoeX, shoeY + osc(t, 0.4, 4.4, 1.6, 4, 1));
      const aL = aim(hp, 'L', shoeX - 8, shoeY - osc(t, 0.4, 4.4, 1.6, 4));
      const tie = kf(t, [[5.4, 1], [6.2, 0]]);
      hp.armR = aR.ang * tie + -26 * (1 - tie); hp.lenR = aR.len * tie + 0.75 * (1 - tie);
      hp.armL = aL.ang * tie + 26 * (1 - tie); hp.lenL = Math.min(1.25, aL.len) * tie + 0.75 * (1 - tie);
      pose(R.hero, hp);
    },
    cues: [
      { t: 0.3, kind: 'think', text: 'تدرّبتُ أيامًا على ربط حذائي…' },
      { t: 2.4, kind: 'think', text: 'الطرف حول الطرف… ثم أشدّ…' },
      { t: 7.0, kind: 'say', text: 'تدرّبت كثيرًا، واليوم فعلتُها بنفسي!', final: true },
    ],
  };

  // =====================================================================
  // بيانات الجولات: الشعور، اللون، الخيارات، التلميحات، الشرح
  const MEMORIES = [
    {
      id: 'joy', name: 'الفرح', color: '#FFD23F', scene: joy, title: 'ذكرى عودة الصديق',
      options: ['الفرح', 'الحزن', 'الخوف'],
      hints: {
        'الحزن': 'انظر إلى وجهي وأنا أركض نحو صديقي. هل كنتُ أبكي، أم أبتسم وألوّح له؟',
        'الخوف': 'هل ابتعدتُ عن صديقي؟ لاحظ أنني ركضتُ نحوه وقلت: «أخيرًا سنلعب معًا من جديد!»',
      },
      explain: 'ركضتُ نحو صديقي وابتسمت ولوّحت له لأننا سنلعب معًا من جديد بعد غيابه، فشعرتُ بالفرح.',
    },
    {
      id: 'sadness', name: 'الحزن', color: '#3D7BF7', scene: sadness, title: 'ذكرى وداع الصديق',
      options: ['الحزن', 'الغضب', 'الفرح'],
      hints: {
        'الغضب': 'هل شددتُ قبضتي أو رفعتُ صوتي؟ لاحظ كيف مرّرتُ إصبعي على رسمتنا بهدوء.',
        'الفرح': 'استمع إلى آخر ما قلتُه: «سأشتاق إلى جلوسنا معًا». بماذا يشعر من يودّع صديقه؟',
      },
      explain: 'صديقي انتقل بعيدًا، فمرّرتُ إصبعي على رسمتنا لأنني سأشتاق إليه، وشعرتُ بالحزن.',
    },
    {
      id: 'anger', name: 'الغضب', color: '#E8392E', scene: anger, title: 'ذكرى الدور في الزحليقة',
      options: ['الغضب', 'الخوف', 'الحزن'],
      hints: {
        'الخوف': 'هل تراجعتُ إلى الخلف؟ لاحظ قبضتيّ المشدودتين وصوتي وأنا أقول: «هذا دوري!»',
        'الحزن': 'انظر إلى حاجبيّ وقبضتيّ بعد أن أخذ مكاني. ماذا قلتُ له؟',
      },
      explain: 'انتظرتُ طويلًا ثم أخذ زميلي دوري، فشددتُ قبضتي وقلت «هذا دوري!» لأنني غضبت.',
      regulate: {
        q: 'غضبتُ عندما أخذ زميلي دوري. ماذا أستطيع أن أفعل؟',
        good: 'أقول له بهدوء إنني أنتظر دوري',
        bad: 'أدفعه لأستعيد مكاني',
        badReply: 'من حقّي أن أغضب. الدفع يؤذي زميلي. كيف أطلب دوري بالكلام؟',
        goodReply: 'سأفتح قبضتي وأطلب دوري بالكلام.',
      },
    },
    {
      id: 'fear', name: 'الخوف', color: '#5A2CA0', scene: fear, title: 'ذكرى الكلب خلف البوابة',
      options: ['الخوف', 'المفاجأة', 'الغضب'],
      hints: {
        'المفاجأة': 'قد أتفاجأ بالنباح في البداية! لكن لاحظ أنني تراجعتُ وقلت: «أريد أن أبتعد قليلًا». أيّ شعور يجعلني أبتعد؟',
        'الغضب': 'هل اقتربتُ من الكلب أو صرخت؟ لاحظ يدي على صدري، وقولي إن قلبي يدق بسرعة.',
      },
      explain: 'نبح الكلب فجأة فتراجعتُ خطوة وأردت الابتعاد، فقد شعرتُ بالخوف.',
      body: {
        q: 'ماذا لاحظتُ في جسمي؟',
        options: ['قلبي يدق بسرعة، فوضعتُ يدي على صدري', 'شعرتُ بالنعاس وتثاءبت', 'ضحكتُ وقفزتُ عاليًا'],
        hint: 'شاهد يدي بعد النباح… أين وضعتُها؟ وماذا قلتُ عن قلبي؟',
        reply: 'صحيح! دقّ قلبي بسرعة فوضعت يدي على صدري. قد يشعر طفل آخر بالخوف بطريقة مختلفة، كأن ترتجف يداه.',
      },
    },
    {
      id: 'disgust', name: 'الاشمئزاز', color: '#34B84A', scene: disgust, title: 'ذكرى علبة الفاكهة',
      options: ['الاشمئزاز', 'الحزن', 'الخوف'],
      hints: {
        'الحزن': 'انظر إلى أنفي حين شممتُ الرائحة. وماذا فعلتُ بالعلبة؟',
        'الخوف': 'هل خفتُ من الفاكهة؟ لاحظ أنني جعّدتُ أنفي وقلت «لا أريد أن آكلها!» بسبب العفن والرائحة.',
      },
      explain: 'رأيتُ العفن وشممت رائحة مزعجة، فجعّدت أنفي وأبعدت العلبة لأنني شعرت بالاشمئزاز.',
    },
    {
      id: 'surprise', name: 'المفاجأة', color: '#3EC6F2', scene: surprise, title: 'ذكرى الفراشة الورقية',
      options: ['المفاجأة', 'الخوف', 'الفرح'],
      hints: {
        'الخوف': 'هل ابتعدتُ عن الفراشة؟ لاحظ أنني توقّفت لحظة واتّسعت عيناي وسألت: «كيف وصلت الفراشة إلى هنا؟!»',
        'الفرح': 'قد أفرح بالفراشة بعد قليل! لكن ماذا يقول سؤالي «كيف وصلت إلى هنا؟!» عن شيء لم أتوقّعه أبدًا؟',
      },
      explain: 'لم أتوقّع أن تقفز فراشة من علبة أقلامي، فتوقّفت واتّسعت عيناي لأنني تفاجأت.',
    },
    {
      id: 'frustration', name: 'الإحباط', color: '#FF7A1A', scene: frustration, title: 'ذكرى برج المكعّبات',
      options: ['الإحباط', 'الغضب', 'الحزن'],
      hints: {
        'الغضب': 'لاحظ ما قلتُه بعد أن سقط البرج للمرة الثالثة، وكيف تنهّدت. هل غضبتُ من أحد، أم تعبتُ من المحاولة دون نجاح؟',
        'الحزن': 'لاحظ ما قلتُه بعد أن سقط البرج للمرة الثالثة: «كلّما اقتربت من إنهائه سقط من جديد!» بماذا نشعر حين نحاول كثيرًا ولا ننجح؟',
      },
      explain: 'حاولتُ ثلاث مرات وكلّما اقتربت سقط البرج، فتنهّدت لأنني شعرت بالإحباط.',
    },
    {
      id: 'jealousy', name: 'الغيرة', color: '#14B5A0', scene: jealousy, title: 'ذكرى طاولة الرسم',
      options: ['الغيرة', 'الحزن', 'الغضب'],
      hints: {
        'الحزن': 'قد أحزن قليلًا أيضًا! لكن استمع إلى سؤالي: «هل ما زالت تحب اللعب معي؟» بماذا نشعر حين نخاف أن يأخذ أحدٌ مكاننا عند صديق؟',
        'الغضب': 'هل صرختُ أو شددتُ قبضتي؟ لاحظ أنني تردّدت عند الطاولة وتمنّيت أن أرسم معها.',
      },
      explain: 'رأيتُ صديقتي ترسم مع غيري وتساءلت إن كانت ما زالت تحب اللعب معي، فشعرت بالغيرة.',
    },
    {
      id: 'shyness', name: 'الخجل', color: '#FF78B4', scene: shyness, title: 'ذكرى عرض الرسمة',
      options: ['الخجل', 'الخوف', 'الفخر'],
      hints: {
        'الخوف': 'قد يشبه شعوري الخوف قليلًا! لكن لا شيء يؤذيني هنا. لاحظ حرارة خدّيّ وصوتي المنخفض حين نظر إليّ الجميع.',
        'الفخر': 'هل رفعتُ رأسي وتكلّمت بصوت عالٍ؟ لاحظ أنني خفضتُ صوتي وقلت: «الجميع ينظر إليّ الآن».',
      },
      explain: 'شعرتُ بحرارة في خدّي وخفضتُ صوتي لأن الجميع كان ينظر إليّ، فشعرت بالخجل.',
    },
    {
      id: 'pride', name: 'الفخر', color: '#F29E0C', scene: pride, title: 'ذكرى ربط الحذاء',
      options: ['الفخر', 'الفرح', 'المفاجأة'],
      hints: {
        'الفرح': 'قد أفرح أيضًا! استمع إلى كلامي عن التدريب. ما الشعور الذي يصف اعتزازي بما أنجزت؟',
        'المفاجأة': 'هل حدث شيء لم أتوقّعه؟ استمع: «تدرّبت كثيرًا، واليوم فعلتُها بنفسي!»',
      },
      explain: 'تدرّبتُ أيامًا حتى ربطتُ حذائي بنفسي، فرفعتُ رأسي مبتسمة لأنني فخورة بما أنجزت.',
    },
  ];
  MEMORIES.forEach((m) => { m.scene.title = m.title; });

  // موضع الإجابة الصحيحة في كل جولة (يتبدّل ولا يتكرّر مرتين متتاليتين)
  const CORRECT_POS = [1, 2, 0, 2, 0, 1, 2, 1, 0, 2];

  window.MEMORIES = MEMORIES;
  window.CORRECT_POS = CORRECT_POS;
})();
