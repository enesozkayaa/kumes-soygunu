// =============================================================
// KÜMES SOYGUNU'NUN ÇİFTÇİSİ: hangi parçalar, hangi renk/doku/desen, hangi vücut ölçüsü
// Malzeme: { r: renk, d: doku katmanı, s: desen, p: pürüz çarpanı }  (insan.js'teki gölgelendiriciyle aynı numaralar)
// =============================================================
const DOKU = { kumas: 0, yun: 1, deri: 2, sac: 3, ten: 4, metal: 5, ahsap: 6 };
const DESEN = { duz: 0, yelek: 4, deri: 7, sac: 9, ten: 10, goz: 11, metal: 12, mintan: 29, kusak: 30, salvar: 31, tuvit: 32, lastik: 33, fisek: 34, ceviz: 35, puskul: 36, posu: 37 };
const M = (r, d, s = 'duz', p = 1) => ({ r, d: DOKU[d], s: DESEN[s], p });
const ten = r => M(r, 'ten', 'ten'), sac = r => M(r, 'sac', 'sac', 0.85), metal = (r, p = 1) => M(r, 'metal', 'metal', p), deri = (r, p = 1) => M(r, 'deri', 'deri', p), GOZ = M('#ffffff', 'ten', 'goz');
const pirinc = metal('#b98d3c', 0.8), celik = metal('#a9a79f', 0.9);
// ek: { az: 1 → orta uzaklıkta çizilmez, 2 → yalnız uzakta çizilmez }
const TIP = [
  { ad: 'Çiftçi', boy: 1.02, okce: [0.030, 0.014], olcu: { gov: [1.05, 1.08], omuz: 1.03, kol: 0.95, on: 1.00, el: 1.05, bacak: 1.02, boyun: 1.08, gobek: 0.026 }, parca: [
    ['bas_koylu', { ten: ten('#c48f6a') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el', { ten: ten('#bb8560') }, 0], ['sac_kisa', { ana: sac('#6f655b') }, 1], ['biyik_koylu', { ana: sac('#7d6d5e') }, 3],
    ['gomlek', { ana: M('#cdc2aa', 'kumas', 'mintan') }, 1], ['yelek_koy', { ana: M('#40352b', 'yun', 'yelek') }, 3], ['salvar', { ana: M('#3a3638', 'yun', 'salvar') }, 1], ['kusak_bel', { ana: M('#7e221c', 'yun', 'kusak'), uc: M('#7e221c', 'yun', 'puskul') }, 4], ['posu_koy', { ana: M('#d6cbb4', 'kumas', 'posu') }, 4], ['manset', { ana: M('#c9bea6', 'kumas') }, 3],
    ['cizme_lastik', { ana: M('#15171a', 'deri', 'lastik'), taban: M('#0e0f10', 'deri', 'lastik', 1.6) }, 2], ['fiseklik', { ana: deri('#5c3b20', 0.9), fisek: M('#a02a1c', 'metal', 'fisek'), pirinc }, 5], ['anahtar', { celik: metal('#6e6a62', 1.1) }, 5, { az: 1 }], ['kasket', { ana: M('#86765c', 'yun', 'tuvit') }, 5]] },
];
// Elde tutulan ve ortada duran eşyalar
const agac = M('#6e3a1a', 'ahsap', 'ceviz');
const ESYA = {
  cekic: [['p_cekic', { sap: M('#7a5230', 'ahsap'), celik: metal('#6f7278', 1.1) }]],
  tufek_govde: [['p_tufek_govde', { agac, kara: deri('#17130f'), kasa: metal('#8a857a', 0.75), celik: metal('#4a4c52', 0.8) }]],
  tufek_namlu: [['p_tufek_namlu', { agac, namlu: metal('#33363d', 0.62), pirinc }]],
  fisek: [['p_fisek', { govde: M('#a02a1c', 'metal', 'fisek'), pirinc }]],
};
module.exports = { TIP, ESYA, DOKU, DESEN };
