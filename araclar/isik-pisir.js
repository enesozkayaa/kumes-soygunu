// =============================================================
// Evin içindeki ışığı önceden hesaplar (yol izleme): pencereden giren gökyüzü, içeri vuran güneşin duvarlardan sekmesi, lambalar.
// Kullanım: node araclar/isik-pisir.js <gok.json> [örnek=2048] [işçi=18]   →  ../isik-veri.js
// gok.json: deneme sayfasında gokOku() ile alınır. Ev, eşya, pencere ya da lamba yerleri değişirse yeniden çalıştırılır.
// =============================================================
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), path = require('path'), os = require('os');
const D = require('../dunya.js'), E = D.EV, C = D.CUMBA, O = D.OLCU, KY = 3.2, DAM = 6.4;
const LN = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
// alet.js'teki 'sade' gibi: ahşabın kızıllığı kendi sıcak grisine doğru azalır (d = kalan pay)
const SD = (h, d) => { const c = LN(h), l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722; return [1.05, 1.0, 0.90].map((k, i) => l * k + (c[i] - l * k) * d); };
const IZGARA = { n: [64, 46, 16], o: [-15.75, -1.75, 0.2], h: [0.5, 0.5, 0.4] };      // x, z, y; duvarlar iki örneğin arasına düşer (ışık sızmaz)

// ---------- Sahne: kutular ----------
const K = [];      // [x1,y1,z1,x2,y2,z2, renk|null, gecirgenlik]
const kutu = (x1, y1, z1, x2, y2, z2, renk = null, gec = 0) => K.push([x1, y1, z1, x2, y2, z2, renk, gec]);
const dilim = (a, b, bos) => { const L = []; let s = a; [...bos].sort((p, q) => p[0] - q[0]).forEach(([p, q]) => { if (p > s) L.push([s, p]); s = Math.max(s, q); }); if (b > s) L.push([s, b]); return L; };
// duvar: yatay (z sabit) ya da dikey (x sabit); bos: [[a, b, y1, y2, gecirgenlik parçaları]]
function duvar(yatay, s, a, b, t, y0, y1, bos) {
  const ek = (p, q, u, v, gec = 0, inc = t) => { if (q - p < 0.01 || v - u < 0.01) return; yatay ? kutu(p, u, s - inc / 2, q, v, s + inc / 2, null, gec) : kutu(s - inc / 2, u, p, s + inc / 2, v, q, null, gec); };
  dilim(a, b, bos).forEach(([p, q]) => ek(p, q, y0, y1)); bos.forEach(([p, q, u, v, cam = []]) => { ek(p, q, y0, u); ek(p, q, v, y1); cam.forEach(([cu, cv, g]) => ek(p, q, cu, cv, g, 0.05)); });
}
const P = O.pen, zemP = l => l.map(a => a === D.KAPILAR.on || a === D.KAPILAR.arka ? [a[0], a[1], 0, O.kapi, [[0, O.kapi, 0.45]]] : [a[0], a[1], P.y1, P.y2, [[P.orta, P.y2, 0.70]]]), ustP = l => l.map(a => [a[0], a[1], O.up.y1, O.up.y2, [[O.up.y1, O.up.y2, 0.70]]]), T = 0.4;
duvar(true, 0, E.x1 - 0.2, E.x2 + 0.2, T, 0, KY, zemP(D.ON)); duvar(true, E.z2, E.x1 - 0.2, E.x2 + 0.2, T, 0, KY, zemP(D.ARKA)); duvar(false, E.x1, 0.2, E.z2 - 0.2, T, 0, KY, zemP(D.BATI)); duvar(false, E.x2, 0.2, E.z2 - 0.2, T, 0, KY, zemP(D.DOGU));
duvar(true, 0, E.x1 - 0.2, E.x2 + 0.2, T, KY, DAM + 0.5, [...ustP(O.ust.on), [C.x1 + 0.1, C.x2 - 0.1, KY, DAM - 0.32]]); duvar(true, E.z2, E.x1 - 0.2, E.x2 + 0.2, T, KY, DAM + 0.5, ustP(O.ust.arka)); duvar(false, E.x1, 0.2, E.z2 - 0.2, T, KY, DAM + 0.5, ustP(O.ust.bati)); duvar(false, E.x2, 0.2, E.z2 - 0.2, T, KY, DAM + 0.5, ustP(O.ust.dogu));
const gc = (eks, s, kat) => D.GECIT.filter(g => g[0] === eks && g[1] === s && g[4] === kat).map(g => [g[2], g[3], kat ? KY : 0, (kat ? KY : 0) + 2.36]);
[0, 1].forEach(kat => [-4, 4].forEach(s => duvar(false, s, 0.2, E.z2 - 0.2, 0.3, kat ? KY : 0, kat ? DAM : KY, gc('x', s, kat)))); duvar(true, 10, 4.15, E.x2 - 0.2, 0.3, 0, KY, gc('z', 10, 0));
// cumba
kutu(C.x1 - 0.1, KY, C.z - 0.1, C.x2 + 0.1, 4.05, C.z + 0.1); kutu(C.x1 - 0.1, 5.62, C.z - 0.1, C.x2 + 0.1, DAM, C.z + 0.1); kutu(C.x1, 4.05, C.z - 0.03, C.x2, 5.62, C.z + 0.03, null, 0.58);
[C.x1, C.x2].forEach(x => { kutu(x - 0.1, KY, C.z, x + 0.1, 4.05, 0); kutu(x - 0.1, 5.62, C.z, x + 0.1, DAM, 0); kutu(x - 0.03, 4.05, C.z, x + 0.03, 5.62, -0.2, null, 0.58); }); kutu(C.x1 - 0.1, KY - 0.1, C.z - 0.1, C.x2 + 0.1, KY, 0); kutu(C.x1 - 0.5, DAM - 0.32, C.z - 0.6, C.x2 + 0.5, DAM, 0);
// döşemeler (merdiven ve dam kapağı boşluklu)
const ic = D.MERDIVENLER.find(m => m.tur === 'ic'), kp = D.MERDIVENLER.find(m => m.tur === 'kapak'), delikli = (y1, y2, d) => { kutu(E.x1, y1, 0, d.x1, y2, E.z2); kutu(d.x2, y1, 0, E.x2, y2, E.z2); kutu(d.x1, y1, 0, d.x2, y2, d.z1); kutu(d.x1, y1, d.z2, d.x2, y2, E.z2); };
kutu(E.x1, -0.3, 0, E.x2, 0, E.z2); delikli(KY - 0.13, KY, ic); delikli(DAM - 0.17, DAM, kp); kutu(kp.x1, DAM + 0.15, kp.z1, kp.x2, DAM + 0.2, kp.z2, null, 0.55);
// saçak
const s1 = 0.15, s2 = 1.14; kutu(E.x1 - s2, 6.32, -s2, E.x2 + s2, 6.55, -s1); kutu(E.x1 - s2, 6.32, E.z2 + s1, E.x2 + s2, 6.55, E.z2 + s2); kutu(E.x1 - s2, 6.32, -s1, E.x1 - s1, 6.55, E.z2 + s1); kutu(E.x2 + s1, 6.32, -s1, E.x2 + s2, 6.55, E.z2 + s1);
// merdivenler (basamak basamak)
for (let i = 0; i < 8; i++) { const a = ic.alt + (ic.ust - ic.alt) * i / 8, b = ic.alt + (ic.ust - ic.alt) * (i + 1) / 8; kutu(ic.x1, 0, a, ic.x2, KY * (i + 0.7) / 8, b, SD('#8a5f3a', 0.76)); } for (let i = 0; i < 8; i++) { const a = kp.alt + (kp.ust - kp.alt) * i / 8, b = kp.alt + (kp.ust - kp.alt) * (i + 1) / 8, y = KY + KY * (i + 0.6) / 8; kutu(kp.x1, y - 0.2, Math.min(a, b), kp.x2, y, Math.max(a, b), SD('#8e6a45', 0.76)); }
// tavan kirişleri: ana kirişler ve direkler
[[-9.3, 0], [-9.3, 1], [9.5, 0], [9.5, 1]].forEach(([x, k]) => kutu(x - 0.125, (k ? DAM - 0.16 : KY - 0.075) - 0.405, 0.2, x + 0.125, (k ? DAM - 0.16 : KY - 0.075) - 0.16, E.z2 - 0.2, SD('#65462b', 0.76))); D.DIREKLER.forEach(([x, z, k]) => kutu(x - 0.12, k ? KY : 0, z - 0.12, x + 0.12, (k ? DAM : KY) - 0.2, z + 0.12, SD('#65462b', 0.76)));
// eşyalar
const RENK = { kanepe: '#8a4a3a', koltuk: '#8a5a3a', sedir: '#8c3a2e', buzdolabi: '#d8d6cc', firin: '#c8c4ba', camasirMak: '#dcdad2', yatak: '#cfc4b0', yatakT: '#c2a888', balya: '#b8964e', cuval: '#b39a6c', varil: '#6a5a4a', kup: '#a2624c', somine: '#a89f8f', soba: '#3a3632', tezgah: '#8a7a62', ada: '#8a7a62', puf: '#8a3a30', yunSepet: '#c9bca4', paravan: '#b8a88a' }, INCE = new Set(['masa', 'sehpa', 'sini', 'sandalye', 'tabure', 'masaT', 'calisma', 'tuvalet', 'dikis', 'yuvarlak', 'tezgahM', 'konsol', 'gramofon']), YOK = new Set(['bisiklet', 'cikrik', 'dokuma', 'saksi', 'vestiyer', 'sallananAt', 'gunesIsi', 'kasa2']);
D.ESYALAR.forEach(e => { if (e.kat > 1 || YOK.has(e.tip)) return; const y = e.kat ? KY : 0, r = RENK[e.tip] ? LN(RENK[e.tip]) : SD('#7a5434', 0.76), h = Math.min(e.h, 2.95); const q = e.r ? [e.x - e.r * 0.86, e.z - e.r * 0.86, e.x + e.r * 0.86, e.z + e.r * 0.86] : [e.x1, e.z1, e.x2, e.z2]; kutu(q[0], INCE.has(e.tip) ? y + h - 0.07 : y, q[1], q[2], y + h, q[3], r); });

// ---------- Yüzey renkleri ----------
const ODALAR = [['salon', -14.8, 0.2, -4.15, 19.8, 0], ['hol', -3.85, 0.2, 3.85, 19.8, 0], ['mutfak', 4.15, 0.2, 14.8, 9.85, 0], ['kafes', 4.15, 10.15, 14.8, 19.8, 0], ['yatak', -14.8, 0.2, -4.15, 19.8, 1], ['sofa', -3.85, -1.2, 3.85, 19.8, 1], ['dokuma', 4.15, 0.2, 14.8, 19.8, 1]];
const YUZEY = { salon: ['#eddcbb', SD('#7a5434', 0.76), 0.92, SD('#8b6c4f', 0.80), SD('#8a6844', 0.84)], hol: ['#efe8da', '#4e6156', 1.0, '#a89b86', SD('#8e704c', 0.84)], mutfak: ['#f1ebdd', '#d6ddd3', 1.36, '#b3a894', SD('#987a56', 0.84)], kafes: ['#bba98a', '#bba98a', 0, '#8d8272', SD('#6a5239', 0.84)], yatak: ['#9fb0c0', '#e4dccb', 0.82, SD('#9b7d5e', 0.80), SD('#9c8060', 0.84)], sofa: ['#ece5d4', '#8f9c86', 0.86, SD('#866a50', 0.80), SD('#8a6946', 0.84)], dokuma: ['#cdb78f', '#cdb78f', 0, SD('#8b7056', 0.80), SD('#7d6143', 0.84)] }; for (const k in YUZEY) YUZEY[k] = YUZEY[k].map(v => typeof v === 'string' ? LN(v) : v);
const DISD = [0.40, 0.34, 0.26], DAMR = LN('#b8aa95'), CIM = [0.105, 0.125, 0.045], SACAK = LN('#8a6b4a');
function renk(px, py, pz, eks, yon, k, c) {      // vurulan noktanın rengi: nokta hangi odaya bakıyorsa onun duvarı
  if (K[k][6]) { const r = K[k][6]; c[0] = r[0]; c[1] = r[1]; c[2] = r[2]; return; }
  const x = px + (eks === 0 ? yon * 0.12 : 0), y = py + (eks === 1 ? yon * 0.12 : 0), z = pz + (eks === 2 ? yon * 0.12 : 0); let r = DISD;
  if (y > DAM) r = eks === 1 ? DAMR : DISD; else { const kat = y > KY - 0.06 ? 1 : 0, y0 = kat ? KY : 0; let o = null; for (const q of ODALAR) if (q[5] === kat && x > q[1] - 0.2 && x < q[3] + 0.2 && z > q[2] - 0.2 && z < q[4] + 0.2) { o = YUZEY[q[0]]; break; } if (o) r = eks === 1 ? (yon > 0 ? o[3] : o[4]) : py - y0 < o[2] ? o[1] : o[0]; else if (eks === 1 && yon < 0) r = SACAK; }
  c[0] = r[0]; c[1] = r[1]; c[2] = r[2];
}

// ---------- Hızlı ışın-kutu ağacı ----------
const NK = K.length, B = new Float64Array(NK * 6), GEC = new Float64Array(NK); K.forEach((k, i) => { for (let j = 0; j < 6; j++) B[i * 6 + j] = k[j]; GEC[i] = k[7]; });
const sira = Array.from({ length: NK }, (_, i) => i), DU = [];      // düğüm: [kutu6, sol|-1, sağ, ilk, adet]
(function kur(a, b) { const d = DU.length, k = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; DU.push(null); for (let i = a; i < b; i++) for (let j = 0; j < 3; j++) { k[j] = Math.min(k[j], B[sira[i] * 6 + j]); k[j + 3] = Math.max(k[j + 3], B[sira[i] * 6 + j + 3]); }
  if (b - a <= 3) { DU[d] = [...k, -1, 0, a, b - a]; return d; } let e = 0; for (let j = 1; j < 3; j++) if (k[j + 3] - k[j] > k[e + 3] - k[e]) e = j; const L = sira.slice(a, b).sort((p, q) => B[p * 6 + e] + B[p * 6 + e + 3] - B[q * 6 + e] - B[q * 6 + e + 3]); for (let i = a; i < b; i++) sira[i] = L[i - a]; const m = (a + b) >> 1, s = kur(a, m), g = kur(m, b); DU[d] = [...k, s, g, 0, 0]; return d; })(0, NK);
const ND = DU.length, DB = new Float64Array(ND * 6), DS = new Int32Array(ND * 4); DU.forEach((d, i) => { for (let j = 0; j < 6; j++) DB[i * 6 + j] = d[j]; for (let j = 0; j < 4; j++) DS[i * 4 + j] = d[6 + j]; });
const yig = new Int32Array(64); let vK = -1, vE = 0, vY = 0;      // son vuruş: kutu, eksen, yön
function izle(ox, oy, oz, dx, dy, dz, atla) {      // en yakın kutu; dönüş t (yoksa 1e9)
  const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let t = 1e9, n = 0; vK = -1; yig[n++] = 0;
  while (n) { const d = yig[--n], b = d * 6; let a0 = (DB[b] - ox) * ix, a1 = (DB[b + 3] - ox) * ix, b0 = (DB[b + 1] - oy) * iy, b1 = (DB[b + 4] - oy) * iy, c0 = (DB[b + 2] - oz) * iz, c1 = (DB[b + 5] - oz) * iz; const g = Math.max(Math.min(a0, a1), Math.min(b0, b1), Math.min(c0, c1)), c = Math.min(Math.max(a0, a1), Math.max(b0, b1), Math.max(c0, c1)); if (c < 0 || g > c || g > t) continue;
    const s = d * 4; if (DS[s] >= 0) { yig[n++] = DS[s]; yig[n++] = DS[s + 1]; continue; }
    for (let i = DS[s + 2], son = i + DS[s + 3]; i < son; i++) { const k = sira[i]; if (k === atla) continue; const q = k * 6; a0 = (B[q] - ox) * ix; a1 = (B[q + 3] - ox) * ix; b0 = (B[q + 1] - oy) * iy; b1 = (B[q + 4] - oy) * iy; c0 = (B[q + 2] - oz) * iz; c1 = (B[q + 5] - oz) * iz; const A = Math.min(a0, a1), Bb = Math.min(b0, b1), Cc = Math.min(c0, c1), gi = Math.max(A, Bb, Cc), ci = Math.min(Math.max(a0, a1), Math.max(b0, b1), Math.max(c0, c1)); if (gi > ci || ci < 0 || gi < 1e-5 || gi >= t) continue; t = gi; vK = k; if (gi === A) { vE = 0; vY = dx > 0 ? -1 : 1; } else if (gi === Bb) { vE = 1; vY = dy > 0 ? -1 : 1; } else { vE = 2; vY = dz > 0 ? -1 : 1; } } }
  return t;
}
function gecer(ox, oy, oz, dx, dy, dz, en) {      // gölge ışını: ne kadarı geçiyor (camlardan süzülerek)
  const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let n = 0, G = 1; yig[n++] = 0;
  while (n) { const d = yig[--n], b = d * 6; let a0 = (DB[b] - ox) * ix, a1 = (DB[b + 3] - ox) * ix, b0 = (DB[b + 1] - oy) * iy, b1 = (DB[b + 4] - oy) * iy, c0 = (DB[b + 2] - oz) * iz, c1 = (DB[b + 5] - oz) * iz; const g = Math.max(Math.min(a0, a1), Math.min(b0, b1), Math.min(c0, c1)), c = Math.min(Math.max(a0, a1), Math.max(b0, b1), Math.max(c0, c1)); if (c < 0 || g > c || g > en) continue;
    const s = d * 4; if (DS[s] >= 0) { yig[n++] = DS[s]; yig[n++] = DS[s + 1]; continue; }
    for (let i = DS[s + 2], son = i + DS[s + 3]; i < son; i++) { const k = sira[i], q = k * 6; a0 = (B[q] - ox) * ix; a1 = (B[q + 3] - ox) * ix; b0 = (B[q + 1] - oy) * iy; b1 = (B[q + 4] - oy) * iy; c0 = (B[q + 2] - oz) * iz; c1 = (B[q + 5] - oz) * iz; const gi = Math.max(Math.min(a0, a1), Math.min(b0, b1), Math.min(c0, c1)), ci = Math.min(Math.max(a0, a1), Math.max(b0, b1), Math.max(c0, c1)); if (gi > ci || ci < 1e-5 || gi > en || gi < -1e-6 && GEC[k] === 0 && ci < 2e-4) continue; if (gi < 1e-6 && ci < 1e-3) continue; G *= GEC[k]; if (G === 0) return 0; } }
  return G;
}
const icinde = (x, y, z) => { for (let k = 0; k < NK; k++) { const q = k * 6; if (GEC[k] === 0 && x > B[q] - 0.01 && x < B[q + 3] + 0.01 && y > B[q + 1] - 0.01 && y < B[q + 4] + 0.01 && z > B[q + 2] - 0.01 && z < B[q + 5] + 0.01) return true; } return false; };

const LAMBA = D.LAMBALAR.filter(l => l[5] !== 'dis').map(l => ({ x: l[0], y: l[1] + (l[5] === 'gaz' ? 0.15 : l[5] === 'avize' ? 0.05 : 0), z: l[2], I: 0.80 * l[3] }));
const W3 = [0.30, 0.59, 0.11];

if (isMainThread) {
  const gok = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), ornek = +(process.argv[3] || 2048), saat = Object.keys(gok.saat), [nx, nz, ny] = IZGARA.n, N = nx * ny * nz, is = Math.max(1, Math.min(+(process.argv[4] || 18), os.cpus().length - 2)), t0 = Date.now();
  const paylas = new SharedArrayBuffer(N * (saat.length * 6 + 5) * 4), sayac = new SharedArrayBuffer(4), R = new Float32Array(paylas); let biten = 0; console.log('kutu', NK, 'nokta', N, 'örnek', ornek, 'iş', is);
  for (let i = 0; i < is; i++) new Worker(__filename, { workerData: { gok, ornek, paylas, sayac, tohum: i + 1 } }).on('exit', () => { if (++biten === is) bitir(); }).on('error', e => { console.error(e); process.exit(1); });
  function bitir() {
    const g = saat.length * 6 + 5, ok = new Uint8Array(N); let ds = 0; for (let i = 0; i < N; i++) { ok[i] = R[i * g + g - 1] > 0 ? 1 : 0; if (!ok[i]) ds++; }
    // duvar/eşya içinde kalan noktalar: aynı oda tarafındaki komşularından doldurulur
    const yan = (a, b, e) => e === 0 ? !((a === 1 && b === 2) || (a === 2 && b === 1) || (a === 23 && b === 24) || (a === 24 && b === 23) || (a === 39 && b === 40) || (a === 40 && b === 39) || (a === 61 && b === 62) || (a === 62 && b === 61)) : e === 1 ? !((a === 43 && b === 44) || (a === 44 && b === 43) || (a === 23 && b === 24) || (a === 24 && b === 23)) : !((a === 7 && b === 8) || (a === 8 && b === 7));
    for (let tur = 0; tur < 12; tur++) { const yeni = []; for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) { const i = (y * nz + z) * nx + x; if (ok[i]) continue; const t = new Float64Array(g - 1); let n = 0; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([a, b, c]) => { const X = x + a, Z = z + b, Yy = y + c; if (X < 0 || Z < 0 || Yy < 0 || X >= nx || Z >= nz || Yy >= ny || (a && !yan(x, X, 0)) || (b && !yan(z, Z, 1)) || (c && !yan(y, Yy, 2))) return; const j = (Yy * nz + Z) * nx + X; if (!ok[j]) return; n++; for (let k = 0; k < g - 1; k++) t[k] += R[j * g + k]; }); if (n) yeni.push([i, t.map(v => v / n)]); } if (!yeni.length) break; yeni.forEach(([i, t]) => { for (let k = 0; k < g - 1; k++) R[i * g + k] = t[k]; ok[i] = 1; }); }
    // hafif pürüz giderme (duvarı aşmadan)
    const R2 = new Float32Array(R); for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) { const i = (y * nz + z) * nx + x; for (let k = 0; k < g - 1; k++) { let t = R[i * g + k] * 3, n = 3; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([a, b, c]) => { const X = x + a, Z = z + b, Yy = y + c; if (X < 0 || Z < 0 || Yy < 0 || X >= nx || Z >= nz || Yy >= ny || (a && !yan(x, X, 0)) || (b && !yan(z, Z, 1)) || (c && !yan(y, Yy, 2))) return; t += R[((Yy * nz + Z) * nx + X) * g + k]; n++; }); R2[i * g + k] = t / n; } }
    const b64 = u => Buffer.from(u.buffer, u.byteOffset, u.length).toString('base64'), b8 = v => Math.max(0, Math.min(255, Math.round(v * 255))), icMi = i => { const x = i % nx, z = Math.floor(i / nx) % nz, y = Math.floor(i / nx / nz); return x > 1 && x < 62 && z > 3 && z < 44 && y < 15; }, S = {}, ozet = {};
    const olcek = d => { const L = d.filter((v, i) => icMi(i)).sort((a, b) => a - b); return L[Math.floor(L.length * 0.998)] || 1; };
    saat.forEach((ad, s) => { const L = Array.from({ length: N }, (_, i) => (R2[i * g + s * 6] * W3[0] + R2[i * g + s * 6 + 1] * W3[1] + R2[i * g + s * 6 + 2] * W3[2]) / 4), k = olcek(L), A = new Uint8Array(N * 4), hx = nx / 2, hz = nz / 2, hy = ny / 2, Cr = new Uint8Array(hx * hz * hy * 3);
      for (let i = 0; i < N; i++) { const f = 4 * L[i] || 1; for (let j = 0; j < 3; j++) A[i * 4 + j] = b8(R2[i * g + s * 6 + 3 + j] / f * 0.5 + 0.5); A[i * 4 + 3] = b8(Math.sqrt(Math.min(1, L[i] / k))); }
      for (let y = 0; y < hy; y++) for (let z = 0; z < hz; z++) for (let x = 0; x < hx; x++) { const t = [0, 0, 0]; for (let q = 0; q < 8; q++) { const i = ((y * 2 + (q >> 2)) * nz + z * 2 + ((q >> 1) & 1)) * nx + x * 2 + (q & 1); for (let j = 0; j < 3; j++) t[j] += R2[i * g + s * 6 + j]; } const l = (t[0] * W3[0] + t[1] * W3[1] + t[2] * W3[2]) || 1; for (let j = 0; j < 3; j++) Cr[((y * hz + z) * hx + x) * 3 + j] = b8(t[j] / l / 3); }
      const ic = L.filter((v, i) => icMi(i)); ozet[ad] = { olcek: +k.toFixed(3), ort: +(ic.reduce((a, b) => a + b, 0) / ic.length).toFixed(3) }; S[ad] = { k: +k.toPrecision(5), a: b64(A), c: b64(Cr) }; });
    { const q = saat.length * 6, L = Array.from({ length: N }, (_, i) => R2[i * g + q] / 4), k = olcek(L), A = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { const f = 4 * L[i] || 1; for (let j = 0; j < 3; j++) A[i * 4 + j] = b8(R2[i * g + q + 1 + j] / f * 0.5 + 0.5); A[i * 4 + 3] = b8(Math.sqrt(Math.min(1, L[i] / k))); } S.lamba = { k: +k.toPrecision(5), a: b64(A) }; ozet.lamba = +k.toFixed(3); }
    const y = path.join(__dirname, '..', 'isik-veri.js'); fs.writeFileSync(y, `// Evin içindeki ışık: araclar/isik-pisir.js hesapladı (elle değiştirme). Her nokta için: ışığın geldiği yön + şiddet, renk.\nconst ISIK_VERI = ${JSON.stringify({ ...IZGARA, saat: S })};\n`); console.log('katı nokta', ds, JSON.stringify(ozet), Math.round(fs.statSync(y).size / 1024) + ' KB', ((Date.now() - t0) / 1000).toFixed(1) + ' sn');
  }
} else {
  const { gok, ornek, paylas, sayac, tohum } = workerData, saat = Object.values(gok.saat), NS = saat.length, g = NS * 6 + 5, R = new Float32Array(paylas), S = new Int32Array(sayac), [nx, nz, ny] = IZGARA.n, N = nx * ny * nz, GW = gok.w, GH = gok.h, GR = saat.map(s => Float32Array.from(s.renk));
  let r0 = (tohum * 2654435761) >>> 0; const rnd = () => { r0 ^= r0 << 13; r0 >>>= 0; r0 ^= r0 >>> 17; r0 ^= r0 << 5; r0 >>>= 0; return r0 / 4294967296; };
  const gokI = (dx, dy, dz) => { let u = Math.floor((Math.atan2(dx, dz) / (2 * Math.PI) + 0.5) * GW), v = Math.floor(Math.sqrt(Math.max(0, Math.asin(Math.max(-1, Math.min(1, dy))) + 0.06) / (Math.PI / 2 + 0.06)) * GH); u = ((u % GW) + GW) % GW; v = Math.min(GH - 1, Math.max(1, v)); return (v * GW + u) * 3; };
  const c = [0, 0, 0], ph = new Float64Array(NS * 3), f = new Float64Array(NS * 3), Ls = new Float64Array(NS * 3), ALT = Math.PI * (3 - Math.sqrt(5));
  for (;;) {
    const i = Atomics.add(S, 0, 1); if (i >= N) break; const x = IZGARA.o[0] + (i % nx) * IZGARA.h[0], z = IZGARA.o[1] + (Math.floor(i / nx) % nz) * IZGARA.h[1], y = IZGARA.o[2] + Math.floor(i / nx / nz) * IZGARA.h[2]; if (icinde(x, y, z)) { R[i * g + g - 1] = 0; continue; }
    ph.fill(0); f.fill(0); let lp = 0, lx = 0, ly = 0, lz = 0; const a1 = rnd() * 6.283185, cz = rnd() * 2 - 1, sz = Math.sqrt(1 - cz * cz), a2 = rnd() * 6.283185, ux = Math.cos(a1) * sz, uy = cz, uz = Math.sin(a1) * sz, ca = Math.cos(a2), sa = Math.sin(a2), w = 4 * Math.PI / ornek;
    for (let s = 0; s < ornek; s++) {
      // küreye eşit yayılmış yönler, her noktada rastgele döndürülmüş
      const h = 1 - (2 * s + 1) / ornek, q = Math.sqrt(1 - h * h), an = s * ALT, vx = Math.cos(an) * q, vy = h, vz = Math.sin(an) * q, dt = (ux * vx + uy * vy + uz * vz) * (1 - ca); let dx = vx * ca + (uy * vz - uz * vy) * sa + ux * dt, dy = vy * ca + (uz * vx - ux * vz) * sa + uy * dt, dz = vz * ca + (ux * vy - uy * vx) * sa + uz * dt;
      const Dx = dx, Dy = dy, Dz = dz; let ox = x, oy = y, oz = z, t0 = 1, t1 = 1, t2 = 1, ll = 0; Ls.fill(0); let atla = -1;
      for (let b = 0, cam = 0; b < 7 && cam < 8;) {
        const t = izle(ox, oy, oz, dx, dy, dz, atla); let e, yn, k = vK, zemin = false; if (dy < 0 && -oy / dy < t && oy > 0) { zemin = true; }
        if (!zemin && k < 0) { const I = gokI(dx, dy, dz); for (let j = 0; j < NS; j++) { const G = GR[j]; Ls[j * 3] += t0 * G[I]; Ls[j * 3 + 1] += t1 * G[I + 1]; Ls[j * 3 + 2] += t2 * G[I + 2]; } break; }
        const T = zemin ? -oy / dy : t, hx = ox + dx * T, hy = oy + dy * T, hz = oz + dz * T; if (!zemin && GEC[k] > 0) { t0 *= GEC[k]; t1 *= GEC[k]; t2 *= GEC[k]; ox = hx; oy = hy; oz = hz; atla = k; cam++; continue; }
        if (zemin) { e = 1; yn = 1; c[0] = CIM[0]; c[1] = CIM[1]; c[2] = CIM[2]; } else { e = vE; yn = vY; renk(hx, hy, hz, e, yn, k, c); } atla = -1; const px = hx + (e === 0 ? yn * 1e-3 : 0), py = hy + (e === 1 ? yn * 1e-3 : 0), pz = hz + (e === 2 ? yn * 1e-3 : 0);
        t0 *= c[0]; t1 *= c[1]; t2 *= c[2];
        for (let j = 0; j < NS; j++) { const Y = saat[j].yon, G = saat[j].gunes, nl = (e === 0 ? Y[0] : e === 1 ? Y[1] : Y[2]) * yn; if (nl <= 0) continue; const v = gecer(px, py, pz, Y[0], Y[1], Y[2], 1e9); if (v > 0) { const m = v * nl / Math.PI; Ls[j * 3] += t0 * G[0] * m; Ls[j * 3 + 1] += t1 * G[1] * m; Ls[j * 3 + 2] += t2 * G[2] * m; } }
        if (px > -15 && px < 15 && pz > -1.3 && pz < 20 && py < DAM) { const l = LAMBA[Math.floor(rnd() * LAMBA.length)], ax = l.x - px, ay = l.y - py, az = l.z - pz, d2 = ax * ax + ay * ay + az * az, d = Math.sqrt(d2), nl = (e === 0 ? ax : e === 1 ? ay : az) * yn / d; if (nl > 0) { const v = gecer(px, py, pz, ax / d, ay / d, az / d, d - 0.05); if (v > 0) ll += (t0 * 0.42 + t1 * 0.5 + t2 * 0.08) * l.I * LAMBA.length * nl * v / Math.max(0.12, d2) / Math.PI; } }
        b++; const mt = Math.max(t0, t1, t2); if (b > 2) { const p = Math.min(0.95, mt * 1.6); if (rnd() > p) break; t0 /= p; t1 /= p; t2 /= p; }
        const u1 = rnd(), u2 = rnd() * 6.283185, r = Math.sqrt(u1), nn = Math.sqrt(1 - u1) * yn, a = Math.cos(u2) * r, bb = Math.sin(u2) * r; if (e === 0) { dx = nn; dy = a; dz = bb; } else if (e === 1) { dx = a; dy = nn; dz = bb; } else { dx = a; dy = bb; dz = nn; } ox = px; oy = py; oz = pz;
      }
      for (let j = 0; j < NS; j++) { const A = Math.min(Ls[j * 3], 25) * w, Bb = Math.min(Ls[j * 3 + 1], 25) * w, Cc = Math.min(Ls[j * 3 + 2], 25) * w, L = A * W3[0] + Bb * W3[1] + Cc * W3[2]; ph[j * 3] += A; ph[j * 3 + 1] += Bb; ph[j * 3 + 2] += Cc; f[j * 3] += L * Dx; f[j * 3 + 1] += L * Dy; f[j * 3 + 2] += L * Dz; }
      const L = Math.min(ll, 6) * w; lp += L; lx += L * Dx; ly += L * Dy; lz += L * Dz;
    }
    for (const l of LAMBA) { const ax = l.x - x, ay = l.y - y, az = l.z - z, d2 = Math.max(0.16, ax * ax + ay * ay + az * az), d = Math.sqrt(d2), v = gecer(x, y, z, ax / d, ay / d, az / d, d - 0.05); if (v > 0) { const q = l.I * v / d2; lp += q; lx += q * ax / d; ly += q * ay / d; lz += q * az / d; } }
    const o = i * g; for (let j = 0; j < NS; j++) for (let q = 0; q < 3; q++) { R[o + j * 6 + q] = ph[j * 3 + q]; R[o + j * 6 + 3 + q] = f[j * 3 + q]; } R[o + NS * 6] = lp; R[o + NS * 6 + 1] = lx; R[o + NS * 6 + 2] = ly; R[o + NS * 6 + 3] = lz; R[o + g - 1] = 1;
  }
  parentPort.close();
}
