// Kural denemesi: node araclar/test-kural.js
// Botsuz bir maç kurar, oyuncuları tek tek yerleştirir ve her kuralı ayrı ayrı dener.
global.Dunya = require('../dunya.js');
const D = Dunya, Motor = require('../motor.js');
let tamam = 0; const hata = [];
const bak = (ad, kosul, ek = '') => { if (kosul) tamam++; else hata.push(ad + (ek !== '' ? ' → ' + ek : '')); };
const TIP = ['tombik', 'fisekci', 'golge', 'kazmaci'];
let O = [];                                              // yayınlanan olaylar
const kur = (tipler = TIP, ayar = {}) => {
  O = []; Motor.durdur?.();
  Motor.baslat([{ id: 'c', ad: 'Ç', bot: false, renk: 0, rol: 'ciftci', tip: 'ciftci' }, ...tipler.map((t, i) => ({ id: 's' + i, ad: t, bot: false, renk: i + 1, rol: 'sansar', tip: t }))], { sure: 360, hazirlik: 1, hedef: 6, botZorluk: 'orta', ...ayar }, { elle: true, herkese: m => { O.push(m); }, tek: () => { } });
  gec(1.2); return Motor.durum;
};
const gec = (sn, f) => { for (let i = 0; i < Math.round(sn * 30); i++) { f?.(); Motor.tik(1 / 30); } };
const koy = (no, x, z, kat = 0, yaw = 0) => { const g = Motor.durum.govde[no]; Object.assign(g, { x, z, kat, yaw, y: D.yukseklik(x, z, kat), ucus: null, anim: 0, sinsi: false }); };
const de = (no, m) => Motor.girdi(no === 0 ? 'c' : 's' + (no - 1), m);
const olay = ad => O.filter(m => m.tip === 'o' && (m.tur === ad || m.o === ad || m.ad === ad));
const ates = (yaw, h, p = -0.28) => { const n = O.length; de(0, { tip: 'ates', yaw, p, h }); return O.slice(n).find(m => m.tip === 'ates'); };
const uzaga = L => L.forEach((no, i) => koy(no, -30 + i * 2, -40, 0));       // ötekiler yuvada beklesin

// ----- 1) Atış -----
let M = kur(); uzaga([1, 2, 3, 4]);
koy(0, 0, -20); koy(2, 5, -20); bak('düz atış tutar', ates(0, -1)?.v === 2);
bak('vurulan sersemler', M.s[2].durum === 'sersem', M.s[2].durum);
M = kur(); uzaga([1, 2, 3, 4]); koy(0, 0, -20); koy(1, 5, -20); ates(0, -1); bak('Tombik ilk mermide yalnız sarsılır', M.s[1].durum === 'serbest'); gec(0.6); koy(1, 5, -20); ates(0, -1); bak('Tombik ikincide sersemler', M.s[1].durum === 'sersem', M.s[1].durum);
M = kur(); uzaga([1, 2, 3, 4]); koy(0, 0, -20); koy(1, 5, -18.4); bak('1,6 m yandan geçen atış tutmaz', ates(0, -1)?.v === -1);
gec(1); koy(1, 5, -18.4); bak('artı üstündeyse 1,6 m gecikme payı var', ates(0, 1)?.v === 1);
M = kur(); uzaga([1, 2, 3, 4]); koy(0, 0, -20); koy(1, 5, -16); bak('artı üstünde denmiş ama 4 m uzakta: tutmaz', ates(0, 1)?.v === -1);
M = kur(); uzaga([1, 2, 3, 4]); koy(0, -8, -3); koy(1, -8, 3); bak('evin duvarı mermiyi keser', ates(Math.PI / 2, 1)?.v === -1);
M = kur(); uzaga([1, 2, 3, 4]); koy(0, 0, -20); koy(1, 24, -20); bak('24 m menzil dışı', ates(0, 1)?.v === -1);
M = kur(); uzaga([1, 2, 3, 4]); koy(0, 0, -20); ates(0, -1); gec(0.6); ates(0, -1); gec(0.6); bak('iki atıştan sonra tüfek boş', !ates(0, -1)); gec(2.6); bak('kendiliğinden dolar', M.s[0].mermi === 2, M.s[0].mermi);
// yerden dama
M = kur(); uzaga([1, 2, 3, 4]); { const x = 4, dz = 7; koy(1, x, 1.2, 2); koy(0, x, 1.2 - dz); const p = Math.atan2(D.yukseklik(x, 1.2, 2) + 0.4 - 1.5, dz); bak('yerden damdakini vurur', ates(Math.PI / 2, -1, p)?.v === 1); }

// ----- 2) Kucaklama, kaçma, kafes, kurtarma, ölme -----
const yakala = no => { koy(0, 0, -20); koy(no, 3, -20); gec(3); ates(0, no); koy(0, 2.2, -20); de(0, { tip: 'e' }); return M.s[no].durum; };
M = kur(); uzaga([1, 2, 3, 4]); bak('sersemi kucaklar', yakala(2) === 'tasiniyor', M.s[2].durum); bak('kucakta sansar varken ateş edemez', !ates(0, -1));
const kacis = tip => { M = kur([tip, 'golge', 'simsek', 'heybeli']); uzaga([1, 2, 3, 4]); yakala(1); let n = 0; while (M.s[1].durum === 'tasiniyor' && n < 200) { de(1, { tip: 'cirpin' }); gec(1 / 6); n++; } return n; };
const nT = kacis('tombik'), nF = kacis('fisekci'); bak('Boşluk ile kucaktan kaçar', nF > 3 && nF < 80, nF); bak('Tombik daha çabuk kaçar', nT < nF, nT + ' / ' + nF);
bak('kaçınca çiftçi sersemler', M.s[0].durum === 'sersem', M.s[0].durum);
M = kur(); uzaga([1, 2, 3, 4]); yakala(3); const kap = [D.KAFES.kapiX - 0.6, D.KAFES.kapiZ]; koy(0, kap[0], kap[1]); gec(0.4); bak('kafese atar', M.s[3].durum === 'hapis', M.s[3].durum);
koy(0, 0, -20); koy(1, kap[0], kap[1]); gec(3.6); bak('arkadaşı 3 saniyede kurtarır', M.s[3].durum === 'serbest', M.s[3].durum);
const hapis = no => { yakala(no); koy(0, kap[0], kap[1]); gec(0.4); koy(0, 0, -20); }; koy(1, -30, -40); gec(4); hapis(3); bak('ikinci hapis 25 saniye', Math.abs(M.s[3].hapisBitis - M.t - 25) < 1.2, (M.s[3].hapisBitis - M.t).toFixed(1)); gec(26); bak('kurtarılmazsa oyundan çıkar', M.s[3].durum === 'elendi', M.s[3].durum);
bak('ötekiler sürer', !M.bitti);

// ----- 3) Tuzaklar -----
M = kur(TIP, { hazirlik: 6 }); koy(0, -2, 6); koy(0, -2, 6); { M = kur(); uzaga([1, 2, 3, 4]); }
koy(0, -10, -14, 0, 0); de(0, { tip: 'kur', tur: 'kapan' }); const tz = M.tuzak[M.tuzak.length - 1]; bak('kapan kurulur', !!tz, JSON.stringify(M.tuzak));
if (tz) { koy(0, 5, -25); koy(1, tz.x, tz.z); gec(0.3); bak('kapan yakalar', M.s[1].durum === 'kapan', M.s[1].durum); gec(3.6); bak('kapandan 3,5 saniyede kurtulur', M.s[1].durum === 'serbest', M.s[1].durum); }

// ----- 4) Yumurta -----
M = kur(); uzaga([1, 2, 3, 4]); koy(0, 0, -20); { const y = M.yum.find(q => q.yer === 'sepet' && q.kat === 0); koy(2, y.x, y.z, y.kat); gec(0.4); bak('yumurtayı alır', M.yum.some(q => q.sahip === 2 && q.yer === 'tasi') || y.sahip === 2, JSON.stringify(y)); koy(2, 5, -20); gec(0.2); koy(0, 0, -20); ates(0, 2); gec(0.3); bak('vurulunca yumurta olduğu yerde düşer', y.yer === 'yer' && Math.hypot(y.x - 5, y.z + 20) < 1.6, JSON.stringify([y.yer, y.x, y.z])); const yx = y.x, yz = y.z; koy(2, -30, -40); gec(12); bak('düşen yumurta yerinde kalır', y.x === yx && y.z === yz && y.yer === 'yer'); koy(3, y.x, y.z); gec(0.4); koy(3, D.YUVA.x, D.YUVA.z); gec(0.4); bak('yuvaya getirince sayılır', M.teslim === 1, M.teslim); }

// ----- 5) Pencere tahtası, tünel -----
M = kur(); uzaga([1, 2, 3, 4]); { const a = D.ACIKLIKLAR[0]; koy(0, a.ic[0], a.ic[1]); de(0, { tip: 'e' }); bak('tahta çakılır', M.tahta[0] === D.TAHTA_KAT, M.tahta[0]); koy(0, 10, -25); koy(1, a.dis[0], a.dis[1]); let n = 0; while (M.tahta[0] > 0 && n < 200) { de(1, { tip: 'vur' }); gec(0.4); n++; } bak('tahtalar vurdukça tek tek kırılır', n >= D.VURUS * 0.5 * D.TAHTA_KAT && n < 80, n + ' vuruş'); }
M = kur(); uzaga([1, 2, 3, 4]); koy(0, 20, 30); koy(4, -8, -38); de(4, { tip: 'yet', yaw: 0 }); gec(0.4); koy(4, -8, -4); let k = 0; while (M.tunel.length < 2 && k++ < 60) { de(4, { tip: 'yet', yaw: 0 }); gec(1); } bak('iki tünel ağzı açılır', M.tunel.length === 2, M.tunel.length); { const [p, q] = M.tunel; if (q) { koy(4, q.x, q.z); gec(2); de(4, { tip: 'e' }); const g = M.govde[4]; bak('tünelden öteki ağza geçer', Math.hypot(g.x - p.x, g.z - p.z) < 2, [g.x, g.z, p.x, p.z].map(v => v.toFixed(1)).join(' ')); } }

// ----- 6) Karabaş -----
{
  const kos = (no, sn, anim, uz = 3.2) => { let a = 0; for (let i = 0; i < sn * 15; i++) { a += 0.10; de(no, { tip: 'ben', d: [D.KULUBE.yx + Math.cos(-a) * uz, D.KULUBE.yz + Math.sin(-a) * uz, 0, 0, anim, 0] }); Motor.tik(1 / 30); Motor.tik(1 / 30); } };
  M = kur(); uzaga([1, 2, 3, 4]); koy(0, 20, 30); let k = M.kopek; bak('Karabaş kapısının önünde uyur', k.durum === 'uyu' && Math.hypot(k.x - D.KULUBE.yx, k.z - D.KULUBE.yz) < 0.1); koy(1, k.x + 3.2, k.z); kos(1, 2.5, 2 | 32); bak('sinsi yürüyen uyandırmaz', k.durum === 'uyu', k.durum);
  kos(1, 2.5, 2); bak('koşan uyandırır', k.durum === 'ara', k.durum); gec(2); bak('Karabaş sansarı bulur', k.hedef === 1 && k.h === 4 || k.h === 2, k.hedef + ' h' + k.h); bak('havlayınca yerini ele verir', !!M.duyum);
  koy(1, -30, -40); let n = 0; while (k.durum !== 'uyu' && n++ < 40) gec(1); bak('sonra dönüp yatar', k.durum === 'uyu' && Math.hypot(k.x - D.KULUBE.yx, k.z - D.KULUBE.yz) < 0.3, k.durum + ' ' + k.x.toFixed(1) + ',' + k.z.toFixed(1));
  M = kur(['tombik', 'fisekci', 'golge', 'kazmaci']); uzaga([1, 2, 3, 4]); koy(0, 20, 30); k = M.kopek; koy(1, k.x + 2, k.z - 1.5); de(1, { tip: 'yet', yaw: Math.PI }); gec(0.2); koy(1, -30, -40); bak('göbek atağı korkutur', k.durum === 'kork', k.durum); gec(4); bak('korkunca kulübesine saklanır', k.icte && Math.hypot(k.x - D.KULUBE.x, k.z - D.KULUBE.z) < 0.3 && k.h === 6, k.x.toFixed(2) + ',' + k.z.toFixed(2)); n = 0; while (k.durum !== 'uyu' && n++ < 30) gec(1); bak('korkusu geçince çıkıp yatar', k.durum === 'uyu' && !k.icte && Math.hypot(k.x - D.KULUBE.yx, k.z - D.KULUBE.yz) < 0.3, k.durum + ' ' + n);
}

// ----- 7) Traktör lastiği: hoplama, brandanın çökmesi, uçuş; havadayken vurulma -----
{
  const L = D.LASTIK, sina = (tip, bx, bz) => { const g = D.yeniGovde(bx, bz, 0, 0, tip), y = [], dt = 1 / 60; let t = 0, once = g.y, ziplama = 0, dipte = 9, tepe = 0, duvar = 99, uctu = false; while (t < 5 && g.kat === 0) { const dx = L.x - g.x, dz = L.z - g.z, l = Math.hypot(dx, dz) || 1; D.adim(g, dx / l, dz / l, dt, 1, { rol: tip === 'ciftci' ? 'ciftci' : 'sansar', tahta: [] }); ziplama = Math.max(ziplama, Math.abs(g.y - once)); once = g.y; if (g.ucus) { uctu = true; if (Math.hypot(g.x - L.x, g.z - L.z) < 0.01) dipte = Math.min(dipte, g.y); if (g.z < 20.7 && g.z > 19.6) duvar = Math.min(duvar, g.y); } tepe = Math.max(tepe, g.y); if (uctu) t += dt; else if ((y.n = (y.n || 0) + 1) > 600) break; } return { g, t, ziplama, dipte, tepe, duvar, uctu }; };
  for (const [tip, bx, bz] of [['heybeli', 9, 32], ['tombik', 14, 28], ['simsek', 5, 24], ['ciftci', 9, 31]]) { const r = sina(tip, bx, bz), e = `${tip}: `; bak(e + 'lastikten dama çıkar', r.g.kat === 2 && Math.abs(r.g.z - L.inisZ) < 0.1 && r.g.y === D.KAT_Y[2], JSON.stringify([r.g.kat, r.g.x, r.g.z, r.g.y])); bak(e + 'uçuş 1,9–2,5 saniye', r.t > 1.9 && r.t < 2.5, r.t.toFixed(2)); bak(e + 'hareket kopmaz', r.ziplama < L.v0 / 60 * 1.15, r.ziplama.toFixed(3)); bak(e + 'branda çöker ama yere değmez', r.dipte < L.y - 0.25 && r.dipte > 0.2, r.dipte.toFixed(2)); bak(e + 'damın kenarını aşar', r.duvar > 7.4, r.duvar.toFixed(2)); bak(e + 'tepe noktası', Math.abs(r.tepe - L.tepe) < 0.1, r.tepe.toFixed(2)); }
  { const g = D.yeniGovde(L.x - 5, L.z + 1.75, 0, 0, 'heybeli'); for (let i = 0; i < 120; i++) D.adim(g, 1, 0, 1 / 60, 1, { rol: 'sansar', tahta: [] }); bak('yanından geçen fırlamaz', !g.ucus && g.kat === 0 && g.x > L.x + 3, g.x.toFixed(1)); }
  const uc = (no, x, y, z) => de(no, { tip: 'ben', d: [x, z, 0, -Math.PI / 2, 4, y] }), eg = (y, d) => Math.atan2(y + 0.28 - 1.5, d);
  M = kur(['fisekci', 'golge', 'simsek', 'heybeli']); uzaga([1, 2, 3, 4]); koy(0, 9, 33); koy(1, 9, 23); uc(1, 9, 5, 23); O.length = 0; bak('havadaki sansar vurulur', ates(-Math.PI / 2, -1, eg(5, 10))?.v === 1); bak('bahçeye düşer', M.s[1].durum === 'sersem' && M.govde[1].kat === 0 && !M.govde[1].ucus && M.govde[1].y < 0.3, JSON.stringify([M.s[1].durum, M.govde[1].kat, M.govde[1].y])); bak('düşme yüksekliği bildirilir', O.some(m => m.tur === 'sersem' && Math.abs(m.dus - 5) < 0.4)); gec(5.2); bak('düşen ayılır', M.s[1].durum === 'serbest', M.s[1].durum);
  M = kur(['fisekci', 'golge', 'simsek', 'heybeli']); uzaga([1, 2, 3, 4]); koy(0, 9, 29); koy(1, 9, 18.6); uc(1, 9, 8.2, 18.6); bak('damın üstündeyken vurulan dama düşer', ates(-Math.PI / 2, -1, eg(8.2, 10.4))?.v === 1 && M.govde[1].kat === 2, JSON.stringify([M.govde[1].kat, M.s[1].durum]));
  M = kur(['fisekci', 'golge', 'simsek', 'heybeli']); uzaga([1, 2, 3, 4]); koy(0, 9, 17); koy(1, 9, 24); uc(1, 9, 5, 24); bak('evin içinden havadakini vuramaz', ates(Math.PI / 2, 1, eg(5, 7))?.v !== 1);
  M = kur(['fisekci', 'golge', 'simsek', 'heybeli']); uzaga([1, 2, 3, 4]); koy(0, 9, -6); koy(1, 9, 24); uc(1, 9, 6, 24); bak('evin arkasındaki havadakini vuramaz', ates(Math.PI / 2, 1, eg(6, 30))?.v !== 1);
  M = kur(['tombik', 'golge', 'simsek', 'heybeli']); uzaga([1, 2, 3, 4]); koy(0, 9, 33); koy(1, 9, 23); uc(1, 9, 5, 23); ates(-Math.PI / 2, -1, eg(5, 10)); bak('Tombik havada sarsılır ama uçmaya devam eder', M.s[1].durum === 'serbest' && !!M.govde[1].ucus, M.s[1].durum);
}

console.log(hata.length ? 'HATALI:\n  ' + hata.join('\n  ') : 'kurallar tamam', '(' + tamam + ' doğru, ' + hata.length + ' yanlış)');
process.exit(hata.length ? 1 : 0);
