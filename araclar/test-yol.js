// Yol bulma ve yürüyüş denemesi: node araclar/test-yol.js
const D = require('../dunya.js');
let hata = 0, sayi = 0; const zaman = [];
const dene = (ad, sx, sz, sk, hx, hz, hk, opt) => {
  const t0 = process.hrtime.bigint(), y = D.yolBul(sx, sz, sk, hx, hz, hk, opt); zaman.push(Number(process.hrtime.bigint() - t0) / 1e6);
  const son = y && y[y.length - 1], tamam = son && son.kat === hk && Math.hypot(son.x - hx, son.z - hz) < 1; sayi++;
  if (!tamam) { hata++; console.log('YOK   ' + ad, y ? y.length : '-', y ? [...new Set(y.map(p => p.kat))].join('>') : ''); }
};
const bak = (ad, dogru, ek = '') => { sayi++; if (!dogru) hata++; console.log((dogru ? 'TAMAM ' : 'HATA  ') + ad, ek); };
const s = { rol: 'sansar', tahta: [] }, c = { rol: 'ciftci', tahta: [] }, hepsi = D.ACIKLIKLAR.map(() => true), [cx, cz] = D.CIFTCI_DOGUS;
D.SEPET_YERLERI.forEach(([x, z, k], i) => { dene('sansar yuva->sepet ' + i, 0, -30, 0, x, z, k, s); dene('çiftçi ev->sepet ' + i, cx, cz, 0, x, z, k, c); dene('sepet ' + i + ' -> yuva', x, z, k, D.YUVA.x, D.YUVA.z + 1, 0, s); dene('sepet ' + i + ' -> kafes', x, z, k, D.KAFES.kapiX - 0.3, D.KAFES.kapiZ, 0, c); });
dene('sansar dam', 0, -30, 0, 0, 8, 2, s); dene('tahtalı ev: sansar -> üst kat', 0, -40, 0, -10, 10, 1, { rol: 'sansar', tahta: hepsi });
zaman.sort((a, b) => a - b); console.log('yol:', sayi, 'deneme; ortanca', zaman[zaman.length >> 1].toFixed(1), 'ms, en uzun', zaman[zaman.length - 1].toFixed(1), 'ms');
// yürüyerek: n saniye boyunca (gx, gz) yönüne
const yuru = (x, z, kat, gx, gz, sn, tip = 'heybeli', ctx = s, once, her) => { const g = D.yeniGovde(x, z, kat, Math.atan2(gz, gx), tip); once?.(g); let enY = g.y; for (let i = 0; i < sn * 60; i++) { her?.(g); D.adim(g, gx, gz, 1 / 60, 1, ctx); enY = Math.max(enY, g.y); } g.enY = enY; return g; }, yaz = g => `(${g.x.toFixed(2)}, ${g.z.toFixed(2)}) kat ${g.kat} y ${g.y.toFixed(2)}`;
const M = t => D.MERDIVENLER.find(m => m.tur === t); let g;
{ const m = M('ic'), x = (m.x1 + m.x2) / 2; g = yuru(x, m.alt - 0.8, 0, 0, 1, 3.2, 'ciftci', c); bak('iç merdiven yukarı (çiftçi)', g.kat === 1, yaz(g)); g = yuru(x, m.ust + 0.8, 1, 0, -1, 3.2, 'ciftci', c); bak('iç merdiven aşağı (çiftçi)', g.kat === 0, yaz(g)); g = yuru(x, m.alt - 0.8, 0, 0, 1, 3.2); bak('iç merdiven yukarı (sansar)', g.kat === 1, yaz(g)); }
{ const m = M('kapak'), x = (m.x1 + m.x2) / 2; g = yuru(x, m.alt + 0.7, 1, 0, -1, 4); bak('dam kapağı merdiveni yukarı', g.kat === 2, yaz(g)); g = yuru(x, m.ust - 0.7, 2, 0, 1, 4); bak('dam kapağı merdiveni aşağı', g.kat === 1, yaz(g)); }
{ const m = M('dis'), z = (m.z1 + m.z2) / 2; g = yuru(m.alt + 0.8, z, 0, -1, 0, 6); bak('dam merdiveni (dışarıdan)', g.kat === 2, yaz(g)); }
{ const m = M('agac'), z = (m.z1 + m.z2) / 2; g = yuru(m.alt - 0.8, z, 0, 1, 0, 6); bak('ceviz dalından dama', g.kat === 2, yaz(g)); }
{ const L = D.LASTIK; g = yuru(L.x, L.z + 2.6, 0, 0, -1, 3.2); bak('traktör lastiğinden dama sıçrama', g.kat === 2, yaz(g)); }
g = yuru(-32, -9, 0, 0, -1, 1, 'simsek', s, q => D.zipla(q)); bak('çitin üstünden atlama', g.z < -10.3, yaz(g) + ' en yüksek ' + g.enY.toFixed(2));
g = yuru(-32, -9, 0, 0, -1, 1, 'simsek'); bak('zıplamadan çitte kalma', g.z > -10.3, yaz(g));
{ const e = D.ESYALAR.find(q => q.tip === 'masa'); let ust = 0; g = D.yeniGovde(-9.3, e.z2 + 0.62, 0, -Math.PI / 2, 'heybeli'); D.zipla(g); for (let i = 0; i < 70; i++) { D.adim(g, 0, g.z > e.z1 + 0.7 ? -1 : 0, 1 / 60, 1, s); if (!g.hava && g.y > 0.7) ust++; } bak('masanın üstüne zıplama', ust > 4, `${ust} kare üstünde; sonra ` + yaz(g)); }
// Pencere: tahtası sökülünce de eşiği duvardır. Yürüyen takılır, zıplayan girer ve çıkar; tahtalıyken zıplayan da giremez. Her sansar, her pencere, üç ayrı noktadan ve yavaşken
for (const a of D.ACIKLIKLAR.filter(q => q.tur === 'pencere')) {
  const yat = a.x2 - a.x1 > 1, l = Math.hypot(a.ic[0] - a.dis[0], a.ic[1] - a.dis[1]), gx = (a.ic[0] - a.dis[0]) / l, gz = (a.ic[1] - a.dis[1]) / l, zip = q => { if (D.esikte(q, Math.cos(q.yaw), Math.sin(q.yaw), q.T || [])) D.zipla(q); }, T = hepsi.slice(), P = [];
  for (const tip of ['heybeli', 'tombik', 'simsek', 'golge']) for (const kay of [-0.45, 0, 0.45]) {
    const x = a.dis[0] + (yat ? kay : 0), z = a.dis[1] + (yat ? 0 : kay), X = a.ic[0] + (yat ? kay : 0), Z = a.ic[1] + (yat ? 0 : kay);
    if (D.evIcinde((g = yuru(x, z, 0, gx, gz, 1.6, tip)).x, g.z)) P.push(tip + ' zıplamadan girdi ' + yaz(g)); if (!D.evIcinde((g = yuru(x, z, 0, gx, gz, 1.6, tip, s, null, zip)).x, g.z)) P.push(tip + ' zıpladı giremedi ' + yaz(g)); if (D.evIcinde((g = yuru(X, Z, 0, -gx, -gz, 1.6, tip, s, null, zip)).x, g.z)) P.push(tip + ' zıpladı çıkamadı ' + yaz(g));
    if (D.evIcinde((g = yuru(x, z, 0, gx, gz, 1.6, tip, { rol: 'sansar', tahta: T }, null, q => D.zipla(q))).x, g.z)) P.push(tip + ' tahtalı pencereden girdi ' + yaz(g)); { const q = D.yeniGovde(x, z, 0, Math.atan2(gz, gx), tip); for (let i = 0; i < 260; i++) { zip(q); D.adim(q, gx, gz, 1 / 60, 0.42, s); } if (!D.evIcinde(q.x, q.z)) P.push(tip + ' yavaşken giremedi ' + yaz(q)); }
  }
  g = yuru(a.ic[0], a.ic[1], 0, -gx, -gz, 1.5, 'ciftci', c); if (!D.evIcinde(g.x, g.z)) P.push('çiftçi pencereden çıktı'); bak('pencere: ' + a.ad, !P.length, P.slice(0, 4).join(' | '));
}
// Yuvanın samanı: her yönden ortasına yürünür, üstünden geçerken yükselir, hiçbir yerde takılmaz
{ const P = [], enY = []; for (let i = 0; i < 24; i++) { const b = i / 24 * Math.PI * 2, q = D.yeniGovde(D.YUVA.x + Math.cos(b) * 3.4, D.YUVA.z + Math.sin(b) * 3.4, 0, b + Math.PI, 'heybeli'); if (Math.sin(b) < -0.55) continue; let y = 0, sic = 0, e = 0; for (let k = 0; k < 46; k++) { D.adim(q, -Math.cos(b), -Math.sin(b), 1 / 60, 1, s); y = Math.max(y, q.y); sic = Math.max(sic, Math.abs(q.y - e)); e = q.y; } enY.push(y); if (Math.hypot(q.x - D.YUVA.x, q.z - D.YUVA.z) > 1 || y < 0.25 || sic > 0.12) P.push((b * 57.3).toFixed(0) + '° ' + yaz(q) + ' sıçrama ' + sic.toFixed(2)); } bak('yuvanın samanına çıkılır (en yüksek ' + Math.max(...enY).toFixed(2) + ' m)', !P.length, P.slice(0, 4).join(' | ')); }
// Damdaki çanak anten ve saksılar, evdeki her eşya: içinden geçilmez
{ const P = []; let n = 0; const ctx = { rol: 'sansar', tahta: [] }; for (const kat of [0, 1, 2]) for (let x = -14.2; x < 14.3; x += 0.7) for (let z = 0.8; z < 19.3; z += 0.7) for (const b of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { if (D.merdivenTespit(x, z, kat) || !D.sigar(x, z, kat, 0.45, 'sansar', [])) continue; const q = D.yeniGovde(x, z, kat, b, 'heybeli'); for (let k = 0; k < 20; k++) { D.adim(q, Math.cos(b), Math.sin(b), 1 / 60, 1, ctx); if (q.kat !== kat || q.ucus) break; const u = D.engelMi(q.x, q.z, kat, (q.zy || 0) + 0.31); if (u) { P.push(`kat ${kat} ${q.x.toFixed(2)},${q.z.toFixed(2)}`); break; } } n++; } bak('evin içinde ' + n + ' koşu: gövdenin ortası hiçbir eşyanın içine girmez', !P.length, P.length + ' yer: ' + P.slice(0, 6).join(' | ')); }
// Bahçe: iki rol de hiçbir ağacın, balyanın, taşın, lahananın içine girmez (hızlısı, geniş aralıklı ızgara)
for (const [rol, tip, goz] of [['sansar', 'heybeli', 0.31], ['ciftci', 'ciftci', 0.27]]) {
  const P = [], ctx = { rol, tahta: hepsi }; let n = 0; for (let x = -48; x < 49; x += 1.7) for (let z = rol === 'ciftci' ? -33 : -47; z < 49; z += 1.7) for (const b of [0.2, 1.8, 3.3, 4.9]) { if (D.evIcinde(x, z) || D.merdivenTespit(x, z, 0) || !D.sigar(x, z, 0, rol === 'ciftci' ? 0.5 : 0.45, rol, hepsi)) continue; const q = D.yeniGovde(x, z, 0, b, tip); for (let k = 0; k < 24; k++) { D.adim(q, Math.cos(b), Math.sin(b), 1 / 60, 1, ctx); if (q.kat !== 0 || q.ucus || D.merdivenTespit(q.x, q.z, 0)) break; if (D.engelMi(q.x, q.z, 0, (q.zy || 0) + goz, rol === 'ciftci' ? 1.6 : 0.5)) { P.push(`${q.x.toFixed(2)},${q.z.toFixed(2)}`); break; } } n++; }
  bak(`bahçede ${n} koşu (${rol}): hiçbir şeyin içine girilmez`, !P.length, P.length + ' yer: ' + P.slice(0, 6).join(' | '));
}
// Karakterler: duran bir sansarın, çiftçinin, köpeğin, sepetin içinden yürünmez; yanından kayılıp geçilir
{ const P = []; let en = 9; for (const [tip, rol, r] of [['ciftci', 'ciftci', 0.5], ['heybeli', 'sansar', 0.45], ['tombik', 'sansar', 0.6]]) for (const [ad, L, uz] of [['sansar', y => D.kisiEngeli(0, -14, 0, 0, false, false, y, 0.45), 0.30], ['tombik', y => D.kisiEngeli(0, -14, 0, 0, false, false, y, 0.6), 0.36], ['ciftci', () => D.kisiEngeli(0, -14, 0, 0, true), 0], ['kopek', y => D.kopekEngeli(0, -14, y), 0.28], ['sepet', () => [D.sepetEngeli(0, -14, 0)], 0]]) for (let i = 0; i < 12; i++) for (const y of [0, 0.8, 1.6, 2.4]) {
    const b = i / 12 * Math.PI * 2, q = D.yeniGovde(Math.cos(b) * 2, -14 + Math.sin(b) * 2, 0, b + Math.PI, tip), engel = L(y), ctx = { rol, tahta: [], engel }; let m = 9; for (let k = 0; k < 50; k++) { D.adim(q, -Math.cos(b), -Math.sin(b), 1 / 60, 1, ctx); for (let u = -1; u <= 1; u += 0.5) m = Math.min(m, Math.hypot(q.x - Math.cos(y) * u * uz, q.z + 14 - Math.sin(y) * u * uz)); } en = Math.min(en, m); if (m < 0.30) P.push(`${tip}>${ad} ${(b * 57.3).toFixed(0)}° ${m.toFixed(2)}`); }
  bak('karakterler birbirinin içinden geçmez (en yakın ' + en.toFixed(2) + ' m)', !P.length, P.length + ' durum: ' + P.slice(0, 6).join(' | ')); }
console.log(hata ? hata + ' HATA' : `hepsi tamam (${sayi} deneme)`);
