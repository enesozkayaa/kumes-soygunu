// Yol bulma denemesi: node araclar/test-yol.js
const D = require('../dunya.js');
let hata = 0;
const dene = (ad, sx, sz, sk, hx, hz, hk, opt) => {
  const t0 = Date.now(); const y = D.yolBul(sx, sz, sk, hx, hz, hk, opt); const sure = Date.now() - t0;
  const son = y && y[y.length - 1];
  const tamam = son && son.kat === hk && Math.hypot(son.x - hx, son.z - hz) < 1;
  if (!tamam) hata++;
  console.log((tamam ? 'TAMAM ' : 'YOK   ') + ad, y ? y.length : '-', sure + 'ms', y ? [...new Set(y.map(p => p.kat))].join('>') : '');
};
const s = { rol: 'sansar', tahta: [] }, c = { rol: 'ciftci', tahta: [] };
D.SEPET_YERLERI.forEach(([x, z, k], i) => dene('sansar yuva->sepet' + i, 0, -36, 0, x, z, k, s));
D.SEPET_YERLERI.forEach(([x, z, k], i) => dene('ciftci ev->sepet' + i, 0, 3, 0, x, z, k, c));
dene('ciftci->kafes', 0, 3, 0, D.KAFES.kapiX, D.KAFES.kapiZ, 0, c);
dene('sansar dam', 0, -36, 0, 0, 8, 2, s);
const hepsi = D.ACIKLIKLAR.map(() => true);
dene('tahtali sansar -> ust kat', 0, -47, 0, -6, 10, 1, { rol: 'sansar', tahta: hepsi });
// hareket denemesi: yürüyerek merdivenden çık
const g = D.yeniGovde(-8, 15.6, 0, 0, 'heybeli');
for (let i = 0; i < 200; i++) D.adim(g, 0, -1, 1 / 30, 1, { rol: 'sansar', tahta: [] });
console.log('merdiven sonrası', g.x.toFixed(2), g.z.toFixed(2), 'kat', g.kat, 'y', g.y.toFixed(2));
const g2 = D.yeniGovde(10, 48.5, 0, 0, 'heybeli');
for (let i = 0; i < 90; i++) D.adim(g2, 0, -1, 1 / 30, 1, { rol: 'sansar', tahta: [] });
console.log('lastik sonrası', g2.x.toFixed(2), g2.z.toFixed(2), 'kat', g2.kat, 'y', g2.y.toFixed(2));
console.log(hata ? hata + ' HATA' : 'hepsi tamam');

// zıplama: çitin üstünden atlar
const g3 = D.yeniGovde(-30, -9, 0, 0, 'simsek'); D.zipla(g3); let enY = 0;
for (let i = 0; i < 30; i++) { D.adim(g3, 0, -1, 1 / 30, 1, { rol: 'sansar', tahta: [] }); enY = Math.max(enY, g3.y); }
console.log('zıplama', 'en yüksek', enY.toFixed(2), 'z', g3.z.toFixed(2), g3.z < -10.3 ? 'ÇİTİ AŞTI' : 'çitte kaldı');
