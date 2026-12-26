// =============================================================
// Kümes Soygunu - dünya: harita, çarpışma, katlar, merdivenler, yol bulma, karakterler.
// Hem oda sahibinin motoru (motor.js) hem de oyuncu ekranı (oyun.js) bunu kullanır.
// Koordinat: x doğu, z güney. Kuzeyde orman ve sansar yuvası, ortada iki katlı düz damlı taş-ahşap konak.
// Katlar: 0 = zemin, 1 = üst kat, 2 = dam (çatı).
// Ev planı (iki katta da aynı, ezberlemesi kolay): ortada boydan boya hol + merdiven, solda bir büyük oda, sağda bir büyük oda.
// Zeminde: hol, salon (ortasında iki yüzlü şömine), mutfak, kafes odası. Üstte: sofa, yatak odası, dokuma odası.
// =============================================================

const Dunya = (() => {
  const KAT_Y = [0, 3.2, 6.4];
  const SINIR = 52;
  const EV = { x1: -15, z1: 0, x2: 15, z2: 20 };
  const CUMBA = { x1: -2.7, x2: 2.7, z: -1.3 };      // üst katta ön kapının üstünden taşan pencereli köşe
  const YUVA = { x: 0, z: -43, r: 5 };           // sansar yuvası (yumurtalar buraya)
  const HAZIRLIK_SINIRI = -36.2;                     // hazırlıkta sansarlar bunun kuzeyinde (taş duvarın arkasında) bekler
  // Yuvanın önünde taş duvar: sansarlar alçak deliklerden geçer, çiftçi geçemez. Duvarın arkası güvenli bölge.
  const TAS_DUVAR = { z: -35, kalin: 0.8, boy: 5.6, delikler: [[-15, -13], [13, 15]], delikBoy: 1.05 };   // yüksek: sansarlar hazırlıkta çiftçiyi göremez
  // kafes evin içinde, güneydoğudaki odada; kapısı batıda (x1 tarafı)
  const KAFES = { x: 12, z: 16.9, x1: 9.4, z1: 14.2, x2: 14.6, z2: 19.6, kapiX: 8.2, kapiZ: 16.9, ic: { x1: 10, z1: 14.8, x2: 14, z2: 19 }, yerler: [[10.9, 15.8], [13.1, 15.8], [10.9, 18], [13.1, 18]] };
  const CIFTCI_DOGUS = [-0.2, 3.6];
  // traktör lastikleri: sansar brandaya hoplar, branda yay gibi çöker ve onu dama fırlatır
  // y: brandanın yüksekliği · cok/fir: çökme ve fırlatma süresi · derin: ne kadar çöktüğü · tepe: uçuşun en yüksek yeri · yakin: koşan sansar buradan hoplar
  const LASTIK = { x: 9, z: 25.5, r: 1.15, inisX: 9, inisZ: 16.4, y: 0.85, cok: 0.15, fir: 0.06, derin: 0.38, tepe: 8.6, yakin: 2.0 };
  const KULUBE = { x: -18.6, z: -2, yx: -18.3, yz: -3.62, yaw: -0.35 };      // Karabaş'ın kulübesi (kapısı bahçeye bakar) ve önünde uyuduğu yer
  const SINSI = 0.5;                                // sinsi yürüyüş hızı (Shift): köpek duymaz

  // ---------- Karakterler ----------
  const KARAKTER = {
    ciftci: { ad: 'Çiftçi', em: '👨‍🌾', hiz: 5.8, r: 0.5 },
    tombik: { ad: 'Tombik', em: '💪', hiz: 4.6, r: 0.6, cd: 9, yet: 'Göbek Atağı', yetEm: '💥', acik: 'İri, yavaş ama güçlü. Göbek Atağı ile ileri atılır: çiftçiyi devirir, tahtaları kırar. Tahtayı çabuk söker, iki vuruşta bayılır, çiftçinin elinden kolay kurtulur.' },
    heybeli: { ad: 'Heybeli', em: '🎒', hiz: 5.1, r: 0.45, kap: 2, cd: 4, yet: 'Yumurta Fırlat', yetEm: '🥚', acik: 'Sırtındaki heybeyle aynı anda 2 yumurta taşır. Yumurta Fırlat ile bir yumurtayı ileri atar: arkadaşına ya da doğrudan yuvaya!' },
    fisekci: { ad: 'Fişekçi', em: '🎆', hiz: 5.1, r: 0.45, cd: 10, hak: 2, yet: 'Havai Fişek', yetEm: '🎆', acik: 'Art arda 2 havai fişek atar (sonra 10 sn dolar): çiftçiyi sersemletir, elindeki sansarı düşürtür, çakılı tahtaları patlatır.' },
    golge: { ad: 'Gölge', em: '🌑', hiz: 5.2, r: 0.45, cd: 16, sure: 6, yet: 'Gölgelen', yetEm: '🌑', acik: '6 saniye görünmez olur. Çiftçi onu ancak dibindeyken görür.' },
    kazmaci: { ad: 'Kazmacı', em: '⛏️', hiz: 5.0, r: 0.45, cd: 7, yet: 'Tünel Kaz', yetEm: '⛏️', acik: 'Yere tünel ağzı kazar (en çok 2). İki ağız arasından bütün sansarlar E ile geçer. Çiftçi ağzı E ile kapatabilir.' },
    simsek: { ad: 'Şimşek', em: '⚡', hiz: 5.9, r: 0.42, cd: 4, yet: 'Sıçra', yetEm: '⚡', acik: 'En hızlı sansar. Sıçra ile ileri fırlar, çitlerin üstünden atlar.' },
  };
  const SANSARLAR = ['tombik', 'heybeli', 'fisekci', 'golge', 'kazmaci', 'simsek'];
  const YUMURTA_YAVAS = 0.7, YAG_YAVAS = 0.45, TASIRKEN_YAVAS = 0.66;
  const SILAH = { menzil: 16, bekle: 0.45, sarjor: 2, dolum: 2.6, sersem: 5, genis: 0.35 };
  const ENVANTER = { tahta: 9, kapan: 4, yag: 4, ip: 3 };
  const TAHTA_KAT = 3, VURUS = 12;   // her açıklığa 3 tahta çakılır; sansar her tahtayı 12 vuruşta söker (Tombik 2 vurur)
  const ZIPLA = { hiz: 5.4, yer: 15, cit: 6.4 };   // sansar zıplaması (~1 m) · cit: önünde çit varken daha güçlü (~1,35 m)
  LASTIK.v0 = Math.sqrt(2 * ZIPLA.yer * (LASTIK.tepe - LASTIK.y));                                    // brandadan çıkış hızı
  LASTIK.uc = LASTIK.v0 / ZIPLA.yer + Math.sqrt(2 * (LASTIK.tepe - 6.4) / ZIPLA.yer);                  // brandadan dama uçuş süresi
  const AGIR = { tombik: 1.25, ciftci: 1.5 };                                                          // ağır olan brandayı daha çok çökertir

  // ---------- Harita parçaları ----------
  const KUTULAR = [[], [], []];      // kat → [{x1,z1,x2,z2,tur}]
  const DAIRELER = [[], [], []];     // kat → [{x,z,r,tur}]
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
  // tur: 'kapi' (sadece çiftçi açar), 'pencere' (çiftçi geçmez), 'kapak' (dam kapağı)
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

  // ===== Ev (30 x 20 m, iki kat): ortada hol, solda ve sağda büyük odalar =====
  const T = 0.4, IC = 0.3;
  // pencere/kapı: hangi dış duvarda, duvar boyunca [a, b] aralığı
  function disAcik(ad, tur, kenar, a, b) {
    const m = (a + b) / 2;
    if (kenar === 'on') aciklik(ad, tur, [0], a, -0.2, b, 0.2, [m, 1.4], [m, -1.4]);
    else if (kenar === 'arka') aciklik(ad, tur, [0], a, EV.z2 - 0.2, b, EV.z2 + 0.2, [m, EV.z2 - 1.4], [m, EV.z2 + 1.4]);
    else if (kenar === 'bati') aciklik(ad, tur, [0], EV.x1 - 0.2, a, EV.x1 + 0.2, b, [EV.x1 + 1.4, m], [EV.x1 - 1.4, m]);
    else aciklik(ad, tur, [0], EV.x2 - 0.2, a, EV.x2 + 0.2, b, [EV.x2 - 1.4, m], [EV.x2 + 1.4, m]);
  }
  const ON = [[-12.4, -10.6], [-8, -6.2], [-1.4, 1.4], [6.2, 8], [10.6, 12.4]];
  const ARKA = [[-10.6, -8.8], [-1.4, 1.4], [5.4, 7.2]];
  const BATI = [[4.6, 6.4], [14.2, 16]], DOGU = [[4, 5.8], [11.2, 13]];
  const KAPILAR = { on: ON[2], arka: ARKA[1] };
  // iç duvar geçitleri (kapısız, geniş, kemerli): [eksen, sabit, a, b, kat]
  const G1 = [2.6, 5.8], G2 = [13.8, 17], G3 = [6, 9.2];
  const GECIT = [['x', -4, ...G1, 0], ['x', -4, ...G2, 0], ['x', 4, ...G1, 0], ['x', 4, ...G2, 0], ['z', 10, ...G3, 0], ['x', -4, ...G1, 1], ['x', -4, ...G2, 1], ['x', 4, ...G1, 1], ['x', 4, ...G2, 1]];
  // Zemin kat dış duvarları
  duvar(EV.x1, 0, EV.x2, 0, 0, T, ON); duvar(EV.x1, EV.z2, EV.x2, EV.z2, 0, T, ARKA);
  duvar(EV.x1, 0, EV.x1, EV.z2, 0, T, BATI); duvar(EV.x2, 0, EV.x2, EV.z2, 0, T, DOGU);
  disAcik('Salonun ön penceresi (sol)', 'pencere', 'on', ...ON[0]); disAcik('Salonun ön penceresi (sağ)', 'pencere', 'on', ...ON[1]);
  disAcik('Ön kapı', 'kapi', 'on', ...ON[2]); disAcik('Mutfağın ön penceresi (sol)', 'pencere', 'on', ...ON[3]); disAcik('Mutfağın ön penceresi (sağ)', 'pencere', 'on', ...ON[4]);
  disAcik('Salonun arka penceresi', 'pencere', 'arka', ...ARKA[0]); disAcik('Arka kapı', 'kapi', 'arka', ...ARKA[1]); disAcik('Kafes odasının arka penceresi', 'pencere', 'arka', ...ARKA[2]);
  disAcik('Koltukların penceresi', 'pencere', 'bati', ...BATI[0]); disAcik('Şark köşesinin penceresi', 'pencere', 'bati', ...BATI[1]);
  disAcik('Mutfağın yan penceresi', 'pencere', 'dogu', ...DOGU[0]); disAcik('Kafes odasının yan penceresi', 'pencere', 'dogu', ...DOGU[1]);
  // İç duvarlar: iki katta da holün iki yanı; zeminde sağ taraf mutfak ve kafes odası diye ikiye ayrılır
  [0, 1].forEach(kat => { duvar(-4, 0, -4, EV.z2, kat, IC, [G1, G2]); duvar(4, 0, 4, EV.z2, kat, IC, [G1, G2]); });
  duvar(4, 10, EV.x2, 10, 0, IC, [G3]);
  // Üst katın dış duvarları (önde cumba dışarı taşar)
  duvar(EV.x1, 0, EV.x2, 0, 1, T, [[CUMBA.x1, CUMBA.x2]]); duvar(EV.x1, EV.z2, EV.x2, EV.z2, 1, T); duvar(EV.x1, 0, EV.x1, EV.z2, 1, T); duvar(EV.x2, 0, EV.x2, EV.z2, 1, T);
  duvar(CUMBA.x1, CUMBA.z, CUMBA.x2, CUMBA.z, 1, 0.2); duvar(CUMBA.x1, CUMBA.z, CUMBA.x1, 0, 1, 0.2); duvar(CUMBA.x2, CUMBA.z, CUMBA.x2, 0, 1, 0.2);
  // Merdivenler
  merdiven('İç merdiven', 'ic', 1.5, 6.6, 3.6, 12.8, 'z', 6.6, 12.8, 0, 1);
  const KAPAK_M = merdiven('Dam kapağı', 'kapak', -3.6, 9.6, -1.8, 12.8, 'z', 12.8, 9.6, 1, 2);
  const DIS_M = merdiven('Dam merdiveni', 'dis', 15, 8, 19, 10, 'x', 19, 15, 0, 2);
  const AGAC_M = merdiven('Ceviz ağacı', 'agac', -19, 9, -15, 11, 'x', -19, -15, 0, 2);
  const CEVIZ = { x: -20.1, z: 12.4, r: 0.6 };
  aciklik('Dam kapağı', 'kapak', [1, 2], KAPAK_M.x1, KAPAK_M.z1, KAPAK_M.x2, KAPAK_M.z2, [-2.7, 13.9], [-2.7, 8.5]);
  const KAPAK_ID = ACIKLIKLAR.length - 1;
  ACIKLIKLAR.forEach(a => { a.icKat = a.tur === 'kapak' ? 1 : 0; });
  // Dam: korkuluk (doğuda merdiven, batıda ağaç dalı için boşluk)
  duvar(EV.x1, 0, EV.x2, 0, 2, 0.3, [], 'parapet'); duvar(EV.x1, EV.z2, EV.x2, EV.z2, 2, 0.3, [], 'parapet');
  duvar(EV.x1, 0, EV.x1, EV.z2, 2, 0.3, [[AGAC_M.z1, AGAC_M.z2]], 'parapet'); duvar(EV.x2, 0, EV.x2, EV.z2, 2, 0.3, [[DIS_M.z1, DIS_M.z2]], 'parapet');

  // ===== Kafes (evin içinde, doğudaki kafes odasının köşesinde) =====
  kutu(KAFES.x1, KAFES.z1 - 0.1, KAFES.x2, KAFES.z1 + 0.1, 0, 'kafes'); kutu(KAFES.x1, KAFES.z2 - 0.1, KAFES.x2, KAFES.z2 + 0.1, 0, 'kafes');
  kutu(KAFES.x2 - 0.1, KAFES.z1, KAFES.x2 + 0.1, KAFES.z2, 0, 'kafes');
  kutu(KAFES.x1 - 0.1, KAFES.z1, KAFES.x1 + 0.1, KAFES.kapiZ - 1, 0, 'kafes'); kutu(KAFES.x1 - 0.1, KAFES.kapiZ + 1, KAFES.x1 + 0.1, KAFES.z2, 0, 'kafes');
  kutu(KAFES.x1 - 0.1, KAFES.kapiZ - 1, KAFES.x1 + 0.1, KAFES.kapiZ + 1, 0, 'kafesKapi');

  // ===== Eşyalar (hepsi katı). Alçakların (h ≤ 1.05) üstüne sansarlar zıplayıp çıkabilir; alçaklar mermiyi ve görüşü kesmez =====
  // yon: eşyanın önü nereye bakar ('k','g','d','b': kuzey, güney, doğu, batı) ya da açı (radyan, 0 = güney)
  const ESYALAR = [];
  function esya(tip, x1, z1, x2, z2, kat, h, yon = 'g') { const k = kutu(x1, z1, x2, z2, kat, h > 1.2 ? 'esyaY' : 'esya', { tip, h, yon }); ESYALAR.push(k); }
  function esyaD(tip, x, z, r, kat, h, yon = 0) { const d = daire(x, z, r, kat, h > 1.2 ? 'esyaY' : 'esya', { tip, h, yon }); ESYALAR.push(d); }
  const DIREKLER = [[-9.3, 4.6, 0], [-9.3, 16.4, 0], [9.5, 3.4, 0], [-9.3, 5.6, 1], [-9.3, 15, 1], [9.5, 6.8, 1], [9.5, 14.2, 1]];      // tavanı taşıyan ahşap direkler
  DIREKLER.forEach(([x, z, kat]) => daire(x, z, 0.17, kat, 'direk'));
  // -- zemin, salon: ortada iki yüzlü taş şömine; önünde oturma takımı, arkasında yemek masası, köşede şark köşesi --
  esya('somine', -10.6, 9.2, -8, 10.8, 0, 3.1, 'k');
  esya('kanepe', -10.7, 5.1, -7.9, 6.1, 0, 0.85, 'g'); esya('sehpa', -10, 7.2, -8.6, 7.95, 0, 0.42); esya('koltuk', -12.8, 6.8, -11.7, 7.9, 0, 0.9, 'd'); esya('koltuk', -6.9, 6.8, -5.8, 7.9, 0, 0.9, 'b');
  esya('tvdolap', -14.75, 8.2, -14.2, 10, 0, 0.75, 'd'); esya('kitaplik', -10.35, 0.25, -8.25, 0.7, 0, 2.1, 'g'); esya('saat', -14.65, 0.25, -14.05, 0.7, 0, 2.2, 'g'); esyaD('saksi', -13.3, 0.75, 0.32, 0, 1.5);
  esya('sandik', -6, 0.3, -4.5, 0.95, 0, 0.55, 'g'); esya('gramofon', -4.85, 7, -4.2, 8.2, 0, 0.8, 'b'); esya('bufe', -4.85, 10.3, -4.2, 12.5, 0, 2, 'b'); esyaD('odunSepet', -7.45, 10.35, 0.32, 0, 0.5);
  esya('masa', -10.9, 12.9, -7.7, 14.2, 0, 0.77, 'k'); [[-10.1, 12.6, 0], [-8.5, 12.6, 0], [-10.1, 14.5, Math.PI], [-8.5, 14.5, Math.PI], [-11.3, 13.55, Math.PI / 2], [-7.3, 13.55, -Math.PI / 2]].forEach(([x, z, a]) => esyaD('sandalye', x, z, 0.23, 0, 0.46, a));
  esya('sedir', -14.75, 18.95, -11.3, 19.75, 0, 0.45, 'k'); esya('sedir', -14.75, 16.7, -13.95, 18.9, 0, 0.45, 'd'); esyaD('sini', -12.5, 17.5, 0.55, 0, 0.34); esya('sandik', -14.7, 11.4, -14.1, 12.9, 0, 0.55, 'd');
  esya('dikis', -8.2, 19.1, -6.9, 19.75, 0, 0.8, 'k'); esyaD('saksi', -4.8, 19.15, 0.34, 0, 1.5);
  esya('piyano', -14.75, 2.25, -14.15, 3.85, 0, 1.2, 'd'); esyaD('tabure', -13.75, 3.05, 0.2, 0, 0.5); esyaD('lambader', -11.15, 5.2, 0.2, 0, 1.65); esyaD('tavla', -6.75, 3.15, 0.42, 0, 0.72); esyaD('sandalye', -6.75, 2.45, 0.23, 0, 0.46, 0); esyaD('sandalye', -6.75, 3.85, 0.23, 0, 0.46, Math.PI);
  esya('vitrin', -4.85, 17.35, -4.2, 18.65, 0, 1.9, 'b'); esyaD('mangal', -7.35, 17.25, 0.4, 0, 0.5);
  // -- zemin, hol --
  esya('vestiyer', 1.9, 0.25, 3.6, 0.7, 0, 1.9, 'g'); esya('ayakkabilik', -3.6, 0.25, -2, 0.62, 0, 0.5, 'g'); esya('konsol', -3.8, 7.2, -3.35, 8.8, 0, 0.8, 'd'); esya('bisiklet', -3.8, 9.8, -3.3, 11.6, 0, 1.05, 'd');
  esya('odunluk', -3.8, 17.6, -3.1, 19.5, 0, 1, 'd'); esya('camasirMak', 3, 17.5, 3.8, 18.4, 0, 0.88, 'b'); esyaD('sepetC', 3.35, 19.1, 0.33, 0, 0.55);
  esyaD('yuvarlak', -0.2, 15.4, 0.62, 0, 0.76); esya('bank', -3.8, 0.95, -3.35, 2.25, 0, 0.46, 'd'); esyaD('gugum', -2.45, 19.35, 0.21, 0, 0.62); esyaD('gugum', -1.95, 19.5, 0.18, 0, 0.5);
  // -- zemin, mutfak --
  esya('tezgah', 9.5, 9.05, 10.45, 9.8, 0, 0.92, 'k'); esya('firin', 10.45, 9.05, 11.35, 9.8, 0, 0.92, 'k'); esya('tezgah', 11.35, 9.05, 14, 9.8, 0, 0.92, 'k'); esya('tezgah', 14, 6.5, 14.8, 9.8, 0, 0.92, 'b');
  esya('buzdolabi', 13.95, 1.7, 14.8, 2.6, 0, 1.85, 'b'); esya('ada', 10.1, 5.1, 12.7, 6.2, 0, 0.92, 'k'); esyaD('tabure', 10.7, 4.7, 0.2, 0, 0.62); esyaD('tabure', 12, 4.7, 0.2, 0, 0.62); esya('kuzine', 8.5, 0.3, 10.1, 1.1, 0, 0.88, 'g');
  esya('raf', 4.2, 0.3, 4.75, 2.3, 0, 2.1, 'd'); esyaD('cuval', 5.4, 0.75, 0.38, 0, 0.7); esyaD('cuval', 5.35, 1.6, 0.34, 0, 0.62); esya('teldolap', 4.2, 6.2, 4.75, 7.4, 0, 1.7, 'd'); esyaD('varil', 4.65, 8.05, 0.38, 0, 0.92); esyaD('kup', 4.7, 9.1, 0.4, 0, 0.95);
  esyaD('kup', 13.35, 0.72, 0.38, 0, 0.95); esyaD('kup', 14.25, 0.75, 0.4, 0, 1.05);
  esya('masaM', 6.5, 5.35, 8.3, 6.25, 0, 0.76, 'k'); esya('sira', 6.6, 4.85, 8.2, 5.15, 0, 0.45, 'g'); esya('sira', 6.6, 6.45, 8.2, 6.75, 0, 0.45, 'g');
  // -- zemin, kafes odası --
  esya('tezgahM', 4.2, 10.4, 5.05, 13.2, 0, 0.92, 'd'); esya('balya', 10.2, 10.25, 12.6, 11.45, 0, 0.9); esya('raf', 4.2, 17.4, 4.75, 19.3, 0, 2.1, 'd'); esyaD('varil', 8, 19.25, 0.4, 0, 0.95); esyaD('cuval', 8.8, 13.75, 0.36, 0, 0.7); esya('elArabasi', 6.0, 12.35, 7.4, 13.05, 0, 0.62, 'g');
  // -- üst kat, sofa (orta) --
  esya('sedir', -2.5, -1.2, 2.5, -0.65, 1, 0.45, 'g'); esyaD('yuvarlak', -2.95, 1.15, 0.5, 1, 0.72); esya('koltuk', 2.45, 0.5, 3.55, 1.6, 1, 0.9, 'g'); esya('kitaplik', -3.8, 6.2, -3.35, 8.6, 1, 2.1, 'd');
  esya('sifonyer', -3.7, 19.2, -2.1, 19.75, 1, 0.95, 'k'); esya('sandik', 1.8, 19.1, 3.5, 19.75, 1, 0.55, 'k'); esyaD('saksi', 0, 19.2, 0.34, 1, 1.5);
  esya('kanepe', -1.35, 14.35, 1.35, 15.3, 1, 0.85, 'g'); esya('sehpa', -0.7, 16.1, 0.7, 16.8, 1, 0.42); esyaD('puf', -1.25, 16.45, 0.23, 1, 0.42); esyaD('puf', 1.25, 16.45, 0.23, 1, 0.42);
  // -- üst kat, yatak odası (sol): kuzeyde büyük yatak, ortada soba, güneyde çocuk köşesi --
  esya('yatak', -14.75, 3.9, -12.35, 6, 1, 0.58, 'd'); esya('komodin', -14.75, 3.1, -14.2, 3.7, 1, 0.58, 'd'); esya('komodin', -14.75, 6.2, -14.2, 6.8, 1, 0.58, 'd'); esya('dolap', -14.75, 0.25, -12.5, 0.9, 1, 2.2, 'g');
  esya('tuvalet', -10.1, 0.25, -8.7, 0.8, 1, 0.78, 'g'); esyaD('puf', -9.4, 1.4, 0.23, 1, 0.42); esya('besik', -11.3, 3, -10.3, 4.2, 1, 0.8, 'g'); esya('paravan', -12.6, 7.9, -10.4, 8.1, 1, 1.7, 'g');
  esyaD('soba', -9.3, 10.2, 0.42, 1, 1.25); esya('koltuk', -12.3, 9.7, -11.2, 10.8, 1, 0.9, 'd'); esya('koltuk', -7.4, 9.7, -6.3, 10.8, 1, 0.9, 'b'); esya('dolap', -4.85, 8.6, -4.2, 11.2, 1, 2.1, 'b');
  esya('yatakT', -14.75, 12.4, -12.75, 13.4, 1, 0.5, 'd'); esya('yatakT', -14.75, 17.6, -12.75, 18.6, 1, 0.5, 'd'); esya('oyuncakS', -14.7, 14.8, -14.1, 16, 1, 0.5, 'd'); esya('calisma', -10.7, 19.1, -9, 19.75, 1, 0.76, 'k'); esyaD('sandalye', -9.85, 18.75, 0.23, 1, 0.46, 0);
  esyaD('sallananAt', -7.3, 17.6, 0.42, 1, 0.75, 0.7); esya('sandik', -6, 19.1, -4.5, 19.75, 1, 0.55, 'k');
  esya('elbiseAski', -7.5, 2.4, -5.9, 2.9, 1, 1.7, 'g'); esyaD('cadir', -7.2, 14.4, 0.78, 1, 1.65); esya('bavul', -7.9, 0.25, -7.1, 0.8, 1, 0.62, 'g');
  // -- üst kat, dokuma ve sandık odası (sağ) --
  esya('dokuma', 11, 2.6, 13.8, 5, 1, 1.7, 'b'); esyaD('yunSepet', 10.55, 3.9, 0.34, 1, 0.5); esyaD('yunSepet', 10, 5.4, 0.3, 1, 0.45); esya('cikrik', 7.6, 0.8, 8.7, 1.5, 1, 1, 'g'); esya('raf', 4.2, 0.25, 6.1, 0.75, 1, 2.1, 'g');
  esya('dolap', 12.5, 0.25, 14.75, 0.95, 1, 2.1, 'g'); esya('yukluk', 14, 7.2, 14.8, 9.8, 1, 1.7, 'b'); esya('masaT', 7, 9.2, 9.3, 10.4, 1, 0.78, 'k'); esyaD('sandalye', 8.1, 8.9, 0.23, 1, 0.46, 0); esya('raf', 4.2, 7.6, 4.75, 9.8, 1, 2.1, 'd');
  esyaD('cuval', 14.25, 12, 0.42, 1, 0.75); esyaD('cuval', 13.4, 12.4, 0.4, 1, 0.75); esyaD('cuval', 14.25, 12.9, 0.4, 1, 0.7); esya('kasa', 12.8, 18, 14.7, 19.7, 1, 1, 'k'); esya('kasa', 11.1, 18.8, 12.6, 19.7, 1, 0.62, 'k');
  esya('elmaKasa', 7, 18.9, 8.6, 19.7, 1, 0.5, 'k'); esya('sandik', 4.25, 18.1, 4.9, 19.6, 1, 0.6, 'd'); esya('sandik', 14.1, 14.6, 14.75, 16.2, 1, 0.6, 'b');
  esya('kumasRaf', 6.3, 12.6, 8.2, 13.4, 1, 1.2, 'k'); esyaD('manken', 10.35, 10.6, 0.24, 1, 1.55); esya('rulo', 10.3, 16.4, 12.3, 17.1, 1, 0.5, 'k');
  // -- dam --
  daire(-9.3, 10, 0.85, 2, 'baca', { h: 1.9 }); daire(9.3, 1.5, 0.45, 2, 'baca', { h: 1.7 }); esya('gunesIsi', 6.2, 3.2, 8.8, 5, 2, 1.5, 'g'); esya('kasa', -13.6, 2, -12.4, 2.9, 2, 0.6, 'g'); daire(4.4, 14.4, 0.12, 2, 'direk'); daire(12.4, 14.4, 0.12, 2, 'direk');

  // ===== Bahçe =====
  daire(-2.6, -1.75, 0.16, 0, 'direk'); daire(2.6, -1.75, 0.16, 0, 'direk');      // cumbayı taşıyan ön direkler
  kutu(-41, 27, -30, 36, 0, 'ahir');                 // ahır
  kutu(23.4, 24, 26, 28.6, 0, 'traktor');            // traktör
  kutu(-14.4, 21.9, -11.4, 23.1, 0, 'odun', { h: 1.05 });   // odun yığını
  kutu(KULUBE.x - 0.85, KULUBE.z - 0.9, KULUBE.x + 0.85, KULUBE.z + 0.9, 0, 'kulube', { h: 1.02 });         // Karabaş'ın kulübesi
  daire(-9, 30, 1.15, 0, 'kuyu');
  kutu(8.4, -9.4, 11.8, -7.6, 0, 'kagni', { h: 0.95 });       // öküz arabası (kağnı): üstüne zıplanır
  kutu(3.4, -1.05, 5.4, -0.45, 0, 'bank', { h: 0.46 });       // ön duvarın dibindeki tahta sıra
  // saman balyaları: üstüne zıplanır, arkasına saklanılır
  [[-19.5, -8, 1.5], [19.5, -7, 1.5], [-6, -25, 1.4], [7, -27, 1.4], [-30, 14, 1.4], [35, -12, 1.4], [-38, 46, 1.4], [33, 17, 1.4], [19, 21.5, 1.4]].forEach(([x, z, r]) => daire(x, z, r * 0.8, 0, 'saman', { h: 0.95 }));
  [[-19, -42], [20, -43], [-42, -26], [42, -25], [42, 12], [-43, 6], [40, 45], [27, 47], [-22, 46], [-47, 47], [-4, 47], [13, 45], [-36, -45], [36, -45], [38, -2], [-27, 24]].forEach(([x, z]) => daire(x, z, 0.55, 0, 'agac'));
  daire(CEVIZ.x, CEVIZ.z, CEVIZ.r, 0, 'ceviz');              // ceviz ağacının gövdesi (dalı dama uzanır)
  daire(-5.2, -4.6, 0.2, 0, 'direk');               // bahçe feneri
  [[-34, 2], [-34, 4.4], [-34, 6.8], [-34, 9.2]].forEach(([x, z]) => kutu(x - 0.35, z - 0.35, x + 0.35, z + 0.35, 0, 'kovan', { h: 0.95 }));      // arı kovanları
  const BOSTAN = { x1: 21, z1: 1, x2: 29, z2: 12 };           // sebze bahçesi (görüntü): domates, kabak, ayçiçeği
  kutu(YUVA.x - 2.5, YUVA.z - 5.05, YUVA.x + 2.5, YUVA.z - 2.15, 0, 'kutuk');   // yuvanın kovuk kütüğü
  duvar(-48, -10, -14, -10, 0, 0.3, [], 'cit'); duvar(14, -10, 48, -10, 0, 0.3, [], 'cit');
  duvar(-26, 0, -26, 12, 0, 0.3, [], 'cit'); duvar(31, -3, 31, 12, 0, 0.3, [], 'cit');
  // taş duvar ve delikleri (delik: sadece çiftçiyi durdurur)
  duvar(-SINIR, TAS_DUVAR.z, SINIR, TAS_DUVAR.z, 0, TAS_DUVAR.kalin, TAS_DUVAR.delikler, 'tas');
  TAS_DUVAR.delikler.forEach(([a, b]) => kutu(a, TAS_DUVAR.z - TAS_DUVAR.kalin / 2, b, TAS_DUVAR.z + TAS_DUVAR.kalin / 2, 0, 'delik'));
  const MISIR = [{ x1: -34, z1: -31, x2: -12, z2: -15 }, { x1: 12, z1: -31, x2: 34, z2: -15 }];
  // dünyanın kenarı
  kutu(-SINIR - 2, -SINIR - 2, SINIR + 2, -SINIR, 0, 'sinir'); kutu(-SINIR - 2, SINIR, SINIR + 2, SINIR + 2, 0, 'sinir');
  kutu(-SINIR - 2, -SINIR, -SINIR, SINIR, 0, 'sinir'); kutu(SINIR, -SINIR, SINIR + 2, SINIR, 0, 'sinir');

  // ---------- Yumurta sepeti yerleri (her maçta 6'sı rastgele) ----------
  // köşelerde, eşyaların yanında/arkasında: yumurta ortada durmaz, aranır
  const SEPET_YERLERI = [
    [-14.2, 1.6, 0], [-7.4, 1.1, 0], [-13.7, 7.5, 0], [-13.4, 10.7, 0], [-5.4, 9.1, 0], [-5.4, 12.9, 0], [-12.9, 14.6, 0], [-5.9, 18.7, 0], [-11, 17.6, 0], [-9.3, 11.6, 0],
    [2.6, 1.4, 0], [-2.8, 1.3, 0], [-2.7, 12.4, 0], [2.4, 13.5, 0], [2.3, 19.1, 0],
    [6.1, 1.2, 0], [13.3, 3.2, 0], [8.8, 8.9, 0], [13.3, 8.3, 0], [5.6, 7.9, 0], [11.5, 7.2, 0],
    [5.8, 11, 0], [13.6, 11, 0], [5.6, 18.9, 0], [8.6, 12.6, 0],
    [-2.9, 2.3, 1], [2.9, 5.6, 1], [-1.2, 18.9, 1],
    [-13.6, 7.6, 1], [-12.6, 1.4, 1], [-5.8, 1, 1], [-11.5, 8.8, 1], [-5.5, 12, 1], [-13.4, 14.4, 1], [-11.6, 18.9, 1], [-7.6, 19.1, 1],
    [9.4, 1.4, 1], [14.1, 6.2, 1], [13.2, 8.6, 1], [5.6, 11, 1], [12.6, 13.6, 1], [12, 17.8, 1], [9.6, 19.1, 1], [5.7, 18.9, 1]];

  // ---------- Evin görüntü ölçüleri (ev.js çizer, araclar/isik-pisir.js ışığını hesaplar) ----------
  // zemin pencereleri (alt kanat kalkık), kapı boyu, üst kat pencerelerinin boyu ve yerleri
  const OLCU = { pen: { y1: 0.45, orta: 1.32, y2: 2.12 }, kapi: 2.42, up: { y1: 4.02, y2: 5.62 }, kemer: { bas: 1.72, tepe: 2.50 },
    ust: { on: [[-12.35, -10.65], [-7.95, -6.25], [6.25, 7.95], [10.65, 12.35]], arka: [[-10.7, -9], [-6.2, -4.7], [-1.3, 1.3], [6.4, 8], [11, 12.6]], dogu: [[3, 4.6], [14.6, 16.2]], bati: [[1.2, 2.6], [7.1, 8.6], [14.7, 16.1]] } };
  // lambalar: [x, y, z, güç, kat, tür]  tür: 'gaz' asılı gaz lambası, 'emaye' sarkıt, 'avize' tekerlek avize, 'ates' ocak/soba ateşi, 'dis' dışarıdaki fener
  const LAMBALAR = [
    [-0.6, 2.18, 2.8, 1.05, 0, 'gaz'], [-1.4, 2.18, 9.2, 0.95, 0, 'gaz'], [0, 2.18, 16.0, 1.05, 0, 'gaz'],
    [-9.3, 1.98, 13.55, 1.5, 0, 'avize'], [-11.9, 2.15, 4.9, 0.9, 0, 'gaz'], [-6.3, 2.15, 6.2, 0.8, 0, 'gaz'], [-12.6, 2.15, 17.5, 0.95, 0, 'gaz'], [-9.3, 0.55, 9.05, 1.15, 0, 'ates'], [-9.3, 0.55, 10.95, 1.15, 0, 'ates'],
    [10.75, 1.92, 5.65, 0.8, 0, 'emaye'], [12.1, 1.92, 5.65, 0.8, 0, 'emaye'], [6.4, 2.15, 4.2, 0.95, 0, 'gaz'], [12.6, 2.2, 8.6, 0.55, 0, 'emaye'],
    [6.8, 2.12, 12.4, 0.9, 0, 'gaz'], [7.0, 2.12, 17.2, 0.85, 0, 'gaz'], [12.4, 2.5, 13.0, 0.8, 0, 'gaz'],
    [0, 5.28, 3.4, 1.15, 1, 'gaz'], [0.1, 5.28, 15.6, 1.05, 1, 'gaz'],
    [-11.8, 5.28, 4.9, 1.0, 1, 'gaz'], [-9.3, 5.28, 12.4, 0.95, 1, 'gaz'], [-11.6, 5.28, 16.6, 0.9, 1, 'gaz'], [-9.3, 3.75, 9.75, 0.45, 1, 'ates'],
    [9.5, 5.28, 3.4, 1.05, 1, 'gaz'], [8.15, 5.12, 9.8, 1.1, 1, 'avize'], [10.2, 5.28, 16.8, 0.95, 1, 'gaz'],
    [1.75, 2.18, -0.52, 1.1, 0, 'dis'], [-1.75, 2.18, 20.6, 0.9, 0, 'dis'], [-5.2, 2.55, -4.6, 1.6, 0, 'dis'],
    // bahce.js çizer: taş duvardaki geçitlerin iki yüzünde ('duvar') ve yuvadaki meşenin kovuğunda ('mese')
    [-14, 2.72, -34.02, 1.7, 0, 'dis', 'duvar'], [14, 2.72, -34.02, 1.7, 0, 'dis', 'duvar'], [-14, 2.55, -35.98, 1.4, 0, 'dis', 'duvar'], [14, 2.55, -35.98, 1.4, 0, 'dis', 'duvar'], [0.1, 1.12, -45.7, 1.7, 0, 'dis', 'mese']];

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
    const md = merdivenTespit(x, z, kat), y = md ? KAT_Y[md.m.katAlt] + (KAT_Y[md.m.katUst] - KAT_Y[md.m.katAlt]) * md.t : KAT_Y[kat] || 0;
    return kat === 0 || md && md.m.katAlt === 0 ? Math.max(y, tumsek(x, z)) : y;
  }

  // ---------- Katı haritası: çizilen her eşyanın gerçek biçimi (kati-veri.js; araclar/kati-pisir.js oyunun kendi modellerinden çıkarır) ----------
  // Evde 5 cm'lik, bahçede 10 cm'lik kareler. Kare = tepe (cm; 127: gövdeden yüksek) | altındaki boşluk (5 cm'lik adım) << 7
  // Üstünden yürünen tümsekler engel değil, zeminin kendisidir: yuvanın samanı, ceviz ağacının kökü (xs: rampa buradan sonra başlar)
  const TUMSEKLER = [{ ad: 'yuva', x1: YUVA.x - 2.3, z1: YUVA.z - 2.3, x2: YUVA.x + 2.3, z2: YUVA.z + 2.3, r: 2.15 }, { ad: 'kok', x1: -20.4, z1: 9.1, x2: -18.6, z2: 11.75, xs: -19.05 }];
  const KATLI = [[], [], []];
  (function haritaKur() {
    let L = typeof KatiVeri !== 'undefined' ? KatiVeri : null; if (!L && typeof require === 'function') try { L = require('./kati-veri.js'); } catch (e) { }
    if (L) for (const b of L) { const m = atob(b.v), V = new Uint16Array(b.nx * b.nz); let k = 0, i = 0; while (i < m.length) { let n = 0, s = 0, c; do { c = m.charCodeAt(i++); n |= (c & 127) << s; s += 7; } while (c & 128); const v = m.charCodeAt(i) | m.charCodeAt(i + 1) << 8; i += 2; V.fill(v, k, k += n); } KATLI[b.kat].push({ ...b, V }); }
    else [[-15.4, -1.6, 616, 440, 0.05, 0], [-15.4, -1.6, 616, 440, 0.05, 1], [-15.4, -1.6, 616, 440, 0.05, 2], [-52, -52, 1040, 1040, 0.1, 0]].forEach(([x, z, nx, nz, h, kat]) => {      // harita yoksa planın kutularından
      const V = new Uint16Array(nx * nz), t = q => (q > 1.24 ? 127 : Math.round(q * 100)), don = (x1, z1, x2, z2, f) => { for (let j = Math.max(0, Math.floor((z1 - z) / h)); j <= Math.min(nz - 1, Math.floor((z2 - z) / h)); j++) for (let i = Math.max(0, Math.floor((x1 - x) / h)); i <= Math.min(nx - 1, Math.floor((x2 - x) / h)); i++) f(j * nx + i, x + (i + 0.5) * h, z + (j + 0.5) * h); };
      for (const k of KUTULAR[kat]) if (k.h) don(k.x1, k.z1, k.x2 - 0.001, k.z2 - 0.001, i => { V[i] = Math.max(V[i], t(k.h)); }); for (const d of DAIRELER[kat]) if (d.h) don(d.x - d.r, d.z - d.r, d.x + d.r, d.z + d.r, (i, a, b) => { if (Math.hypot(a - d.x, b - d.z) < d.r) V[i] = Math.max(V[i], t(d.h)); });
      if (nx === 616 && !kat) ACIKLIKLAR.forEach(a => { if (a.tur === 'pencere') don(a.x1, a.z1, a.x2, a.z2, i => { V[i] = 45; }); }); KATLI[kat].push({ x, z, nx, nz, h, kat, V });
    });
    for (const q of TUMSEKLER) { const B = KATLI[0].find(b => b.h > 0.06), i1 = Math.floor((q.x1 - B.x) / B.h), j1 = Math.floor((q.z1 - B.z) / B.h); q.h = B.h; q.x0 = B.x + i1 * B.h; q.z0 = B.z + j1 * B.h; q.n = Math.round((q.x2 - q.x1) / B.h); q.m = Math.round((q.z2 - q.z1) / B.h); q.H = new Float32Array(q.n * q.m); for (let j = 0; j < q.m; j++) for (let i = 0; i < q.n; i++) { const k = (j + j1) * B.nx + i + i1; if (q.r && Math.hypot(B.x + (i + i1 + 0.5) * B.h - (q.x1 + q.x2) / 2, B.z + (j + j1 + 0.5) * B.h - (q.z1 + q.z2) / 2) > q.r) continue; q.H[j * q.n + i] = (B.V[k] & 127) / 100; B.V[k] = 0; } }
  })();
  function tumsek(x, z) {
    for (const q of TUMSEKLER) { if (x < q.x1 || x > q.x2 || z < q.z1 || z > q.z2) continue; const a = Math.max(0, Math.min(q.n - 1.001, ((q.xs !== undefined && x > q.xs ? q.xs : x) - q.x0) / q.h - 0.5)), b = Math.max(0, Math.min(q.m - 1.001, (z - q.z0) / q.h - 0.5)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * q.n + i; return (q.H[k] * (1 - u) + q.H[k + 1] * u) * (1 - v) + (q.H[k + q.n] * (1 - u) + q.H[k + q.n + 1] * u) * v; } return 0;
  }
  // Gövdenin boyu ve yürürken çıkabildiği basamak
  const GOVDE = { sansar: 0.50, ciftci: 1.78, kopek: 0.7 }, BASAMAK = { sansar: 0.30, ciftci: 0.25, kopek: 0.25 }, HAVA_PAY = 0.14, boyu = (rol, r) => (rol === 'sansar' ? 0.50 * Math.max(0.9, r / 0.45) : GOVDE[rol] || 0.5);
  // Dairenin (x, z, r) en çok gömüldüğü kare → kaç metre (yönü: hx, hz). ust: bundan (cm) yüksek olan durdurur · alt: boşluğu bundan (5 cm'lik adım) büyük olanın altından geçilir
  let hx = 0, hz = 0;
  function gomulen(kat, x, z, r, ust, alt) {
    let en = 0; const r2 = r * r;
    for (const B of KATLI[kat]) {
      const h = B.h, V = B.V, nx = B.nx, i1 = Math.max(0, Math.floor((x - r - B.x) / h)), i2 = Math.min(nx - 1, Math.floor((x + r - B.x) / h)), j1 = Math.max(0, Math.floor((z - r - B.z) / h)), j2 = Math.min(B.nz - 1, Math.floor((z + r - B.z) / h));
      for (let j = j1; j <= j2; j++) { const z1 = B.z + j * h, dz = z < z1 ? z - z1 : z > z1 + h ? z - z1 - h : 0; if (dz * dz >= r2) continue;
        for (let i = i1, k = j * nx + i1; i <= i2; i++, k++) { const v = V[k]; if (!v) continue; const t = v & 127; if (t !== 127 && t <= ust) continue; const a = v >> 7; if (a && a >= alt) continue; const x1 = B.x + i * h, dx = x < x1 ? x - x1 : x > x1 + h ? x - x1 - h : 0, d2 = dx * dx + dz * dz; if (d2 >= r2) continue; const q = r - Math.sqrt(d2); if (q > en) { en = q; hx = dx; hz = dz; } } }
    } return en;
  }
  const kareEngel = (kat, x, z, ust, alt) => { for (const B of KATLI[kat]) { const i = Math.floor((x - B.x) / B.h), j = Math.floor((z - B.z) / B.h); if (i < 0 || j < 0 || i >= B.nx || j >= B.nz) continue; const v = B.V[j * B.nx + i], t = v & 127, a = v >> 7; if (v && (t === 127 || t > ust) && !(a && a >= alt)) return true; } return false; };
  // Bir eşyanın tam ortasındaysa en yakın boşluk hangi yönde?
  function kacis(kat, x, z, ust, alt) { for (let q = 0.05; q < 1.6; q += 0.05) for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); if (!kareEngel(kat, x + c * q, z + s * q, ust, alt)) { hx = c; hz = s; return q; } } hx = 1; hz = 0; return 0.1; }
  // (x, z) çevresindeki en yüksek tepe (cm), 'enc'i aşmayanlardan
  function tepe(kat, x, z, R, enc) {
    let en = 0; const R2 = R * R;
    for (const B of KATLI[kat]) { const h = B.h, i1 = Math.max(0, Math.floor((x - R - B.x) / h)), i2 = Math.min(B.nx - 1, Math.floor((x + R - B.x) / h)), j1 = Math.max(0, Math.floor((z - R - B.z) / h)), j2 = Math.min(B.nz - 1, Math.floor((z + R - B.z) / h)); for (let j = j1; j <= j2; j++) for (let i = i1; i <= i2; i++) { const t = B.V[j * B.nx + i] & 127; if (t <= en || t > enc || t === 127) continue; const x1 = B.x + i * h, z1 = B.z + j * h, dx = x < x1 ? x1 - x : x > x1 + h ? x - x1 - h : 0, dz = z < z1 ? z1 - z : z > z1 + h ? z - z1 - h : 0; if (dx * dx + dz * dz <= R2) en = t; } }
    return en;
  }
  // Dünya yüksekliği olarak: (x, z)'de y'yi aşmayan en yüksek basılacak yer (patiler, çizmeler, kamera)
  function ustY(x, z, y) { const kat = y >= KAT_Y[2] - 0.1 ? 2 : y >= KAT_Y[1] - 0.1 ? 1 : 0, b = KAT_Y[kat]; return b + Math.max(tepe(kat, x, z, 0.001, (y - b) * 100) / 100, kat === 0 ? tumsek(x, z) : 0); }
  // Açıklık bu oyuncuyu durdurur mu?
  function aciklikKapali(a, rol, tahta) {
    if (rol === 'kopek') return a.tur !== 'kapak';   // köpek eve girmez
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
    const a = dx / l, b = dz / l, y = (en - l) * (d.yan || 0); g.x = d.x + a * en - b * y; g.z = d.z + b * en + a * y; return true;      // yan: burun buruna gelenler takılmaz, birbirinin yanından kayar
  }
  // Oyuncular, köpek, sepet ve yumurtalar da katıdır (ctx.engel). a..h: alt ve üst yüksekliği; üstünden atlanabilir · dar: gövdenin ne kadarı değer
  // sansar uzundur: ön ve arka gövdesi ayrı ayrı çarpılır (o: boyu, tombik iri)
  const kisiEngeli = (x, z, kat, zy, ciftci, yatan, yaw = 0, r = 0.45) => { if (ciftci) return [{ x, z, kat, r: 0.24, a: zy, h: zy + 1.78, dar: 0.6, yan: 0.35 }]; const o = r / 0.45, c = Math.cos(yaw), s = Math.sin(yaw); return [0.25, -0.27].map(q => ({ x: x + c * q * o, z: z + s * q * o, kat, r: 0.18 * o, a: zy, h: zy + (yatan ? 0.26 : 0.42) * o, dar: 0.6, yan: 0.35 })); };
  const kopekEngeli = (x, z, yaw) => [0.26, -0.28].map(q => ({ x: x + Math.cos(yaw) * q, z: z + Math.sin(yaw) * q, r: 0.20, kat: 0, h: 0.72, dar: 0.6, yan: 0.3 }));
  const sepetEngeli = (x, z, kat) => ({ x, z, kat, r: 0.24, h: 0.32, dar: 0.6, yan: 0.35 }), yumurtaEngeli = (x, z, kat) => ({ x, z, kat, r: 0.11, h: 0.20, dar: 0.55, yan: 0.5 });
  // Yuvaya konan i'inci yumurtanın yeri
  const yuvaYumurta = i => { const a = i * 2.4, r = i === 0 ? 0 : 0.24 + 0.10 * Math.floor((i - 1) / 5); return [YUVA.x + Math.cos(a) * r, YUVA.z + Math.sin(a) * r]; };
  // Açık duran kapının iki kanadı da katıdır (ev.js kanatları içeri, duvara doğru açar)
  const KANATLAR = []; ACIKLIKLAR.forEach(a => { if (a.tur !== 'kapi') return; const arka = a.cz > 10, y = z => (arka ? EV.z2 - z : z), m = arka ? -1 : 1; [[-1.66, -1.36], [1.36, 1.56]].forEach(([p, q]) => { const x1 = a.cx + p * m, x2 = a.cx + q * m; KANATLAR.push({ id: a.id, x1: Math.min(x1, x2), x2: Math.max(x1, x2), z1: Math.min(y(0.2), y(1.42)), z2: Math.max(y(0.2), y(1.42)) }); }); });
  const DUVARLAR = KUTULAR.map(L => L.filter(k => k.h === undefined)), YUVARLAR = DAIRELER.map(L => L.filter(d => d.h === undefined));      // boyu olmayanlar yerden tavana katı; boyu olanların biçimi haritada
  // Altındaki eşyanın yüksekliği (kattan, m). pay: ayağından ne kadar yükseğe basabilir. Hayvanın önü ve arkası ayrı basamaktaysa gövdesi ortasında durur
  function destek(g, pay = HAVA_PAY) {
    if (merdivenTespit(g.x, g.z, g.kat)) return 0; const enc = ((g.zy || 0) + pay) * 100, k = g.kat, s = tepe(k, g.x, g.z, 0.1, enc); if (g.tip === 'ciftci' || g.yaw === undefined || g.hava) return s / 100;
    const c = Math.cos(g.yaw), q = Math.sin(g.yaw), o = tepe(k, g.x + c * 0.27, g.z + q * 0.27, 0.05, enc), a = tepe(k, g.x - c * 0.20, g.z - q * 0.20, 0.05, enc); return (Math.abs(o - s) > 26 || Math.abs(a - s) > 26 ? s : s * 0.5 + o * 0.25 + a * 0.25) / 100;
  }
  // Başının üstü: masanın altı, taş duvarın deliği, pencerenin kalkık kanadı. z0'daki gövde en çok ne kadar yükselebilir?
  function tavan(g, z0, boy) {
    let en = 99; const kat = g.kat, r = Math.min(0.30, g.r * 0.6);
    for (const B of KATLI[kat]) { const h = B.h, i1 = Math.max(0, Math.floor((g.x - r - B.x) / h)), i2 = Math.min(B.nx - 1, Math.floor((g.x + r - B.x) / h)), j1 = Math.max(0, Math.floor((g.z - r - B.z) / h)), j2 = Math.min(B.nz - 1, Math.floor((g.z + r - B.z) / h)); for (let j = j1; j <= j2; j++) for (let i = i1; i <= i2; i++) { const a = B.V[j * B.nx + i] >> 7; if (a && a * 0.05 >= z0 + boy - 0.04 && a * 0.05 - boy < en) en = a * 0.05 - boy; } }
    if (kat === 0) for (const a of ACIKLIKLAR) { if (a.tur !== 'pencere' || g.x < a.x1 - 1 || g.x > a.x2 + 1 || g.z < a.z1 - 1 || g.z > a.z2 + 1) continue; const yat = a.x2 - a.x1 > a.z2 - a.z1; if (yat ? g.x < a.x1 || g.x > a.x2 : g.z < a.z1 || g.z > a.z2) continue; const u = Math.abs(yat ? g.z - a.cz : g.x - a.cx); en = Math.min(en, OLCU.pen.orta - 0.02 - boy + Math.max(0, u - 0.34) * 1.1); }
    return en;
  }
  // Çarpışmaları çöz. ctx: { rol, tahta: [], citGec, hazirlik, engel: [{ x, z, r, kat, h }] }
  function it(g, r, ctx) {
    const kat = g.kat, zy = g.zy || 0, rol = ctx.rol, ust = (zy + (g.hava ? HAVA_PAY : BASAMAK[rol] || 0.25)) * 100 + 0.01, alt = Math.ceil((zy + boyu(rol, r)) / 0.05 - 0.01), tahta = ctx.tahta || [], ustum = zy + boyu(rol, r);
    // sansarın gövdesi uzundur: eşyaların arasında önü ve arkası ayrı ayrı yoklanır; duvarda tek daire
    const uzun = rol === 'sansar' && g.yaw !== undefined && r > 0.4, o = r / 0.45, c = uzun ? Math.cos(g.yaw) : 0, s = uzun ? Math.sin(g.yaw) : 0;
    for (let tekrar = 0; tekrar < 7; tekrar++) {
      let oldu = false;
      for (const k of DUVARLAR[kat]) { if (ctx.citGec && k.tur === 'cit' || k.tur === 'delik' && rol === 'sansar') continue; if (kutuIt(g, r, k)) oldu = true; }
      for (const d of YUVARLAR[kat]) if (daireIt(g, r, d)) oldu = true;
      if (kat === 0) for (const k of KANATLAR) if (!tahta[k.id] && kutuIt(g, r * 0.6, k)) oldu = true;
      if (ctx.engel) for (const d of ctx.engel) if (d.kat === kat && !(d.h !== undefined && zy > d.h - 0.08) && !(d.a > ustum) && daireIt(g, d.dar ? r * d.dar : r, d)) oldu = true;   // çiftçinin kendi kapanları, köpek, diğer oyuncular, sepetler
      for (const a of ACIKLIKLAR) if (a.kats.includes(kat) && aciklikKapali(a, rol, tahta) && kutuIt(g, r, a)) oldu = true;
      if (uzun) {
        const p = gomulen(kat, g.x + c * 0.22 * o, g.z + s * 0.22 * o, 0.26 * o, ust, alt), px = hx, pz = hz, q = gomulen(kat, g.x - c * 0.15 * o, g.z - s * 0.15 * o, 0.22 * o, ust, alt), on = p >= q, en = on ? p : q; let ex = on ? px : hx, ez = on ? pz : hz;
        if (en > 1e-4) { let l = Math.hypot(ex, ez); if (l < 1e-6) { ex = on ? -c : c; ez = on ? -s : s; l = 1; } g.x += ex / l * en; g.z += ez / l * en; oldu = true; }
      } else { let en = gomulen(kat, g.x, g.z, r, ust, alt); if (en > 1e-4) { const l = Math.hypot(hx, hz); if (l < 1e-6) en = kacis(kat, g.x, g.z, ust, alt) + 0.02; const n = l < 1e-6 ? 1 : l; g.x += hx / n * en; g.z += hz / n * en; oldu = true; } }
      if (!oldu) break;
    }
  }
  function sinirla(g, r, ctx) {
    if (ctx.hazirlik && ctx.rol !== 'ciftci' && g.z > HAZIRLIK_SINIRI) g.z = HAZIRLIK_SINIRI;
    g.x = Math.max(-SINIR + r, Math.min(SINIR - r, g.x)); g.z = Math.max(-SINIR + r, Math.min(SINIR - r, g.z));
  }
  function carpis(g, r, ctx) { it(g, r, ctx); sinirla(g, r, ctx); }
  // (x, z)'ye r yarıçaplı bir gövde hiçbir şeye değmeden sığar mı?
  function sigar(x, z, kat, r, rol, tahta) { const g = { x, z, kat }; carpis(g, r, { rol, tahta }); return Math.hypot(g.x - x, g.z - z) < 0.02; }
  // (x, z)'den 'uzak' kadar ötede boş bir yer: önce istenen yönde, sonra iki yana döne döne; arada duvar varsa öte yanına geçmez
  function yanindaYer(x, z, kat, yaw, uzak, r, rol, tahta) { for (const o of [1, 0.75, 0.5]) for (let i = 0; i < 16; i++) { const a = yaw + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, X = x + Math.cos(a) * uzak * o, Z = z + Math.sin(a) * uzak * o; if (sigar(X, Z, kat, r, rol, tahta) && isinKes(x, z, X, Z, { kat, rol, tahta }) >= 1) return [X, Z]; } const g = { x, z, kat }; carpis(g, r, { rol, tahta }); return [g.x, g.z]; }

  function yeniGovde(x, z, kat, yaw, tip) {
    return { x, z, kat, y: KAT_Y[kat], yaw, tip, r: KARAKTER[tip].r, dash: 0, dvx: 0, dvz: 0, dcit: false, ucus: null, anim: 0, hiz: 0 };
  }
  // ---------- Lastikten dama: hoplama → brandanın çökmesi → fırlatma → serbest uçuş (hepsinde aynı yerçekimi) ----------
  function ucusBasla(g) {
    const L = LASTIK, h = Math.max(0.26, Math.min(0.52, Math.hypot(L.x - g.x, L.z - g.z) / 4)), y0 = g.y;
    g.ucus = { t: 0, x0: g.x, z0: g.z, y0, h, v: (L.y - y0) / h + ZIPLA.yer * h / 2, x1: L.inisX + (Math.random() - 0.5) * 2, z1: L.inisZ, d: L.derin * (AGIR[g.tip] || 1) * 0.9 };
    g.zy = 0; g.zv = 0; g.dash = 0; g.hava = false; g.hiz = 0;
  }
  function ucusAdim(g, dt) {
    const u = g.ucus, L = LASTIK; let t = u.t += dt; g.hiz = 0;
    if (t < u.h) {      // brandanın üstüne hoplar
      const p = t / u.h, dx = L.x - u.x0, dz = L.z - u.z0; g.x = u.x0 + dx * p; g.z = u.z0 + dz * p; g.y = u.y0 + u.v * t - ZIPLA.yer * t * t / 2;
      if (Math.hypot(dx, dz) > 0.3) g.yaw = Math.atan2(dz, dx); return;
    }
    t -= u.h; g.yaw = Math.atan2(u.z1 - L.z, u.x1 - L.x);
    if (t < L.cok + L.fir) { g.x = L.x; g.z = L.z; g.y = L.y - u.d * (t < L.cok ? Math.sin(t / L.cok * Math.PI / 2) : Math.cos((t - L.cok) / L.fir * Math.PI / 2)); return; }
    t = Math.min(L.uc, t - L.cok - L.fir); const p = t / L.uc;
    g.x = L.x + (u.x1 - L.x) * p; g.z = L.z + (u.z1 - L.z) * p; g.y = L.y + L.v0 * t - ZIPLA.yer * t * t / 2;
    if (p >= 1) { g.ucus = null; g.kat = 2; g.y = KAT_Y[2]; }
  }
  // Bir adım hareket. gx,gz: istenen yön (-1..1), carpan: hız çarpanı
  function adim(g, gx, gz, dt, carpan, ctx) {
    const K = KARAKTER[g.tip];
    if (g.ucus) { ucusAdim(g, dt); return; }   // lastikten dama uçuş
    let vx, vz;
    if (g.dash > 0) { vx = g.dvx; vz = g.dvz; g.dash -= dt; }
    else {
      const l = Math.hypot(gx, gz);
      const n = l > 1 ? 1 / l : 1;
      vx = gx * n * K.hiz * carpan; vz = gz * n * K.hiz * carpan;
      if (l > 0.05) g.yaw = Math.atan2(gz, gx);
    }
    g.hiz = Math.hypot(vx, vz); g.zy = g.zy || 0; g.zv = g.zv || 0;
    // büyük adımları böl (atılma hızlıdır, duvarın içinden geçmesin)
    const parca = Math.max(1, Math.ceil(g.hiz * dt / 0.2)), h = dt / parca, sicra = g.dash > 0 && g.dcit, boy = boyu(ctx.rol, g.r);
    for (let i = 0; i < parca; i++) {
      const y0 = yukseklik(g.x, g.z, g.kat); g.x += vx * h; g.z += vz * h; const ax = g.x, az = g.z; if (sicra) g.hava = true;
      it(g, g.r, { ...ctx, citGec: sicra || g.zy > 1.0 });
      // Yürürken duvar tam durdurur. Üstünden indiği eşya ise (düşerken) onu fırlatmaz, yana kaydırır
      { const px = g.x - ax, pz = g.z - az, l = Math.hypot(px, pz), en = g.hiz * h + 3.4 * h + 0.002; if (l > en) { g.x = ax + px * en / l; g.z = az + pz * en / l; } } sinirla(g, g.r, ctx);
      const md = merdivenTespit(g.x, g.z, g.kat); if (md) g.kat = md.t < 0.5 ? md.m.katAlt : md.m.katUst;
      if (g.hava) { const y1 = yukseklik(g.x, g.z, g.kat); if (Math.abs(y1 - y0) < 1.5) g.zy += y0 - y1; }      // havadayken zemin değişse de aynı yükseklikte kalır
      dikey(g, h, ctx, boy, sicra ? 1 - (g.dash + dt - (i + 1) * h) / g.dsure : -1);
    }
    g.y = yukseklik(g.x, g.z, g.kat) + g.zy;
    if (g.dash <= 0) { g.dash = 0; g.dcit = false; }
    // traktör lastiği: üstüne koşan hoplar; dibine kadar gelen de
    if (g.kat === 0) { const lx = LASTIK.x - g.x, lz = LASTIK.z - g.z, u = Math.hypot(lx, lz); if (u < LASTIK.r + 0.15 || u < LASTIK.yakin && g.hiz > 1.2 && vx * lx + vz * lz > 0.8 * g.hiz * u) ucusBasla(g); }
  }
  // Basamak, eşyanın üstü, zıplama, düşme. sic: Şimşek'in sıçrayışının neresinde (0..1; değilse −1)
  function dikey(g, h, ctx, boy, sic) {
    if (sic >= 0 && sic < 1) { const z0 = g.zy, yay = Math.max(g.dz0 * (1 - sic), 1.35 * Math.pow(Math.sin(Math.PI * sic), 0.6)); g.zy = Math.max(destek(g), Math.min(yay, Math.max(z0 - 5 * h, tavan(g, z0, boy)))); g.zv = -2.5; g.hava = true; return; }
    if (!g.hava) {
      const ds = destek(g, BASAMAK[ctx.rol] || 0.25), f = ds - g.zy; if (f >= -0.28) { g.zy += Math.max(-3.4 * h, Math.min(3 * h, f)); if (g.zy < 0.0005) g.zy = 0; g.zv = 0; return; } g.hava = true; g.zv = 0;      // kenardan boşluğa bastı
    }
    const z0 = g.zy; g.zv -= ZIPLA.yer * h; g.zy += g.zv * h; const tv = tavan(g, z0, boy); if (g.zy > tv) { g.zy = Math.max(tv, z0 - 2.6 * h, 0); if (g.zv > 0) g.zv = 0; }
    if (g.zv <= 0) { const ds = destek({ x: g.x, z: g.z, kat: g.kat, zy: Math.max(z0, g.zy), hava: true, tip: g.tip }); if (g.zy <= ds) { if (g.zv < -3) g.kondu = -g.zv; g.zy = ds; g.zv = 0; g.hava = false; } }
  }
  // Yerdeysen zıpla (merdivende, uçarken olmaz). Önünde çit varsa üstünden aşacak kadar güçlü
  function zipla(g) {
    if (g.ucus || g.hava || merdivenTespit(g.x, g.z, g.kat)) return false;
    g.zv = onundeCit(g) ? ZIPLA.cit : ZIPLA.hiz; g.zy = g.zy || 0; g.hava = true; return true;
  }
  const CITLER = KUTULAR[0].filter(k => k.tur === 'cit');
  function onundeCit(g, uzak = 1.75) { if (g.kat !== 0 || g.yaw === undefined) return false; const c = Math.cos(g.yaw), s = Math.sin(g.yaw); for (const k of CITLER) for (let q = 0.2; q <= uzak; q += 0.1) { const x = g.x + c * q, z = g.z + s * q; if (x > k.x1 && x < k.x2 && z > k.z1 && z < k.z2) return true; } return false; }
  // Tahtası sökülmüş pencerenin önünde, içeri (ya da dışarı) doğru mu gidiyor? Eşik 45 cm: zıplamadan geçilmez. → açıklık ya da null
  function esikte(g, gx, gz, tahta, uzak = 0.55) {
    if (g.kat !== 0 || (g.zy || 0) > 0.3) return null;
    for (const a of ACIKLIKLAR) { if (a.tur !== 'pencere' || (tahta || [])[a.id]) continue; const yat = a.x2 - a.x1 > a.z2 - a.z1, n = yat ? g.z - a.cz : g.x - a.cx, y = yat ? g.x : g.z, v = yat ? gz : gx; if (Math.abs(n) > g.r + 0.42 + uzak || v * n >= -0.05 * Math.abs(n) || y < (yat ? a.x1 : a.z1) + 0.1 || y > (yat ? a.x2 : a.z2) - 0.1) continue; return a; } return null;
  }
  function atil(g, yaw, mesafe, sure, cit) {
    g.dash = sure; g.dsure = sure; g.dz0 = g.zy || 0; g.dvx = Math.cos(yaw) * mesafe / sure; g.dvz = Math.sin(yaw) * mesafe / sure; g.dcit = !!cit; g.yaw = yaw;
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
      if (opt.mermi && (k.tur === 'cit' || k.tur === 'merd' || k.tur === 'parapet' || k.tur === 'kafes' || k.tur === 'kafesKapi' || k.tur === 'kutuk' || k.h <= 1.1)) continue;
      if (opt.gorus && (k.tur === 'cit' || k.tur === 'merd' || k.tur === 'kafes' || k.tur === 'kafesKapi' || k.h <= 1.1)) continue;
      if (k.tur === 'delik' && !opt.mermi && !opt.gorus && opt.rol === 'sansar') continue;   // sansar delikten geçer; mermi ve görüş geçmez
      kutuKes(k);
    }
    for (const d of DAIRELER[kat]) {
      if ((opt.mermi || opt.gorus) && (d.tur === 'esya' || d.tur === 'direk' || d.tur === 'baca')) continue;
      if (opt.mermi && d.tur === 'saman') continue;
      const fx = x1 - d.x, fz = z1 - d.z, a = dx * dx + dz * dz, b = 2 * (fx * dx + fz * dz), c = fx * fx + fz * fz - d.r * d.r;
      const D = b * b - 4 * a * c; if (D < 0 || a < 1e-9) continue;
      const t = (-b - Math.sqrt(D)) / (2 * a); if (t >= 0 && t < en) en = t;
    }
    if (!opt.mermi && !opt.gorus) { const l = Math.hypot(dx, dz) * en, n = Math.ceil(l / 0.1); for (let i = 0; i <= n; i++) { const t = en * i / Math.max(1, n), x = x1 + dx * t, z = z1 + dz * t; if (kareEngel(kat, x, z, 25.01, 99) && !gecitte(x, z, kat)) { en = t; break; } } }      // yürünecek çizgi: haritadaki her eşya engel
    for (const a of ACIKLIKLAR) {
      if (!a.kats.includes(kat)) continue;
      const kapali = opt.mermi || opt.gorus ? !!(opt.tahta || [])[a.id] : aciklikKapali(a, opt.rol, opt.tahta || []);
      if (kapali && a.tur !== 'kapak') kutuKes(a);
    }
    return en;
  }

  // Pencere boşlukları (üstünden zıplanır) ve taş duvarın delikleri (altından geçilir): yürüme çizgisini kesmez
  const DELIK = KUTULAR[0].filter(k => k.tur === 'delik'), gecitte = (x, z, kat) => kat === 0 && (DELIK.some(k => x > k.x1 && x < k.x2 && z > k.z1 - 0.12 && z < k.z2 + 0.12) || pencerede(x, z)), pencerede = (x, z) => ACIKLIKLAR.some(a => a.tur === 'pencere' && x > a.x1 - (a.x2 - a.x1 > 1 ? 0 : 0.36) && x < a.x2 + (a.x2 - a.x1 > 1 ? 0 : 0.36) && z > a.z1 - (a.z2 - a.z1 > 1 ? 0 : 0.36) && z < a.z2 + (a.z2 - a.z1 > 1 ? 0 : 0.36));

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
        if (dolu !== 1 && kat === 0) for (const k of KANATLAR) { const px = Math.max(k.x1, Math.min(x, k.x2)), pz = Math.max(k.z1, Math.min(z, k.z2)); if ((x - px) ** 2 + (z - pz) ** 2 < 0.36 * 0.36) { dolu = 1; break; } }
        if (dolu !== 1) harita: for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const qx = x + a * 0.1, qz = z + b * 0.1; if (a * a + b * b <= 17 && kareEngel(kat, qx, qz, 25.01, 99) && !gecitte(qx, qz, kat)) { dolu = 1; break harita; } }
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
    (KOPRU.get(la) || KOPRU.set(la, []).get(la)).push([lb, 4, -1]);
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
  function bosHucre(x, z, kat) {      // noktayı gören en yakın boş hücre
    const [ix, iz] = hucre(x, z); let en = 9, c = null;
    for (let oz = -2; oz <= 2; oz++) for (let ox = -2; ox <= 2; ox++) {
      const nx = ix + ox, nz = iz + oz, [cx, cz] = merkez(nx, nz), d = Math.hypot(cx - x, cz - z);
      if (nx >= 0 && nz >= 0 && nx < N && nz < N && !DOLU[kat][nz * N + nx] && d < en && isinKes(x, z, cx, cz, { kat, gorus: true }) >= 1) { en = d; c = [nx, nz]; }
    }
    return c;
  }
  // Yol: [{x,z,kat}] ya da null. opt: { rol, tahta, kapakKapali }
  function yolBul(sx, sz, skat, hx, hz, hkat, opt) {
    const mh = merdivenTespit(hx, hz, hkat), ms = merdivenTespit(sx, sz, skat);
    if (mh && !(ms && ms.m === mh.m)) {   // hedef merdivenin üstünde: yakın ucuna git, sonra basamaklardan yürü
      const m = mh.m, yn = Math.sign(m.ust - m.alt), ust = skat === m.katUst, od = m.eks === 'z' ? (m.x1 + m.x2) / 2 : (m.z1 + m.z2) / 2, u = ust ? m.ust + yn * 0.6 : m.alt - yn * 0.6, [ux, uz] = m.eks === 'z' ? [od, u] : [u, od];
      const y = Math.hypot(sx - ux, sz - uz) < 0.7 && skat === (ust ? m.katUst : m.katAlt) ? [] : yolBul(sx, sz, skat, ux, uz, ust ? m.katUst : m.katAlt, opt); if (!y) return null; y.push({ x: hx, z: hz, kat: hkat }); return y;
    }
    if (mh && ms) return [{ x: hx, z: hz, kat: skat }];
    const [six, siz] = hucre(sx, sz);
    let [hix, hiz] = hucre(hx, hz);
    { const v = DOLU[skat][siz * N + six]; if (v === 1 || v === 2) { const b = bosHucre(sx, sz, skat); if (b) { const [cx, cz] = merkez(b[0], b[1]), y = yolBul(cx, cz, skat, hx, hz, hkat, opt); if (y) y.unshift({ x: cx, z: cz, kat: skat }); return y; } } }   // eşyaya yaslanmışken: önce yanındaki boşluğa çık
    if (DOLU[hkat][hiz * N + hix]) { const b = bosHucre(hx, hz, hkat); if (b) [hix, hiz] = b; }   // hedef duvara yapışık: en yakın boş hücre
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
      if (dl === 3) return opt.rol === 'sansar' ? 0 : -1;   // duvar deliği
      const ac = ACIK[kat][i];
      if (ac) {
        const a = ACIKLIKLAR[ac - 1];
        if (opt.rol === 'kopek') return -1;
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
    OLCU, LAMBALAR, CUMBA, KAPILAR, DIREKLER, CEVIZ, BOSTAN, KULUBE, SINSI, GECIT, ON, ARKA, BATI, DOGU, destek, tavan, ustY, tumsek, esikte, onundeCit, kisiEngeli, kopekEngeli, sepetEngeli, yumurtaEngeli, yuvaYumurta, sigar, yanindaYer, engelMi: (x, z, kat, y, boy = 0.5) => kareEngel(kat, x, z, y * 100, Math.ceil((y - 0.31 + boy) / 0.05 - 0.01)), TUMSEKLER, KANATLAR, KATLI, KAT_Y, SINIR, EV, YUVA, TAS_DUVAR, guvenli, TAHTA_KAT, VURUS, ZIPLA, ESYALAR, zipla, KAFES, LASTIK, HAZIRLIK_SINIRI, CIFTCI_DOGUS, KARAKTER, SANSARLAR, SILAH, ENVANTER,
    YUMURTA_YAVAS, YAG_YAVAS, TASIRKEN_YAVAS, KUTULAR, DAIRELER, ACIKLIKLAR, MERDIVENLER, MISIR, SEPET_YERLERI,
    evIcinde, misirda, yuvada, yukseklik, merdivenTespit, carpis, yeniGovde, adim, atil, isinKes, yolBul, yolIzle, serbestCizgi, aciklikKapali,
  };
})();
if (typeof module !== 'undefined') module.exports = Dunya;
