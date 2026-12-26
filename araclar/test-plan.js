// Ev planı denetimi: node araclar/test-plan.js — çakışan eşya, kapanan geçit, ulaşılamayan yumurta yeri var mı?
const D = require('../dunya.js'); let hata = 0; const yaz = (...a) => { hata++; console.log('SORUN', ...a); };
const kutuMu = e => e.x1 !== undefined, uzak = (e, x, z) => kutuMu(e) ? Math.hypot(x - Math.max(e.x1, Math.min(x, e.x2)), z - Math.max(e.z1, Math.min(z, e.z2))) : Math.hypot(x - e.x, z - e.z) - e.r;
const ad = e => (e.tip || e.tur) + '@' + (kutuMu(e) ? e.x1 + ',' + e.z1 : e.x + ',' + e.z) + ' k' + e.kat;
const cakis = (a, b) => { if (kutuMu(a) && kutuMu(b)) return Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > 0.02 && Math.min(a.z2, b.z2) - Math.max(a.z1, b.z1) > 0.02; if (kutuMu(b)) [a, b] = [b, a]; return kutuMu(a) ? uzak(a, b.x, b.z) < b.r - 0.02 : Math.hypot(a.x - b.x, a.z - b.z) < a.r + b.r - 0.02; };
// 1) eşya eşyayla, duvarla, merdivenle, kafesle çakışmasın (sandalye masanın altına biraz girebilir)
const E = D.ESYALAR, serbest = (a, b) => ['sandalye', 'tabure'].includes(a.tip) || ['sandalye', 'tabure'].includes(b.tip);
E.forEach((a, i) => { E.forEach((b, j) => { if (j > i && a.kat === b.kat && !serbest(a, b) && cakis(a, b)) yaz('eşyalar iç içe:', ad(a), ad(b)); }); [...D.KUTULAR[a.kat], ...D.DAIRELER[a.kat]].forEach(k => { if (!k.tip && cakis(a, k)) yaz('eşya engelin içinde:', ad(a), ad(k)); }); });
// 2) pencere/kapı ve geçitlerin önü açık olsun
D.ACIKLIKLAR.forEach(a => [[a.ic, a.icKat], ...(a.tur === 'kapak' ? [] : [[a.dis, 0]])].forEach(([p, kat]) => E.concat(D.DAIRELER[kat], D.KUTULAR[kat].filter(k => k.tur !== 'delik')).forEach(e => { if (e.kat === kat && uzak(e, p[0], p[1]) < 0.55) yaz('açıklığın önü dolu:', a.ad, ad(e)); })));
D.GECIT.forEach(([eks, s, a, b, kat]) => { for (let v = a + 0.6; v <= b - 0.6; v += 0.4) for (const o of [-0.9, 0, 0.9]) { const x = eks === 'x' ? s + o : v, z = eks === 'x' ? v : s + o; E.concat(D.DAIRELER[kat].filter(d => !d.tip)).forEach(e => { if (e.kat === kat && uzak(e, x, z) < 0.5) yaz('geçit dar:', eks, s, a, b, 'k' + kat, ad(e)); }); } });
// 3) yumurta yerleri: boşlukta, ulaşılabilir, iyi saklanmış
D.SEPET_YERLERI.forEach(([x, z, kat], i) => {
  let en = 9, kim = ''; [...D.KUTULAR[kat], ...D.DAIRELER[kat]].forEach(k => { const u = uzak(k, x, z); if (u < en) { en = u; kim = ad(k); } }); if (en < 0.42) yaz('yumurta dar yerde:', i, x, z, kat, en.toFixed(2), kim);
  for (const [rol, sx, sz] of [['sansar', 0, -30], ['ciftci', 0, 3.4]]) { const y = D.yolBul(sx, sz, 0, x, z, kat, { rol, tahta: [] }), s = y && y[y.length - 1]; if (!s || s.kat !== kat || Math.hypot(s.x - x, s.z - z) > 1) yaz('yumurtaya yol yok:', rol, i, x, z, kat, s && [s.x.toFixed(1), s.z.toFixed(1), s.kat].join()); }
});
D.ACIKLIKLAR.forEach(a => { const y = D.yolBul(0, 3.4, 0, a.ic[0], a.ic[1], a.icKat, { rol: 'ciftci', tahta: [] }), s = y && y[y.length - 1]; if (!s || Math.hypot(s.x - a.ic[0], s.z - a.ic[1]) > 0.9) yaz('çiftçi açıklığa varamıyor:', a.ad); });
{ const alan = [0, 1].map(k => E.filter(e => e.kat === k).reduce((t, e) => t + (kutuMu(e) ? (e.x2 - e.x1) * (e.z2 - e.z1) : Math.PI * e.r * e.r), 0)); console.log('eşya', E.length, 'dolu alan m²', alan.map(a => a.toFixed(0)).join(' / '), 'yumurta yeri', D.SEPET_YERLERI.length); }
console.log(hata ? hata + ' SORUN' : 'plan tamam');
