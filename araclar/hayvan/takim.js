// =============================================================
// TAKIMLAR - sansarların ve köpeğin üstündeki eşyalar; hayvanın iskeletine bağlıdır, onunla bükülür.
// sYazma: oyuncu renginde oyalı yazma · sHeybe: kilim heybe · sFis1/sFis2/sFisKay: iki havai fişek ve ipleri · sKask: madenci bareti
// sKazma: sırttaki kazma · sGozluk: pilot gözlüğü · sKemer: başpehlivan kemeri · kTasma: Karabaş'ın dikenli demir tasması
// =============================================================
const O = require('./ortak.js'), Z = require('./sansar.js'), KP = require('./kopek.js'), { smin, smax, kis, yumusak, V, elips, kutu, kapsul, cizgi } = O, { H, hYon, sansar, agirlik } = Z;
const T = { ip: 245, deri: 200, metal: 230, bez: 215, bezSabit: 217, kilim: 222, boya: 115 }, PAL = i => i * 10;      // palet: 0 kırmızı 1 altın 2 lacivert 3 ahşap 4 kâğıt 5 kara 6 cam 7 koyu ahşap
const sabit = (tur, y, z = 0) => () => [y, z, tur], omurga = z => agirlik([0.02, 0.365, z]);
// c çevresinde n eksenine dik düzlemde yüzeyi saran noktalar
function halka(f, c, n, uz, adim, bas = -Math.PI / 2) { n = V.n(n); const X = [1, 0, 0], Y = V.n(V.x(n, X)), P = []; for (let i = 0; i < adim; i++) { const a = bas + i / adim * Math.PI * 2, d = V.t(V.s(X, Math.cos(a)), V.s(Y, Math.sin(a))); let r = 0.005; for (let k = 0; k < 60; k++) { const p = V.t(c, V.s(d, r)), q = uz - f(...p); if (Math.abs(q) < 2e-4) break; r += kis(q, -0.01, 0.02) * 0.9; } P.push(V.t(c, V.s(d, r))); } return P; }
// kapalı tüp (bükülmüş bez, ip): yol noktaları, yarıçap(i, açı)
function halkaBoru(P, R, yan, uvC = 0.03) { const n = P.length, p = [], N = [], U = [], I = []; let boy = 0; const c = V.s(P.reduce((a, b) => V.t(a, b), [0, 0, 0]), 1 / n); for (let i = 0; i <= n; i++) { const a = P[(i - 1 + n) % n], b = P[i % n], d = P[(i + 1) % n], t = V.n(V.c(d, a)); let o = V.c(b, c); o = V.n(V.c(o, V.s(t, V.d(o, t)))); const s = V.x(t, o); if (i) boy += V.l(V.c(b, P[i - 1])); for (let j = 0; j <= yan; j++) { const q = j / yan * Math.PI * 2, dn = V.t(V.s(o, Math.cos(q)), V.s(s, Math.sin(q))), r = R(i % n, q); p.push(...V.t(b, V.s(dn, r))); N.push(...dn); U.push(boy, q * uvC); } } for (let i = 0; i < n; i++) for (let j = 0; j < yan; j++) { const a = i * (yan + 1) + j, b = a + yan + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } return O.yontuNormal ? O.yontuNormal({ P: p, N, U, I }) : { P: p, N, U, I }; }
const agNormali = m => { const g = O.agNormal({ P: Float64Array.from(m.P), I: m.I }); m.N = Array.from(g.N); return m; };
// n ekseni çevresinde torna: prof = [ileri, yarıçap] noktaları; geri dönen kesit iç yüzü verir
const torna = (c, n, prof, yan = 22, uk = 0.02) => { n = V.n(n); const X = V.n(V.x(n, Math.abs(n[1]) > 0.85 ? [0, 0, 1] : [0, 1, 0])), Y = V.x(n, X), m = { P: [], N: [], U: [], I: [] }; let boy = 0; prof.forEach(([t, r], i) => { if (i) boy += Math.hypot(t - prof[i - 1][0], r - prof[i - 1][1]); for (let j = 0; j < yan; j++) { const q = j / yan * Math.PI * 2; m.P.push(...V.t(V.t(c, V.s(n, t)), V.t(V.s(X, Math.cos(q) * r), V.s(Y, Math.sin(q) * r)))); m.N.push(0, 0, 0); m.U.push(q * uk, boy); } }); for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < yan; j++) { const A = i * yan + j, B = i * yan + (j + 1) % yan; m.I.push(A, B, A + yan, B, B + yan, A + yan); } return agNormali(m); };
const bitir = (ad, h, L, bicim = true) => { if (bicim) Z.bicim(h); O.paketle(ad, h, L); };

function yazma() {
  const h = O.bos(), I = [], ust = Z.boyunP.ust(1.30), alt = Z.boyunP.alt(1.62), c = V.s(V.t(ust, alt), 0.5), n = V.n(V.x([1, 0, 0], V.c(ust, alt))), N = 60, S = 12;
  // boyna sarılı, uzunlamasına kıvrım kıvrım toplanmış yumuşak bez: kenarları tüyün içine gömülür, düğüme yaklaşınca büzülür
  const P = halka(sansar, c, n, 0, N), boy = P.reduce((q, p, i) => q + V.l(V.c(p, P[(i + 1) % N])), 0), buz = i => Math.exp(-Math.pow(Math.min(i, N - i) / N / 0.060, 2));
  const bant = O.izgara(N, S, (a, b) => { const i = Math.round(a * N) % N, s = b * 2 - 1, g = buz(i), en = 0.0225 * (1 - 0.40 * g) + 0.0020 * Math.sin(i * 0.52 + 1), B = V.t(P[i], V.s(n, s * en + 0.0022 * Math.sin(i * 0.33))), ic = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 3)), 0.6), kv = Math.sin(s * 8.2 + 1.3 * Math.sin(i * 0.21) + i * 0.105) * 0.0027 + Math.sin(s * 17 + i * 0.37) * 0.0011 + Math.sin(i * 1.9 + s * 3) * 0.0006; return O.yakinlas(sansar, B, 0.0030 + ic * (0.0125 + 0.0040 * g + kv * (1 + 0.8 * g)), 7); }, { uv: (a, b) => [a * boy, (b - 0.5) * 0.052] });
  I.push(...O.kat(h, bant, { maske: () => [128, 128, T.bezSabit], agirlik }));
  // sırta düşen üçgen: bağın altından çıkar, boyundan ışın ışın kıvrılır, kenarı hafif kalkıktır
  const uc = (s, q) => { const w = 0.102 * Math.pow(1 - s, 0.88) + 0.0015, x = q * w, z = 0.214 - s * 0.208; return O.yakinlas(sansar, [x, 0.455 - Math.abs(x) * 0.35, z], 0.0150 - 0.0025 * s + 0.0040 * Math.sin(q * 7.5 + 0.6) * (1 - s) * (0.35 + 0.65 * Math.min(1, s * 5)) + 0.0016 * Math.sin(q * 15 + s * 5 + 1.3) * (1 - s * 0.6) + 0.0040 * Math.pow(Math.abs(q), 7) * (0.4 + 0.6 * s), 7); };
  const f = O.izgara(18, 22, (s, q0) => uc(s, q0 * 2 - 1), { uv: (s, q) => [(q * 2 - 1) * 0.102 * (1 - s), s * 0.208] });
  I.push(...O.kat(h, f, { maske: (p, i) => { const s = Math.floor(i / 23) / 18, q = Math.abs((i % 23) / 22 * 2 - 1), kn = Math.min((1 - q) * 0.102 * (1 - s) * 0.92, 1) / 0.05; return [128, Math.round(kis(Math.max(kn, 0.004), 0, 1) * 255), T.bez]; }, agirlik }));
  // iğne oyası: kenar boyunca küçük boncuklu düğümler
  for (const q of [1, -1]) for (let j = 1; j <= 13; j++) { const s = 0.06 + (j - 0.5) / 13 * 0.93, p = uc(Math.min(s, 0.995), q), e = V.n(V.c(p, uc(Math.min(s, 0.995), q * 0.80))), dz = V.n(V.t(e, [0, -0.35, 0])), m = O.boru([V.c(p, V.s(e, 0.001)), V.t(p, V.s(dz, 0.0028)), V.t(p, V.s(dz, 0.0060)), V.t(p, V.s(dz, 0.0100))], [0.0010, 0.0024, 0.0036, 0.0006], 6, { uv: 0.002 }); I.push(...O.kat(h, m, { maske: () => [128, j % 3 ? 235 : 150, T.ip], agirlik })); }
  // düğüm ve iki ucu göğüste
  const k = O.yakinlas(sansar, V.t(P[0], [0, -0.004, 0.006]), 0.0165), dg = O.yont((x, y, z) => { const X = x - k[0], Y = y - k[1], ac = Math.atan2(Y, X), kv = 0.0011 * Math.sin(ac * 7 + z * 220) * yumusak(0.004, 0.014, Math.hypot(X, Y)); let q = elips(k, [0.0195, 0.0165, 0.0145])(x, y, z) + kv; q = smax(q, -kapsul([k[0] - 0.024, k[1] + 0.008, k[2] + 0.013], [k[0] + 0.024, k[1] - 0.007, k[2] + 0.014], 0.0026)(x, y, z), 0.004); return q; }, [V.t(k, [-0.028, -0.024, -0.022]), V.t(k, [0.028, 0.024, 0.022])], 0.0024, 380, { eps: 0.0008, ao: [0.002, 0.005] }); I.push(...O.kat(h, dg, { maske: () => [128, 128, T.bezSabit], uv: p => [p[0], p[1]], agirlik }));
  for (const s of [1, -1]) { const nu = 10, nv = 6, L = s > 0 ? 0.078 : 0.066, u = O.izgara(nu, nv, (a, b0) => { const b = b0 * 2 - 1, w = 0.0225 * Math.sin(Math.min(1, a * 1.35 + 0.16) * Math.PI / 2) * (a > 0.66 ? 1 - (a - 0.66) / 0.34 * 0.90 : 1), x = k[0] + s * (0.008 + a * 0.046) + b * w * 0.82, y = k[1] - 0.004 - a * L + s * b * w * 0.45; return O.yakinlas(sansar, [x, y, k[2] + 0.012], 0.0195 + 0.0048 * Math.sin(b * 3.4 + a * 4 + s) * (0.4 + a) + 0.003 * Math.sin(a * 6), 6); }, { uv: (a, b) => [(b - 0.5) * 0.045, a * L], ters: false }); I.push(...O.kat(h, u, { maske: (p, i) => { const a = Math.floor(i / (nv + 1)) / nu, b = Math.abs((i % (nv + 1)) / nv * 2 - 1); return [128, Math.round(kis(Math.min((1 - b) * 0.42, (1 - a) * 1.1) + 0.004, 0, 1) * 255), T.bez]; }, agirlik })); }
  bitir('sYazma', h, [I, O.seyrek(h, I, 360)]);
}
// sırtı saran kayış
const kusak = (h, f, z, en, kal, uz, tur, y, o = {}) => { const P = halka(f, [0, o.y ?? 0.285, z], [0, o.eg ?? 0, 1], uz, 26), m = O.kayis(f, P, en, kal, uz, o.adim ?? 36, { kapali: true }); return O.kat(h, m, { maske: sabit(tur, y, o.z || 0), agirlik: o.agirlik || (p => omurga(p[2])) }); };
function heybe() {
  const h = O.bos(), I = [], c = [0.1470, 0.262, -0.075], ag = p => omurga(kis(p[2], -0.17, 0.02));
  const goz = (x0, y, z) => { const x = Math.abs(x0); let d = kutu(c, [0.0300, 0.0640, 0.0880], 0.018)(x, y, z); d = smin(d, elips([c[0] + 0.004, c[1] - 0.030, c[2]], [0.0400, 0.0420, 0.0900])(x, y, z), 0.022); d -= 0.0014 * Math.sin(z * 70 + y * 24) * yumusak(0.33, 0.24, y); return smax(d, -elips([c[0] - 0.002, c[1] + 0.072, c[2]], [0.0190, 0.0480, 0.0740])(x, y, z), 0.006); };
  const g = O.yont(goz, [[-0.205, 0.17, -0.19], [0.205, 0.345, 0.04]], 0.0050, 2200, { eps: 0.0016, ao: [0.004, 0.010, 0.022, 0.045] }); I.push(...O.kat(h, g, { maske: sabit(T.kilim, 128), uv: (p, i, n) => (Math.abs(n[0]) > 0.62 ? [p[2], p[1]] : Math.abs(n[2]) > Math.abs(n[1]) ? [p[0] + 0.3, p[1]] : [p[2], p[0] + 0.11]), agirlik: ag }));
  // sırttan geçen dokuma bant
  const b = O.izgara(22, 10, (a, e) => { const q = (a * 2 - 1), z = -0.075 + (e - 0.5) * 0.132, x = q * 0.128, y = 0.44 - Math.pow(Math.abs(q), 3) * 0.10; const p = O.yakinlas(sansar, [x, y, z], 0.0145 + 0.0016 * Math.sin(e * 9 + q * 4), 7), t = yumusak(0.80, 1, Math.abs(q)); return V.k(p, [Math.sign(q) * 0.142, 0.316, z], t); }, { uv: (a, e) => [(e - 0.5) * 0.132, a * 0.34], ters: true }); I.push(...O.kat(h, b, { maske: sabit(T.kilim, 128), agirlik: ag }));
  I.push(...kusak(h, sansar, -0.030, 0.017, 0.0035, 0.0115, T.deri, 150), ...kusak(h, sansar, -0.125, 0.017, 0.0035, 0.0115, T.deri, 130));
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const z = c[2] - 0.070 + i * 0.028, x = (c[0] + 0.012) * s, y = 0.196; const m = O.boru([[x, y, z], [x + s * 0.002, y - 0.010, z], [x + s * 0.003, y - 0.014, z], [x + s * 0.004, y - 0.040, z]], [0.0030, 0.0052, 0.0030, 0.0066], 6, { uv: 0.002 }); I.push(...O.kat(h, m, { maske: sabit(T.ip, i % 2 ? 190 : 110), agirlik: ag })); }
  bitir('sHeybe', h, [I]);
}
function fisek() {
  // iki fişek yan yana sırtta; her biri atıldıkça kaybolur
  const yer = s => ({ a: [0.036 * s, 0.4530, -0.235], b: [0.034 * s, 0.4500, 0.030] }), gov = [1, -1].map(s => { const q = yer(s); return kapsul(q.a, q.b, 0.0290); }), dolu = (x, y, z) => smin(sansar(x, y, z) - 0.010, Math.min(gov[0](x, y, z), gov[1](x, y, z)), 0.030);
  [1, -1].forEach((s, no) => {
    const h = O.bos(), I = [], { a, b } = yer(s), d = V.n(V.c(b, a)), n = t => V.t(a, V.s(d, t)), L = V.l(V.c(b, a)), ag = p => omurga(kis(p[2], -0.22, 0.03)); const boya = (i, par) => sabit(T.boya, PAL(i), par);
    // gövde: renkli kâğıt şeritler
    const S = [[0, 0.020, 5], [0.020, 0.052, 1], [0.052, 0.150, no ? 2 : 0], [0.150, 0.168, 1], [0.168, 0.236, no ? 2 : 0], [0.236, L, 1]]; for (const [t0, t1, pal] of S) I.push(...O.kat(h, O.boru([n(t0), n(t0 + 0.0008), n(t1 - 0.0008), n(t1)], [0.0272, 0.0280, 0.0280, 0.0272], 18, { uv: 0.028 }), { maske: boya(pal, 90), agirlik: ag }));
    I.push(...O.kat(h, O.boru([n(L), n(L + 0.004), n(L + 0.022), n(L + 0.058), n(L + 0.076)], [0.0270, 0.0320, 0.0230, 0.0075, 0.0006], 18, { uv: 0.028 }), { maske: boya(no ? 0 : 2, 110), agirlik: ag }));
    I.push(...O.kat(h, O.boru([n(0.001), n(0.0005), n(0)], [0.0274, 0.012, 0.0004], 18), { maske: boya(5, 20), agirlik: ag }));
    const yan = [0.0320 * s, 0.004, 0]; I.push(...O.kat(h, O.boru([V.t(n(-0.250), yan), V.t(n(0.020), yan), V.t(n(0.200), yan)], [0.0042, 0.0044, 0.0044], 6, { uv: 0.004 }), { maske: boya(3, 40), agirlik: ag }));
    I.push(...O.kat(h, O.boru([n(0.002), V.t(n(-0.016), [0.004, 0.006, 0]), V.t(n(-0.034), [-0.003, 0.015, 0]), V.t(n(-0.046), [0.004, 0.024, 0])], [0.0021, 0.0020, 0.0019, 0.0017], 5, { uv: 0.002 }), { maske: sabit(T.ip, 220), agirlik: ag })); bitir('sFis' + (no + 1), h, [I]);
  });
  const h = O.bos(), I = []; for (const z of [-0.185, -0.020]) I.push(...kusak(h, dolu, z, 0.013, 0.005, 0.0020, T.ip, 170, { y: 0.32, adim: 48 })); bitir('sFisKay', h, [I]);
}
function kask() {
  const h = O.bos(), I = [], c = H(0.0600, 0.0560, 0), bas = () => [[6, 1]], el = (du, dv, x, r) => elips(H(0.0600 + du, 0.0560 + dv, x), r, [Z.A, Z.B]), dis = el(0, 0.004, 0, [0.0455, 0.0520, 0.0370]), ic = el(0, -0.002, 0, [0.0425, 0.0490, 0.0350]), siper = el(0.004, -0.004, 0, [0.0530, 0.0640, 0.0060]), ibik = (x, y, z) => { const [, v] = Z.hUV(y, z); return smax(el(0, 0.0065, 0, [0.0045, 0.0540, 0.0385])(x, y, z), -(v - 0.060), 0.004); };
  const f = (x, y, z) => { const [, v] = Z.hUV(y, z); let d = smax(dis(x, y, z), -(v - 0.0555), 0.003); d = smin(d, siper(x, y, z), 0.005); d = smin(d, ibik(x, y, z), 0.004); return smax(d, -ic(x, y, z), 0.002); };
  const g = O.yont(f, [V.t(c, [-0.07, -0.05, -0.08]), V.t(c, [0.07, 0.06, 0.09])], 0.0026, 1500, { eps: 0.0009, ao: [0.003, 0.007, 0.015] }); I.push(...O.kat(h, g, { maske: sabit(T.boya, PAL(1), 150), uv: p => [p[0] + p[2] * 0.3, p[1] + p[2]], agirlik: bas }));
  // karpit lambası
  const l0 = H(0.1060, 0.0800, 0), y = V.n(V.t(Z.A, V.s(Z.B, 0.10))), n = t => V.t(l0, V.s(y, t)); I.push(...O.kat(h, torna(l0, y, [[-0.012, 0.0060], [-0.010, 0.0120], [0.004, 0.0132], [0.010, 0.0198], [0.0115, 0.0202], [0.0108, 0.0184], [0.0060, 0.0130]], 20), { maske: sabit(T.metal, 210, 200), agirlik: bas })); I.push(...O.kat(h, torna(l0, y, [[0.0094, 0.0180], [0.0108, 0.0095], [0.0112, 0.0004]], 20), { maske: sabit(T.metal, 255, 255), agirlik: bas }));
  // çene kayışı
  const P = halka((x, a, b) => sansar(x, a, b), H(0.052, 0.002), V.n(V.t(Z.A, V.s(Z.B, -0.16))), 0.006, 26), m = O.kayis(null, P, 0.0085, 0.0022, 0, 34, { kapali: true, nrm: p => V.n(V.c(p, H(0.052, 0.002))) }); I.push(...O.kat(h, m, { maske: sabit(T.deri, 120), agirlik })); bitir('sKask', h, [I]);
}
function kazma() {
  const h = O.bos(), I = [], ag = p => omurga(kis(p[2], -0.20, 0.02)), a = [-0.060, 0.428, -0.255], b = [0.046, 0.440, 0.075], d = V.n(V.c(b, a)), n = t => V.t(a, V.s(d, t)), L = V.l(V.c(b, a)), yan = V.n(V.x(d, [0, 1, 0])), sap = kapsul(a, b, 0.0105);
  I.push(...O.kat(h, O.boru([n(0), n(0.004), n(0.10), n(0.22), n(L - 0.03), n(L)], [0.0085, 0.0108, 0.0098, 0.0094, 0.0105, 0.0125], 9, { uv: 0.010 }), { maske: sabit(T.boya, PAL(3), 70), agirlik: ag })); I.push(...O.kat(h, O.boru([n(0.001), n(0)], [0.0085, 0.0003], 9), { maske: sabit(T.boya, PAL(7), 40), agirlik: ag }));
  const m0 = n(L - 0.012), uc = s => { const N = [], R = []; for (let i = 0; i <= 7; i++) { const q = i / 7; N.push(V.t(V.t(m0, V.s(yan, s * q * 0.104)), V.t(V.s(d, -0.046 * q * q), [0, 0.006 - 0.022 * q * q, 0]))); R.push(0.0112 * Math.sqrt(1.012 - q * q)); } return O.boru(N, R, 6, { uv: 0.01 }); }; for (const s of [1, -1]) I.push(...O.kat(h, uc(s), { maske: sabit(T.metal, 88), agirlik: ag })); I.push(...O.kat(h, O.boru([n(L - 0.034), n(L - 0.030), n(L + 0.004), n(L + 0.008)], [0.0105, 0.0150, 0.0150, 0.0105], 8, { uv: 0.01 }), { maske: sabit(T.metal, 70), agirlik: ag }));
  const dolu = (x, y, z) => smin(sansar(x, y, z) - 0.010, sap(x, y, z), 0.018); I.push(...kusak(h, dolu, -0.150, 0.016, 0.0036, 0.0020, T.deri, 140, { y: 0.31, adim: 44 }), ...kusak(h, dolu, -0.015, 0.016, 0.0036, 0.0020, T.deri, 130, { y: 0.30, adim: 44 })); bitir('sKazma', h, [I]);
}
function gozluk() {
  const h = O.bos(), I = [], bas = () => [[6, 1]], bf = (x, y, z) => Z.basAlan(Math.abs(x), y, z);
  for (const s of [1, -1]) {
    const p = O.yakinlas(bf, H(0.0700, 0.080, 0.0290 * s), 0.004), nr = V.n(V.t(O.egim(bf, ...p, 0.004), hYon(0, 0.55, 0.10))), n = t => V.t(p, V.s(nr, t));
    I.push(...O.kat(h, torna(p, nr, [[-0.010, 0.0252], [0.0030, 0.0245], [0.0050, 0.0262], [0.0105, 0.0265], [0.0128, 0.0250], [0.0130, 0.0215], [0.0110, 0.0202], [0.0080, 0.0200]], 24), { maske: sabit(T.metal, 215, 190), agirlik: bas })); I.push(...O.kat(h, O.boru([n(-0.010), n(-0.002), n(0.003)], [0.0290, 0.0280, 0.0240], 20, { uv: 0.02 }), { maske: sabit(T.deri, 90), agirlik: bas }));
    I.push(...O.kat(h, torna(p, nr, [[0.0088, 0.0204], [0.0104, 0.0160], [0.0116, 0.0090], [0.0120, 0.0002]], 24, 0.01), { maske: sabit(T.boya, PAL(6), 245), agirlik: bas }));
  }
  const p0 = O.yakinlas(bf, H(0.0740, 0.085, 0), 0.0115); I.push(...O.kat(h, O.boru([V.t(p0, [0.013, 0, 0]), p0, V.t(p0, [-0.013, 0, 0])], [0.0042, 0.0036, 0.0042], 7, { uv: 0.01 }), { maske: sabit(T.metal, 190, 190), agirlik: bas }));
  const c = H(0.020, 0.018), P = halka(sansar, c, V.n(V.t(V.s(Z.A, 0.50), V.s(Z.B, -0.86))), 0.0065, 30), m = O.kayis(null, P, 0.0125, 0.0026, 0, 40, { kapali: true, nrm: p => V.n(V.c(p, c)) }); I.push(...O.kat(h, m, { maske: sabit(T.deri, 100), agirlik })); bitir('sGozluk', h, [I]);
}
function kemer() {
  const h = O.bos(), I = [], z = -0.085; I.push(...kusak(h, sansar, z, 0.062, 0.0050, 0.0115, T.deri, 95, { adim: 54 })); for (const dz of [-0.029, 0.029]) I.push(...kusak(h, sansar, z + dz, 0.0045, 0.0022, 0.0160, T.metal, 200, { adim: 54, z: 170 }));
  const P = halka(sansar, [0, 0.285, z], [0, 0, 1], 0.0170, 72, Math.PI / 2); for (const [i, k] of [[0, 1], [8, 0.80], [64, 0.80], [16, 0.72], [56, 0.72]]) {
    const p = P[i], n = V.n(O.egim(sansar, ...p, 0.004)), x = V.n(V.x([0, 0, 1], n)), y = V.x(n, x), f = (a, b, c) => { const q = V.c([a, b, c], p), u = V.d(q, x) / k, v = V.d(q, y) / k, w = V.d(q, n), s = Math.max(Math.abs(u) * 0.86 + Math.abs(v) * 0.5, Math.abs(v), Math.abs(u)), r = Math.hypot(u, v); let d = smax((Math.max(s, r * 0.93) - 0.0262) * k * 0.9, Math.abs(w) - 0.0034, 0.003); d = smin(d, elips(V.t(p, V.s(n, 0.003)), [0.0125 * k, 0.0125 * k, 0.0060], [y, n])(a, b, c), 0.002); return smax(d, -(Math.abs(r - 0.0185) - 0.0010) * k - 0.0012 + Math.max(0, 0.002 - w) * 0.6, 0.0008); };
    const g = O.yont(f, [V.t(p, [-0.034, -0.034, -0.034]), V.t(p, [0.034, 0.034, 0.034])], 0.0022, i ? 420 : 640, { eps: 0.0007, ao: [0.002, 0.005, 0.010] }); I.push(...O.kat(h, g, { maske: sabit(T.metal, 235, 180), uv: q => [q[0], q[2]], agirlik: q => omurga(z) }));
  } bitir('sKemer', h, [I]);
}
// Karabaş'ın dikenli tasması: Kangallar kurda karşı böyle demir dikenli tasma takar
function tasma() {
  const h = O.bos(), I = [], c = [0, 0.690, 0.318], n = V.n([0, 0.66, 0.75]), f = KP.kopek, ag = KP.agirlik, P = halka(f, c, n, 0.013, 30), m = O.kayis(f, P, 0.034, 0.005, 0.013, 44, { kapali: true }); I.push(...O.kat(h, m, { maske: sabit(T.deri, 80), agirlik: ag }));
  const Q = halka(f, c, n, 0.018, 13); Q.forEach((p, i) => { const g = V.n(O.egim(f, ...p, 0.006)); I.push(...O.kat(h, O.boru([p, V.t(p, V.s(g, 0.004)), V.t(p, V.s(g, 0.008)), V.t(p, V.s(g, 0.034))], [0.0100, 0.0095, 0.0060, 0.0006], 8, { uv: 0.01 }), { maske: sabit(T.metal, 175), agirlik: () => ag(p) })); }); bitir('kTasma', h, [I], false);
}
module.exports = { yap() { yazma(); heybe(); fisek(); kask(); kazma(); gozluk(); kemer(); tasma(); } };
if (require.main === module) module.exports.yap();
