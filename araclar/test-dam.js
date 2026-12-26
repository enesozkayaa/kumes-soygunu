// Çiftçi yerden dama (ve damdan yere) ateş edebiliyor mu; sansar tahtayı tık tık söküyor mu; kafeste yürüyebiliyor mu
global.Dunya = require('../dunya.js');
const D = Dunya, Motor = require('../motor.js');
const oy = [{ id: 'c', ad: 'Ç', bot: false, renk: 0, rol: 'ciftci', tip: 'ciftci' }, { id: 's', ad: 'S', bot: false, renk: 1, rol: 'sansar', tip: 'heybeli' }, { id: 't', ad: 'T', bot: false, renk: 2, rol: 'sansar', tip: 'tombik' }];
const olay = [];
Motor.baslat(oy, { sure: 360, hazirlik: 1, hedef: 5, botZorluk: 'orta' }, { elle: true, herkese: m => { if (m.tip === 'o' || m.tip === 'ates') olay.push(m); } });
const M = Motor.durum;
for (let i = 0; i < 60; i++) Motor.tik(1 / 30);
const sonuc = [];
const koy = (no, x, z, kat) => { const g = M.govde[no]; g.x = x; g.z = z; g.kat = kat; g.y = D.yukseklik(x, z, kat); delete M.isin[no]; };
const nis = (c, h) => ({ yaw: Math.atan2(h.z - c.z, h.x - c.x), p: Math.atan2(h.y + 0.4 - (c.y + 1.5), Math.hypot(h.x - c.x, h.z - c.z)) });
function dene(ad, cx, cz, ck, sx, sz, sk, pEk = 0) {
  M.s[1].durum = 'serbest'; M.s[1].dokT = -1; M.s[0].sonAtes = -9; M.s[0].mermi = 2;
  koy(0, cx, cz, ck); koy(1, sx, sz, sk); olay.length = 0;
  const n = nis(M.govde[0], M.govde[1]);
  Motor.girdi('c', { tip: 'ates', yaw: n.yaw, p: n.p + pEk });
  const a = olay.find(m => m.tip === 'ates');
  sonuc.push(`${ad}: ${a ? (a.v === 1 ? 'VURDU' : 'ıska') : 'ateş yok'}`);
}
dene('yerden dam kenarına (vurmalı)', 0, -9, 0, 0, 1.0, 2);
dene('yerden damın ortasına (görmemeli)', 0, -6, 0, 0, 14, 2);
dene('yerden dama ama yere nişan (ıska olmalı)', 0, -9, 0, 0, 1.0, 2, -0.9);
dene('damdan yere (vurmalı)', 8, 0.6, 2, 8, -9, 0);
dene('içeriden dama (olmamalı)', 0, 5, 0, 0, 6, 2);
dene('salonda karşıdan karşıya (vurmalı)', -5.2, 8.4, 0, -13.6, 8.4, 0);
dene('duvarın arkasındaki odaya (olmamalı)', -6, 8.4, 0, 8, 8.4, 0);
// tahta sökme: sansar ön pencerenin dışında
const a = D.ACIKLIKLAR[0]; M.tahta[a.id] = 3;
koy(1, a.dis[0], a.dis[1], 0); M.s[1].durum = 'serbest';
let vurus = 0; for (let i = 0; i < 200 && M.tahta[a.id] > 0; i++) { Motor.girdi('s', { tip: 'vur' }); vurus++; for (let k = 0; k < 10; k++) Motor.tik(1 / 30); }
sonuc.push(`Heybeli 3 tahtayı ${vurus} tıkta söktü (${(vurus * 10 / 30).toFixed(0)} sn)`);
M.tahta[a.id] = 3; koy(2, a.dis[0], a.dis[1] - 0.5, 0); M.s[2].durum = 'serbest';
vurus = 0; for (let i = 0; i < 200 && M.tahta[a.id] > 0; i++) { Motor.girdi('t', { tip: 'vur' }); vurus++; for (let k = 0; k < 10; k++) Motor.tik(1 / 30); }
sonuc.push(`Tombik 3 tahtayı ${vurus} tıkta söktü`);
// kafeste yürüme
M.s[1].durum = 'hapis'; M.s[1].hapisBitis = M.t + 30; koy(1, 12, 17, 0);
Motor.girdi('s', { tip: 'ben', d: [13.2, 18, 0, 0, 2, 0] });
sonuc.push(`kafeste yürüdü: ${M.govde[1].x},${M.govde[1].z}`);
Motor.girdi('s', { tip: 'ben', d: [6.5, 17, 0, 0, 2, 0] });
sonuc.push(`kafesten dışarı ışınlanamaz: ${M.govde[1].x},${M.govde[1].z}`);
console.log(sonuc.join('\n'));
