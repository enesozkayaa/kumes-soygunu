// =============================================================
// Kümes Soygunu - oyun sesleri (hepsi kodla üretilir, dosya yok)
// Çoğu fonksiyon bir "k" (0..1 ses gücü) alır: uzaktaki ses daha kısık duyulur.
// =============================================================

const Ses = (() => {
  let ctx = null, ana = null, acik = true, gece = null;
  try { acik = localStorage.getItem('ks.ses') !== '0'; } catch (e) { }
  const SEVIYE = 0.55;
  function baslat() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ana = ctx.createGain(); ana.gain.value = acik ? SEVIYE : 0; ana.connect(ctx.destination); } catch (e) { return; }
      ambiyans();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function degistir() { acik = !acik; if (ana) ana.gain.value = acik ? SEVIYE : 0; try { localStorage.setItem('ks.ses', acik ? '1' : '0'); } catch (e) { } return acik; }
  function ton(f, sure, tip = 'sine', ses = 0.3, f2 = null, gecikme = 0) {
    if (!ctx || !acik || ses < 0.003) return;
    const t = ctx.currentTime + gecikme, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(ses, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    o.connect(g).connect(ana); o.start(t); o.stop(t + sure + 0.02);
  }
  let gB = null;
  function gurultuB() { if (!gB) { gB = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = gB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return gB; }
  function gurultu(sure, ses = 0.3, fGecis = 1200, tip = 'bandpass', gecikme = 0, q = 1, f2 = null, atak = 0) {
    if (!ctx || !acik || ses < 0.003) return;
    const t = ctx.currentTime + gecikme, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = gurultuB(); f.type = tip; f.frequency.setValueAtTime(fGecis, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + sure); f.Q.value = q;
    if (atak) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(ses, t + atak); } else g.gain.setValueAtTime(ses, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + sure);
    s.connect(f).connect(g).connect(ana); s.start(t, Math.random()); s.stop(t + sure + 0.02);
  }
  // Gece: cırcır böcekleri + arada baykuş
  function ambiyans() {
    if (!ctx || gece) return;
    gece = setInterval(() => {
      if (!acik || document.hidden) return;
      const f = 4200 + Math.random() * 600;
      for (let i = 0; i < 3; i++) ton(f, 0.05, 'sine', 0.012, null, i * 0.07);
      if (Math.random() < 0.04) { ton(420, 0.35, 'sine', 0.035, 380, 0); ton(400, 0.55, 'sine', 0.035, 350, 0.45); }
    }, 700);
  }

  return {
    baslat, degistir, get acik() { return acik; },
    adim(k = 1) { gurultu(0.06, 0.05 * k, 700 + Math.random() * 400, 'bandpass', 0, 1.5); },
    ates(k = 1) { gurultu(0.12, 0.7 * k, 2200, 'lowpass', 0, 0.7); gurultu(0.4, 0.3 * k, 600, 'lowpass', 0.01, 1, 150); ton(80, 0.25, 'sine', 0.3 * k, 40); },
    bos() { ton(1300, 0.04, 'square', 0.08); },
    doldur() { ton(500, 0.05, 'square', 0.1); ton(700, 0.06, 'square', 0.1, null, 0.25); gurultu(0.1, 0.15, 1800, 'bandpass', 0.6, 3); },
    vuruldu(k = 1) { ton(900, 0.25, 'square', 0.08 * k, 300); [0, 0.15, 0.3].forEach(g => ton(2400 + Math.random() * 400, 0.08, 'sine', 0.06 * k, 3200, 0.3 + g)); },
    kucak(k = 1) { gurultu(0.2, 0.15 * k, 600, 'bandpass', 0, 2); ton(300, 0.2, 'triangle', 0.08 * k, 500); },
    cirpin() { ton(700 + Math.random() * 300, 0.06, 'square', 0.05, 1200); },
    kacti(k = 1) { [500, 700, 950].forEach((f, i) => ton(f, 0.12, 'triangle', 0.12 * k, null, i * 0.06)); gurultu(0.2, 0.15 * k, 1500, 'bandpass', 0, 2); },
    hapis(k = 1) { gurultu(0.3, 0.3 * k, 2500, 'bandpass', 0, 8); ton(180, 0.4, 'square', 0.1 * k, 90); ton(1200, 0.5, 'triangle', 0.06 * k, 1100, 0.05); },
    kurtarildi() { [523, 659, 784, 1046].forEach((f, i) => ton(f, 0.22, 'triangle', 0.14, null, i * 0.08)); },
    elendi() { ton(400, 0.8, 'triangle', 0.14, 120); },
    aldi(k = 1) { ton(880, 0.1, 'triangle', 0.14 * k, 1320); ton(1320, 0.15, 'sine', 0.1 * k, null, 0.06); },
    teslim() { [784, 988, 1175, 1568].forEach((f, i) => ton(f, 0.18, 'triangle', 0.15, null, i * 0.07)); },
    tahta(k = 1) { for (let i = 0; i < 3; i++) { gurultu(0.06, 0.35 * k, 900, 'bandpass', i * 0.16, 3); ton(220, 0.06, 'square', 0.08 * k, 120, i * 0.16); } },
    tahtaKir(k = 1) { gurultu(0.35, 0.45 * k, 700, 'lowpass', 0, 1); for (let i = 0; i < 5; i++) gurultu(0.05, 0.2 * k, 1800, 'bandpass', 0.05 + i * 0.05, 4); },
    kirma(k = 1) { gurultu(0.05, 0.12 * k, 1200 + Math.random() * 400, 'bandpass', 0, 4); },
    kapan(k = 1) { gurultu(0.08, 0.6 * k, 3000, 'bandpass', 0, 2); ton(160, 0.2, 'square', 0.15 * k, 60); ton(1800, 0.3, 'triangle', 0.06 * k, 1700, 0.02); },
    yag(k = 1) { gurultu(0.25, 0.12 * k, 400, 'lowpass', 0, 2, 200); },
    fisek(k = 1) { gurultu(0.6, 0.25 * k, 1500, 'bandpass', 0, 3, 4000, 0.05); ton(600, 0.5, 'sawtooth', 0.04 * k, 1400); },
    patlama(k = 1) { gurultu(0.4, 0.55 * k, 900, 'lowpass', 0, 1, 200); for (let i = 0; i < 9; i++) gurultu(0.05, 0.12 * k, 3000 + Math.random() * 2000, 'bandpass', 0.15 + i * 0.06 + Math.random() * 0.04, 6); },
    tunel(k = 1) { for (let i = 0; i < 4; i++) gurultu(0.12, 0.2 * k, 300, 'lowpass', i * 0.12, 1); },
    atak(k = 1) { gurultu(0.3, 0.3 * k, 300, 'lowpass', 0, 1); ton(120, 0.25, 'sine', 0.3 * k, 60); },
    sicra(k = 1) { gurultu(0.25, 0.2 * k, 1800, 'bandpass', 0, 2, 600); },
    golge(k = 1) { ton(500, 0.6, 'sine', 0.1 * k, 150); gurultu(0.5, 0.06 * k, 3000, 'highpass', 0, 1); },
    firlat(k = 1) { gurultu(0.2, 0.15 * k, 1200, 'bandpass', 0, 2, 2400); },
    zipla(k = 1) { ton(180, 0.4, 'sine', 0.25 * k, 700); gurultu(0.1, 0.1 * k, 400, 'lowpass'); },
    sersemCiftci(k = 1) { ton(300, 0.6, 'triangle', 0.15 * k, 120); [0, 0.2, 0.4].forEach(g => ton(2000, 0.08, 'sine', 0.06 * k, 2800, g)); },
    geriSayim() { ton(660, 0.15, 'square', 0.12); },
    basla() { ton(880, 0.12, 'square', 0.12); ton(1320, 0.4, 'square', 0.12, null, 0.1); },
    horoz() { ton(600, 0.15, 'sawtooth', 0.08, 900); ton(900, 0.5, 'sawtooth', 0.08, 700, 0.15); ton(700, 0.4, 'sawtooth', 0.06, 500, 0.65); },
    kazandi() { [523, 659, 784, 1046, 1318].forEach((f, i) => ton(f, 0.35, 'triangle', 0.16, null, i * 0.11)); },
    kaybetti() { [392, 330, 262, 196].forEach((f, i) => ton(f, 0.4, 'triangle', 0.14, null, i * 0.16)); },
    tik() { ton(1000, 0.04, 'square', 0.05); },
  };
})();
