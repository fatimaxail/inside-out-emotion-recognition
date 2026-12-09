/* الصوت: مؤثرات مولّدة بـ Web Audio + قراءة النصوص العربية بتركيب الكلام */
(function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  const ttsAllowed = params.get('tts') !== '0';

  const A = {
    ctx: null, master: null,
    volume: 0.8, muted: false,
    voice: null, speaking: 0,
    _speechDone: Promise.resolve(),
  };

  A.init = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    A.ctx = new AC();
    A.master = A.ctx.createGain();
    A.master.connect(A.ctx.destination);
    A.applyVolume();
  };
  A.applyVolume = function () {
    if (A.master) A.master.gain.value = A.muted ? 0 : A.volume;
  };
  A.setVolume = function (v) { A.volume = v; A.applyVolume(); };
  A.setMuted = function (m) {
    A.muted = m; A.applyVolume();
    if (m && 'speechSynthesis' in window) speechSynthesis.cancel();
  };

  // ---------- مؤثرات ----------
  function tone(freq, start, dur, type, gain, endFreq) {
    const c = A.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, start);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain || 0.2, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(A.master);
    o.start(start); o.stop(start + dur + 0.05);
  }
  function noise(start, dur, gain, filterFreq, q, endFreq) {
    const c = A.ctx;
    const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1;
    f.frequency.setValueAtTime(filterFreq || 1000, start);
    if (endFreq) f.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain || 0.3, start + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f); f.connect(g); g.connect(A.master);
    src.start(start); src.stop(start + dur + 0.05);
  }

  const SFX = {
    touch() { const t = A.ctx.currentTime; [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.07, 0.6, 'sine', 0.12)); },
    whoosh() { noise(A.ctx.currentTime, 0.9, 0.25, 300, 0.8, 2400); },
    whooshBack() { noise(A.ctx.currentTime, 0.8, 0.2, 2200, 0.8, 300); },
    bark() {
      const t = A.ctx.currentTime;
      [0, 0.22].forEach((d) => { tone(330, t + d, 0.13, 'sawtooth', 0.12, 160); noise(t + d, 0.12, 0.2, 700, 2); });
    },
    clatter() {
      const t = A.ctx.currentTime;
      for (let i = 0; i < 6; i++) { noise(t + i * 0.07 + Math.random() * 0.03, 0.06, 0.25, 1600 + Math.random() * 1200, 4); tone(500 + Math.random() * 400, t + i * 0.07, 0.08, 'triangle', 0.06); }
    },
    sigh() { noise(A.ctx.currentTime, 1.0, 0.12, 900, 0.7, 400); },
    heart() { const t = A.ctx.currentTime; tone(70, t, 0.18, 'sine', 0.5, 50); tone(70, t + 0.2, 0.18, 'sine', 0.4, 50); },
    hint() { const t = A.ctx.currentTime; tone(440, t, 0.25, 'sine', 0.1); tone(494, t + 0.15, 0.3, 'sine', 0.1); },
    correct() { const t = A.ctx.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.09, 0.5, 'triangle', 0.1)); },
    color() {
      const t = A.ctx.currentTime;
      tone(392, t, 1.6, 'sine', 0.08); tone(587, t + 0.1, 1.5, 'sine', 0.06);
      for (let i = 0; i < 10; i++) tone(1200 + Math.random() * 1400, t + 0.3 + i * 0.12, 0.25, 'sine', 0.04);
    },
    fly() { noise(A.ctx.currentTime, 0.9, 0.15, 600, 1, 3000); },
    settle() { const t = A.ctx.currentTime; tone(880, t, 0.5, 'sine', 0.1); tone(1320, t + 0.06, 0.6, 'sine', 0.05); },
    finale() {
      const t = A.ctx.currentTime;
      [392, 494, 587, 784, 988].forEach((f, i) => tone(f, t + i * 0.25, 2.2, 'sine', 0.07));
    },
  };
  A.sfx = function (name) {
    if (!A.ctx || A.muted || !SFX[name]) return;
    try { SFX[name](); } catch (e) { /* تجاهل */ }
  };

  // ---------- قراءة النصوص ----------
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices().filter((v) => /^ar/i.test(v.lang));
    return vs.find((v) => /female|zeina|laila|hoda|salma|mariam/i.test(v.name)) || vs[0] || null;
  }
  if ('speechSynthesis' in window) {
    A.voice = pickVoice();
    speechSynthesis.onvoiceschanged = () => { A.voice = pickVoice(); };
  }
  A.canSpeak = () => ttsAllowed && 'speechSynthesis' in window && !!A.voice;

  /** يقرأ النص؛ يعيد وعدًا ينتهي بانتهاء القراءة (أو بعد مهلة آمنة) */
  A.speak = function (text, opts) {
    const o = opts || {};
    const clean = String(text).replace(/[«»"…]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!A.canSpeak() || A.muted || !clean) return Promise.resolve();
    if (o.interrupt !== false) speechSynthesis.cancel();
    const p = new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(clean);
      u.voice = A.voice; u.lang = A.voice.lang;
      u.rate = o.rate || 0.9; u.pitch = o.pitch || 1.25; u.volume = A.volume;
      let done = false;
      const finish = () => { if (!done) { done = true; A.speaking = Math.max(0, A.speaking - 1); resolve(); } };
      u.onend = finish; u.onerror = finish;
      A.speaking++;
      setTimeout(finish, 1500 + clean.length * 110);
      speechSynthesis.speak(u);
    });
    A._speechDone = p;
    return p;
  };
  A.stopSpeech = function () { if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  /** ينتظر انتهاء آخر قراءة (بحدّ أقصى ms) */
  A.waitSpeech = function (ms) {
    return Promise.race([A._speechDone, new Promise((r) => setTimeout(r, ms || 6000))]);
  };

  window.Audio2 = A;
})();
