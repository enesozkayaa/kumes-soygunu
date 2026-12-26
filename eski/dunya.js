// =============================================================
// Kümes Soygunu - dünya: harita, çarpışma, katlar, merdivenler, yol bulma, karakterler.
// Hem oda sahibinin motoru (motor.js) hem de oyuncu ekranı (oyun.js) bunu kullanır.
// Koordinat: x doğu, z güney. Kuzeyde orman ve sansar yuvası, ortada iki katlı toprak damlı ev.
// Katlar: 0 = zemin, 1 = üst kat, 2 = dam (çatı).
// =============================================================

const Dunya = (() => {
  const KAT_Y = [0, 3.2, 6.4];
  const SINIR = 64;
  const EV = { x1: -30, z1: 0, x2: 30, z2: 40 };
  const YUVA = { x: 0, z: -50, r: 5 };           // sansar yuvası (yumurtalar buraya)
  const HAZIRLIK_SINIRI = -43;                     // hazırlıkta sansarlar bunun kuzeyinde (taş duvarın arkasında) bekler
  // Yuvanın önünde taş duvar: sansarlar alçak deliklerden geçer, çiftçi geçemez. Duvarın arkası güvenli bölge.
  const TAS_DUVAR = { z: -42, kalin: 0.8, boy: 9, delikler: [[-19, -17], [17, 19]], delikBoy: 1.05 };   // yüksek: sansarlar hazırlıkta çiftçiyi göremez
  // kafes evin içinde, doğu kanadındaki odada; kapısı batıda (x1 tarafı)
  const KAFES = { x: 24, z: 20, x1: 21, z1: 17, x2: 27, z2: 23, kapiX: 19.8, kapiZ: 20, ic: { x1: 21.5, z1: 17.5, x2: 26.5, z2: 22.5 }, yerler: [[23, 18.6], [25.4, 18.6], [23, 21.4], [25.4, 21.4]] };
  const CIFTCI_DOGUS = [0, 4];
  const LASTIK = { x: 10, z: 46, r: 1.15, inisX: 10, inisZ: 35, sure: 1.1 };   // traktör lastiği: dama zıplatır

  // ---------- Karakterler ----------
  const KARAKTER = {
    ciftci: { ad: 'Çiftçi', em: '👨‍🌾', hiz: 6.1, r: 0.5 },
    tombik: { ad: 'Tombik', em: '💪', hiz: 4.6, r: 0.6, cd: 9, yet: 'Göbek Atağı', yetEm: '💥', acik: 'İri, yavaş ama güçlü. Göbek Atağı ile ileri atılır: çiftçiyi devirir, tahtaları kırar. Tahtayı çabuk söker, iki vuruşta bayılır, çiftçinin elinden kolay kurtulur.' },
    heybeli: { ad: 'Heybeli', em: '🎒', hiz: 5.1, r: 0.45, kap: 2, cd: 4, yet: 'Yumurta Fırlat', yetEm: '🥚', acik: 'Sırtındaki heybeyle aynı anda 2 yumurta taşır. Yumurta Fırlat ile bir yumurtayı ileri atar: arkadaşına ya da doğrudan yuvaya!' },
    fisekci: { ad: 'Fişekçi', em: '🎆', hiz: 5.1, r: 0.45, cd: 10, hak: 2, yet: 'Havai Fişek', yetEm: '🎆', acik: 'Art arda 2 havai fişek atar (sonra 10 sn dolar): çiftçiyi sersemletir, elindeki sansarı düşürtür, çakılı tahtaları patlatır.' },
    golge: { ad: 'Gölge', em: '🌑', hiz: 5.2, r: 0.45, cd: 16, sure: 6, yet: 'Gölgelen', yetEm: '🌑', acik: '6 saniye görünmez olur. Çiftçi onu ancak dibindeyken görür.' },
    kazmaci: { ad: 'Kazmacı', em: '⛏️', hiz: 5.0, r: 0.45, cd: 7, yet: 'Tünel Kaz', yetEm: '⛏️', acik: 'Yere tünel ağzı kazar (en çok 2). İki ağız arasından bütün sansarlar E ile geçer. Çiftçi ağzı E ile kapatabilir.' },
    simsek: { ad: 'Şimşek', em: '⚡', hiz: 5.9, r: 0.42, cd: 4, yet: 'Sıçra', yetEm: '⚡', acik: 'En hızlı sansar. Sıçra ile ileri fırlar, çitlerin üstünden atlar.' },
  };
  const SANSARLAR = ['tombik', 'heybeli', 'fisekci', 'golge', 'kazmaci', 'simsek'];
  const YUMURTA_YAVAS = 0.78, YAG_YAVAS = 0.45, TASIRKEN_YAVAS = 0.8;
  const SILAH = { menzil: 16, bekle: 0.45, sarjor: 2, dolum: 2.2, sersem: 5, genis: 0.35 };
  const ENVANTER = { tahta: 10, kapan: 4, yag: 4 };
  const TAHTA_KAT = 3, VURUS = 10;   // her açıklığa 3 tahta çakılır; sansar her tahtayı 10 vuruşta söker (Tombik 2 vurur)
  const ZIPLA = { hiz: 5.4, yer: 15 };   // sansar zıplaması (~1 m)

  // ---------- Harita parçaları ----------
  const KUTULAR = [[], [], []];      // kat → [{x1,z1,x2,z2,tur}]
  const DAIRELER = [[], [], []];     // kat → [{x,z,r,tur}]
  const DEKOR = [];                  // sadece görüntü (sahne.js çizer)
  function kutu(x1, z1, x2, z2, kat, tur = 'duvar', ek) {
    const k = { x1: Math.min(x1, x2), z1: Math.min(z1, z2), x2: Math.max(x1, x2), z2: Math.max(z1, z2), tur, kat, ...(ek || {}) };
    KUTULAR[kat].push(k); return k;
  }
  function daire(x, z, r, kat, tur = 'engel', ek) { const d = { x, z, r, tur, kat, ...(ek || {}) }; DAIRELER[kat].push(d); return d; }
  // Bir çizgi boyunca duvar; bosluklar: [[a,b]] çizgi ekseninde açık kalan aralıklar
  function duvar(ax, az, bx, bz, kat, kalin = 0.4, bosluklar = [], tur = 'duvar') {
    const yatay = az === bz;
    const a0 = yatay ? Math.min(ax, bx) : Math.min(az, bz), a1 = yatay ? Math.max(ax, bx) : Math.max(az, bz);
    const b = [...bosluklar].sort((p, q) => p[0] - q[0]);
    let bas = a0;
    const parca = (p, q) => { if (q - p < 0.01) return; if (yatay) kutu(p, az - kalin / 2, q, az + kalin / 2, kat, tur); else kutu(ax - kalin / 2, p, ax + kalin / 2, q, kat, tur); };
    b.forEach(([p, q]) => { parca(bas, p); bas = q; });
    parca(bas, a1);
  }

  // ---------- Açıklıklar (kapı, pencere, dam kapağı): çiftçi tahta çakar, sansar söker ----------
  // tur: 'kapi' (çiftçi her zaman geçer), 'pencere' (çiftçi geçmez), 'kapak' (dam kapağı)
  const ACIKLIKLAR = [];
  function aciklik(ad, tur, kats, x1, z1, x2, z2, ic, dis) {
    ACIKLIKLAR.push({ id: ACIKLIKLAR.length, ad, tur, kats, x1, z1, x2, z2, cx: (x1 + x2) / 2, cz: (z1 + z2) / 2, ic, dis, kirR: tur === 'kapak' ? 2.4 : 1.6 });
  }

  // ---------- Merdivenler / ağaç ----------
  // eks: hangi eksende tırmanılır; alt: alt ucun o eksendeki değeri, ust: üst ucun değeri
  const MERDIVENLER = [];
  function merdiven(ad, tur, x1, z1, x2, z2, eks, alt, ust, katAlt, katUst) {
    const m = { id: MERDIVENLER.length, ad, tur, x1, z1, x2, z2, eks, alt, ust, katAlt, katUst };
    MERDIVENLER.push(m);
    const k = 0.2;
    // yan duvarlar her iki katta; katAlt'ta üst uç kapalı, katUst'te alt uç kapalı
    [katAlt, katUst].forEach(kat => {
      if (eks === 'z') { kutu(x1 - k, z1, x1, z2, kat, 'merd'); kutu(x2, z1, x2 + k, z2, kat, 'merd'); }
      else { kutu(x1, z1 - k, x2, z1, kat, 'merd'); kutu(x1, z2, x2, z2 + k, kat, 'merd'); }
    });
    const ucDuvar = (deger, kat) => {
      if (eks === 'z') kutu(x1 - 0.2, deger - 0.1, x2 + 0.2, deger + 0.1, kat, 'merd');
      else kutu(deger - 0.1, z1 - 0.2, deger + 0.1, z2 + 0.2, kat, 'merd');
    };
    ucDuvar(ust, katAlt); ucDuvar(alt, katUst);
    return m;
  }

  // ===== Ev (60 x 40 m, iki kat, 12 oda) =====
  const T = 0.4, IC = 0.3;
  // pencere/kapı: hangi dış duvarda, duvar boyunca [a, b] aralığı
  function disAcik(ad, tur, kenar, a, b) {
    const m = (a + b) / 2;
    if (kenar === 'on') aciklik(ad, tur, [0], a, -0.2, b, 0.2, [m, 1.4], [m, -1.4]);
    else if (kenar === 'arka') aciklik(ad, tur, [0], a, EV.z2 - 0.2, b, EV.z2 + 0.2, [m, EV.z2 - 1.4], [m, EV.z2 + 1.4]);
    else if (kenar === 'bati') aciklik(ad, tur, [0], EV.x1 - 0.2, a, EV.x1 + 0.2, b, [EV.x1 + 1.4, m], [EV.x1 - 1.4, m]);
    else aciklik(ad, tur, [0], EV.x2 - 0.2, a, EV.x2 + 0.2, b, [EV.x2 - 1.4, m], [EV.x2 + 1.4, m]);
  }
  const ON = [[-24, -22], [-8, -6], [-1.5, 1.5], [6, 8], [22, 24]];
  const ARKA = [[-22, -20], [-8, -5], [5, 7], [20, 22]];
  const YAN = [[6, 8], [19, 21], [32, 34]];
  // Zemin kat dış duvarları
  duvar(EV.x1, 0, EV.x2, 0, 0, T, ON);
  duvar(EV.x1, EV.z2, EV.x2, EV.z2, 0, T, ARKA);
  duvar(EV.x1, 0, EV.x1, EV.z2, 0, T, YAN);
  duvar(EV.x2, 0, EV.x2, EV.z2, 0, T, YAN);
  disAcik('Salon penceresi', 'pencere', 'on', -24, -22); disAcik('Sofa penceresi (sol)', 'pencere', 'on', -8, -6);
  disAcik('Ön kapı', 'kapi', 'on', -1.5, 1.5); disAcik('Sofa penceresi (sağ)', 'pencere', 'on', 6, 8); disAcik('Misafir odası penceresi', 'pencere', 'on', 22, 24);
  disAcik('Kiler penceresi', 'pencere', 'arka', -22, -20); disAcik('Arka kapı', 'kapi', 'arka', -8, -5);
  disAcik('Yatak odası penceresi', 'pencere', 'arka', 5, 7); disAcik('Ambar penceresi', 'pencere', 'arka', 20, 22);
  disAcik('Salon yan penceresi', 'pencere', 'bati', 6, 8); disAcik('Mutfak penceresi', 'pencere', 'bati', 19, 21); disAcik('Kiler yan penceresi', 'pencere', 'bati', 32, 34);
  disAcik('Misafir yan penceresi', 'pencere', 'dogu', 6, 8); disAcik('Kafes odası penceresi', 'pencere', 'dogu', 19, 21); disAcik('Ambar yan penceresi', 'pencere', 'dogu', 32, 34);
  // Zemin kat iç duvarları (kapı boşluklu)
  duvar(-12, 0, -12, EV.z2, 0, IC, YAN); duvar(12, 0, 12, EV.z2, 0, IC, YAN);
  duvar(EV.x1, 14, -12, 14, 0, IC, [[-22, -20]]); duvar(EV.x1, 26, -12, 26, 0, IC, [[-22, -20]]);
  duvar(12, 14, EV.x2, 14, 0, IC, [[15, 17]]); duvar(12, 26, EV.x2, 26, 0, IC, [[15, 17]]);
  duvar(-12, 20, 12, 20, 0, IC, [[-8, -6], [6, 8]]); duvar(0, 20, 0, EV.z2, 0, IC, [[29, 31]]);
  // Üst kat
  duvar(EV.x1, 0, EV.x2, 0, 1, T); duvar(EV.x1, EV.z2, EV.x2, EV.z2, 1, T); duvar(EV.x1, 0, EV.x1, EV.z2, 1, T); duvar(EV.x2, 0, EV.x2, EV.z2, 1, T);
  duvar(-12, 0, -12, EV.z2, 1, IC, [[16, 18], [29, 31]]); duvar(12, 0, 12, EV.z2, 1, IC, [[16, 18], [29, 31]]);
  duvar(EV.x1, 20, EV.x2, 20, 1, IC, [[-22, -20], [-2, 2], [20, 22]]);
  // Dam: korkuluk (doğuda merdiven, batıda ağaç dalı için boşluk)
  duvar(EV.x1, 0, EV.x2, 0, 2, 0.3, [], 'parapet'); duvar(EV.x1, EV.z2, EV.x2, EV.z2, 2, 0.3, [], 'parapet');
  duvar(EV.x1, 0, EV.x1, EV.z2, 2, 0.3, [[26, 28]], 'parapet'); duvar(EV.x2, 0, EV.x2, EV.z2, 2, 0.3, [[10, 12]], 'parapet');
  // Merdivenler
  merdiven('İç merdiven', 'ic', -9, 8, -7, 15, 'z', 15, 8, 0, 1);
  const KAPAK_M = merdiven('Dam kapağı', 'kapak', 2, 24, 4, 27, 'z', 27, 24, 1, 2);
  merdiven('Dam merdiveni', 'dis', 30, 10, 34, 12, 'x', 34, 30, 0, 2);
  merdiven('Ceviz ağacı', 'agac', -34, 26, -30, 28, 'x', -34, -30, 0, 2);
  aciklik('Dam kapağı', 'kapak', [1, 2], KAPAK_M.x1, KAPAK_M.z1, KAPAK_M.x2, KAPAK_M.z2, [3, 28], [3, 23]);
  const KAPAK_ID = ACIKLIKLAR.length - 1;
  ACIKLIKLAR.forEach(a => { a.icKat = a.tur === 'kapak' ? 1 : 0; });

  // ===== Kafes (evin içinde, doğu kanadındaki odada) =====
  kutu(KAFES.x1, KAFES.z1 - 0.1, KAFES.x2, KAFES.z1 + 0.1, 0, 'kafes'); kutu(KAFES.x1, KAFES.z2 - 0.1, KAFES.x2, KAFES.z2 + 0.1, 0, 'kafes');
  kutu(KAFES.x2 - 0.1, KAFES.z1, KAFES.x2 + 0.1, KAFES.z2, 0, 'kafes');
  kutu(KAFES.x1 - 0.1, KAFES.z1, KAFES.x1 + 0.1, KAFES.kapiZ - 1, 0, 'kafes'); kutu(KAFES.x1 - 0.1, KAFES.kapiZ + 1, KAFES.x1 + 0.1, KAFES.z2, 0, 'kafes');
  kutu(KAFES.x1 - 0.1, KAFES.kapiZ - 1, KAFES.x1 + 0.1, KAFES.kapiZ + 1, 0, 'kafesKapi');

  // ===== Eşyalar (hepsi katı: içinden geçilmez). Alçaklar (masa, yatak...) mermiyi ve görüşü kesmez =====
  const ESYALAR = [];
  function esya(tip, x1, z1, x2, z2, kat, h) { const k = kutu(x1, z1, x2, z2, kat, h > 1.2 ? 'esyaY' : 'esya', { tip, h }); ESYALAR.push(k); }
  function esyaD(tip, x, z, r, kat, h) { const d = daire(x, z, r, kat, h > 1.2 ? 'esyaY' : 'esya', { tip, h }); ESYALAR.push(d); }
  // -- zemin kat --
  // sofa (orta ön)
  esya('masa', -3, 9, 3, 12, 0, 0.8); esya('sedir', 10.9, 10, 11.7, 17, 0, 0.55); esyaD('soba', -3, 17, 0.5, 0, 0.9); esya('sandik', -11.6, 1, -10.4, 2.6, 0, 0.7);
  // salon
  esya('sedir', -29.6, 1, -28.8, 5, 0, 0.55); esya('masa', -24, 6, -20, 9, 0, 0.8); esya('dolap', -15, 11.6, -12.2, 13.7, 0, 2.2); esya('sandik', -17, 0.4, -15.4, 1.4, 0, 0.7);
  // mutfak
  esya('tezgah', -29.6, 15, -28.7, 18, 0, 0.95); esya('firin', -16, 24.3, -12.2, 25.7, 0, 1.5); esya('masa', -19, 18, -15, 21, 0, 0.8); esya('tezgah', -29.6, 22, -28.7, 25.7, 0, 0.95);
  // kiler
  esya('raf', -29.6, 27, -28.8, 31, 0, 2.1); esya('raf', -29.6, 35.5, -28.8, 39.6, 0, 2.1); esyaD('cuval', -16, 37, 0.6, 0, 0.8); esyaD('cuval', -14.6, 38.2, 0.6, 0, 0.8); esyaD('varil', -25, 38.6, 0.5, 0, 1);
  // yemek odası (arka sol orta)
  esya('masa', -9, 26, -4, 29, 0, 0.8); esya('dolap', -11.7, 34, -10.6, 38, 0, 2.2);
  // yatak odası (arka sağ orta)
  esya('yatak', 8, 22, 11.7, 26, 0, 0.6); esya('dolap', 0.2, 36, 1.4, 39, 0, 2.2); esya('sandik', 9, 37.4, 11, 39.6, 0, 0.7);
  // misafir odası
  esya('yatak', 25, 0.4, 29.6, 4, 0, 0.6); esya('dolap', 13, 11.8, 15, 13.7, 0, 2.2); esya('masa', 17, 6, 20, 8.5, 0, 0.8);
  // kafes odası
  esyaD('varil', 13.3, 24.8, 0.45, 0, 1);
  // ambar
  esya('kasa', 25, 36, 29.6, 39.6, 0, 1.4); esyaD('cuval', 15, 38, 0.6, 0, 0.8); esyaD('cuval', 16.3, 38.8, 0.6, 0, 0.8); esya('tezgah', 12.2, 28, 13.2, 32, 0, 0.95);
  // -- üst kat --
  esya('yatak', -29.6, 0.4, -26, 4.5, 1, 0.6); esya('dolap', -15, 0.4, -12.2, 1.6, 1, 2.2); esya('sandik', -29.6, 15, -28.4, 18, 1, 0.7);
  esya('masa', 2, 8, 6, 11, 1, 0.8); esya('sedir', 10.9, 2, 11.7, 8, 1, 0.55);
  esya('yatak', 26, 15, 29.6, 19, 1, 0.6); esya('yatak', 26, 0.4, 29.6, 4.5, 1, 0.6); esya('dolap', 13, 0.4, 15, 1.6, 1, 2.2);
  esya('dokuma', -26, 30, -22, 33, 1, 1.4); esya('sandik', -29.6, 36, -28.4, 39, 1, 0.7);
  esya('masa', -6, 32, -2, 35, 1, 0.8); esya('dolap', -11.7, 36, -10.6, 39, 1, 2.2);
  esyaD('cuval', 25, 36, 0.6, 1, 0.8); esyaD('cuval', 26.3, 37, 0.6, 1, 0.8); esya('raf', 29, 22, 29.7, 30, 1, 2.1);
  // -- ev eşyaları (gerçek bir köy evinde ne varsa) --
  // zemin: sofa
  esya('kitaplik', -11.7, 3.2, -11, 5.6, 0, 2); esya('koltuk', 3, 2.2, 4.6, 3.8, 0, 0.9); esya('koltuk', -6, 2.2, -4.4, 3.8, 0, 0.9);
  // salon
  esya('kanepe', -27, 12.9, -23, 13.7, 0, 0.85); esya('koltuk', -20.5, 12, -19, 13.6, 0, 0.9); esya('tvdolap', -13, 3, -12.2, 6.5, 0, 0.9); esya('komodin', -29.6, 9.5, -28.8, 10.3, 0, 0.6);
  // mutfak
  esya('buzdolabi', -16, 14.3, -14.6, 15.2, 0, 1.9); esya('buzdolabi', -12.9, 22, -12.2, 23.3, 0, 1.9);
  // kiler
  esya('camasirMak', -18, 38.8, -17, 39.7, 0, 0.9); esya('camasirMak', -16.6, 38.8, -15.6, 39.7, 0, 0.9); esya('camasirlik', -26, 30, -23.5, 30.6, 0, 1.4);
  // yemek odası
  esya('bufe', -3.5, 39, -0.5, 39.7, 0, 1.3); esya('koltuk', -11.5, 21.5, -10, 23, 0, 0.9); esya('buzdolabi', -1.2, 20.4, -0.2, 21.4, 0, 1.9);
  // yatak odası
  esya('komodin', 10.9, 26.2, 11.7, 27, 0, 0.6); esya('komodin', 10.9, 21, 11.7, 21.8, 0, 0.6); esya('camasirlik', 5, 33, 7.5, 33.6, 0, 1.4); esya('yatak', 0.4, 28, 3.6, 31.5, 0, 0.6);
  // misafir odası
  esya('kanepe', 19, 13, 23, 13.7, 0, 0.85); esya('komodin', 23.8, 0.4, 24.6, 1.2, 0, 0.6); esya('tvdolap', 12.3, 3, 13, 6, 0, 0.9);
  // kafes odası
  esya('camasirMak', 28.8, 14.4, 29.7, 15.4, 0, 0.9); esya('dondurucu', 15, 24.6, 17.2, 25.7, 0, 0.9);
  // ambar
  esya('raf', 29, 27, 29.7, 31, 0, 2.1); esya('dondurucu', 22.4, 38.6, 24.6, 39.7, 0, 0.9);
  // üst kat
  esya('komodin', -25.8, 0.4, -25, 1.2, 1, 0.6); esya('camasirlik', -20, 10, -17.5, 10.6, 1, 1.4); esya('koltuk', -15, 12, -13.5, 13.5, 1, 0.9);
  esya('kanepe', -5, 0.4, -1, 1.1, 1, 0.85); esya('tvdolap', 3, 19, 6, 19.7, 1, 0.9); esya('koltuk', 6.5, 12, 8, 13.5, 1, 0.9);
  esya('komodin', 25, 0.4, 25.8, 1.2, 1, 0.6); esya('komodin', 25, 18.6, 25.8, 19.4, 1, 0.6); esya('dolap', 29, 8, 29.7, 11, 1, 2.2);
  esya('yatak', -17, 36, -13, 39.6, 1, 0.6); esya('komodin', -18, 38.8, -17.2, 39.6, 1, 0.6);
  esya('kanepe', 6, 39, 10, 39.7, 1, 0.85); esya('kitaplik', 11, 33, 11.7, 37, 1, 2); esya('camasirlik', 18, 33, 20.5, 33.6, 1, 1.4);

  // ===== Bahçe =====
  kutu(-52, 44, -40, 54, 0, 'ahir');                 // ahır
  kutu(40, 46, 43, 51, 0, 'traktor');                // traktör
  kutu(22, 52, 25, 54, 0, 'odun');                   // odun yığını
  daire(-22, 52, 1.2, 0, 'kuyu');
  [[-30, -6, 1.6], [30, -6, 1.6], [-6, -30, 1.4], [7, -32, 1.3], [-46, 20, 1.3], [46, -14, 1.4], [-48, 58, 1.5], [44, 24, 1.4]].forEach(([x, z, r]) => daire(x, z, r, 0, 'saman'));
  [[-24, -50], [24, -50], [-52, -32], [52, -32], [54, 16], [-54, 8], [52, 58], [40, 60], [-30, 60], [-56, 58], [-8, 60], [14, 58], [-44, -52], [44, -52]].forEach(([x, z]) => daire(x, z, 0.9, 0, 'agac'));
  daire(-34.7, 29.4, 0.6, 0, 'ceviz');              // ceviz ağacının gövdesi (dalı dama uzanır)
  daire(-3.1, -3.1, 0.25, 0, 'direk');              // sokak feneri
  kutu(YUVA.x - 2.5, YUVA.z - 5.05, YUVA.x + 2.5, YUVA.z - 2.15, 0, 'kutuk');   // yuvanın kovuk kütüğü
  duvar(-56, -10, -20, -10, 0, 0.3, [], 'cit'); duvar(20, -10, 56, -10, 0, 0.3, [], 'cit');
  duvar(-38, 0, -38, 14, 0, 0.3, [], 'cit'); duvar(40, -6, 40, 8, 0, 0.3, [], 'cit');
  // taş duvar ve delikleri (delik: sadece çiftçiyi durdurur)
  duvar(-SINIR, TAS_DUVAR.z, SINIR, TAS_DUVAR.z, 0, TAS_DUVAR.kalin, TAS_DUVAR.delikler, 'tas');
  TAS_DUVAR.delikler.forEach(([a, b]) => kutu(a, TAS_DUVAR.z - TAS_DUVAR.kalin / 2, b, TAS_DUVAR.z + TAS_DUVAR.kalin / 2, 0, 'delik'));
  const MISIR = [{ x1: -38, z1: -38, x2: -12, z2: -18 }, { x1: 12, z1: -38, x2: 38, z2: -18 }];
  // dünyanın kenarı
  kutu(-SINIR - 2, -SINIR - 2, SINIR + 2, -SINIR, 0, 'sinir'); kutu(-SINIR - 2, SINIR, SINIR + 2, SINIR + 2, 0, 'sinir');
  kutu(-SINIR - 2, -SINIR, -SINIR, SINIR, 0, 'sinir'); kutu(SINIR, -SINIR, SINIR + 2, SINIR, 0, 'sinir');

  // ---------- Yumurta sepeti yerleri (45 yer, her maçta 6'sı rastgele) ----------
  // köşelerde, eşyaların yanında/arkasında: yumurta ortada durmaz, aranır
  const SEPET_YERLERI = [[-10.4,3.1,0],[5.2,3,0],[10.2,17.6,0],[-2.2,17.8,0],[-28.2,13.3,0],[-18.4,13.3,0],[-13.5,2.5,0],[-29.2,11,0],[-15.8,2.1,0],[-17,15,0],[-13.4,23.7,0],[-27.5,39.2,0],[-14.5,39.2,0],[-24.8,31.3,0],[-13,27,0],[-11.2,24,0],[-0.8,38.4,0],[-11.2,39.2,0],[11.2,28,0],[0.9,32.3,0],[7.9,34.3,0],[11.4,36.8,0],[18.2,13.3,0],[24.2,2,0],[13.6,2.4,0],[29.2,4.8,0],[28.4,16.2,0],[13.2,15.2,0],[17.8,25.4,0],[28.6,32.2,0],[12.7,33,0],[17.3,39.3,0],
    [-24.5,0.9,1],[-16.2,10.3,1],[-15.6,13.9,1],[-0.4,1.6,1],[6.5,19.2,1],[8.6,13,1],[25.4,2,1],[24.4,19.2,1],[29.2,12,1],[-17.6,37.5,1],[10.6,39.2,1],[11.3,32.3,1],[21,33.3,1]];

  // ---------- Yardımcılar ----------
  const evIcinde = (x, z) => x > EV.x1 && x < EV.x2 && z > EV.z1 && z < EV.z2;
  const misirda = (x, z) => MISIR.some(m => x > m.x1 && x < m.x2 && z > m.z1 && z < m.z2);
  const guvenli = (x, z, kat) => kat === 0 && z < TAS_DUVAR.z - TAS_DUVAR.kalin / 2;   // duvarın arkası: çiftçi dokunamaz
  const yuvada = (x, z, kat) => kat === 0 && Math.hypot(x - YUVA.x, z - YUVA.z) < YUVA.r;
  function merdivenTespit(x, z, kat) {
    for (const m of MERDIVENLER) {
      if ((kat === m.katAlt || kat === m.katUst) && x >= m.x1 && x <= m.x2 && z >= m.z1 && z <= m.z2) {
        const v = m.eks === 'z' ? z : x;
        const t = Math.max(0, Math.min(1, (v - m.alt) / (m.ust - m.alt)));
        return { m, t };
      }
    }
    return null;
  }
  function yukseklik(x, z, kat) {
    const md = merdivenTespit(x, z, kat);
    if (md) return KAT_Y[md.m.katAlt] + (KAT_Y[md.m.katUst] - KAT_Y[md.m.katAlt]) * md.t;
    return KAT_Y[kat] || 0;
  }
  // Açıklık bu oyuncuyu durdurur mu?
  function aciklikKapali(a, rol, tahta) {
    if (a.tur === 'pencere') return rol === 'ciftci' || !!tahta[a.id];
    if (a.tur === 'kapi') return !!tahta[a.id];   // ev kapısı: kapalıyken kimse geçemez (çiftçi E ile açar)
    return rol !== 'ciftci' && !!tahta[a.id];   // dam kapağı
  }

  function kutuIt(g, r, k) {
    const px = Math.max(k.x1, Math.min(g.x, k.x2)), pz = Math.max(k.z1, Math.min(g.z, k.z2));
    let dx = g.x - px, dz = g.z - pz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= r * r) return false;
    if (d2 > 1e-8) { const d = Math.sqrt(d2), it = r - d; g.x += dx / d * it; g.z += dz / d * it; return true; }
    // merkez kutunun içinde: en yakın kenara it
    const sol = g.x - k.x1, sag = k.x2 - g.x, ust = g.z - k.z1, alt = k.z2 - g.z, en = Math.min(sol, sag, ust, alt);
    if (en === sol) g.x = k.x1 - r; else if (en === sag) g.x = k.x2 + r; else if (en === ust) g.z = k.z1 - r; else g.z = k.z2 + r;
    return true;
  }
  function daireIt(g, r, d) {
    const dx = g.x - d.x, dz = g.z - d.z, l = Math.hypot(dx, dz), en = r + d.r;
    if (l >= en) return false;
    if (l < 1e-6) { g.x += en; return true; }
    g.x = d.x + dx / l * en; g.z = d.z + dz / l * en; return true;
  }
  // Çarpışmaları çöz. ctx: { rol, tahta: [], citGec, hazirlik }
  function carpis(g, r, ctx) {
    const kat = g.kat;
    for (let tekrar = 0; tekrar < 2; tekrar++) {
      for (const k of KUTULAR[kat]) { if (ctx.citGec && k.tur === 'cit') continue; if (k.tur === 'delik' && ctx.rol !== 'ciftci') continue; kutuIt(g, r, k); }
      for (const d of DAIRELER[kat]) daireIt(g, r, d);
      if (ctx.engel) for (const d of ctx.engel) if (d.kat === kat) daireIt(g, r, d);   // çiftçinin kendi kapanları (içinden geçmez)
      for (const a of ACIKLIKLAR) if (a.kats.includes(kat) && aciklikKapali(a, ctx.rol, ctx.tahta || [])) kutuIt(g, r, a);
    }
    if (ctx.hazirlik && ctx.rol !== 'ciftci' && g.z > HAZIRLIK_SINIRI) g.z = HAZIRLIK_SINIRI;
    g.x = Math.max(-SINIR + r, Math.min(SINIR - r, g.x)); g.z = Math.max(-SINIR + r, Math.min(SINIR - r, g.z));
  }

  function yeniGovde(x, z, kat, yaw, tip) {
    return { x, z, kat, y: KAT_Y[kat], yaw, tip, r: KARAKTER[tip].r, dash: 0, dvx: 0, dvz: 0, dcit: false, ucus: null, anim: 0, hiz: 0 };
  }
  // Bir adım hareket. gx,gz: istenen yön (-1..1), carpan: hız çarpanı
  function adim(g, gx, gz, dt, carpan, ctx) {
    const K = KARAKTER[g.tip];
    if (g.ucus) {   // lastikten dama uçuş
      const u = g.ucus; u.t += dt;
      const p = Math.min(1, u.t / LASTIK.sure);
      g.x = u.x0 + (u.x1 - u.x0) * p; g.z = u.z0 + (u.z1 - u.z0) * p;
      g.y = KAT_Y[2] * p + Math.sin(p * Math.PI) * 4.5;
      g.yaw = Math.atan2(u.z1 - u.z0, u.x1 - u.x0);
      if (p >= 1) { g.ucus = null; g.kat = 2; g.y = KAT_Y[2]; }
      g.hiz = 0; return;
    }
    let vx, vz;
    if (g.dash > 0) { vx = g.dvx; vz = g.dvz; g.dash -= dt; }
    else {
      const l = Math.hypot(gx, gz);
      const n = l > 1 ? 1 / l : 1;
      vx = gx * n * K.hiz * carpan; vz = gz * n * K.hiz * carpan;
      if (l > 0.05) g.yaw = Math.atan2(gz, gx);
    }
    g.hiz = Math.hypot(vx, vz);
    // büyük adımları böl (atılma hızlıdır, duvarın içinden geçmesin)
    const parca = Math.max(1, Math.ceil(g.hiz * dt / 0.25));
    for (let i = 0; i < parca; i++) {
      g.x += vx * dt / parca; g.z += vz * dt / parca;
      carpis(g, g.r, { ...ctx, citGec: (g.dash > 0 && g.dcit) || (g.zy || 0) > 0.55 });
      const md = merdivenTespit(g.x, g.z, g.kat);
      if (md) { g.kat = md.t < 0.5 ? md.m.katAlt : md.m.katUst; g.zy = 0; g.zv = 0; }
    }
    // zıplama (sansar): yukarı hız, yerçekimi
    if (g.zy > 0 || g.zv > 0) { g.zv -= ZIPLA.yer * dt; g.zy = (g.zy || 0) + g.zv * dt; if (g.zy <= 0) { g.zy = 0; g.zv = 0; } }
    g.y = yukseklik(g.x, g.z, g.kat) + (g.zy || 0);
    if (g.dash <= 0) { g.dash = 0; g.dcit = false; }
    // traktör lastiği
    if (g.kat === 0 && !g.ucus && Math.hypot(g.x - LASTIK.x, g.z - LASTIK.z) < LASTIK.r - 0.2 && !ctx.hazirlikSansar) {
      g.ucus = { t: 0, x0: g.x, z0: g.z, x1: LASTIK.inisX + (Math.random() - 0.5) * 2, z1: LASTIK.inisZ };
    }
  }
  // Yerdeysen zıpla (merdivende, uçarken olmaz)
  function zipla(g) {
    if (g.ucus || (g.zy || 0) > 0.01 || merdivenTespit(g.x, g.z, g.kat)) return false;
    g.zv = ZIPLA.hiz; g.zy = 0.001; return true;
  }
  function atil(g, yaw, mesafe, sure, cit) {
    g.dash = sure; g.dvx = Math.cos(yaw) * mesafe / sure; g.dvz = Math.sin(yaw) * mesafe / sure; g.dcit = !!cit; g.yaw = yaw;
  }

  // ---------- Işın (görüş, mermi, fişek) ----------
  // 0..1 arası ilk çarpma oranı (1 = engel yok). opt: { kat, rol, tahta, mermi (çit ve açık pencereler engel değil) }
  function isinKes(x1, z1, x2, z2, opt) {
    const kat = opt.kat || 0, dx = x2 - x1, dz = z2 - z1;
    let en = 1;
    const kutuKes = k => {
      let t0 = 0, t1 = en;
      for (const [p, d, a, b] of [[x1, dx, k.x1, k.x2], [z1, dz, k.z1, k.z2]]) {
        if (Math.abs(d) < 1e-9) { if (p < a || p > b) return; continue; }
        let ta = (a - p) / d, tb = (b - p) / d; if (ta > tb) [ta, tb] = [tb, ta];
        t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return;
      }
      if (t0 < en) en = t0;
    };
    for (const k of KUTULAR[kat]) {
      if (opt.mermi && (k.tur === 'cit' || k.tur === 'merd' || k.tur === 'parapet' || k.tur === 'kafes' || k.tur === 'kafesKapi' || k.tur === 'esya' || k.tur === 'kutuk')) continue;
      if (opt.gorus && (k.tur === 'cit' || k.tur === 'merd' || k.tur === 'kafes' || k.tur === 'kafesKapi' || k.tur === 'esya')) continue;
      if (k.tur === 'delik' && !opt.mermi && !opt.gorus && opt.rol !== 'ciftci') continue;   // sansar delikten geçer; mermi ve görüş geçmez
      kutuKes(k);
    }
    for (const d of DAIRELER[kat]) {
      if ((opt.mermi || opt.gorus) && (d.tur === 'esya' || d.tur === 'direk')) continue;
      if (opt.mermi && d.tur === 'saman') continue;
      const fx = x1 - d.x, fz = z1 - d.z, a = dx * dx + dz * dz, b = 2 * (fx * dx + fz * dz), c = fx * fx + fz * fz - d.r * d.r;
      const D = b * b - 4 * a * c; if (D < 0 || a < 1e-9) continue;
      const t = (-b - Math.sqrt(D)) / (2 * a); if (t >= 0 && t < en) en = t;
    }
    for (const a of ACIKLIKLAR) {
      if (!a.kats.includes(kat)) continue;
      const kapali = opt.mermi || opt.gorus ? !!(opt.tahta || [])[a.id] : aciklikKapali(a, opt.rol, opt.tahta || []);
      if (kapali && a.tur !== 'kapak') kutuKes(a);
    }
    return en;
  }

  // ---------- Yol bulma (1 m ızgara, 3 kat) ----------
  const N = SINIR * 2, HN = N * N;
  const hucre = (x, z) => [Math.floor(x + SINIR), Math.floor(z + SINIR)];
  const merkez = (ix, iz) => [ix - SINIR + 0.5, iz - SINIR + 0.5];
  const DOLU = [new Uint8Array(HN), new Uint8Array(HN), new Uint8Array(HN)];   // 1 duvar/engel, 2 çit
  const ACIK = [new Int16Array(HN), new Int16Array(HN), new Int16Array(HN)];   // açıklık id+1
  const KOPRU = new Map();   // düğüm → [[düğüm, bedel]] (merdiven uçları)
  const KOPRU_LISTE = [];
  (function izgaraKur() {
    const r = 0.45;
    for (let kat = 0; kat < 3; kat++) {
      for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) {
        const [x, z] = merkez(ix, iz), i = iz * N + ix;
        if ((kat === 1 && !evIcinde(x, z)) || (kat === 2 && !evIcinde(x, z))) { DOLU[kat][i] = 1; continue; }
        const g = { x, z };
        let dolu = 0;
        for (const k of KUTULAR[kat]) {
          const px = Math.max(k.x1, Math.min(x, k.x2)), pz = Math.max(k.z1, Math.min(z, k.z2));
          if ((x - px) ** 2 + (z - pz) ** 2 < r * r) { dolu = k.tur === 'cit' ? Math.max(dolu, 2) : k.tur === 'delik' ? (dolu === 1 ? 1 : 3) : 1; if (dolu === 1) break; }
        }
        if (dolu !== 1) for (const d of DAIRELER[kat]) if (Math.hypot(x - d.x, z - d.z) < d.r + r + 0.1) { dolu = 1; break; }
        for (const m of MERDIVENLER) if ((kat === m.katAlt || kat === m.katUst) && x > m.x1 && x < m.x2 && z > m.z1 && z < m.z2) dolu = 1;
        DOLU[kat][i] = dolu;
        void g;
        for (const a of ACIKLIKLAR) if (a.tur !== 'kapak' && a.kats.includes(kat) && x > a.x1 - 0.5 && x < a.x2 + 0.5 && z > a.z1 - 0.5 && z < a.z2 + 0.5 && !dolu) ACIK[kat][i] = a.id + 1;
      }
    }
    // merdiven köprüleri: alt ucun dışındaki hücre ↔ üst ucun dışındaki hücre
    MERDIVENLER.forEach(m => {
      const yon = Math.sign(m.ust - m.alt);
      const ortaD = m.eks === 'z' ? (m.x1 + m.x2) / 2 : (m.z1 + m.z2) / 2;
      const nokta = (deger, kayma) => (m.eks === 'z' ? [ortaD, deger + kayma] : [deger + kayma, ortaD]);
      const [ax, az] = nokta(m.alt, -yon * 0.6), [bx, bz] = nokta(m.ust, yon * 0.6);
      const [aix, aiz] = hucre(ax, az), [bix, biz] = hucre(bx, bz);
      const a = m.katAlt * HN + aiz * N + aix, b = m.katUst * HN + biz * N + bix;
      const bedel = Math.abs(m.ust - m.alt) + 2;
      (KOPRU.get(a) || KOPRU.set(a, []).get(a)).push([b, bedel, m.id]);
      (KOPRU.get(b) || KOPRU.set(b, []).get(b)).push([a, bedel, m.id]);
      DOLU[m.katAlt][aiz * N + aix] = 0; DOLU[m.katUst][biz * N + bix] = 0;
    });
    // traktör lastiği: zeminden dama tek yönlü köprü
    const [lix, liz] = hucre(LASTIK.x, LASTIK.z), [dix, diz] = hucre(LASTIK.inisX, LASTIK.inisZ);
    const la = liz * N + lix, lb = 2 * HN + diz * N + dix;
    (KOPRU.get(la) || KOPRU.set(la, []).get(la)).push([lb, 3, -1]);
    KOPRU.forEach((l, a) => l.forEach(([b, bedel]) => {
      const ak = (a / HN) | 0, ar = a % HN, bk = (b / HN) | 0, br = b % HN;
      KOPRU_LISTE.push({ ak, ax: ar % N, az: (ar / N) | 0, bk, bx: br % N, bz: (br / N) | 0, b: bedel });
    }));
  })();

  // Basit ikili yığın
  function yigin() {
    const a = [];
    return {
      get n() { return a.length; },
      ekle(d, f) { a.push([d, f]); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p][1] <= a[i][1]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } },
      al() { const s = a[0], son = a.pop(); if (a.length) { a[0] = son; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l][1] < a[m][1]) m = l; if (r < a.length && a[r][1] < a[m][1]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return s[0]; },
    };
  }
  const G_BEDEL = new Float32Array(HN * 3), ONCEKI = new Int32Array(HN * 3), ZIYARET = new Uint32Array(HN * 3), KAPALI = new Uint32Array(HN * 3);
  let ziyaretNo = 0;
  // Yol: [{x,z,kat}] ya da null. opt: { rol, tahta, kapakKapali }
  function yolBul(sx, sz, skat, hx, hz, hkat, opt) {
    const [six, siz] = hucre(sx, sz);
    let [hix, hiz] = hucre(hx, hz);
    if (DOLU[hkat][hiz * N + hix]) {   // hedef hücre duvara yapışık: en yakın boş hücreyi seç
      let en = 9;
      for (let oz = -2; oz <= 2; oz++) for (let ox = -2; ox <= 2; ox++) {
        const nx = hix + ox, nz = hiz + oz, [cx, cz] = merkez(nx, nz), d = Math.hypot(cx - hx, cz - hz);
        if (nx >= 0 && nz >= 0 && nx < N && nz < N && !DOLU[hkat][nz * N + nx] && d < en && isinKes(hx, hz, cx, cz, { kat: hkat, gorus: true }) >= 1) { en = d; hix = nx; hiz = nz; }
      }
      // aynı hücreye yeniden ayarla (hız için tek sefer)
    }
    const bas = skat * HN + siz * N + six, hedef = hkat * HN + hiz * N + hix;
    const ciftci = opt.rol === 'ciftci', tahta = opt.tahta || [];
    ziyaretNo++;
    const Y = yigin();
    // tahmin: başka kattaysak en uygun merdivenden geçerek (merdiven → hedef kat)
    const h = (d) => {
      const kat = (d / HN) | 0, r = d % HN, ix = r % N, iz = (r / N) | 0;
      if (kat === hkat) return Math.hypot(ix - hix, iz - hiz) * 1.3;
      let en = 1e9;
      for (const k of KOPRU_LISTE) if (k.ak === kat) { const v = Math.hypot(ix - k.ax, iz - k.az) + k.b + (k.bk === hkat ? Math.hypot(k.bx - hix, k.bz - hiz) : 12); if (v < en) en = v; }
      return (en < 1e9 ? en : Math.hypot(ix - hix, iz - hiz) + 8) * 1.3;
    };
    G_BEDEL[bas] = 0; ZIYARET[bas] = ziyaretNo; ONCEKI[bas] = -1; Y.ekle(bas, h(bas));
    let bulunan = -1, adimSay = 0, enYakin = bas, enYakinH = h(bas);
    const gecilir = (kat, i) => {
      const dl = DOLU[kat][i];
      if (dl === 1) return -1;
      if (dl === 2) return -1;
      if (dl === 3) return ciftci ? -1 : 0;   // duvar deliği
      const ac = ACIK[kat][i];
      if (ac) {
        const a = ACIKLIKLAR[ac - 1];
        if (ciftci) return a.tur === 'pencere' ? -1 : (a.tur === 'kapi' && tahta[a.id] ? 2 : 0);   // çiftçi kapalı kapıyı açar
        if (a.tur === 'kapi') return tahta[a.id] ? -1 : 0;   // sansar kapalı kapıdan geçemez
        return tahta[a.id] ? 6 * tahta[a.id] : 0;
      }
      return 0;
    };
    while (Y.n && adimSay++ < 160000) {
      const d = Y.al();
      if (KAPALI[d] === ziyaretNo) continue;   // eskimiş kayıt: bu düğüm zaten açıldı
      KAPALI[d] = ziyaretNo;
      if (d === hedef) { bulunan = d; break; }
      const kat = (d / HN) | 0, r = d % HN, ix = r % N, iz = (r / N) | 0, gb = G_BEDEL[d];
      const hd = h(d); if (hd < enYakinH) { enYakinH = hd; enYakin = d; }
      for (let oz = -1; oz <= 1; oz++) for (let ox = -1; ox <= 1; ox++) {
        if (!ox && !oz) continue;
        const nx = ix + ox, nz = iz + oz; if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
        const ni = nz * N + nx, ek = gecilir(kat, ni); if (ek < 0) continue;
        if (ox && oz && (gecilir(kat, iz * N + nx) < 0 || gecilir(kat, nz * N + ix) < 0)) continue;
        const nd = kat * HN + ni, yb = gb + (ox && oz ? 1.414 : 1) + ek;
        if (ZIYARET[nd] === ziyaretNo && G_BEDEL[nd] <= yb) continue;
        ZIYARET[nd] = ziyaretNo; KAPALI[nd] = 0; G_BEDEL[nd] = yb; ONCEKI[nd] = d; Y.ekle(nd, yb + h(nd));
      }
      const kp = KOPRU.get(d);
      if (kp) for (const [nd, bedel, mid] of kp) {
        if (mid >= 0 && MERDIVENLER[mid].tur === 'kapak' && !ciftci && tahta[KAPAK_ID]) continue;
        const yb = gb + bedel;
        if (ZIYARET[nd] === ziyaretNo && G_BEDEL[nd] <= yb) continue;
        ZIYARET[nd] = ziyaretNo; KAPALI[nd] = 0; G_BEDEL[nd] = yb; ONCEKI[nd] = d; Y.ekle(nd, yb + h(nd));
      }
    }
    if (bulunan < 0) { if (enYakin === bas) return null; bulunan = enYakin; }
    const yol = [];
    for (let d = bulunan; d !== -1 && d !== bas; d = ONCEKI[d]) {
      const kat = (d / HN) | 0, r = d % HN, [x, z] = merkez(r % N, (r / N) | 0);
      yol.push({ x, z, kat });
    }
    yol.reverse();
    if (yol.length && bulunan === hedef) { yol[yol.length - 1] = { x: hx, z: hz, kat: hkat }; }
    return yol;
  }

  // ---------- Bot yardımcıları ----------
  // Yolu izle: bir sonraki hedef noktayı ver (kestirme: görüş açıksa ileriye atla)
  function yolIzle(g, yol, opt) {
    if (!yol || !yol.length) return null;
    while (yol.length > 1 && yol[0].kat === g.kat && Math.hypot(yol[0].x - g.x, yol[0].z - g.z) < 0.7) yol.shift();
    let j = 0;
    for (let k = 1; k < Math.min(yol.length, 6); k++) {
      const p = yol[k]; if (p.kat !== g.kat || yol[k - 1].kat !== g.kat) break;
      if (serbestCizgi(g.x, g.z, p.x, p.z, g.kat, g.r, opt)) j = k; else break;
    }
    if (j > 0) yol.splice(0, j);
    return yol[0];
  }
  function serbestCizgi(x1, z1, x2, z2, kat, r, opt) {
    const dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz) || 1, nx = -dz / l * r, nz = dx / l * r;
    const o = { kat, rol: opt.rol, tahta: opt.tahta };
    return isinKes(x1 + nx, z1 + nz, x2 + nx, z2 + nz, o) >= 1 && isinKes(x1 - nx, z1 - nz, x2 - nx, z2 - nz, o) >= 1;
  }

  return {
    KAPAK_ID, KAT_Y, SINIR, EV, YUVA, TAS_DUVAR, guvenli, TAHTA_KAT, VURUS, ZIPLA, ESYALAR, zipla, KAFES, LASTIK, HAZIRLIK_SINIRI, CIFTCI_DOGUS, KARAKTER, SANSARLAR, SILAH, ENVANTER,
    YUMURTA_YAVAS, YAG_YAVAS, TASIRKEN_YAVAS, KUTULAR, DAIRELER, ACIKLIKLAR, MERDIVENLER, MISIR, SEPET_YERLERI, DEKOR,
    evIcinde, misirda, yuvada, yukseklik, merdivenTespit, carpis, yeniGovde, adim, atil, isinKes, yolBul, yolIzle, serbestCizgi, aciklikKapali,
  };
})();
if (typeof module !== 'undefined') module.exports = Dunya;
