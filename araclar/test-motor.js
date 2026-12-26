// Botlarla tam maç denemesi: node araclar/test-motor.js [tekrar] [zorluk]
global.Dunya = require('../dunya.js');
const Motor = require('../motor.js');
const tekrar = +(process.argv[2] || 3), zorluk = process.argv[3] || 'orta';
const toplam = { t: 0, teslim: 0 }, sessiz = process.argv[4]; const log = sessiz ? () => { } : console.log;
const ozet = { ciftci: 0, sansar: 0 };
for (let k = 0; k < tekrar; k++) {
  let son = null; const olaylar = {};
  const tipler = ['tombik', 'heybeli', 'fisekci', 'golge', 'kazmaci', 'simsek'].sort(() => Math.random() - 0.5).slice(0, 4);
  const oy = [{ id: 'c', ad: 'Çiftçi', bot: true, renk: 0, rol: 'ciftci', tip: 'ciftci' }, ...tipler.map((t, i) => ({ id: 's' + i, ad: t, bot: true, renk: i + 1, rol: 'sansar', tip: t }))];
  const t0 = Date.now();
  Motor.baslat(oy, { sure: 360, hazirlik: 40, hedef: 5, botZorluk: zorluk }, { elle: true, herkese: m => { if (m.tip === 'son') son = m; if (m.tip === 'ates') olaylar.ATES = (olaylar.ATES || 0) + 1, olaylar.ISABET = (olaylar.ISABET || 0) + (m.v >= 0); if (m.tip === 'o') olaylar[m.tur] = (olaylar[m.tur] || 0) + 1; } });
  let adim = 0;
  while (!Motor.durum.bitti && adim < 30 * 500) { Motor.tik(1 / 30); adim++; }
  const M = Motor.durum; toplam.t += M.t; toplam.teslim += M.teslim;
  log(`maç ${k + 1}: ${tipler.join(',')} → ${M.bitti ? 'bitti' : 'BİTMEDİ'} t=${M.t.toFixed(0)} teslim=${M.teslim} ${Date.now() - t0}ms`);
  log('   tahta:', M.tahta.map(Number).join(''), 'tuzak:', M.tuzak.length, 'olaylar:', JSON.stringify(olaylar));
  log('   sansarlar:', Object.keys(M.s).filter(n => +n !== M.ciftci).map(n => `${M.oyuncular[n].tip}:${M.s[n].durum}@${M.govde[n].x.toFixed(0)},${M.govde[n].z.toFixed(0)},k${M.govde[n].kat}`).join(' '));
  const kazanan = M.teslim >= 5 ? 'sansar' : 'ciftci'; ozet[kazanan]++;
}
console.log('özet', ozet, 'ort. süre', (toplam.t / tekrar).toFixed(0), 'ort. teslim', (toplam.teslim / tekrar).toFixed(1));
