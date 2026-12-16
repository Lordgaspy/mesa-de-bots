// SONIDO: música y efectos generados en el navegador.

// Sonido generado en el navegador: nada que descargar
const Snd = (() => {
  let c,
    out,
    mus,
    on = true,
    sad = 0,
    n = 0,
    tm;
  try {
    on = localStorage.getItem('mesa-sonido') !== '0';
  } catch {}
  const boot = () => {
    if (c || !on) return;
    try {
      c = new (window.AudioContext || window.webkitAudioContext)();
      out = c.createGain();
      out.gain.value = 0.5;
      out.connect(c.destination);
      mus = c.createBiquadFilter();
      mus.type = 'lowpass';
      mus.frequency.value = 900;
      const g = c.createGain();
      g.gain.value = 0.32;
      mus.connect(g);
      g.connect(out);
      bar();
    } catch {
      c = null;
    }
  };
  const note = (f, t, d, v, type = 'sine', to = out) => {
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.04, d / 4));
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g);
    g.connect(to);
    o.start(t);
    o.stop(t + d + 0.05);
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12),
    CH = [
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [60, 64, 67, 71],
      [55, 59, 62, 65],
    ],
    SC = [72, 74, 76, 79, 81];
  function bar() {
    const t = c.currentTime + 0.08,
      ch = CH[n++ % 4].map((x) => x - (sad ? 3 : 0));
    if (on && c.state === 'running') {
      ch.forEach((m, i) => note(hz(m), t + i * 0.05, 4.4, 0.11, 'triangle', mus));
      note(hz(ch[0] - 12), t, 3.6, 0.2, 'sine', mus);
      for (let i = 0; i < 6; i++)
        if (Math.random() < 0.42)
          note(
            hz(SC[Math.floor(Math.random() * 5)] - (sad ? 3 : 0)),
            t + i * 0.66,
            1.1,
            0.07,
            'triangle',
            mus,
          );
    }
    tm = setTimeout(bar, 4000);
  }
  const noise = (d, v, f) => {
    const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate),
      a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 3);
    const s = c.createBufferSource(),
      q = c.createBiquadFilter(),
      g = c.createGain();
    q.type = 'bandpass';
    q.frequency.value = f;
    g.gain.value = v;
    s.buffer = b;
    s.connect(q);
    q.connect(g);
    g.connect(out);
    s.start();
  };
  const F = {
    key: () => noise(0.05, 0.5, 1800 + Math.random() * 1400),
    bell: (t) =>
      [0, 0.28].forEach((d) => {
        note(1318, t + d, 0.9, 0.12);
        note(2637, t + d, 0.5, 0.04);
      }),
    tip: (t) => [988, 1319].forEach((f, i) => note(f, t + i * 0.11, 0.22, 0.12)),
    news: (t) => [784, 784, 1047].forEach((f, i) => note(f, t + i * 0.12, 0.2, 0.08, 'triangle')),
    win: (t) => [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * 0.08, 0.35, 0.1, 'triangle')),
    blk: (t) => [330, 262, 196].forEach((f, i) => note(f, t + i * 0.14, 0.4, 0.12, 'triangle')),
    ord: (t) => [660, 523].forEach((f, i) => note(f, t + i * 0.1, 0.25, 0.1)),
    op: (t) => note(440, t, 0.12, 0.06),
    rev: (t) => [587, 740].forEach((f, i) => note(f, t + i * 0.12, 0.4, 0.09)),
    agua: () => noise(1.6, 0.35, 2600),
    cat: (t) => {
      for (let i = 0; i < 14; i++) note(52 + (i % 2) * 6, t + i * 0.05, 0.07, 0.3, 'sawtooth');
    },
  };
  for (const e of ['pointerdown', 'keydown'])
    addEventListener(e, () => {
      boot();
      if (on && c?.state === 'suspended') c.resume();
    });
  document.addEventListener('visibilitychange', () => {
    if (!c) return;
    document.hidden ? c.suspend() : on && c.resume();
  });
  return {
    on: () => on,
    mood: (v) => (sad = v),
    play(k) {
      if (on && c && c.state === 'running' && F[k])
        try {
          F[k](c.currentTime + 0.01);
        } catch {}
    },
    toggle() {
      on = !on;
      try {
        localStorage.setItem('mesa-sonido', on ? '1' : '0');
      } catch {}
      if (on) {
        boot();
        c?.resume();
      } else c?.suspend();
    },
  };
})();
