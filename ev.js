// =============================================================
// Kümes Soygunu - ÇİFTÇİNİN KONAĞI: altı moloz taş, üstü ahşap karkaslı (himiş), kiremit saçaklı, damı düz iki katlı köy evi.
// Bütün ölçüler dunya.js'teki çarpışma kutularından okunur; duvar taş taş, saçak kiremit kiremit kurulur.
// Yerel yüz ekseni: x duvar boyunca (dışarıdan bakınca soldan sağa), y yukarı, z dışarı. t(v): dünya koordinatından yerel x'e.
// =============================================================

const Ev = (() => {
  const T = THREE, PI = Math.PI, D = Dunya, E = D.EV, C = D.CUMBA, KY = 3.2, DAM = 6.4, NA = 0.2, NI = 0.15;
  const { Kalem, Torba, parcala, zar, ton, cy, lamba, tekerAvize, kilim, doseme, tavan, resim, perde, lambalar } = Alet, { torna, kure, silindir, yer, boru, uzat, geoYap } = Sekil;
  const LX = E.x2 - E.x1, LZ = E.z2 - E.z1, CX = (E.x1 + E.x2) / 2, CZ = (E.z1 + E.z2) / 2;
  const PEN = D.OLCU.pen, KAPI_Y = D.OLCU.kapi, UP = D.OLCU.up, UST = D.OLCU.ust;      // zemin pencereleri (alt kanadı kalkık), kapılar, üst kat pencereleri
  const TAS = 0.52, TASN = 0.2;                 // üst katın dış yüzü: önde ve arkada taşar, yanlarda duvarla bir
  const MES = '#5a4735', MES2 = '#463729', KEPENK = '#50685a', SIVA = '#f3eadb';

  const YUZ = {
    on: { m: k => k.ic(CX, 0, E.z1, PI), L: LX, t: v => -(v - CX), acik: D.ON, n: TAS, ust: UST.on },
    arka: { m: k => k.ic(CX, 0, E.z2, 0), L: LX, t: v => v - CX, acik: D.ARKA, n: TAS, ust: UST.arka },
    dogu: { m: k => k.ic(E.x2, 0, CZ, PI / 2), L: LZ, t: v => -(v - CZ), acik: D.DOGU, n: TASN, ust: UST.dogu },
    bati: { m: k => k.ic(E.x1, 0, CZ, -PI / 2), L: LZ, t: v => v - CZ, acik: D.BATI, n: TASN, ust: UST.bati },
  };
  const kapiMi = (y, a) => a === D.KAPILAR[y], aralik = (Y, a, y1, y2) => { const p = Y.t(a[0]), q = Y.t(a[1]); return { t1: Math.min(p, q), t2: Math.max(p, q), y1, y2 }; };

  // ================= Dış yüz =================
  function disYuz(k, ad) {
    const Y = YUZ[ad], F = Y.m(k), L = Y.L + 2 * NA, B = Y.acik.map(a => ({ ...aralik(Y, a, kapiMi(ad, a) ? 0 : PEN.y1, kapiMi(ad, a) ? KAPI_Y : PEN.y2), kapi: kapiMi(ad, a) }));
    // --- alt kat: moloz taş örgü; aralarında ahşap hatıllar ---
    for (const [a, b, c, d] of parcala(-L / 2, L / 2, 0, KY - 0.06, B)) { const n = Math.max(1, Math.round((b - a) / 2.6)); for (let i = 0; i < n; i++) F.q('moloz', [a + (b - a) * i / n, c, NA], [(b - a) / n, 0, 0], [0, d - c, 0], '#ffffff', { uvx: a + (b - a) * i / n + 40 + ad.length * 1.7, uvy: c, oyna: 0 }); }
    const hatil = (y, h) => { for (const [a, b] of parcala(-L / 2 + 0.02, L / 2 - 0.02, y, y + h, B.map(b => ({ ...b, t1: b.t1 - 0.16, t2: b.t2 + 0.16 })))) for (let t = a; t < b - 0.02;) { const w = b - t < 4.4 ? b - t : 2.6 + zar() * 1.6; F.k('tahta', t + w / 2, y, NA + 0.004, w - 0.006, h, 0.10, MES, 0.014, { oyna: 0.12 }); t += w; } }; hatil(1.16, 0.12); hatil(2.36, 0.13);
    // boşlukların içi (taş söve)
    B.forEach(b => { const w = b.t2 - b.t1, h = b.y2 - b.y1, r = '#e9e2d6'; F.q('moloz', [b.t1, b.y1, NA], [0, 0, -2 * NA], [0, h, 0], r).q('moloz', [b.t2, b.y1, -NA], [0, 0, 2 * NA], [0, h, 0], r).q('moloz', [b.t1, b.y2, -NA], [w, 0, 0], [0, 0, 2 * NA], r); if (!b.kapi) F.q('moloz', [b.t1, b.y1, NA], [w, 0, 0], [0, 0, -2 * NA], r); });
    // köşe taşları: biri uzun biri kısa
    [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) { const w = i % 2 ? 0.66 : 0.40, h = 0.345; F.k('tas', s * (L / 2 - w / 2 + 0.025), i * h + 0.004, NA - 0.015, w, h - 0.012, 0.09, '#c3b69d', 0.028, { oyna: 0.10 }); } });
    // subasman: duvarın dibinde bir sıra iri kesme taş; üst kenarı yağmur aksın diye pahlı
    for (const [a, c] of parcala(-L / 2 + 0.42, L / 2 - 0.42, 0, 0.3, B.filter(b => b.kapi).map(b => ({ ...b, t1: b.t1 - 0.40, t2: b.t2 + 0.40, y1: -1 })))) for (let t = a; t < c - 0.02;) { const w = c - t < 1.5 ? c - t : 0.62 + zar() * 0.70, h = 0.27 + zar() * 0.035; F.k('tas', t + w / 2, -0.06, NA + 0.005 + zar() * 0.012, w - 0.010, h + 0.06, 0.13, ['#a79d8b', '#b1a793', '#9c9382', '#aea08a'][Math.floor(zar() * 4)], 0.030, { oyna: 0.10 }); t += w; }
    B.forEach(b => b.kapi ? disKapi(F, b) : altPencere(F, b));
    ustYuz(k, F, ad, Y);
  }
  // zemin pencereleri: ahşap kasa, üstte sabit camlı kanat (alttaki yukarı kaldırılmış), taş denizlik, iki yana açık kepenk
  function altPencere(F, b) {
    const w = b.t2 - b.t1, cx = (b.t1 + b.t2) / 2, h = b.y2 - b.y1, c = '#6a4a2e'; F.k('tahta', cx, b.y2, NA - 0.03, w + 0.66, 0.24, 0.17, MES, 0.022).k('tahta', cx, b.y2 + 0.24, NA + 0.02, w + 0.54, 0.045, 0.24, MES2, 0.012);
    [-1, 1].forEach(s => { F.k('tas', cx + s * (w / 2 + 0.12), b.y1 - 0.02, NA - 0.01, 0.24, h * 0.36, 0.10, '#cbbfa8', 0.02).k('tas', cx + s * (w / 2 + 0.09), b.y1 + h * 0.36 - 0.01, NA - 0.01, 0.18, h * 0.30, 0.10, '#c0b49d', 0.02).k('tas', cx + s * (w / 2 + 0.12), b.y1 + h * 0.66, NA - 0.01, 0.24, h * 0.34, 0.10, '#c8bca6', 0.02); });
    F.k('tas', cx, b.y1 - 0.12, NA + 0.06, w + 0.44, 0.12, 0.36, '#cfc4b0', 0.022);
    kasa(F, cx, b.y1, w, h, -0.02, c, true);
    [-1, 1].forEach(s => { const x = cx + s * (w / 2 + 0.25), G = F.ic(x, b.y1 - 0.02, NA + 0.075, -s * 0.13), kw = w / 2 - 0.04, H = h + 0.03; for (let i = 0; i < 4; i++) G.k('boyali', s * (kw * (i + 0.5) / 4), 0, 0, kw / 4 - 0.005, H, 0.028, KEPENK, 0.005, { oyna: 0.12 }); [0.22, H - 0.33].forEach(y => { G.k('boyali', s * kw / 2, y, 0.024, kw - 0.03, 0.11, 0.024, KEPENK, 0.006).k('demir', s * kw * 0.30, y + 0.035, 0.040, kw * 0.60, 0.036, 0.008, '#3f3a36', 0.003).g('demir', silindir(0.016, 0.016, 0.075, 8), yer(s * 0.008, y + 0.015, 0.036), '#3f3a36'); }); G.cubuk('boyali', [s * 0.07, 0.35, 0.024], [s * (kw - 0.07), H - 0.36, 0.024], 0.085, 0.022, KEPENK, 0.005); });
  }
  // pencere kasası ve camlı kanatlar. kalkik: alt kanat yukarı itilmiş, alt yarı açık
  function kasa(F, cx, y, w, h, z, c, kalkik) {
    const m = kalkik ? PEN.orta - PEN.y1 : h * 0.5; [-1, 1].forEach(s => F.k('tahta', cx + s * (w / 2 - 0.035), y, z, 0.07, h, 0.13, c, 0.008)); F.k('tahta', cx, y + h - 0.07, z, w - 0.14, 0.07, 0.13, c, 0.008).k('tahta', cx, y, z, w - 0.14, 0.05, 0.15, c, 0.008);
    const n = w > 2 ? 3 : w > 1.1 ? 2 : 1, kw = (w - 0.14) / n; for (let i = 1; i < n; i++) F.k('tahta', cx - w / 2 + 0.07 + i * kw, y + (kalkik ? m : 0.05), z, 0.065, h - 0.07 - (kalkik ? m : 0.05), 0.11, c, 0.008);
    const kanat = (kx, y0, y1, kz) => { const a = kx - kw / 2 + 0.03, b = kx + kw / 2 - 0.03, H = y1 - y0; [-1, 1].forEach(s => F.k('tahta', kx + s * (kw / 2 - 0.052), y0, kz, 0.045, H, 0.036, c, 0.006)); [y0, y1 - 0.05].forEach(q => F.k('tahta', kx, q, kz, kw - 0.14, 0.05, 0.036, c, 0.006)); F.k('tahta', kx, y0 + 0.05, kz, 0.022, H - 0.1, 0.028, c, 0.003).k('tahta', kx, y0 + H / 2 - 0.011, kz, kw - 0.14, 0.022, 0.028, c, 0.003); F.q('pencam', [a, y0 + 0.02, kz + 0.004], [b - a, 0, 0], [0, H - 0.04, 0], [1, 1, 1]); };
    for (let i = 0; i < n; i++) { const kx = cx - w / 2 + 0.07 + (i + 0.5) * kw; kanat(kx, y + m, y + h - 0.07, z + 0.026); if (kalkik) kanat(kx, y + m - 0.05, y + h - 0.12, z - 0.022); else kanat(kx, y + 0.05, y + m + 0.03, z - 0.022); }
    if (kalkik) for (let i = 0; i < n; i++) { const kx = cx - w / 2 + 0.07 + (i + 0.5) * kw; F.k('demir', kx, y + m - 0.035, z - 0.052, 0.09, 0.02, 0.025, '#3b3733', 0.004); }
  }
  function disKapi(F, b) {
    const w = b.t2 - b.t1, cx = (b.t1 + b.t2) / 2; F.k('tahta', cx, b.y2, NA - 0.04, w + 0.56, 0.30, 0.24, MES, 0.026).k('tahta', cx, b.y2 + 0.30, NA + 0.02, w + 0.7, 0.055, 0.30, MES2, 0.014);
    [-1, 1].forEach(s => { F.k('tahta', cx + s * (w / 2 - 0.05), 0, NA - 0.06, 0.13, b.y2, 0.16, MES, 0.016); for (let i = 0; i < 6; i++) F.k('tas', cx + s * (w / 2 + (i % 2 ? 0.13 : 0.19)), i * 0.402 + 0.003, NA - 0.005, i % 2 ? 0.26 : 0.38, 0.392, 0.11, '#c8bca6', 0.024, { oyna: 0.10 }); });
    F.k('tas', cx, -0.10, NA + 0.40, w + 0.9, 0.17, 0.90, '#b8ad99', 0.045, { oyna: 0.03 }).k('tas', cx, -0.10, NA + 0.98, w + 1.7, 0.11, 0.70, '#aca28f', 0.045, { oyna: 0.03 }).k('tas', cx, -0.02, 0, w, 0.045, 2 * NA + 0.1, '#a89d89', 0.012);
    F.k('ihasir', cx, 0.072, NA + 0.36, 1.15, 0.016, 0.62, '#a08a5e', 0.004);
  }

  // --- üst kat: ahşap karkas arası eski kireç sıva; önde ve arkada kiriş uçlarının üstünde taşar ---
  function ustYuz(k, F0, ad, Y) {
    const n0 = Y.n, yan = ad === 'dogu' || ad === 'bati', L = yan ? Y.L + 2 * TAS : Y.L + 2 * TASN, F = F0, alt = KY - 0.10, ust = DAM + 0.22, U = Y.ust.map(a => aralik(Y, a, UP.y1, UP.y2)), cum = ad === 'on' ? { t1: -C.x2, t2: -C.x1, y1: alt, y2: DAM - 0.18 } : null, B = cum ? [...U, cum] : U;
    for (const [a, b, c, d] of parcala(-L / 2, L / 2, alt, ust, B)) { const m = Math.max(1, Math.round((b - a) / 3)); for (let i = 0; i < m; i++) F.q('siva', [a + (b - a) * i / m, c, n0 - 0.018], [(b - a) / m, 0, 0], [0, d - c, 0], SIVA, { uvx: a + (b - a) * i / m + 7.3 * ad.length, uvy: c, oyna: 0.02 }); }
    U.forEach(u => { const w = u.t2 - u.t1, h = u.y2 - u.y1, d = n0 + NA; F.q('siva', [u.t1, u.y1, n0], [0, 0, -d], [0, h, 0], SIVA).q('siva', [u.t2, u.y1, -NA], [0, 0, d], [0, h, 0], SIVA).q('siva', [u.t1, u.y2, -NA], [w, 0, 0], [0, 0, d], SIVA); F.k('tahta', (u.t1 + u.t2) / 2, u.y1 - 0.035, (n0 - NA) / 2, w, 0.035, d, '#7a5a3a', 0.004); });
    // karkas: taban kirişi, baş kirişi, ara kuşak, dikmeler, çapraz payandalar
    const z = n0 + 0.012, boy = (y, h, dr, r = MES) => { for (const [a, b] of parcala(-L / 2 + 0.01, L / 2 - 0.01, y, y + h, B.map(q => ({ ...q, y1: q === cum ? q.y1 : q.y1 - 0.04, t1: q.t1 - (q === cum ? 0 : 0.1), t2: q.t2 + (q === cum ? 0 : 0.1) })))) for (let t = a; t < b - 0.02;) { const w = b - t < 5 ? b - t : 3 + zar() * 1.8; F.k('tahta', t + w / 2, y, z, w - 0.005, h, dr, r, 0.014, { oyna: 0.12 }); t += w; } };
    boy(KY - 0.09, 0.21, 0.13); boy(DAM - 0.24, 0.20, 0.13); boy(UP.y1 - 0.16, 0.13, 0.095);
    const G = [-L / 2 + 0.09, L / 2 - 0.09]; B.forEach(u => G.push(u.t1 - 0.075, u.t2 + 0.075)); G.sort((a, b) => a - b); const DR = [];
    for (let i = 0; i < G.length - 1; i++) { DR.push(G[i]); const f = G[i + 1] - G[i], m = Math.max(1, Math.round(f / 1.35)), ic = B.some(u => G[i] < u.t1 && G[i + 1] > u.t2); if (!ic) for (let j = 1; j < m; j++) DR.push(G[i] + f * j / m); } DR.push(G[G.length - 1]);
    const y0 = KY + 0.12, y3 = DAM - 0.24; DR.forEach(t => F.k('tahta', t, y0, z - 0.004, 0.15 + zar() * 0.02, y3 - y0, 0.105, MES, 0.014, { oyna: 0.12 }));
    for (let i = 0; i < DR.length - 1; i++) { const a = DR[i] + 0.08, b = DR[i + 1] - 0.08; if (b - a < 0.5) continue; const pen = U.find(u => a > u.t1 - 0.2 && b < u.t2 + 0.2 && a < u.t2), cm = cum && a > cum.t1 - 0.2 && b < cum.t2 + 0.2; if (cm) continue; const s = i % 2, q = (p, r, d = 0.115) => F.cubuk('tahta', [...p, z - 0.018], [...r, z - 0.018], d, 0.07, MES, 0.010);
      const ya = UP.y1 - 0.17; if (pen) { F.k('tahta', (a + b) / 2, y0, z - 0.012, 0.11, ya - y0, 0.08, MES, 0.01); continue; }
      if (b - a < 1.5 && i % 3 !== 1) { q(s ? [a, y0] : [b, y0], s ? [b, ya] : [a, ya]); q(s ? [b, UP.y1 - 0.02] : [a, UP.y1 - 0.02], s ? [a, y3] : [b, y3]); } else F.k('tahta', (a + b) / 2, 4.92, z - 0.012, b - a, 0.10, 0.08, MES, 0.01); }
    U.forEach(u => ustPencere(F, u, n0));
    // taşan katın altı: kiriş uçları, kaplama, eğri payandalar
    if (!yan) { F.q('tahta', [-L / 2, KY - 0.095, NA - 0.02], [L, 0, 0], [0, 0, n0 - NA + 0.02], '#7d6043', { cevir: false }); const m = Math.round(L / 0.62); for (let i = 0; i <= m; i++) { const t = -L / 2 + 0.12 + (L - 0.24) * i / m; if (cum && t > cum.t1 - 0.1 && t < cum.t2 + 0.1) continue; F.k('tahta', t, KY - 0.255, (NA + n0) / 2 + 0.03, 0.12, 0.16, n0 - NA + 0.22, '#6b4d31', 0.02, { oyna: 0.16 }); }
      const pay = boru([[0, 2.42, NA - 0.02], [0, 2.62, NA + 0.10], [0, 2.80, NA + 0.24], [0, KY - 0.255, n0 - 0.03]], 0.062, { seg: 7 }); [-14.6, -12.95, -10.0, -8.6, -5.5, -3.6, 3.6, 5.5, 8.6, 10.0, 12.95, 14.6].forEach(t => { if (!Y.acik.some(a => { const q = aralik(Y, a, 0, 0); return t > q.t1 - 0.45 && t < q.t2 + 0.45; })) F.g('tahta', pay, yer(t, 0, 0), MES, { oyna: 0.12 }); }); }
  }
  // üst katın uzun ince pencereleri: gerçek cam, dışa açık ince kepenk, altında sardunya tenekesi
  let cicekSira = 0;
  function ustPencere(F, u, n0) {
    const w = u.t2 - u.t1, h = u.y2 - u.y1, cx = (u.t1 + u.t2) / 2, c = '#6a4a2e'; kasa(F, cx, u.y1, w, h, n0 - 0.12, c, false);
    F.k('tahta', cx, u.y2, n0 + 0.03, w + 0.36, 0.13, 0.14, c, 0.016).k('tahta', cx, u.y2 + 0.13, n0 + 0.055, w + 0.46, 0.035, 0.21, MES2, 0.01).k('tahta', cx, u.y1 - 0.055, n0 + 0.06, w + 0.34, 0.055, 0.24, c, 0.012); [-1, 1].forEach(s => F.k('tahta', cx + s * (w / 2 + 0.055), u.y1, n0 + 0.028, 0.11, h, 0.11, c, 0.012));
    [-1, 1].forEach(s => { const kw = Math.min(0.62, w / 2 - 0.04), G2 = F.ic(cx + s * (w / 2 + 0.12), u.y1, n0 + 0.085, -s * (0.10 + zar() * 0.18)); [0, kw - 0.055].forEach(q => G2.k('boyali', s * (q + 0.028), 0, 0, 0.055, h, 0.03, KEPENK, 0.005)); [0, h * 0.5 - 0.04, h - 0.075].forEach(y => G2.k('boyali', s * kw / 2, y, 0, kw - 0.11, 0.075, 0.028, KEPENK, 0.005)); for (let i = 0; i < 2; i++) for (let j = 0; j < 9; j++) G2.k('boyali', s * kw / 2, 0.09 + i * h * 0.5 + j * (h * 0.5 - 0.13) / 9, 0, kw - 0.10, 0.052, 0.008, KEPENK, 0, { rx: 0.6, oyna: 0.1 }); });
    if (++cicekSira % 2) sardunya(F, cx + (zar() - 0.5) * w * 0.4, u.y1, n0 + 0.10); if (cicekSira % 3 === 1) sardunya(F, cx - w * 0.32, u.y1, n0 + 0.10);
  }
  let _yap = null, _kum = null; const yaprakGeo = () => (_yap ??= (() => { const P = [], N = [], U = [], I = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI * 1.7 + 0.45, r = 0.034 * (1 + 0.10 * Math.cos(i * PI)); P.push(Math.sin(a) * r, 0.004 + 0.006 * Math.cos(i * 2.2), Math.cos(a) * r); N.push(Math.sin(a) * 0.4, 0.9, Math.cos(a) * 0.4); U.push(i / 8, 1); } P.push(0, 0, 0); N.push(0, 1, 0); U.push(0.5, 0); for (let i = 0; i < 8; i++) I.push(9, i, i + 1, 9, i + 1, i); return Sekil.geoYap(P, N, U, I); })());
  const cicekGeo = () => (_kum ??= Sekil.boz(kure([0.036, 0.030, 0.036], 10, 7), 0.011, 70));
  // teneke kutuda sardunya
  function sardunya(F, x, y, z, s = 1) {
    const kt = ['#8d8a80', '#7d6a45', '#6d7f86'][Math.floor(zar() * 3)]; F.g('sac', silindir(0.085, 0.080, 0.17, 18, 0.004), yer(x, y, z, 0, zar() * 6, 0, s), kt); const cr = ['#b3202a', '#c2414e', '#d8d0c8', '#a91c3c'][Math.floor(zar() * 4)];
    for (let i = 0; i < 26; i++) { const a = zar() * 6.28, r = Math.sqrt(zar()) * 0.15 * s, yy = y + (0.19 + zar() * 0.17 - r * 0.3) * s; F.g('bitki', yaprakGeo(), yer(x + Math.cos(a) * r, yy, z + Math.sin(a) * r, (zar() - 0.5) * 1.1, a, (zar() - 0.5) * 0.9, s * (0.9 + zar() * 0.7)), zar() < 0.5 ? '#3f6a2c' : '#567f36', { oyna: 0.18 }); }
    for (let i = 0; i < 6; i++) { const a = zar() * 6.28, r = Math.sqrt(zar()) * 0.11 * s, yy = y + (0.36 + zar() * 0.12) * s; F.cubuk('bitki', [x + Math.cos(a) * r * 0.4, y + 0.17 * s, z + Math.sin(a) * r * 0.4], [x + Math.cos(a) * r, yy, z + Math.sin(a) * r], 0.005, 0.005, '#6a8a44', 0).g('bitki', cicekGeo(), yer(x + Math.cos(a) * r, yy, z + Math.sin(a) * r, zar(), zar() * 6, 0, s * (0.8 + zar() * 0.5)), cr, { oyna: 0.2 }); }
  }

  // ================= Cumba: üst katta ön kapının üstünden taşan, üç yanı pencereli köşe =================
  function cumba(k, k1) {
    const F = YUZ.on.m(k), I = YUZ.on.m(k1), W = C.x2 - C.x1 + 0.2, n1 = -C.z + 0.1, n0 = NA, De = n1 - n0, y0 = KY - 0.10, pA = 4.02, pU = 5.62, yT = DAM - 0.04, c = MES;
    F.q('tahta', [-W / 2, y0, n0], [W, 0, 0], [0, 0, De], '#7d6043'); for (let i = 0; i < 9; i++) F.k('tahta', -W / 2 + 0.16 + i * (W - 0.32) / 8, y0 - 0.17, n0 + De / 2 + 0.08, 0.12, 0.17, De + 0.24, '#6b4d31', 0.022, { oyna: 0.16 });
    F.k('tahta', 0, y0 - 0.02, n1 + 0.005, W + 0.10, 0.24, 0.13, c, 0.018); [-1, 1].forEach(s => F.k('tahta', s * (W / 2 + 0.005), y0 - 0.02, n0 + De / 2, 0.13, 0.24, De + 0.05, c, 0.018));
    [-2.5, -1.62, 1.62, 2.5].forEach(t => F.g('tahta', boru([[t, KY - 1.12, n0 - 0.03], [t, KY - 0.80, n0 + 0.16], [t, KY - 0.52, n0 + 0.52], [t, y0 - 0.16, n1 - 0.10]], 0.072, { seg: 8 }), null, c));
    const yuzler = [[F.ic(0, 0, n1), I.ic(0, 0, n1), W, 5], [F.ic(-W / 2, 0, n0 + De / 2, -PI / 2), I.ic(-W / 2, 0, n0 + De / 2, -PI / 2), De, 1], [F.ic(W / 2, 0, n0 + De / 2, PI / 2), I.ic(W / 2, 0, n0 + De / 2, PI / 2), De, 1]];
    yuzler.forEach(([G, J, L, n], yi) => {
      const w = L / n; G.k('siva', 0, KY + 0.10, -0.045, L - 0.02, pA - KY - 0.12, 0.09, SIVA, 0.004, { oyna: 0.02 }).k('tahta', 0, pA - 0.04, 0.022, L + 0.10, 0.075, 0.17, c, 0.014).k('tahta', 0, pU, 0.012, L + 0.06, 0.14, 0.12, c, 0.014); G.k('tahta', 0, pU + 0.14, -0.03, L, yT - pU - 0.14, 0.06, '#6d5033', 0.004);
      for (let i = 0; i <= n; i++) if (yi === 0 || i === (yi === 1 ? 1 : 0) || n > 1) G.k('tahta', -L / 2 + i * w + (i === 0 ? 0.06 : i === n ? -0.06 : 0), KY + 0.08, 0.006, 0.135, yT - KY - 0.08, 0.13, c, 0.016);
      for (let i = 0; i < n; i++) { const x = -L / 2 + (i + 0.5) * w, ww = w - 0.14; kasa(G, x, pA + 0.03, ww, pU - pA - 0.03, -0.03, '#6a4a2e', false); G.cubuk('tahta', [x - ww / 2 + 0.03, KY + 0.16, 0.012], [x + ww / 2 - 0.03, pA - 0.07, 0.012], 0.085, 0.045, c, 0.008).cubuk('tahta', [x + ww / 2 - 0.03, KY + 0.16, 0.008], [x - ww / 2 + 0.03, pA - 0.07, 0.008], 0.085, 0.045, c, 0.008);
        // alt yarısında ahşap kafes (çapraz ince çıtalar)
        const kh = (pU - pA) * 0.40, N = 7; for (let j = 0; j < N; j++) { const q = -ww / 2 + 0.10 + (ww - 0.20) * j / (N - 1); G.cubuk('tahta', [x + q, pA + 0.06, 0.055], [x + Math.max(-ww / 2 + 0.08, Math.min(ww / 2 - 0.08, q + kh * 0.55)), pA + kh, 0.055], 0.017, 0.010, '#7d5a38', 0).cubuk('tahta', [x + q, pA + 0.06, 0.066], [x + Math.max(-ww / 2 + 0.08, Math.min(ww / 2 - 0.08, q - kh * 0.55)), pA + kh, 0.066], 0.017, 0.010, '#7d5a38', 0); } G.k('tahta', x, pA + kh - 0.01, 0.060, ww - 0.10, 0.035, 0.035, '#6a4a2e', 0.005); }
      // iç yüz: lambri, denizlik, pencere üstü
      J.k('iboyali', 0, KY, -0.105, L - 0.02, pA - KY, 0.025, '#8f9c86', 0.003, { oyna: 0.02 }).k('icila', 0, pA - 0.03, -0.12, L - 0.04, 0.04, 0.20, '#7a5636', 0.01).k('icila', 0, pU + 0.02, -0.11, L - 0.02, 0.13, 0.05, '#7a5636', 0.01).k('isiva', 0, pU + 0.14, -0.10, L - 0.02, 0.34, 0.03, '#ece6d6', 0);
      for (let i = 0; i <= n; i++) J.k('icila', -L / 2 + i * w + (i === 0 ? 0.10 : i === n ? -0.10 : 0), pA, -0.11, 0.12, pU - pA + 0.04, 0.05, '#7a5636', 0.008); const m = Math.round(L / 0.36); for (let i = 1; i < m; i++) J.k('iboyali', -L / 2 + i * L / m, KY + 0.10, -0.122, 0.03, pA - KY - 0.2, 0.014, '#a3ae98', 0.003);
    });
    // iç döşeme ve tavan
    const X = k1.ic(0, 0, 0); doseme(X, KY + 0.006, C.x1 + 0.1, C.x2 - 0.1, C.z + 0.1, 0.0, '#83684e', 'idoseme'); for (let i = 0; i < 6; i++) X.q('itahta', [C.x1 + 0.1 + i * (C.x2 - C.x1 - 0.2) / 6 + 0.003, DAM - 0.32, C.z + 0.1], [(C.x2 - C.x1 - 0.2) / 6 - 0.006, 0, 0], [0, 0, 1.5], '#9a7650', { uvx: zar() * 5, uvy: zar() * 5, oyna: 0.12 });
    X.k('icila', 0, DAM - 0.52, 0.0, W - 0.1, 0.22, 0.46, '#6a482b', 0.018); [-1, 1].forEach(s => X.k('icila', s * (W / 2 - 0.12), KY, 0.0, 0.16, DAM - 0.52 - KY, 0.42, '#6a482b', 0.016)); perdeler(X.ic(0, 0, 0.0), C.x1 + 0.45, C.x2 - 0.45);
    function perdeler(P, a, b) { [[a, 1], [b, -1]].forEach(([x, s]) => perde(P.ic(x, 0, 0.27), 0, KY + 0.08, 0.62, 2.58, '#8c3a2e', x < 0 ? -1 : 1)); P.g('ipirinc', silindir(0.016, 0.016, b - a + 0.7, 10), yer(a - 0.35, KY + 2.66, 0.27, 0, 0, -PI / 2), '#b08a44'); }
  }

  // ================= Kiremit saçak =================
  function olukGeo(rOn, rArka, L, cukur, n = 6) {
    const P = [], N = [], U = [], I = [], A = cukur ? 1.15 : 1.45, kal = 0.014, y = (c, r) => cukur ? r - c * r : c * r - Math.cos(A) * r + 0.012;
    [[0, rArka], [L, rOn]].forEach(([z, r]) => { for (let i = 0; i <= n; i++) { const a = -A + 2 * A * i / n, s = Math.sin(a), c = Math.cos(a); P.push(s * r, y(c, r), z); N.push(cukur ? -s : s, c, 0); U.push(a * r, z); } });
    for (let i = 0; i < n; i++) { const a = i, b = i + 1, d = i + n + 1, c = d + 1; I.push(a, d, b, b, d, c); }
    const b0 = P.length / 3; for (let i = 0; i <= n; i++) { const a = -A + 2 * A * i / n, s = Math.sin(a), c = Math.cos(a), q = cukur ? rOn + kal : rOn - kal; P.push(s * rOn, y(c, rOn), L, s * q, cukur ? rOn - c * q : c * q - Math.cos(A) * rOn + 0.012, L); N.push(0, 0, 1, 0, 0, 1); U.push(a * rOn, 0, a * rOn, kal); } for (let i = 0; i < n; i++) { const u = b0 + i * 2, v = u + 2; if (cukur) I.push(u + 1, v + 1, v, u + 1, v, u); else I.push(u + 1, v + 1, v, u + 1, v, u); }
    if (n < 6) I.length = n * 6; return Sekil.azEkle(Sekil.geoYap(P, N, U, I), n < 6 ? null : () => olukGeo(rOn, rArka, L, cukur, cukur ? 2 : 3));
  }
  const _km = {}; const kiremitGeo = () => (_km.g ??= { kap: olukGeo(0.080, 0.068, 0.40, false), oluk: olukGeo(0.086, 0.076, 0.40, true), hk: harcGeo(true), ho: harcGeo(false) });
  // ilk sıranın ağzını kapatan kireç harcı (aşağıdan bakınca kiremidin içi görünmesin)
  function harcGeo(kap) {
    const r = kap ? 0.080 : 0.086, A = kap ? 1.45 : 1.15, n = 8, P = [], N = [], U = [], I = [], z = 0.396; for (let i = 0; i <= n; i++) { const a = -A + 2 * A * i / n, x = Math.sin(a) * r * (kap ? 0.99 : 1.02), y = kap ? Math.cos(a) * r - Math.cos(A) * r + 0.012 : r - Math.cos(a) * r; P.push(x, y, z, x, kap ? -0.030 : -0.055, z - 0.012); N.push(0, -0.1, 1, 0, -0.1, 1); U.push(x, y, x, 0); } for (let i = 0; i < n; i++) { const q = i * 2; I.push(q, q + 1, q + 3, q, q + 3, q + 2); } return Sekil.geoYap(P, N, U, I);
  }
  const KR = ['#a5643a', '#98552f', '#b07c50', '#8a5032', '#ab8560', '#9c6b46', '#744a30', '#83785c'];
  const kr = () => KR[Math.min(7, Math.floor(Math.pow(zar(), 1.25) * 8))];
  // Eğimli kiremit yüzeyi. F: yerel çerçeve; n0,y0 üst kenar, n1,y1 alt kenar (dışarı); sinir(n) → [t1,t2] o sıradaki yatay aralık; bos: [[t1,t2]]
  function kiremitle(F, n0, y0, n1, y1, sinir, bos = []) {
    const { kap, oluk, hk, ho } = kiremitGeo(), HC = ['#b3a78f', '#a89a80', '#bdb29a'], L = Math.hypot(n1 - n0, y0 - y1), a = Math.atan2(y0 - y1, n1 - n0), ca = Math.cos(a), sa = Math.sin(a);
    for (let s = L - 0.37; s > -0.30; s -= 0.31) { const n = n0 + ca * s, y = y0 - sa * s, nm = n + ca * 0.24, [t1, t2] = sinir(nm); for (let i = Math.ceil(t1 / 0.2); i * 0.2 <= t2; i++) { const t = i * 0.2; if (bos.some(b => t > b[0] - 0.10 && t < b[1] + 0.02)) continue; const e = { oyna: 0.10, uvx: zar() * 2, uvy: zar() * 2 }, dip = s > L - 0.38;
      const Mo = yer(t + (zar() - 0.5) * 0.008, y + 0.012, n, a - 0.045, (zar() - 0.5) * 0.02, 0); F.g('kiremit', oluk, Mo, kr(), e); if (dip) F.g('kirec', ho, Mo, HC[i & 1], { oyna: 0.12 }); if (t + 0.1 < t2 - 0.02) { const Mk = yer(t + 0.1 + (zar() - 0.5) * 0.010, y + 0.052 + zar() * 0.004, n + 0.004, a - 0.05 + (zar() - 0.5) * 0.02, (zar() - 0.5) * 0.03, 0); F.g('kiremit', kap, Mk, kr(), { oyna: 0.10, uvx: zar() * 2, uvy: zar() * 2 }); if (dip) F.g('kirec', hk, Mk, HC[2], { oyna: 0.12 }); } } }
  }
  function yonlu(p, z, u, s = 1) { const Z = new T.Vector3(...z).normalize(), X = new T.Vector3(...u).cross(Z).normalize(), Yy = Z.clone().cross(X), m = new T.Matrix4().makeBasis(X, Yy, Z); m.setPosition(...p); return m.multiply(new T.Matrix4().makeScale(...(Array.isArray(s) ? s : [s, s, s]))); }
  function sacak(k) {
    const n0 = 0.15, y0 = DAM + 0.47, n1 = 1.14, y1 = DAM - 0.10, { kap } = kiremitGeo(), dis = D.MERDIVENLER.find(m => m.tur === 'dis'), agac = D.MERDIVENLER.find(m => m.tur === 'agac');
    for (const ad of ['on', 'arka', 'dogu', 'bati']) {
      const Y = YUZ[ad], F = Y.m(k), H = Y.L / 2, g = ad === 'dogu' ? aralik(Y, [dis.z1 - 0.12, dis.z2 + 0.12]) : ad === 'bati' ? aralik(Y, [agac.z1 - 0.12, agac.z2 + 0.12]) : null, bos = g ? [[g.t1, g.t2]] : [];
      kiremitle(F, n0, y0, n1, y1, n => [-H - n + 0.03, H + n - 0.03], bos);
      const par = g ? [[-1, g.t1], [g.t2, 1]] : [[-1, 1]];
      par.forEach(([a, b]) => { const u = (v, n) => v === -1 ? -H - n : v === 1 ? H + n : v, A = [u(a, n0), y0 - 0.025, n0], B = [u(b, n0), y0 - 0.025, n0], Cc = [u(b, n1), y1 - 0.025, n1], Dd = [u(a, n1), y1 - 0.025, n1]; F.q4('tahta', [A, B, Cc, Dd], '#8a6b4a', { cevir: false }).q4('tahta', [Dd, Cc, B, A], '#4a3726'); const w = Cc[0] - Dd[0]; F.k('tahta', Dd[0] + w / 2, y1 - 0.095, n1 - 0.012, w, 0.085, 0.032, '#6b4b2f', 0.006); [[a, Dd], [b, Cc]].forEach(([v, q]) => { if (Math.abs(v) !== 1) F.cubuk('tahta', [q[0], y0 - 0.06, n0], [q[0], y1 - 0.06, n1], 0.045, 0.15, '#6b4b2f', 0.008); }); });
      const m = Math.round((2 * H) / 0.56); for (let i = 0; i <= m; i++) { const t = -H + 0.12 + (2 * H - 0.24) * i / m; if (g && t > g.t1 - 0.04 && t < g.t2 + 0.04) continue; F.cubuk('tahta', [t, y0 - 0.11, n0 + 0.02], [t, y1 - 0.095, n1 - 0.05], 0.07, 0.115, '#6f5134', 0.010); }
      // köşe mahyası ve korkuluğun üstündeki mahya kiremitleri
      const dn = n1 - n0, dy = y1 - y0, LL = Math.hypot(dn, dn, dy); F.cubuk('tahta', [H + n0, y0 - 0.12, n0], [H + n1 - 0.05, y1 - 0.10, n1 - 0.05], 0.09, 0.13, '#6f5134', 0.01); for (let i = 0; i < 5; i++) { const q = (4 - i) / 4 * (LL - 0.40) / LL; F.g('kiremit', kap, yonlu([H + n0 + dn * q, y0 + dy * q + 0.055, n0 + dn * q], [dn, dy + 0.05, dn], [0, 1, 0], [1.5, 1.35, 1.02]), kr(), { oyna: 0.10, uvx: zar() * 2, uvy: zar() * 2 }); }
      for (let t = -H; t < H - 0.05; t += 0.345) { if (g && t + 0.2 > g.t1 - 0.05 && t + 0.2 < g.t2 + 0.05) continue; F.g('kiremit', kap, yer(t, DAM + 0.455, 0.01, 0.03, PI / 2, 0, [2.25, 1.55, 1]), kr(), { oyna: 0.10, uvx: zar() * 2, uvy: zar() * 2 }); }
    }
    // cumbanın üstünde üçgen alınlıklı küçük kiremit çatı: evin yüzü buradan tanınır
    { const F = YUZ.on.m(k), w = C.x2 + 0.42, ys = DAM - 0.14, yt = DAM + 1.42, n1 = -C.z + 0.62, na = -0.13, nf = -C.z + 0.13; [1, -1].forEach(q => { const Q = F.ic(0, 0, 0, q * PI / 2); kiremitle(Q, 0.03, yt, w, ys, () => q > 0 ? [-n1, -na] : [na, n1]); Q.q4('tahta', q > 0 ? [[-n1, yt - 0.03, 0], [-na, yt - 0.03, 0], [-na, ys - 0.03, w], [-n1, ys - 0.03, w]] : [[na, yt - 0.03, 0], [n1, yt - 0.03, 0], [n1, ys - 0.03, w], [na, ys - 0.03, w]], '#7d6248').q4('tahta', q > 0 ? [[-n1, ys - 0.03, w], [-na, ys - 0.03, w], [-na, yt - 0.03, 0], [-n1, yt - 0.03, 0]] : [[na, ys - 0.03, w], [n1, ys - 0.03, w], [n1, yt - 0.03, 0], [na, yt - 0.03, 0]], '#4a3a2c');
        F.cubuk('tahta', [0, yt - 0.075, n1 - 0.02], [q * w, ys - 0.075, n1 - 0.02], 0.04, 0.17, MES, 0.01).cubuk('tahta', [0, yt - 0.02, n1 - 0.005], [q * w, ys - 0.02, n1 - 0.005], 0.05, 0.05, MES2, 0.006); for (let i = 1; i < 5; i++) { const u = i / 5; F.k('tahta', q * w * u, yt + (ys - yt) * u - 0.17, (nf + n1) / 2, 0.10, 0.12, n1 - nf + 0.1, '#6b5540', 0.012, { rz: -q * Math.atan2(yt - ys, w) }); } });
      const { kap } = kiremitGeo(); for (let z = na; z < n1 - 0.1; z += 0.33) F.g('kiremit', kap, yer(0, yt - 0.005, z, 0.02, 0, 0, [2.3, 1.6, 1]), kr(), { oyna: 0.1, uvx: zar() * 2, uvy: zar() * 2 });
      // alınlık: dikey tahtalar, ortasında yıldızlı küçük tepe penceresi
      const e = (yt - ys) / w, W = C.x2 + 0.1, ny = 26; for (let i = 0; i < ny; i++) { const a = -W + 2 * W * i / ny + 0.003, b = -W + 2 * W * (i + 1) / ny - 0.003, h = x => yt - 0.06 - Math.abs(x) * e; F.q4('tahta', [[a, ys - 0.03, nf], [b, ys - 0.03, nf], [b, Math.max(ys, h(b)), nf], [a, Math.max(ys, h(a)), nf]], '#6d5742', { oyna: 0.16, cevir: false, uvx: zar() * 5, uvy: zar() * 5 }); }
      F.g('tahta', Sekil.halka(0.27, 0.045, 30, 8, [1, 1]), yer(0, ys + 0.66, nf + 0.03, PI / 2), MES).q('pencam', [-0.26, ys + 0.40, nf + 0.012], [0.52, 0, 0], [0, 0.52, 0], [1, 1, 1]).g('is_kara', silindir(0.27, 0.27, 0.006, 30), yer(0, ys + 0.66, nf + 0.002, PI / 2)); for (let i = 0; i < 4; i++) F.k('tahta', 0, ys + 0.66 - 0.26, nf + 0.03, 0.022, 0.52, 0.022, MES, 0.003, { rz: i * PI / 4 }); F.k('tahta', 0, ys - 0.06, nf + 0.02, 2 * W + 0.1, 0.13, 0.10, MES, 0.014);
      F.q4('siva', [[w - 0.1, DAM - 0.05, na + 0.004], [-w + 0.1, DAM - 0.05, na + 0.004], [-0.1, yt - 0.08, na + 0.004], [0.1, yt - 0.08, na + 0.004]], SIVA); }
  }

  // ================= Dam =================
  const bacaYeri = { x: 0, y: 0, z: 0 };
  function dam(k) {
    const K = D.MERDIVENLER.find(m => m.tur === 'kapak'), x1 = E.x1 - 0.1, x2 = E.x2 + 0.1, z1 = E.z1 - 0.1, z2 = E.z2 + 0.1;
    const par = (a, b, c, d) => { const nx = Math.max(1, Math.round((b - a) / 5)), nz = Math.max(1, Math.round((d - c) / 5)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const w = (b - a) / nx, h = (d - c) / nz, x = a + i * w, z = c + j * h; k.q('saltasi', [x, DAM, z + h], [w, 0, 0], [0, 0, -h], '#b8aa95', { uvx: x, uvy: -z - h, oyna: 0 }); } };
    par(x1, K.x1, z1, z2); par(K.x2, x2, z1, z2); par(K.x1, K.x2, z1, K.z1); par(K.x1, K.x2, K.z2, z2);
    // korkuluk: kireç sıvalı alçak duvar, dibinde taş süpürgelik
    D.KUTULAR[2].filter(q => q.tur === 'parapet').forEach(q => { const w = q.x2 - q.x1, d = q.z2 - q.z1, cx = (q.x1 + q.x2) / 2, cz = (q.z1 + q.z2) / 2; k.k('kirec', cx, DAM - 0.02, cz, w, 0.50, d, '#d8ccb6', 0.02, { oyna: 0.03 }).k('tas', cx, DAM - 0.02, cz, w + (w > d ? 0 : 0.06), 0.13, d + (w > d ? 0.06 : 0), '#9c917f', 0.018); });
    // baca: moloz gövde, kesme köşeler, başlığı kiremitli
    const b = D.DAIRELER[2].find(q => q.tur === 'baca'), G = k.ic(b.x, DAM, b.z), W = 1.18; [0, 1, 2, 3].forEach(i => { const Q = G.ic(0, 0, 0, i * PI / 2); Q.q('moloz', [-W / 2, 0, W / 2], [W, 0, 0], [0, 1.45, 0], '#ffffff', { uvx: i * 1.3 }); for (let j = 0; j < 4; j++) Q.k('tas', W / 2 - 0.10, j * 0.36, W / 2 - 0.10, j % 2 ? 0.22 : 0.30, 0.35, j % 2 ? 0.30 : 0.22, '#c0b49e', 0.02, { oyna: 0.1 }); });
    G.k('tas', 0, 1.44, 0, 1.42, 0.12, 1.42, '#b3a792', 0.03); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q]) => G.k('tas', p * 0.46, 1.56, q * 0.46, 0.20, 0.34, 0.20, '#b0a48f', 0.02)); G.k('is_kara', 0, 1.56, 0, 0.6, 0.12, 0.6, '#0c0a08', 0).k('tas', 0, 1.90, 0, 1.34, 0.10, 1.34, '#a99d88', 0.03);
    { const { kap } = kiremitGeo(); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) G.g('kiremit', kap, yer(-0.60 + i * 0.2, 2.20, s * 0.02, 0.62, s > 0 ? 0 : PI, 0, [1.35, 1.2, 1.75]), kr(), { oyna: 0.1, uvx: zar() * 2, uvy: zar() * 2 }); for (let i = 0; i < 4; i++) G.g('kiremit', kap, yer(-0.70 + i * 0.34, 2.22, 0, 0, PI / 2, 0, [1.6, 1.4, 1]), kr(), { oyna: 0.1 }); G.k('tas', 0, 1.99, 0, 1.12, 0.10, 0.5, '#8a5a44', 0.02); }
    bacaYeri.x = b.x; bacaYeri.y = DAM + 1.8; bacaYeri.z = b.z;
    { const b2 = D.DAIRELER[2].filter(q => q.tur === 'baca')[1]; if (b2) { const Q = k.ic(b2.x, DAM, b2.z); [0, 1, 2, 3].forEach(i => Q.ic(0, 0, 0, i * PI / 2).q('siva', [-0.33, 0, 0.33], [0.66, 0, 0], [0, 1.15, 0], SIVA, { uvx: i * 0.9 })); Q.k('tas', 0, 1.13, 0, 0.84, 0.09, 0.84, '#b3a792', 0.02); [[-1, 0], [1, 0], [0, 1], [0, -1]].forEach(([p, q]) => Q.k('tugla', p * 0.27, 1.22, q * 0.27, p ? 0.10 : 0.44, 0.20, p ? 0.44 : 0.10, '#a5654c', 0.01)); Q.k('is_kara', 0, 1.2, 0, 0.42, 0.12, 0.42, '#0c0a08', 0); [-1, 1].forEach(q => Q.g('kiremit', kiremitGeo().kap, yer(q * 0.0, 1.50, -0.36, 0, 0, q * 0.62, [2.6, 1.8, 1.8]), kr())); } }
    // kapağın bileziği ve iki yana açılmış ağır tahta kanatları
    const cz = (K.z1 + K.z2) / 2, lz = K.z2 - K.z1; [[K.x1 - 0.1, 1], [K.x2 + 0.1, -1]].forEach(([x, s]) => { k.k('tas', x, DAM - 0.02, cz, 0.2, 0.30, lz + 0.2, '#ab9f8b', 0.025); k.k('tahta', x, DAM + 0.28, cz, 0.24, 0.05, lz + 0.24, MES, 0.012); const Q = k.ic(x - s * 0.10, DAM + 0.33, cz, 0, 0, s * 0.42), kw = (K.x2 - K.x1) / 2; for (let i = 0; i < 5; i++) Q.k('tahta', -s * kw * (i + 0.5) / 5, 0, 0, kw / 5 - 0.006, 0.045, lz, '#7d5c3b', 0.006, { oyna: 0.14 }); [-0.36, 0.36].forEach(q => { Q.k('tahta', -s * kw / 2, 0.045, q * lz, kw - 0.04, 0.04, 0.13, '#6b4b2f', 0.008).k('demir', -s * kw * 0.42, 0.085, q * lz, kw * 0.7, 0.008, 0.045, '#4a4440', 0.002); }); Q.g('demir', Sekil.halka(0.06, 0.009, 18, 6), yer(-s * (kw - 0.12), 0.055, 0), '#57504a'); });
    k.k('tas', (K.x1 + K.x2) / 2, DAM - 0.02, K.z2 + 0.1, K.x2 - K.x1 + 0.4, 0.30, 0.2, '#ab9f8b', 0.025);
    // damda duran öteberi: loğ taşı, serilmiş kırmızı biberler, çanak anten, televizyon anteni, saksılar
    { const Q = k.ic(-5.6, DAM, 2.2, 0.5); Q.g('tas', silindir(0.24, 0.24, 1.1, 22, 0.03), yer(-0.55, 0.24, 0, 0, 0, -PI / 2), '#c2b8a4'); [-1, 1].forEach(s => Q.cubuk('demir', [s * 0.6, 0.24, 0], [s * 0.45, 0.5, 0.9], 0.03, 0.03, '#5a504a')); Q.cubuk('tahta', [-0.6, 0.5, 0.92], [0.6, 0.5, 0.92], 0.05, 0.05, '#7a5c3a'); }
    [[1.6, 16.6, 0.12], [-1.4, 17.6, -0.2]].forEach(([x, z, a], j) => { const Q = k.ic(x, DAM + 0.006, z, a); Q.k('cuval', 0, 0, 0, 2.5, 0.010, 1.6, '#cbb98f', 0); for (let i = 0; i < 260; i++) { const p = (zar() - 0.5) * 2.3, q = (zar() - 0.5) * 1.42; if (j) Q.g('bitki', kure([0.024, 0.016, 0.018], 6, 4), yer(p, 0.024, q, 0, zar() * 6, 0), i % 3 ? '#b8752f' : '#8f4f20', { oyna: 0.25 }); else Q.g('bitki', biberGeo(), yer(p, 0.022, q, (zar() - 0.5) * 0.3, zar() * 6, zar() * 6, 0.9 + zar() * 0.4), i % 4 ? '#a31d10' : '#c0431a', { oyna: 0.22 }); } });
    { const Q = k.ic(13.9, DAM, 18.9); Q.g('demir', silindir(0.025, 0.03, 2.6, 8), null, '#77716a'); for (let i = 0; i < 7; i++) Q.cubuk('demir', [-0.5 + i * 0.05, 2.5 - i * 0.02, -0.6 + i * 0.2], [0.5 - i * 0.05, 2.5 - i * 0.02, -0.6 + i * 0.2], 0.012, 0.012, '#8a847c', 0); Q.cubuk('demir', [0, 2.5, -0.7], [0, 2.4, 0.7], 0.02, 0.02, '#8a847c', 0); }
    { const Q = k.ic(11.2, DAM, 18.9, 2.6); Q.cubuk('demir', [0, 0, 0], [0, 0.6, 0], 0.045, 0.045, '#6a645e'); Q.g('demir', torna([[0, 0], [0.22, 0.03], [0.42, 0.13], [0.43, 0.13], [0.22, 0.015], [0, -0.015]], 30), yer(0, 0.72, 0.05, 1.0), '#b9b5ac').cubuk('demir', [0, 0.53, 0.22], [0, 1.0, 0.52], 0.015, 0.015, '#6a645e').cubuk('demir', [0, 0.56, -0.035], [0, 0.735, 0.045], 0.055, 0.05, '#6a645e', 0.006).k('demir', 0, 0.50, 0, 0.075, 0.12, 0.075, '#57514b', 0.008).k('tas', 0, 0, 0, 0.42, 0.09, 0.42, '#a39a88', 0.018).g('demir', silindir(0.026, 0.034, 0.085, 14, 0.004), yer(0, 0.985, 0.500, 1.0 + PI), '#cfc9bd'); }
    [[-14.3, 0.7], [-13.4, 0.65], [14.3, 0.7], [14.2, 1.7], [-14.3, 19.3], [6.0, 19.35]].forEach(([x, z]) => sardunya(k, x, DAM, z, 1.9)); [[-11.8, 0.62], [9.6, 0.62], [-8, 19.4], [2.8, 19.4]].forEach(([x, z]) => { k.g('kiremit', torna([[0, 0], [0.13, 0], [0.19, 0.28], [0.21, 0.28], [0.21, 0.33], [0.17, 0.33], [0.15, 0.27], [0, 0.27]], 20), yer(x, DAM, z), '#a8603f'); sardunya(k, x, DAM + 0.12, z, 1.5); });
  }
  let _bib = null; const biberGeo = () => (_bib ??= boru([[-0.045, 0, 0], [-0.015, 0.004, 0.006], [0.02, 0, 0.004], [0.058, -0.002, -0.008]], t => 0.0125 * Math.sqrt(Math.max(0.02, 1 - t)) + 0.001, { seg: 6, adim: 6 }));

  // ================= Odalar =================
  // [x1, z1, x2, z2, kat] duvar yüzünden duvar yüzüne
  const ODA = { salon: [E.x1 + NA, E.z1 + NA, -4 - NI, E.z2 - NA, 0], hol: [-4 + NI, E.z1 + NA, 4 - NI, E.z2 - NA, 0], mutfak: [4 + NI, E.z1 + NA, E.x2 - NA, 10 - NI, 0], kafes: [4 + NI, 10 + NI, E.x2 - NA, E.z2 - NA, 0], yatak: [E.x1 + NA, E.z1 + NA, -4 - NI, E.z2 - NA, 1], sofa: [-4 + NI, E.z1 + NA, 4 - NI, E.z2 - NA, 1], dokuma: [4 + NI, E.z1 + NA, E.x2 - NA, E.z2 - NA, 1] };
  const STIL = {
    salon: { renk: '#eddcbb', lamb: '#7a5434', lm: 'icila', ly: 0.92, cer: '#6b482b' },
    hol: { renk: '#efe8da', lamb: '#4e6156', lm: 'iboyali', ly: 1.0, cer: '#5f4229' },
    mutfak: { renk: '#f1ebdd', cini: true, cer: '#7d5b3b' },
    kafes: { mat: 'imoloz', renk: '#efe9de', sup: null, cer: '#5a3f27' },
    yatak: { renk: '#9fb0c0', lamb: '#e4dccb', lm: 'iboyali', ly: 0.82, cer: '#e4dccb', cm: 'iboyali' },
    sofa: { renk: '#ece5d4', lamb: '#8f9c86', lm: 'iboyali', ly: 0.86, cer: '#6a482b' },
    dokuma: { mat: 'ieskisiva', renk: '#e9d8b8', cer: '#6f4e30' },
  };
  function cokgen(F, mat, P4, renk, uv) {      // köşeleri ve uv'si elle verilen dörtgen
    const v = new T.Vector3(), a = new T.Vector3(...P4[1]).sub(new T.Vector3(...P4[0])), b = new T.Vector3(...P4[3]).sub(new T.Vector3(...P4[0])), n = a.cross(b).normalize().transformDirection(F.M), c = ton(renk, 0);
    const q = Array.isArray(c) ? c : [1, 1, 1]; for (const Y of F.iki(mat, 1)) { const i = Y.P.length / 3; P4.forEach((p, j) => { v.set(...p).applyMatrix4(F.M); Y.P.push(v.x, v.y, v.z); Y.N.push(n.x, n.y, n.z); Y.C.push(...q); Y.U.push(...uv[j]); }); Y.I.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  }
  const KEM = D.OLCU.kemer, kemY = (x, w) => KEM.bas + (KEM.tepe - KEM.bas) * Math.pow(Math.max(0, 1 - (2 * x / w) ** 2), 0.42);      // basık kemer eğrisi
  // Bir odanın tek duvarı. F: yüz -z yönüne (odaya) bakar
  function icDuvar(F, L, y0, y1, B, S) {
    const q = (m, a, b, c, d, r, o) => F.q(m, [b, c, 0], [a - b, 0, 0], [0, d - c, 0], r, o), W = S.mat || 'isiva', yl = S.lamb ? y0 + S.ly : S.cini ? y0 + 1.36 : y0;
    if (S.lamb) { for (const [a, b, c, d] of parcala(-L / 2, L / 2, y0, yl, B)) F.q('is_kara', [b, c, 0.012], [a - b, 0, 0], [0, d - c, 0], '#1d140d'); const n = Math.round(L / 0.135); for (let i = 0; i < n; i++) for (const [a, b, c, d] of parcala(-L / 2 + i * L / n + 0.0035, -L / 2 + (i + 1) * L / n - 0.0035, y0, yl, B)) q(S.lm, a, b, c, d, S.lamb, { uvx: zar() * 5, uvy: zar() * 5, oyna: 0.08 }); for (const [a, b] of parcala(-L / 2, L / 2, yl - 0.02, yl + 0.02, B)) F.k(S.lm, (a + b) / 2, yl - 0.035, -0.020, b - a, 0.075, 0.05, S.lamb, 0.012, { oyna: 0.03 }); }
    if (S.cini) { for (const [a, b, c, d] of parcala(-L / 2, L / 2, y0, yl - 0.12, B)) q('icini', a, b, c, d, '#dfe6dc', { uvx: -b, uvy: c, oyna: 0 }); for (const [a, b, c, d] of parcala(-L / 2, L / 2, yl - 0.12, yl, B)) q('icini', a, b, c, d, '#2f6f73', { uvx: -b, uvy: c, oyna: 0 }); for (const [a, b] of parcala(-L / 2, L / 2, yl, yl + 0.02, B)) F.k('icila', (a + b) / 2, yl - 0.005, -0.012, b - a, 0.03, 0.035, '#e8e0cc', 0.006, { oyna: 0.02 }); }
    for (const [a, b, c, d] of parcala(-L / 2, L / 2, yl, y1, B)) q(W, a, b, c, d, S.renk, { uvx: -b, uvy: c, oyna: 0 });
    // kemerin köşe dolguları
    B.filter(b => b.gecit).forEach(b => { const w = b.t2 - b.t1, c = (b.t1 + b.t2) / 2, n = 60, P = kemerYol(w, n).P; for (let i = 0; i < n; i++) { const xa = P[i][0], xb = P[i + 1][0], ha = y0 + P[i][1], hb = y0 + P[i + 1][1], Q = [[c + xb, hb, 0], [c + xa, ha, 0], [c + xa, b.y2, 0], [c + xb, b.y2, 0]]; cokgen(F, W, Q, S.renk, Q.map(p => [-p[0], p[1]])); } });
    if (S.sup !== null) for (const [a, b] of parcala(-L / 2, L / 2, y0, y0 + 0.14, B)) F.k(S.cm || 'icila', (a + b) / 2, y0, -0.014, b - a, 0.14, 0.03, S.sup || S.cer, 0.008, { oyna: 0.03 });
    F.k('icila', 0, y1 - 0.10, -0.03, L, 0.10, 0.07, S.cer === '#e4dccb' ? '#8a6a48' : S.cer, 0.018, { oyna: 0.03 });
  }
  // odanın dört duvarı, odadaki boşluklarla
  function odaDuvar(k, ad) {
    const [x1, z1, x2, z2, kat] = ODA[ad], y0 = kat ? KY + 0.004 : 0.004, y1 = kat ? DAM - 0.13 : KY - 0.045, S = STIL[ad], w = x2 - x1, d = z2 - z1, cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, mx = (a, b) => ({ t1: Math.min(a, b), t2: Math.max(a, b) });
    [['on', cx, z1, PI, w, v => -(v - cx)], ['arka', cx, z2, 0, w, v => v - cx], ['dogu', x2, cz, PI / 2, d, v => -(v - cz)], ['bati', x1, cz, -PI / 2, d, v => v - cz]].forEach(([yon, px, pz, ry, L, t]) => {
      const F = k.ic(px, 0, pz, ry), B = [], sabit = yon === 'on' ? z1 : yon === 'arka' ? z2 : yon === 'dogu' ? x2 : x1, yat = yon === 'on' || yon === 'arka', dis = Math.abs(sabit - (yat ? (yon === 'on' ? E.z1 : E.z2) : (yon === 'dogu' ? E.x2 : E.x1))) < 0.3, u1 = yat ? x1 : z1, u2 = yat ? x2 : z2;
      if (dis) { (kat ? YUZ[yon].ust : YUZ[yon].acik).forEach(a => { if (a[0] < u1 - 0.1 || a[1] > u2 + 0.1) return; const kp = !kat && kapiMi(yon, a); B.push({ ...mx(t(a[0]), t(a[1])), y1: kat ? UP.y1 : kp ? -0.1 : PEN.y1, y2: kat ? UP.y2 : kp ? KAPI_Y : PEN.y2, kapi: kp, pen: !kp }); }); if (kat && yon === 'on' && ad === 'sofa') B.push({ ...mx(t(C.x1 + 0.1), t(C.x2 - 0.1)), y1: KY - 0.1, y2: DAM - 0.32, cumba: true }); }
      else D.GECIT.forEach(([eks, s, a, b, kt]) => { if (kt !== kat || (eks === 'z') !== yat || Math.abs(s - sabit) > 0.3 || a < u1 - 0.1 || b > u2 + 0.1) return; B.push({ ...mx(t(a), t(b)), y1: y0 - 0.1, y2: y0 + KEM.tepe + 0.06, gecit: true }); });
      icDuvar(F, L, y0, y1, B, S);
      B.forEach(b => {
        if (b.gecit || b.cumba) return; const c = (b.t1 + b.t2) / 2, bw = b.t2 - b.t1, by = Math.max(b.y1, y0), bh = b.y2 - by, cr = S.cer, m = S.cm || 'icila';
        [-1, 1].forEach(s => F.k(m, c + s * (bw / 2 + 0.05), by - (b.kapi ? 0 : 0.05), -0.018, 0.12, bh + 0.08, 0.05, cr, 0.012)); F.k(m, c, b.y2, -0.022, bw + 0.36, 0.15, 0.06, cr, 0.014).k(m, c, b.y2 + 0.15, -0.032, bw + 0.42, 0.03, 0.085, cr, 0.008); if (!b.kapi) F.k(m, c, by - 0.05, -0.034, bw + 0.36, 0.05, 0.158, cr, 0.014).k(m, c, by - 0.13, -0.018, bw + 0.2, 0.08, 0.04, cr, 0.01);
        if (b.kapi || ad === 'kafes') return; const rd = { salon: '#8c3a2e', mutfak: '#e6ddc4', yatak: '#d9cfb8', dokuma: '#c9a45e', sofa: '#8c3a2e', hol: '#7a4a34' }[ad], yT = b.y2 + 0.24;
        const zP = -0.172; F.g('ipirinc', silindir(0.013, 0.013, bw + 0.70, 10), yer(c - bw / 2 - 0.35, yT, zP, 0, 0, -PI / 2), '#b08a44'); [-1, 1].forEach(s => { F.g('ipirinc', kure(0.026, 12, 9), yer(c + s * (bw / 2 + 0.36), yT, zP), '#b08a44').g('ipirinc', boru([[c + s * (bw / 2 + 0.30), yT + 0.02, -0.004], [c + s * (bw / 2 + 0.30), yT + 0.012, zP * 0.6], [c + s * (bw / 2 + 0.30), yT - 0.012, zP]], 0.0075, { seg: 6 }), null, '#b08a44'); }); const uz = kat || ad === 'mutfak' ? by - 0.075 : y0 + 0.06; [-1, 1].forEach(s => perde(F.ic(c, 0, zP, PI), s * (bw / 2 + 0.08), uz, 0.50, yT - uz, rd, s, 0.12));
        if (kat || ad === 'mutfak') farbala(F.ic(c, yT, zP + 0.012, PI), bw - 0.26, 0.25, '#e9e0cb');      // üstte kısa tül farbala
      });
    });
  }
  // pencerenin üstündeki kısa büzgülü farbala: dibi dişli tül
  const farGeo = new Map(); function farbala(F, w, h, renk) { const key = w.toFixed(2) + h; let g = farGeo.get(key); if (!g) { const n = Math.round(w / 0.022), P = [], N = [], U = [], I = []; for (let j = 0; j <= 3; j++) for (let i = 0; i <= n; i++) { const s = i / n, v = j / 3, f = s * w / 0.115 * PI * 2; P.push((s - 0.5) * w, 0.022 - v * h - (j === 3 ? 0.016 * Math.abs(Math.sin(f * 0.5)) : 0), Math.sin(f + v * 0.6) * (0.006 + 0.016 * v)); N.push(0, 0, 0); U.push(s * w * 1.6, -v * h); } for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + n + 2, a, a + n + 2, a + 1); } g = Sekil.geoYap(P, N, U, I); g.computeVertexNormals(); farGeo.set(key, g); } F.g('ikumas', g, null, renk, { oyna: 0.02 }); }
  // Kemerli geçidin içi: sövesi, kemer altı ve iki yüzündeki pervaz
  // kemer eğrisi: eşit aralıklı noktalar + dışa bakan yön. d: eğriden dışarı uzaklık
  const kemerNok = {}; function kemerYol(w, n) {
    const an = w.toFixed(3) + '|' + n; if (kemerNok[an]) return kemerNok[an]; const S = [], N = 400; for (let i = 0; i <= N; i++) { const u = -Math.cos(Math.PI * i / N), x = u * w / 2; S.push([x, kemY(x, w), 0]); } S[0][1] = S[N][1] = KEM.bas; for (let i = 1; i <= N; i++) S[i][2] = S[i - 1][2] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]);
    const L = S[N][2], P = []; let j = 0; for (let i = 0; i <= n; i++) { const h = L * i / n; while (j < N - 1 && S[j + 1][2] < h) j++; const t = Math.min(1, Math.max(0, (h - S[j][2]) / Math.max(1e-6, S[j + 1][2] - S[j][2]))); P.push([S[j][0] + (S[j + 1][0] - S[j][0]) * t, S[j][1] + (S[j + 1][1] - S[j][1]) * t]); }
    const Y = P.map((_, i) => { if (i === 0) return [-1, 0]; if (i === n) return [1, 0]; const a = P[i - 1], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; }); return kemerNok[an] = { P, Y, L };
  }
  // tahta kemer pervazı: kesiti eğri boyunca yürütülür, damar kemeri izler
  function kemerPervaz(w, a, b, kal, pah = 0.010, n = 60) {
    const { P, Y, L } = kemerYol(w, n), K = [[a, 0], [a, kal - pah], [a + pah, kal], [b - pah, kal], [b, kal - pah], [b, 0]], p = [], nr = [], u = [], ix = [];
    for (let s = 0; s < K.length - 1; s++) { const [d0, z0] = K[s], [d1, z1] = K[s + 1], l = Math.hypot(d1 - d0, z1 - z0), nd = -(z1 - z0) / l, nz = (d1 - d0) / l, t = p.length / 3, v0 = K.slice(0, s + 1).reduce((q, k, i) => q + (i ? Math.hypot(k[0] - K[i - 1][0], k[1] - K[i - 1][1]) : 0), 0);
      for (let i = 0; i <= n; i++) for (let q = 0; q < 2; q++) { const d = q ? d1 : d0, z = q ? z1 : z0; p.push(P[i][0] + Y[i][0] * d, P[i][1] + Y[i][1] * d, z); nr.push(Y[i][0] * nd, Y[i][1] * nd, nz); u.push(v0 + (q ? l : 0), L * i / n); if (i < n && !q) { const c = t + i * 2; ix.push(c, c + 2, c + 1, c + 1, c + 2, c + 3); } } }
    return geoYap(p, nr, u, ix);
  }
  function gecitler(k0, k1) {
    D.GECIT.forEach(([eks, s, a, b, kat]) => {
      const k = kat ? k1 : k0, y0 = kat ? KY : 0, w = b - a, F = eks === 'x' ? k.ic(s, y0, (a + b) / 2, PI / 2) : k.ic((a + b) / 2, y0, s), n = 60, T2 = NI, tasli = !kat, pm = tasli ? 'itas' : 'icila', pr = tasli ? '#c9bca4' : '#6a482b', im = tasli ? 'isiva' : 'icila', ir = tasli ? '#e6dcc8' : '#7a5636';
      [-1, 1].forEach(q => F.q(im, q > 0 ? [w / 2, 0, -T2] : [-w / 2, 0, T2], [0, 0, q * 2 * T2], [0, KEM.bas, 0], ir, { oyna: 0.02 }));
      const nk = kemerYol(w, n).P;
      for (let i = 0; i < n; i++) { const [xa, ha] = nk[i], [xb, hb] = nk[i + 1]; F.q4(im, [[xa, ha, T2], [xa, ha, -T2], [xb, hb, -T2], [xb, hb, T2]], ir, { oyna: 0.02 }); }
      if (tasli) { const N = 13, { P, Y } = kemerYol(w, N * 2); for (let i = 0; i < N; i++) { const a0 = i * 2, d = i === N >> 1 ? 0.235 : i % 2 ? 0.165 : 0.195, ek = i === N >> 1 ? 0.012 : 0, nk2 = [0, 1, 2].map(q => [P[a0 + q][0] - Y[a0 + q][0] * 0.012, P[a0 + q][1] - Y[a0 + q][1] * 0.012]), dk = [2, 1, 0].map(q => [P[a0 + q][0] + Y[a0 + q][0] * d, P[a0 + q][1] + Y[a0 + q][1] * d]), C = nk2.concat(dk), ox = C.reduce((s, c) => s + c[0], 0) / 6, oy = C.reduce((s, c) => s + c[1], 0) / 6, g = uzat(C.map(([x, y]) => [ox + (x - ox) * 0.985, oy + (y - oy) * 0.985]).reverse(), 0.05 + ek, 0.010); [-1, 1].forEach(z => F.g(pm, g, yer(0, 0, z * (T2 + 0.012 + ek / 2), 0, z > 0 ? 0 : PI, 0), pr, { oyna: 0.10, uvx: zar() * 3, uvy: zar() * 3 })); } }
      else { const g = kemerPervaz(w, -0.015, 0.115, 0.045); [-1, 1].forEach(z => F.g(pm, g, yer(0, 0, z * (T2 - 0.0105), 0, z > 0 ? 0 : PI, 0), pr)); }
      [-1, 1].forEach(z => [-1, 1].forEach(q => { if (tasli) for (let i = 0; i < 5; i++) F.k(pm, q * (w / 2 + (i % 2 ? 0.055 : 0.085)), i * KEM.bas / 5, z * (T2 + 0.012), i % 2 ? 0.13 : 0.19, KEM.bas / 5 - 0.006, 0.05, pr, 0.012, { oyna: 0.08 }); else F.k(pm, q * (w / 2 + 0.05), 0, z * (T2 + 0.012), 0.13, KEM.bas, 0.045, pr, 0.012); }));
      F.k(tasli ? 'itas' : 'icila', 0, -0.01, 0, w, 0.022, 2 * T2 + 0.02, tasli ? '#a99d88' : '#6a482b', 0.006);      // eşik
    });
  }
  // Tavan: kirişler, kaplama tahtaları, direklerin taşıdığı ana kiriş. delik: merdiven boşluğu {x1,x2,z1,z2}
  function tavanYap(k, ad, delik) {
    const [x1, z1, x2, z2, kat] = ODA[ad], y = kat ? DAM - 0.16 : KY - 0.075, renk = { salon: '#a07a50', hol: '#a5835b', mutfak: '#b08e64', kafes: '#7f6446', yatak: '#b59670', sofa: '#a47e54', dokuma: '#957450' }[ad], kr = { yatak: '#8a6744', mutfak: '#7d5b3b' }[ad] || '#65462b', d = delik;
    (d ? [[x1, d.x1, z1, z2], [d.x2, x2, z1, z2], [d.x1, d.x2, z1, d.z1], [d.x1, d.x2, d.z2, z2]] : [[x1, x2, z1, z2]]).forEach(([a, b, c, e]) => tavan(k, y, a, b, c, e, renk));
    const n = Math.round((z2 - z1) / 0.86); for (let i = 0; i <= n; i++) { const z = z1 + 0.10 + (z2 - z1 - 0.2) * i / n, kr1 = (a, b) => k.k('icila', (a + b) / 2, y - 0.165, z, b - a, 0.165, 0.125, kr, 0.016, { oyna: 0.12 }); if (d && z > d.z1 - 0.09 && z < d.z2 + 0.09) { kr1(x1, d.x1 - 0.05); kr1(d.x2 + 0.05, x2); } else kr1(x1, x2); }
    const dr = D.DIREKLER.filter(q => q[2] === kat && q[0] > x1 && q[0] < x2 && q[1] > z1 && q[1] < z2), bx = dr.length ? dr[0][0] : { kafes: 9.5 }[ad]; if (bx === undefined) return;
    const yb = y - 0.165 - 0.24, L = z2 - z1; for (let i = 0, N = Math.max(1, Math.round(L / 6)); i < N; i++) k.k('icila', bx, yb, z1 + L * (i + 0.5) / N, 0.25, 0.24, L / N - 0.006, kr, 0.024, { oyna: 0.1 });
    dr.forEach(([x, z]) => direk(k, x, z, kat ? KY : 0, yb, kr));
  }
  function direk(k, x, z, y0, yb, renk) {      // taş kaideli, köşeleri kırık ahşap direk; üstünde oymalı yastık
    const F = k.ic(x, y0, z), h = yb - y0; F.k('itas', 0, 0, 0, 0.36, 0.13, 0.36, '#a99d88', 0.03).g('icila', silindir(0.125, 0.140, 0.05, 8), yer(0, 0.13, 0, 0, PI / 8), renk); F.g('icila', torna([[0, 0], [0.142, 0], [0.142, 0.14], [0.118, 0.20], [0.115, h - 0.66], [0.140, h - 0.60], [0.140, h - 0.53], [0, h - 0.53]], 8, { keskin: 20 }), yer(0, 0.18, 0, 0, PI / 8), renk);
    F.k('icila', 0, h - 0.36, 0, 0.25, 0.12, 0.34, renk, 0.02); F.g('icila', uzat([[-0.62, 0.26], [-0.62, 0.15], [-0.46, 0.13], [-0.34, 0.05], [-0.18, 0], [0.18, 0], [0.34, 0.05], [0.46, 0.13], [0.62, 0.15], [0.62, 0.26]], 0.24, 0.012), yer(0, h - 0.26, 0, 0, PI / 2), renk);
  }
  // duvara asılan şeyler için çerçeve: v duvar boyunca dünya koordinatı, +z odaya bakar
  function duvarda(k, ad, yon, v, y) { const [x1, z1, x2, z2] = ODA[ad]; return yon === 'on' ? k.ic(v, y, z1 + 0.01) : yon === 'arka' ? k.ic(v, y, z2 - 0.01, PI) : yon === 'dogu' ? k.ic(x2 - 0.01, y, v, -PI / 2) : k.ic(x1 + 0.01, y, v, PI / 2); }
  function duvarSusleri(k0, k1) {
    const R = (k, oda, yon, v, y, ad, w, h, cer) => resim(duvarda(k, oda, yon, v, y), ad, 0, 0, 0.02, w, h, cer);
    // salon
    R(k0, 'salon', 'bati', 12.15, 1.75, 'duvarhali', 1.9, 1.35, null); R(k0, 'salon', 'on', -5.2, 1.7, 'koy', 0.95, 0.7, '#8a6a3a'); R(k0, 'salon', 'dogu', 7.6, 1.75, 'deniz', 0.85, 0.62, '#6a4a28'); R(k0, 'salon', 'arka', -7.5, 1.7, 'aile', 0.62, 0.62, '#4a3018'); R(k0, 'salon', 'arka', -6.65, 1.78, 'nakis', 0.42, 0.42, '#a88a50');
    // hol: dış kapının yanında tüfeklik, takvim, 'aranıyor' ilanı, tuzak planı, ayna
    { const F = duvarda(k0, 'hol', 'bati', 1.55, 1.55); F.k('icila', 0, -0.12, 0.02, 1.3, 0.10, 0.03, '#5a3c22', 0.01).k('icila', 0, 0.22, 0.02, 1.3, 0.10, 0.03, '#5a3c22', 0.01); [[-0.10, 0.0], [0.24, 0.0]].forEach(([y]) => { }); const G = F.ic(-0.52, 0.02, 0.075, 0, 0, -PI / 2 + 0.03); Alet.tufek(G); }
    R(k0, 'hol', 'on', 2.72, 2.32, 'takvim', 0.30, 0.38, null); R(k0, 'hol', 'on', -2.75, 1.6, 'aranan', 0.52, 0.66, null); R(k0, 'hol', 'dogu', 1.6, 1.7, 'plan', 0.8, 0.6, '#5a3c22'); R(k0, 'hol', 'bati', 12.7, 1.75, 'kilim3', 0.95, 1.35, null); R(k0, 'hol', 'dogu', 13.1, 1.75, 'nakis', 0.45, 0.45, '#8a6a3a');
    { const F = duvarda(k0, 'hol', 'bati', 8, 1.62); F.k('icila', 0, -0.45, 0.012, 0.74, 0.98, 0.03, '#6a482b', 0.012).q('iayna', [-0.31, -0.39, 0.03], [0.62, 0, 0], [0, 0.86, 0], '#ffffff').g('icila', uzat([[-0.37, 0], [-0.2, 0.10], [0, 0.16], [0.2, 0.10], [0.37, 0]], 0.03, 0.008), yer(0, 0.53, 0.012), '#6a482b'); }
    { const F = duvarda(k0, 'hol', 'bati', 18.4, 1.75); F.k('icila', 0, 0, 0.02, 1.5, 0.11, 0.03, '#5a3c22', 0.01); for (let i = 0; i < 6; i++) { F.g('idemir', boru([[0, 0.05, 0.03], [0, 0.03, 0.075], [0, -0.03, 0.085], [0, -0.03, 0.11], [0, 0.0, 0.12]], 0.007, { seg: 6 }), yer(-0.62 + i * 0.25, 0, 0), '#4a4440'); } Esya.giysi(F, -0.37, 0.022, 0.105, { kanca: true, t: 4, ry: 0.10, omuz: 0.205, etek: 0.235, boy: 0.68, kol: 0.48, renk: '#4c5a3c', mat: 'icuval', yaka: '#332a1e', dugme: '#2a2018' }); F.g('ihasir', torna([[0, 0.10], [0.09, 0.09], [0.10, 0.01], [0.21, -0.01], [0.21, -0.02], [0.09, 0], [0, 0.0]], 24), yer(0.14, 0.02, 0.10, 1.35), '#d8bc80'); Esya.giysi(F, 0.63, 0.022, 0.098, { kanca: true, t: 7, ry: -0.08, omuz: 0.150, etek: 0.200, boy: 0.62, renk: '#7d4232', yaka: '#d8cba8' }); }
    // mutfak: sarımsak ve biber örgüleri, bakır tavalar, tabaklık
    { const F = duvarda(k0, 'mutfak', 'bati', 1.3, 2.35); }
    { const F = duvarda(k0, 'mutfak', 'on', 9.4, 1.95); F.k('idemir', 0, 0, 0.05, 1.7, 0.03, 0.012, '#4a4440', 0.003); [[-0.7, 0.15], [-0.36, 0.13], [0.0, 0.17], [0.38, 0.12], [0.70, 0.14]].forEach(([x, r], i) => { F.cubuk('idemir', [x, 0.02, 0.06], [x, -0.20, 0.07], 0.022, 0.008, '#5a4a3a', 0.002).g('ipirinc', torna([[0, 0], [r * 0.86, 0], [r, 0.05], [r, 0.056], [r * 0.84, 0.008], [0, 0.008]], 26), yer(x, -0.20 - r, 0.10, PI / 2 - 0.05), i % 2 ? '#b8683a' : '#c47a48'); }); }
    { const F = duvarda(k0, 'mutfak', 'dogu', 8.2, 1.62); F.k('icila', 0, 0, 0.11, 2.2, 0.03, 0.22, '#7d5b3b', 0.008).k('icila', 0, 0.42, 0.11, 2.2, 0.03, 0.22, '#7d5b3b', 0.008); [-1.0, 0, 1.0].forEach(x => F.k('icila', x, -0.12, 0.10, 0.035, 0.58, 0.18, '#7d5b3b', 0.008)); for (let i = 0; i < 9; i++) F.g('emaye', torna([[0, 0], [0.045, 0], [0.06, 0.012], [0.105, 0.028], [0.106, 0.034], [0.055, 0.020], [0, 0.010]], 22), yer(-0.92 + i * 0.13 + (i > 4 ? 0.25 : 0), 0.14, 0.06, PI / 2 - 0.22), i % 3 ? '#e9e4d6' : '#8fa9b8'); for (let i = 0; i < 8; i++) F.g(i % 2 ? 'emaye' : 'icam', torna([[0, 0], [0.034, 0], [0.04, 0.09], [0.036, 0.09], [0.03, 0.01], [0, 0.01]], 14), yer(-0.9 + i * 0.25, 0.45, 0.11), ['#b8443a', '#cfd8d4', '#3a6a7a', '#d8c9a0'][i % 4]); }
    for (const [v, t] of [[2.75, 0], [3.0, 1], [3.24, 0]]) { const F = duvarda(k0, 'mutfak', 'bati', v === 2.75 ? 6.05 : v === 3.0 ? 9.55 : 9.75, 2.5); for (let i = 0; i < 13; i++) for (let j = 0; j < 2; j++) F.g(t ? 'iboyali' : 'emaye', t ? biberGeo() : torna([[0, 0], [0.020, 0.004], [0.026, 0.018], [0.018, 0.034], [0.005, 0.044], [0, 0.05]], 9), yer((j ? 0.028 : -0.028) + (zar() - 0.5) * 0.02, -0.06 - i * 0.055, 0.045 + zar() * 0.03, zar() * 0.7, zar() * 6, t ? -1.4 + zar() * 0.5 : 0.5 - zar(), t ? 1.1 : 1), t ? '#a01e12' : '#ece3d2', { oyna: 0.12 }); F.cubuk('icuval', [0, 0.05, 0.04], [0, -0.85, 0.04], 0.012, 0.012, '#b59a68', 0); }
    // kafes odası: alet panosu, urgan, 'aranıyor' ilanı
    { const F = duvarda(k0, 'kafes', 'bati', 11.8, 1.72); F.k('icila', 0, -0.42, 0.012, 2.3, 0.95, 0.025, '#6f5336', 0.006); const as = (x, y, f) => f(F.ic(x, y, 0.05)); as(-0.9, 0.1, G => G.cubuk('icila', [0, 0.1, 0], [0, -0.30, 0], 0.03, 0.03, '#a07a4a').k('idemir', 0, 0.10, 0, 0.13, 0.05, 0.045, '#77726c', 0.006)); as(-0.55, 0.12, G => G.g('idemir', uzat([[0, 0], [0.50, 0.03], [0.50, 0.05], [0, 0.13]], 0.004, 0), yer(-0.2, -0.05, 0, 0, 0, -0.2), '#8a857e').g('icila', uzat([[0, 0], [0.13, 0], [0.13, 0.13], [0, 0.13]], 0.025, 0.008), yer(-0.30, -0.04, 0), '#8a5a34')); as(0.35, 0.05, G => G.g('icuval', Sekil.halka(0.15, 0.022, 30, 8, [1, 1]), yer(0, -0.05, 0.02, PI / 2), '#b99a62').g('icuval', Sekil.halka(0.135, 0.022, 30, 8, [1, 1]), yer(0.01, -0.06, 0.05, PI / 2, 0.1), '#b08f58')); as(0.86, 0.1, G => { G.cubuk('idemir', [-0.05, 0.1, 0], [0.05, -0.28, 0], 0.02, 0.012, '#6a645e').cubuk('idemir', [0.05, 0.1, 0.012], [-0.05, -0.28, 0.012], 0.02, 0.012, '#6a645e'); }); }
    R(k0, 'kafes', 'on', 12.2, 1.75, 'aranan', 0.55, 0.7, '#4a3220');
    // üst kat
    R(k1, 'yatak', 'bati', 4.95, 5.15, 'kilim1', 1.7, 1.25, null); R(k1, 'yatak', 'dogu', 12.4, 5.05, 'aile', 0.6, 0.6, '#d8cdb4'); R(k1, 'yatak', 'dogu', 1.3, 5.0, 'nakis', 0.5, 0.5, '#d8cdb4'); R(k1, 'yatak', 'arka', -12.6, 5.0, 'koy', 0.85, 0.62, '#d8cdb4');
    R(k1, 'sofa', 'dogu', 9.7, 5.05, 'duvarhali', 2.1, 1.45, null); R(k1, 'sofa', 'bati', 18.4, 5.0, 'deniz', 0.9, 0.66, '#6a4a28'); R(k1, 'sofa', 'dogu', 1.4, 5.0, 'saat', 0.46, 0.46, '#4a3018');
    R(k1, 'dokuma', 'dogu', 5.9, 5.0, 'nakis', 0.75, 0.75, '#6a4a28'); R(k1, 'dokuma', 'bati', 11.6, 4.95, 'kilim2', 1.5, 1.5, null); R(k1, 'dokuma', 'arka', 9.6, 5.0, 'kilim3', 1.2, 1.5, null); R(k1, 'dokuma', 'dogu', 13.2, 5.0, 'hali', 1.1, 1.5, null);
  }

  // ================= Merdivenler =================
  const babalar = torna([[0.023, 0], [0.023, 0.07], [0.0135, 0.082], [0.020, 0.098], [0.020, 0.112], [0.0125, 0.126], [0.0265, 0.235], [0.030, 0.30], [0.0245, 0.39], [0.0135, 0.55], [0.0125, 0.605], [0.020, 0.618], [0.020, 0.632], [0.0135, 0.646], [0.021, 0.725], [0.021, 0.80]], 11);
  function icMerdiven(k) {
    const m = D.MERDIVENLER.find(q => q.tur === 'ic'), W = m.x2 - m.x1, cx = (m.x1 + m.x2) / 2, n = 18, run = m.ust - m.alt, a = run / n, h = KY / n, rk = '#8a5f3a', c = '#5f3f26', bb = '#e2d8c2';
    for (let i = 0; i < n; i++) { const z = m.alt + (i + 0.5) * a, y = (i + 1) * h; k.k('icila', cx, y - 0.045, z - 0.015, W, 0.045, a + 0.045, rk, 0.014, { oyna: 0.10 }).k('iboyali', cx, y - h, z - a / 2 + 0.012, W - 0.04, h - 0.04, 0.02, '#dcd0b8', 0.002);
      if (i < n - 1) { const s = i % 4 === 0 ? '#b98a3c' : '#7c1f1b'; k.k('iilmek', cx, y, z - 0.018, 0.98, 0.009, a + 0.02, s, 0.003, { oyna: 0.04 }).k('iilmek', cx, y - h + 0.008, z - a / 2 - 0.006, 0.98, h - 0.015, 0.009, s, 0.003, { oyna: 0.04 }); [-1, 1].forEach(s2 => { k.k('iilmek', cx + s2 * 0.44, y + 0.0095, z - 0.018, 0.035, 0.002, a + 0.02, '#1f2d47', 0); }); k.g('ipirinc', silindir(0.008, 0.008, 1.06, 8), yer(cx - 0.53, y - h + 0.018, z - a / 2 + 0.0, 0, 0, -PI / 2), '#c49a4a'); } }
    [m.x1, m.x2].forEach((x, j) => { const s = j ? 1 : -1, X = x + s * 0.03;
      for (let i = 0; i < 16; i++) { const z0 = m.alt + run * i / 16, z1 = m.alt + run * (i + 1) / 16, y0 = KY * i / 16, y1 = KY * (i + 1) / 16, P = [[X, 0.01, z0 + 0.003], [X, 0.01, z1 - 0.003], [X, Math.min(KY - 0.14, y1), z1 - 0.003], [X, y0, z0 + 0.003]]; k.q4('icila', s > 0 ? [P[1], P[0], P[3], P[2]] : P, '#8a6442', { oyna: 0.12, uvx: zar() * 4, uvy: zar() * 4, cevir: true }); }
      k.cubuk('icila', [X, -0.02, m.alt - 0.08], [X, KY - 0.04, m.ust], 0.07, 0.34, c, 0.014); // eğik tırabzan üst katın kirişinde biter; oradan sonra kısa babalar kirişe dayanır
      const tB = (KY - 1.02) / KY, zB = m.alt - 0.1 + (run + 0.1) * tB; for (let i = 0; i < n; i++) { const z = m.alt + (i + 0.5) * a, y = (i + 1) * h - 0.05, b = z < zB - 0.04 ? 1 : (KY - 0.29 - y) / 0.80; if (b > 0.16) k.g('iboyali', babalar, yer(X, y, z, 0, 0, 0, [1, b, 1]), bb, { uvx: zar() * 4, uvy: zar() * 4 }); }
      k.cubuk('icila', [X, 0.86, m.alt - 0.1], [X, KY - 0.16, zB], 0.08, 0.095, c, 0.028).k('icila', X, KY - 0.285, zB + 0.01, 0.105, 0.24, 0.05, c, 0.016);
      const nb = Math.round(run / 0.21); for (let i = 0; i <= nb; i++) k.g('iboyali', babalar, yer(X + s * 0.05, KY + 0.04, m.alt - 0.05 + run * i / nb, 0, 0, 0, [1, 1.05, 1]), bb, { uvx: zar() * 4, uvy: zar() * 4 }); k.k('icila', X + s * 0.05, KY + 0.88, (m.alt + m.ust) / 2, 0.095, 0.08, run + 0.12, c, 0.028).k('icila', X + s * 0.05, KY, (m.alt + m.ust) / 2, 0.12, 0.05, run + 0.1, c, 0.01).k('icila', X - s * 0.01, KY - 0.30, (m.alt + m.ust) / 2, 0.05, 0.31, run + 0.1, c, 0.01);
      [[m.alt - 0.12, 0], [m.alt - 0.05, KY], [m.ust + 0.02, KY]].forEach(([z, y]) => { k.k('icila', X + (y ? s * 0.05 : 0), y, z, 0.15, 1.10, 0.15, c, 0.02).k('icila', X + (y ? s * 0.05 : 0), y + 1.08, z, 0.19, 0.04, 0.19, c, 0.012).g('icila', kure(0.085, 18, 12), yer(X + (y ? s * 0.05 : 0), y + 1.19, z), c); }); });
    const nk = Math.round(W / 0.21); for (let i = 1; i < nk; i++) k.g('iboyali', babalar, yer(m.x1 + W * i / nk, KY + 0.04, m.alt - 0.05, 0, 0, 0, [1, 1.05, 1]), bb, { uvx: zar() * 4, uvy: zar() * 4 }); k.k('icila', cx, KY + 0.88, m.alt - 0.05, W, 0.08, 0.095, c, 0.028).k('icila', cx, KY - 0.30, m.alt - 0.01, W, 0.33, 0.05, c, 0.01).k('icila', cx, KY - 0.30, m.ust + 0.02, W, 0.28, 0.05, c, 0.01);
    // merdivenin arkası: iki kapaklı dolap
    k.k('icila', cx, 0.01, m.ust + 0.02, W + 0.1, KY - 0.33, 0.06, '#7a5836', 0.01); [-0.52, 0.52].forEach(s => { k.k('icila', cx + s, 0.14, m.ust + 0.065, 0.98, 2.35, 0.032, '#8a6644', 0.012); [0.28, 1.36].forEach(y => k.k('icila', cx + s, y, m.ust + 0.083, 0.70, 0.96, 0.016, '#74532f', 0.012)); k.g('ipirinc', kure(0.024, 12, 9), yer(cx + s * 0.18, 1.18, m.ust + 0.11), '#c49a4a'); });
  }
  function kapakMerdiveni(k) {      // üst kattan dama çıkan dik tahta merdiven
    const m = D.MERDIVENLER.find(q => q.tur === 'kapak'), W = m.x2 - m.x1, cx = (m.x1 + m.x2) / 2, n = 15, h = KY / n, a = (m.alt - m.ust) / n, c = '#6a482b'; for (let i = 0; i < n; i++) k.k('icila', cx, KY + (i + 1) * h - 0.045, m.alt - (i + 0.5) * a, W - 0.1, 0.045, a + 0.06, '#8e6a45', 0.012, { oyna: 0.12 });
    [m.x1 + 0.03, m.x2 - 0.03].forEach(x => { k.cubuk('icila', [x, KY - 0.05, m.alt + 0.05], [x, DAM - 0.02, m.ust - 0.02], 0.07, 0.24, c, 0.014).cubuk('icila', [x, KY + 0.85, m.alt + 0.05], [x, DAM + 0.0, m.ust + 0.75], 0.05, 0.065, c, 0.016); k.k('icila', x, KY, m.alt + 0.03, 0.1, 0.95, 0.1, c, 0.016); });
    [[m.x1 - 0.01, 1], [m.x2 + 0.01, -1]].forEach(([x, s]) => k.k('icila', x, DAM - 0.22, (m.z1 + m.z2) / 2, 0.05, 0.28, m.z2 - m.z1, c, 0.006)); [m.z1, m.z2].forEach(z => k.k('icila', cx, DAM - 0.22, z, W, 0.24, 0.05, c, 0.006));
  }
  function damMerdiveni(k) {      // dışarıdan dama çıkan sağlam tahta merdiven
    const m = D.MERDIVENLER.find(q => q.tur === 'dis'), n = 22, L = m.alt - m.ust, cz = (m.z1 + m.z2) / 2, W = m.z2 - m.z1, c = '#7d6243'; for (let i = 0; i < n; i++) k.k('tahta', m.alt - (i + 0.5) * L / n, DAM * (i + 1) / n - 0.05, cz, L / n + 0.05, 0.05, W, '#94784f', 0.012, { oyna: 0.16 });
    [m.z1, m.z2].forEach(z => { k.cubuk('tahta', [m.alt + 0.1, -0.05, z], [m.ust - 0.05, DAM, z], 0.09, 0.26, c, 0.014).cubuk('tahta', [m.alt + 0.1, 0.95, z], [m.ust - 0.1, DAM + 0.95, z], 0.07, 0.07, c, 0.014); for (let i = 0; i <= 5; i++) { const t = i / 5; k.k('tahta', m.alt + 0.05 - (L + 0.05) * t, DAM * t - 0.05, z, 0.09, 1.02, 0.09, c, 0.012); } [0.4, 0.75].forEach(t => k.k('tahta', m.alt - L * t, 0, z, 0.13, DAM * t - 0.1, 0.13, c, 0.016)); }); k.cubuk('tahta', [m.alt - L * 0.75, 0.3, m.z1], [m.alt - L * 0.75, DAM * 0.7, m.z2], 0.08, 0.05, c).cubuk('tahta', [m.alt - L * 0.75, 0.3, m.z2], [m.alt - L * 0.75, DAM * 0.7, m.z1], 0.08, 0.05, c);
  }

  // ================= Kafes =================
  function kafes(k, kp) {
    const K = D.KAFES, H = 2.30, c = '#6f6a63', cub = (x, z) => k.g('idemir', silindir(0.017, 0.017, H, 8), yer(x, 0.02, z), c), hat = (x1, z1, x2, z2) => { const L = Math.hypot(x2 - x1, z2 - z1), n = Math.round(L / 0.165); for (let i = 1; i < n; i++) cub(x1 + (x2 - x1) * i / n, z1 + (z2 - z1) * i / n); [0.06, 1.2, H].forEach(y => k.cubuk('idemir', [x1, y, z1], [x2, y, z2], 0.05, 0.03, c, 0.005)); };
    hat(K.x1, K.z1, K.x2, K.z1); hat(K.x1, K.z2, K.x2, K.z2); hat(K.x2, K.z1, K.x2, K.z2); hat(K.x1, K.z1, K.x1, K.kapiZ - 0.6); hat(K.x1, K.kapiZ + 0.6, K.x1, K.z2);
    [[K.x1, K.z1], [K.x2, K.z1], [K.x1, K.z2], [K.x2, K.z2], [K.x1, K.kapiZ - 0.6], [K.x1, K.kapiZ + 0.6]].forEach(([x, z]) => k.k('idemir', x, 0, z, 0.085, H + 0.06, 0.085, c, 0.01)); k.cubuk('idemir', [K.x1, H, K.kapiZ - 0.6], [K.x1, H, K.kapiZ + 0.6], 0.05, 0.04, c); { const n = Math.round((K.z2 - K.z1) / 0.34); for (let i = 1; i < n; i++) k.cubuk('idemir', [K.x1, H + 0.02, K.z1 + (K.z2 - K.z1) * i / n], [K.x2, H + 0.02, K.z1 + (K.z2 - K.z1) * i / n], 0.02, 0.02, c, 0); }
    // kapı ayrı parça: açılıp kapanır (menteşe z = kapiZ - 0,6)
    { const G = kp; for (let i = 1; i < 7; i++) G.g('idemir', silindir(0.017, 0.017, H - 0.2, 8), yer(0, 0.1, 1.1 * i / 7 + 0.05), c); [0.1, 1.15, H - 0.12].forEach(y => G.k('idemir', 0, y, 0.6, 0.035, 0.05, 1.12, c, 0.006)); G.k('ipirinc', -0.05, 1.05, 1.02, 0.06, 0.17, 0.14, '#b89244', 0.014).g('idemir', boru([[-0.05, 1.2, 0.98], [-0.05, 1.32, 0.98], [-0.05, 1.32, 1.06], [-0.05, 1.2, 1.06]], 0.011, { seg: 7 }), null, '#8a8680'); [0.3, 1.9].forEach(y => G.g('idemir', silindir(0.024, 0.024, 0.14, 10), yer(0, y, 0.01), '#5a554e')); }
    // tepesinde alarm çanı
    { const G = k.ic(K.x1, H + 0.05, K.kapiZ); G.cubuk('idemir', [0, 0, 0], [0, 0.42, 0], 0.03, 0.03, c).cubuk('idemir', [0, 0.4, 0], [-0.3, 0.4, 0], 0.03, 0.03, c); G.g('ipirinc', torna([[0.0, 0.2], [0.05, 0.19], [0.075, 0.12], [0.085, 0.05], [0.13, 0], [0.12, 0], [0.07, 0.05], [0.06, 0.12], [0, 0.17]], 24), yer(-0.27, 0.17, 0), '#c89a3c').g('idemir', kure(0.022, 8, 6), yer(-0.27, 0.19, 0), '#4a4440'); }
    for (let i = 0; i < 7; i++) k.g('ihasir', _yig(), yer(K.x1 + 0.8 + zar() * 3.8, 0.012, K.z1 + 0.7 + zar() * 4, 0, zar() * 6, 0, [0.75, 0.07, 0.65]), '#e8d6a8'); k.g('emaye', torna([[0, 0.01], [0.15, 0.01], [0.19, 0.09], [0.2, 0.09], [0.16, 0], [0, 0]], 24), yer(K.x2 - 0.6, 0.02, K.z2 - 0.6), '#9fb0b4');
  }
  let _yg = null; const _yig = () => (_yg ??= (() => { const r = Sekil.rastgele(5), P = [], N = [], U = [], I = []; for (let i = 0; i < 240; i++) { const a = r() * 6.28, q = Math.sqrt(r()); Alet.sapEkle(P, N, U, I, r, Math.cos(a) * q, r() * 0.6 * (1 - q), Math.sin(a) * q, r() - 0.5, r() * 0.25, r() - 0.5, 0.14 + r() * 0.26, 0.012); } return Sekil.geoYap(P, N, U, I); })());

  // ================= Lambalar (yerleri Dunya.LAMBALAR'da) =================
  function isiklar(kd, k0, k1) {
    D.LAMBALAR.forEach(([x, y, z, guc, kat, tur, baska]) => { if (baska) return; const k = kat ? k1 : k0, tv = (kat ? DAM - 0.16 : KY - 0.075);
      if (tur === 'gaz') lamba(k, x, y, z, { asili: tv - y - 0.36, guc }); else if (tur === 'avize') tekerAvize(k, x, y - 0.2, z, 0.60, tv - y - 0.3); else if (tur === 'emaye') sarkit(k, x, y, z, tv, guc);
      else if (tur === 'dis') { lamba(kd, x, y, z, { guc, dis: true }); if (z > -4) { const n = z < 0 ? -0.2 : 20.2; kd.k('demir', x, y + 0.445, (n + z) / 2 + Math.sign(z - n) * 0.02, 0.02, 0.02, Math.abs(z - n) + 0.05, '#2f2b28', 0.004).cubuk('demir', [x, y + 0.14, n], [x, y + 0.45, n + (z - n) * 0.8], 0.014, 0.014, '#2f2b28', 0).k('demir', x, y + 0.08, n + Math.sign(z - n) * 0.008, 0.055, 0.44, 0.016, '#2f2b28', 0.004); } }
      else if (tur === 'ates') lambalar.push({ x, y, z, guc, kat, ates: true }); });
  }
  function sarkit(k, x, y, z, tv, guc) {      // emaye mutfak sarkıtı
    k.cubuk('idemir', [x, y + 0.25, z], [x, tv, z], 0.009, 0.009, '#2a2624', 0); k.g('emaye', torna([[0.0, 0.27], [0.035, 0.26], [0.04, 0.20], [0.09, 0.16], [0.17, 0.07], [0.19, 0.0], [0.186, 0.0], [0.165, 0.065], [0.085, 0.152], [0, 0.17]], 28), yer(x, y, z), '#2f5a56').g('isik_alev', kure([0.034, 0.045, 0.034], 12, 9), yer(x, y + 0.06, z)); lambalar.push({ x, y, z, guc, kat: y > KY ? 1 : 0 });
  }

  // Görünmeyen gölge duvarları: ince aralıklardan içeri güneş sızmasın (yalnız gölge haritasına çizilir)
  function golgeci() {
    const Y = new Sekil.Yapi(), kut = (x1, y1, z1, x2, y2, z2) => { if (x2 - x1 > 0.01 && y2 - y1 > 0.01 && z2 - z1 > 0.01) Y.ekle(new T.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), new T.Matrix4().makeTranslation((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2)); };
    const O = D.OLCU, duvar = (yatay, s, a, b, y0, y1, bos) => { const t = 0.13, ek = (p, q, u, v) => yatay ? kut(p, u, s - t, q, v, s + t) : kut(s - t, u, p, s + t, v, q); let c = a; [...bos].sort((p, q) => p[0] - q[0]).forEach(([p, q, u, v]) => { ek(c, p, y0, y1); ek(p, q, y0, u); ek(p, q, v, y1); c = q; }); ek(c, b, y0, y1); };
    const alt = l => l.map(a => a === D.KAPILAR.on || a === D.KAPILAR.arka ? [a[0], a[1], 0, O.kapi] : [a[0], a[1], O.pen.y1, O.pen.y2]), ust = l => l.map(a => [a[0], a[1], O.up.y1, O.up.y2]), C = D.CUMBA;
    duvar(true, E.z1, E.x1 - 0.2, E.x2 + 0.2, 0, KY, alt(D.ON)); duvar(true, E.z2, E.x1 - 0.2, E.x2 + 0.2, 0, KY, alt(D.ARKA)); duvar(false, E.x1, E.z1, E.z2, 0, KY, alt(D.BATI)); duvar(false, E.x2, E.z1, E.z2, 0, KY, alt(D.DOGU));
    duvar(true, E.z1, E.x1 - 0.2, E.x2 + 0.2, KY, DAM + 0.3, [...ust(O.ust.on), [C.x1 + 0.15, C.x2 - 0.15, KY, DAM - 0.3]]); duvar(true, E.z2, E.x1 - 0.2, E.x2 + 0.2, KY, DAM + 0.3, ust(O.ust.arka)); duvar(false, E.x1, E.z1, E.z2, KY, DAM + 0.3, ust(O.ust.bati)); duvar(false, E.x2, E.z1, E.z2, KY, DAM + 0.3, ust(O.ust.dogu));
    const kp = D.MERDIVENLER.find(q => q.tur === 'kapak'); [[E.x1, E.z1, kp.x1, E.z2], [kp.x2, E.z1, E.x2, E.z2], [kp.x1, E.z1, kp.x2, kp.z1], [kp.x1, kp.z2, kp.x2, E.z2], [C.x1, C.z, C.x2, 0.1]].forEach(([a, b, c, d]) => kut(a, DAM - 0.14, b, c, DAM - 0.04, d)); kut(C.x1, KY - 0.08, C.z, C.x2, KY - 0.02, 0.1);
    const m = Y.mesh(new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), { golge: true, al: false }); m.name = 'golgeci'; m.layers.set(Gorsel.GK); return m;
  }

  // ================= Kurulum =================
  const G = {};
  function kur(scene) {
    const M = Alet.malzemeler(), dT = new Torba(), dis = new Kalem(dT), t0 = new Torba(), k0 = new Kalem(t0), t1 = new Torba(), k1 = new Kalem(t1), tk = new Torba(), kp = new Kalem(tk);
    Object.keys(YUZ).forEach(y => disYuz(dis, y)); cumba(dis, k1); sacak(dis); dam(dis); damMerdiveni(dis);
    const m = D.MERDIVENLER.find(q => q.tur === 'ic'), K = D.MERDIVENLER.find(q => q.tur === 'kapak');
    ['salon', 'hol', 'mutfak', 'kafes'].forEach(o => { odaDuvar(k0, o); tavanYap(k0, o, o === 'hol' ? m : null); }); ['yatak', 'sofa', 'dokuma'].forEach(o => { odaDuvar(k1, o); tavanYap(k1, o, o === 'sofa' ? K : null); });
    gecitler(k0, k1); duvarSusleri(k0, k1);
    // döşemeler: salon ahşap, hol ve kafes odası sal taşı, mutfak karo siman, üst kat ahşap
    const O = ODA, y = 0.006, kaplama = (k, mat, ad, renk, o = {}) => { const [a, b, c, d] = O[ad], nx = Math.max(1, Math.round((c - a) / 4)), nz = Math.max(1, Math.round((d - b) / 4)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const w = (c - a) / nx, h = (d - b) / nz, X = a + i * w, Z = b + (j + 1) * h; k.q(mat, [X, y, Z], [w, 0, 0], [0, 0, -h], renk, { uvx: X, uvy: -Z, oyna: 0, ...o }); } };
    k0.q('itahta', [O.salon[0], 0.003, O.salon[3]], [O.salon[2] + 0.05 - O.salon[0], 0, 0], [0, 0, O.salon[1] - O.salon[3]], '#1c130c', { oyna: 0 }); doseme(k0, y, O.salon[0], O.salon[2] + 0.05, O.salon[1], O.salon[3], '#8b6c4f', 'idoseme', 0.17); kaplama(k0, 'isaltasi', 'hol', '#a89b86'); kaplama(k0, 'ikaro', 'mutfak', '#f4efe6'); kaplama(k0, 'isaltasi', 'kafes', '#8d8272', { cevir: true });
    const u = KY + 0.006; doseme(k1, u, O.yatak[0], O.yatak[2] + 0.05, O.yatak[1], O.yatak[3], '#9b7d5e', 'idoseme', 0.18); doseme(k1, u, O.dokuma[0] - 0.05, O.dokuma[2], O.dokuma[1], O.dokuma[3], '#8b7056', 'idoseme', 0.2); [[O.sofa[0], m.x1, O.sofa[1], O.sofa[3]], [m.x2, O.sofa[2], O.sofa[1], O.sofa[3]], [m.x1, m.x2, O.sofa[1], m.z1], [m.x1, m.x2, m.z2, O.sofa[3]]].forEach(([a, b, c, d]) => doseme(k1, u, a, b, c, d, '#866a50', 'idoseme', 0.18));
    icMerdiven(k0); kapakMerdiveni(k1); kafes(k0, kp);
    if (typeof Esya !== 'undefined') Esya.kur(k0, k1, dis); isiklar(dis, k0, k1);
    const cephe = (x, y, z) => { if (y > 6.25 && x > -14 && x < 14 && z > 0.9 && z < 19.1) return y > 7.15 ? 'damUst' : 'dam'; const m = Math.min(z, 20 - z, x + 15, 15 - x); return m === z ? 'on' : m === 20 - z ? 'arka' : m === x + 15 ? 'bati' : 'dogu'; }, oda0 = (x, y, z) => (x < -4 ? 's' : x > 4 ? '' : 'h') + (x > 4 ? (z < 10 ? 'm' : 'k') : z < 10 ? '0' : '1'), oda1 = (x, y, z) => (x < -4 ? 'y' : x > 4 ? 'd' : 'o') + (z < 10 ? '0' : '1');
    const kur1 = (t, ad, bol) => { const g = new T.Group(); g.name = ad; if (bol) g.userData.sabit = 1; t.bitir(g, M, { bol }); g.traverse(o => { if (/^is_|^icam|^iresim|^ekran/.test(o.name)) o.castShadow = false; }); scene.add(g); G[ad] = g; return g; };
    kur1(dT, 'dis', cephe); G.dis.add(golgeci()); kur1(t0, 'ic0', oda0); kur1(t1, 'ic1', oda1); const kg = kur1(tk, 'kafesKapi'); kg.position.set(D.KAFES.x1, 0, D.KAFES.kapiZ - 0.6); return G;
  }

  // ================= Dışarının ışık haritası: evin, ahırın ve taş duvarın dibi loş; gece fener ve pencere önleri ışıklı =================
  function isikHaritasi(N = 512) {
    const B = 192, px = B / N, V = new Uint8Array(N * N * 4), ix = v => Math.max(0, Math.min(N - 1, Math.floor((v + B / 2) / px))), W = i => (i + 0.5) * px - B / 2, S = new Float32Array(N * N).fill(1), L = new Float32Array(N * N);
    const uz = (x, z, a, b, c, d) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)), kap = [[E.x1, E.z1, E.x2, E.z2, 6.4], [-41, 27, -30, 36, 5], [-52, -35.4, 52, -34.6, 5]];
    for (let j = ix(-70); j <= ix(70); j++) for (let i = ix(-70); i <= ix(70); i++) { const x = W(i), z = W(j); let s = 1; for (const [a, b, c, d, h] of kap) s *= 1 - 0.50 * Math.exp(-uz(x, z, a, b, c, d) / (h * 0.40)); S[j * N + i] = s; }
    const dok = (cx, cz, R, f) => { for (let j = ix(cz - R); j <= ix(cz + R); j++) for (let i = ix(cx - R); i <= ix(cx + R); i++) { const x = W(i), z = W(j), r2 = (x - cx) ** 2 + (z - cz) ** 2; if (r2 < R * R) { const q = j * N + i; L[q] = Math.min(1, L[q] + f(x, z, r2) * (1 - r2 / (R * R))); } } };
    D.ACIKLIKLAR.forEach(a => { if (a.tur === 'kapak') return; const n = [Math.sign(a.dis[0] - a.ic[0]), Math.sign(a.dis[1] - a.ic[1])]; dok(a.cx, a.cz, 8, (x, z, r2) => { const dn = (x - a.cx) * n[0] + (z - a.cz) * n[1]; return dn < 0.12 ? 0 : (a.tur === 'kapi' ? 5 : 3.2) * 0.13 * (dn + 0.2) / Math.pow(r2 + 0.8, 1.35); }); });
    D.LAMBALAR.filter(a => a[5] === 'dis').forEach(a => dok(a[0], a[2], 15, (x, z, r2) => (a[6] === 'duvar' && (z > -35) !== (a[2] > -35) ? 0 : a[3] * 0.50 / (1 + r2 * 0.16))));
    for (let q = 0; q < N * N; q++) { V[q * 4] = Math.sqrt(S[q]) * 255; V[q * 4 + 1] = 255; V[q * 4 + 2] = Math.sqrt(L[q]) * 255; V[q * 4 + 3] = 0; }
    const t = new T.DataTexture(V, N, N, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }

  return { kur, isikHaritasi, G, bacaYeri, ODA, PEN, KAPI_Y, UP, duvarda, sardunya, olukGeo, kiremitle };
})();
