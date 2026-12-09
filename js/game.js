/* منطق اللعبة: الجولات، الأسئلة، تلوين الكرة، الرف، والمشهد الختامي */
(function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  const SPEED = Math.max(0.25, Number(params.get('speed')) || 1);
  document.documentElement.style.setProperty('--spd', SPEED);

  const $ = (id) => document.getElementById(id);
  const M = window.MEMORIES;
  const POS = window.CORRECT_POS;
  const A = window.Audio2;
  const AR = (n) => n.toLocaleString('ar-EG');

  const stage = $('stage'), room = $('room'), orb = $('orb'), sub = $('subtitle');
  const panel = $('panel'), optionsEl = $('options'), bubble = $('bubble');

  // مواضع الكرة (مركز وقطر بإحداثيات المسرح 1600×900)
  const ORB_D = 1840;
  const IDLE = { x: 800, y: 470, d: 290 };
  const FULL = { x: 800, y: 450, d: ORB_D };
  const MID = { x: 800, y: 395, d: 560 };
  const REG = { x: 800, y: 300, d: 420 };
  const slotPos = (i) => ({ x: 1460 - i * (1320 / 9), y: 150 });
  // قوس لطيف: تباعد أفقي ثابت، والكرات الوسطى أعلى قليلًا
  const arcPos = (i) => ({ x: 1460 - i * (1320 / 9), y: 395 - 95 * Math.sin((Math.PI * i) / 9) });

  const S = { round: 0, phase: 'idle', done: [], explore: null };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms / SPEED));

  // ---------- ملاءمة المسرح للشاشة ----------
  function fit() {
    const s = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.transform = `scale(${s}) translate(-50%, -50%)`;
  }
  addEventListener('resize', fit);
  // احتياط للمتصفحات القديمة: لا نسمح بتمرير المسرح أبدًا
  [stage, $('viewport')].forEach((el) => el.addEventListener('scroll', () => { el.scrollTop = 0; el.scrollLeft = 0; }));
  fit();

  // ---------- تحريك الكرة ----------
  let orbAt = IDLE;
  const orbTf = (p) => `translate(${p.x - ORB_D / 2}px, ${p.y - ORB_D / 2}px) scale(${p.d / ORB_D})`;
  function placeOrb(p) { orbAt = p; orb.style.transform = orbTf(p); }
  async function moveOrb(p, ms, easing) {
    const from = orbTf(orbAt), to = orbTf(p);
    orbAt = p;
    const an = orb.animate([{ transform: from }, { transform: to }], { duration: ms / SPEED, easing: easing || 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
    try { await an.finished; } catch (e) { /* أُلغيت */ }
    orb.style.transform = to;
    an.cancel();
  }
  placeOrb(IDLE);

  // ---------- المشغّل والترجمة ----------
  const player = new window.Engine.Player($('orbScene'), {
    speedFn: () => SPEED,
    onCue: (c) => {
      if (c.sfx) A.sfx(c.sfx);
      if (c.silent) return;
      showSub(c);
      if (c.kind !== 'sfx') A.speak(c.text, { interrupt: false });
    },
    waitSpeech: () => (SPEED > 1 ? Promise.resolve() : A.waitSpeech(7000)),
  });

  function showSub(c) {
    sub.className = 'sub ' + (c.kind || 'say') + (c.small ? ' small' : '') + (c.final ? ' final' : '');
    sub.innerHTML = '';
    const who = document.createElement('span');
    who.className = 'who';
    who.textContent = c.kind === 'think' ? '💭 أفكاري' : c.kind === 'sfx' ? '🔊 ' + (c.who || '') : (c.who || 'أنا');
    const txt = document.createElement('span');
    txt.className = 'txt';
    txt.textContent = c.kind === 'think' ? c.text : '«' + c.text + '»';
    sub.append(who, txt);
    sub.hidden = false;
  }
  const hideSub = () => { sub.hidden = true; };

  // ---------- اللوحة ----------
  function openPanel(q, recall) {
    $('panelQ').textContent = q;
    $('panelRecall').textContent = recall || '';
    bubble.hidden = true;
    optionsEl.innerHTML = '';
    $('btnContinue').hidden = true;
    $('btnRewatch').hidden = false;
    panel.hidden = false;
    hideSub();
  }
  const closePanel = () => { panel.hidden = true; };
  function say(text, good) {
    $('bubbleText').textContent = text;
    bubble.className = good ? 'good' : '';
    bubble.hidden = false;
    // إعادة تشغيل حركة الظهور
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
    return A.speak(text);
  }
  function addOption(label, onPick, cls) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt' + (cls ? ' ' + cls : '');
    b.textContent = label;
    b.dataset.name = label;
    b.addEventListener('click', () => onPick(b));
    optionsEl.appendChild(b);
    return b;
  }
  function focusFirst() { const b = optionsEl.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  function waitContinue(label) {
    const btn = $('btnContinue');
    btn.textContent = label;
    btn.hidden = false;
    btn.focus({ preventScroll: true });
    return new Promise((res) => {
      const h = () => { btn.removeEventListener('click', h); btn.hidden = true; res(); };
      btn.addEventListener('click', h);
    });
  }

  // ---------- التقدّم ----------
  function updateProgress() {
    $('progress').textContent = S.round < M.length ? `الذكرى ${AR(S.round + 1)} من ${AR(M.length)}` : `${AR(M.length)} ذكريات أساسية`;
  }

  // ---------- الرف ----------
  const slots = [];
  for (let i = 0; i < M.length; i++) {
    const s = document.createElement('div');
    s.className = 'slot';
    const p = slotPos(i);
    s.style.left = p.x + 'px'; s.style.top = p.y + 'px';
    $('shelf').appendChild(s);
    slots.push(s);
  }
  function makeMiniOrb(m, cls, tag) {
    const o = document.createElement(tag || 'div');
    o.className = cls;
    o.style.setProperty('--c', m.color);
    o.dataset.id = m.id;
    const mini = document.createElement('div'); mini.className = 'mini';
    window.Engine.snapshot(mini, m.scene, m.scene.keyT);
    mini.querySelector('svg').setAttribute('preserveAspectRatio', 'xMidYMid slice');
    const tint = document.createElement('div'); tint.className = 's-tint';
    const glass = document.createElement('div'); glass.className = 's-glass';
    const label = document.createElement('div'); label.className = 's-label'; label.textContent = m.name;
    o.append(mini, tint, glass, label);
    return o;
  }
  function addShelfOrb(i) {
    const o = makeMiniOrb(M[i], 'shelf-orb');
    const p = slotPos(i);
    o.style.left = p.x + 'px'; o.style.top = p.y + 'px';
    o.setAttribute('aria-label', 'ذكرى ' + M[i].name);
    $('shelf').appendChild(o);
    o.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 400 / SPEED, easing: 'ease-out' });
  }

  function sparkle(color, cx, cy, n) {
    const box = $('sparkles');
    for (let i = 0; i < (n || 22); i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      s.style.background = i % 3 ? color : '#fff';
      box.appendChild(s);
      const a = (i / (n || 22)) * Math.PI * 2, r = 260 + Math.random() * 120;
      s.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.3)`, opacity: 0 },
      ], { duration: (900 + Math.random() * 500) / SPEED, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => s.remove());
    }
  }

  // ---------- حالة الخمول ----------
  function setIdle() {
    S.phase = 'idle';
    orb.disabled = false;
    orb.classList.add('idle');
    orb.setAttribute('aria-label', 'المس الكرة لتشاهد ذكرى');
    $('consoleText').classList.remove('off');
    room.classList.remove('zoomed');
    updateProgress();
  }

  // ---------- الجولة ----------
  orb.addEventListener('click', () => {
    A.init();
    if (S.phase === 'idle') startRound();
  });

  async function startRound() {
    const m = M[S.round];
    S.phase = 'zoom';
    S.tries = 0;
    orb.disabled = true;
    orb.classList.remove('idle');
    A.sfx('touch');
    player.load(m.scene);
    $('consoleText').classList.add('off');
    room.classList.add('zoomed');
    orb.classList.add('playing');
    await wait(150);
    A.sfx('whoosh');
    await moveOrb(FULL, 1500);
    orb.classList.add('full');
    await playMain();
  }

  async function playMain() {
    const m = M[S.round];
    S.phase = 'playing';
    closePanel();
    A.stopSpeech();
    const ok = await player.play(0, m.scene.duration);
    if (!ok) return;
    showChoices();
  }

  function showChoices() {
    const m = M[S.round];
    S.phase = 'choosing';
    const last = m.scene.cues.find((c) => c.final);
    openPanel('بماذا شعرتُ في هذه الذكرى؟', 'آخر ما قلتُه: «' + last.text + '»');
    const order = arrange(m.options, POS[S.round]);
    order.forEach((name) => addOption(name, (b) => pickEmotion(b, name)));
    focusFirst();
    A.speak('بماذا شعرتُ في هذه الذكرى؟ ' + order.join('، أم ') + '؟');
  }
  /** يضع الإجابة الصحيحة (أول عنصر) في الموضع pos */
  function arrange(opts, pos) {
    const rest = opts.slice(1);
    rest.splice(pos, 0, opts[0]);
    return rest;
  }

  $('btnRewatch').addEventListener('click', () => {
    if (S.phase === 'choosing') playMain();
  });

  function pickEmotion(btn, name) {
    if (S.phase !== 'choosing') return;
    const m = M[S.round];
    if (name !== m.name) {
      S.tries++;
      btn.classList.add('tried', 'shake');
      setTimeout(() => btn.classList.remove('shake'), 400);
      A.sfx('hint');
      say(m.hints[name] || 'شاهد وجهي واستمع إلى آخر ما قلتُه، ثم جرّب مرة أخرى.');
      return;
    }
    S.phase = 'explained';
    btn.classList.add('right');
    optionsEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    $('btnRewatch').hidden = true;
    A.sfx('correct');
    say(m.explain, true);
    waitContinue(m.body ? 'تابع ◂' : 'لوّن الكرة بهذا الشعور ✦').then(() => (m.body ? bodyQuestion() : colorOrb()));
  }

  // ---------- سؤال الجسد (الخوف) ----------
  function bodyQuestion() {
    const m = M[S.round], B = m.body;
    S.phase = 'body';
    openPanel(B.q, '');
    $('btnRewatch').hidden = true;
    arrange(B.options, 1).forEach((label) => addOption(label, (b) => {
      if (S.phase !== 'body') return;
      if (label !== B.options[0]) {
        b.classList.add('tried', 'shake');
        setTimeout(() => b.classList.remove('shake'), 400);
        A.sfx('hint');
        say(B.hint);
        return;
      }
      S.phase = 'bodyReplay';
      b.classList.add('right');
      optionsEl.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      A.sfx('correct');
      say(B.reply, true);
      waitContinue('شاهد ما حدث في جسمي ◂').then(replayBody);
    }, 'long'));
    focusFirst();
    A.speak(B.q);
  }
  async function replayBody() {
    const m = M[S.round], sc = m.scene;
    closePanel();
    const [a, b] = sc.bodyMoment;
    const extra = [
      { t: a + 0.05, kind: 'think', text: 'وضعتُ يدي على صدري… قلبي يدق بسرعة.' },
      { t: sc.pulses[0], kind: 'sfx', sfx: 'heart', silent: true },
      { t: sc.pulses[1], kind: 'sfx', sfx: 'heart', silent: true },
    ];
    A.stopSpeech();
    await player.play(a, b, { pulses: true, noCues: true, extraCues: extra });
    await colorOrb();
  }

  // ---------- تلوين الكرة ----------
  async function colorOrb() {
    const m = M[S.round];
    S.phase = 'coloring';
    closePanel();
    hideSub();
    A.stopSpeech();
    orb.classList.remove('full');
    A.sfx('whooshBack');
    room.classList.remove('zoomed');
    await moveOrb(MID, 1200);
    orb.classList.add('inside');
    orb.style.setProperty('--c', m.color);
    $('orbName').textContent = m.name;
    orb.classList.add('colored');
    A.sfx('color');
    await wait(900);
    sparkle(m.color, MID.x, MID.y);
    const cap = $('orbCaption');
    cap.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = m.name;
    cap.appendChild(b);
    cap.style.setProperty('--c', m.color);
    cap.classList.add('show');
    S.done.push(m.id);
    A.speak(m.name);
    await wait(2200);
    if (m.regulate) await regulate();
    await flyToShelf();
  }

  // ---------- ماذا أستطيع أن أفعل؟ (الغضب) ----------
  function regulate() {
    const m = M[S.round], R = m.regulate;
    S.phase = 'regulate';
    $('orbCaption').classList.remove('show');
    return moveOrb(REG, 700).then(() => new Promise((resolve) => {
      openPanel(R.q, '');
      $('btnRewatch').hidden = true;
      const pick = async (b, good) => {
        if (S.phase !== 'regulate') return;
        if (!good) {
          b.classList.add('tried', 'shake');
          setTimeout(() => b.classList.remove('shake'), 400);
          A.sfx('hint');
          say(R.badReply);
          return;
        }
        S.phase = 'resolve';
        b.classList.add('right');
        optionsEl.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        A.sfx('correct');
        await say(R.goodReply, true);
        await wait(600);
        closePanel();
        // نرى البطل يفتح قبضته ويطلب دوره بالكلام
        orb.classList.add('reveal');
        orb.classList.remove('inside');
        room.classList.add('zoomed');
        A.sfx('whoosh');
        await moveOrb(FULL, 1100);
        orb.classList.add('full');
        const [a, z] = m.scene.resolution;
        await player.play(a, z, { noCues: true, extraCues: m.scene.resolutionCues });
        hideSub();
        orb.classList.remove('full');
        room.classList.remove('zoomed');
        A.sfx('whooshBack');
        await moveOrb(MID, 1000);
        orb.classList.add('inside');
        orb.classList.remove('reveal');
        sparkle(m.color, MID.x, MID.y);
        $('orbCaption').classList.add('show');
        await wait(1400);
        resolve();
      };
      addOption(R.bad, (b) => pick(b, false), 'long');
      addOption(R.good, (b) => pick(b, true), 'long');
      focusFirst();
      A.speak(R.q);
    }));
  }

  // ---------- الطيران إلى الرف ----------
  async function flyToShelf() {
    const i = S.round;
    S.phase = 'flying';
    $('orbCaption').classList.remove('show');
    A.sfx('fly');
    await moveOrb({ ...slotPos(i), d: 100 }, 1200, 'cubic-bezier(.5,-0.2,.3,1)');
    addShelfOrb(i);
    A.sfx('settle');
    // تجهيز كرة شفافة جديدة
    orb.style.opacity = '0';
    orb.classList.remove('colored', 'playing', 'inside', 'reveal', 'full');
    $('orbName').textContent = '';
    player.stop();
    $('orbScene').innerHTML = '';
    S.round++;
    if (S.round >= M.length) { await wait(500); return finale(); }
    placeOrb({ ...IDLE, d: 10 });
    await wait(350);
    orb.style.opacity = '1';
    await moveOrb(IDLE, 800, 'cubic-bezier(.3,1.5,.5,1)');
    setIdle();
    orb.focus({ preventScroll: true });
  }

  // ---------- المشهد الختامي ----------
  async function finale() {
    S.phase = 'finale';
    updateProgress();
    orb.style.display = 'none';
    $('consoleText').classList.add('off');
    room.classList.add('dim');
    A.sfx('finale');
    await wait(1400);
    // الكاميرا تمرّ على الرف
    const Z = 2.3;
    const cam = (p) => `translate(${800 - p.x * Z}px, ${450 - p.y * Z}px) scale(${Z})`;
    const dur = 9000 / SPEED;
    const an = room.animate([
      { transform: 'none' },
      { transform: cam(slotPos(0)), offset: 0.14 },
      { transform: cam(slotPos(M.length - 1)), offset: 0.86 },
      { transform: 'none' },
    ], { duration: dur, easing: 'ease-in-out' });
    const orbsOnShelf = [...document.querySelectorAll('.shelf-orb')];
    orbsOnShelf.forEach((o, i) => setTimeout(() => o.classList.add('reveal'), dur * (0.1 + (0.76 * i) / 9)));
    try { await an.finished; } catch (e) { /* */ }
    // الكرات تجتمع أمام الطفل
    const g = $('gather');
    g.innerHTML = '';
    orbsOnShelf.forEach((o, i) => {
      const go = makeMiniOrb(M[i], 'gorb reveal', 'button');
      go.type = 'button';
      go.disabled = true;
      go.setAttribute('aria-label', 'شاهد ذكرى ' + M[i].name);
      const from = slotPos(i), to = arcPos(i);
      go.style.left = to.x + 'px'; go.style.top = to.y + 'px';
      go.addEventListener('click', () => exploreWatch(i, go));
      g.appendChild(go);
      o.style.visibility = 'hidden';
      go.animate([
        { transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scale(.72)` },
        { transform: 'none' },
      ], { duration: (1300 + i * 90) / SPEED, easing: 'cubic-bezier(.5,0,.3,1.2)', fill: 'backwards' });
    });
    await wait(1900);
    const f = $('finale');
    f.hidden = false;
    $('finaleMsg').hidden = false;
    $('exploreHint').hidden = true;
    $('btnExplore').hidden = false;
    f.classList.add('show');
    A.speak('هذه ذكرياتك الأساسية، وبدونها ما كنتَ ما أنتَ عليه اليوم. وكلُّ شعورٍ فيها مقبول.');
    S.phase = 'final';
    await wait(3800);
    $('btnExplore').focus({ preventScroll: true });
  }

  $('btnExplore').addEventListener('click', () => {
    S.phase = 'explore';
    $('finaleMsg').hidden = true;
    $('exploreHint').hidden = false;
    $('btnExplore').hidden = true;
    A.speak('المس أي كرة لتشاهد ذكراها من جديد');
    document.querySelectorAll('.gorb').forEach((b) => { b.disabled = false; b.classList.add('live'); });
    const first = document.querySelector('.gorb');
    if (first) first.focus({ preventScroll: true });
  });

  async function exploreWatch(i, go) {
    if (S.phase !== 'explore') return;
    S.phase = 'exploreWatch';
    S.explore = { i, go };
    const m = M[i];
    $('finale').hidden = true;
    go.style.visibility = 'hidden';
    orb.style.display = '';
    orb.style.opacity = '1';
    orb.disabled = true;
    orb.className = 'orb playing colored reveal';
    orb.style.setProperty('--c', m.color);
    player.load(m.scene);
    const p = arcPos(i);
    placeOrb({ x: p.x, y: p.y, d: 140 });
    A.sfx('whoosh');
    await moveOrb(FULL, 1100);
    orb.classList.add('full');
    await exploreRun();
  }
  async function exploreRun() {
    const m = M[S.explore.i];
    $('exploreBar').hidden = true;
    A.stopSpeech();
    const ok = await player.play(0, m.scene.duration);
    if (!ok) return;
    $('exploreBar').hidden = false;
    $('btnExploreBack').focus({ preventScroll: true });
  }
  $('btnExploreAgain').addEventListener('click', exploreRun);
  $('btnExploreBack').addEventListener('click', async () => {
    const { i, go } = S.explore;
    player.stop();
    A.stopSpeech();
    hideSub();
    $('exploreBar').hidden = true;
    orb.classList.remove('full');
    A.sfx('whooshBack');
    const p = arcPos(i);
    await moveOrb({ x: p.x, y: p.y, d: 140 }, 900);
    orb.style.display = 'none';
    go.style.visibility = '';
    $('finale').hidden = false;
    S.phase = 'explore';
    go.focus({ preventScroll: true });
  });

  $('btnReplay').addEventListener('click', () => {
    player.stop();
    A.stopSpeech();
    hideSub();
    closePanel();
    $('finale').hidden = true;
    $('finale').classList.remove('show');
    $('exploreBar').hidden = true;
    $('gather').innerHTML = '';
    document.querySelectorAll('.shelf-orb').forEach((o) => o.remove());
    room.classList.remove('dim', 'zoomed');
    S.round = 0; S.done = []; S.explore = null;
    orb.className = 'orb';
    orb.style.display = '';
    orb.style.opacity = '1';
    $('orbScene').innerHTML = '';
    placeOrb(IDLE);
    setIdle();
    orb.focus({ preventScroll: true });
  });

  // ---------- الصوت وملء الشاشة ----------
  $('btnSound').addEventListener('click', () => {
    A.init();
    const muted = !A.muted;
    A.setMuted(muted);
    $('btnSound').textContent = muted ? '🔇' : '🔊';
    $('btnSound').setAttribute('aria-pressed', String(!muted));
    $('btnSound').setAttribute('aria-label', muted ? 'الصوت مكتوم' : 'الصوت مفعّل');
  });
  $('volume').addEventListener('input', (e) => { A.init(); A.setVolume(Number(e.target.value)); });
  $('btnFull').addEventListener('click', () => {
    const d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { const e = d.documentElement; (e.requestFullscreen || e.webkitRequestFullscreen || (() => {})).call(e); }
  });

  setIdle();

  // واجهة للاختبار الآلي
  window.__game = {
    get phase() { return S.phase; },
    get round() { return S.round; },
    get shelfCount() { return document.querySelectorAll('.shelf-orb').length; },
    speed: SPEED,
  };
  if (params.get('debug') === '1') {
    // عرض لقطة من ذكرى i عند الثانية t (لمراجعة الرسوم)
    window.__debugRender = (i, t, opts) => {
      orb.classList.remove('idle');
      orb.classList.add('playing', 'full');
      $('consoleText').classList.add('off');
      player.load(M[i].scene);
      placeOrb(FULL);
      player.ctx = opts || {};
      player.render(t);
    };
  }
})();
