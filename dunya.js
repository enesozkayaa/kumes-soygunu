// =============================================================
// Kümes Soygunu - dünya: harita, çarpışma, katlar, merdivenler, yol bulma, karakterler.
// Hem oda sahibinin motoru (motor.js) hem de oyuncu ekranı (oyun.js) bunu kullanır.
// Koordinat: x doğu, z güney. Kuzeyde orman ve sansar yuvası, ortada iki katlı toprak damlı ev.
// Katlar: 0 = zemin, 1 = üst kat, 2 = dam (çatı).
// =============================================================

const Dunya = (() => {
  const KAT_Y = [0, 3.2, 6.4];
  const SINIR = 44;
  const EV = { x1: -12, z1: 0, x2: 12, z2: 16 };
  const YUVA = { x: 0, z: -38, r: 5 };           // sansar yuvası (yumurtalar buraya)
  const HAZIRLIK_SINIRI = -31;                     // hazırlıkta sansarlar bunun kuzeyinde (taş duvarın arkasında) bekler
  // Yuvanın önünde taş duvar: sansarlar alçak deliklerden geçer, çiftçi geçemez. Duvarın arkası güvenli bölge.
  const TAS_DUVAR = { z: -30, kalin: 0.6, boy: 2.3, delikler: [[-15, -13], [13, 15]], delikBoy: 1.05 };
  const KAFES = { x: 20, z: 24, x1: 18, z1: 22, x2: 22, z2: 26, kapiX: 20, kapiZ: 20.6, yerler: [[19, 23.2], [21, 23.2], [19, 24.8], [21, 24.8]] };
  const CIFTCI_DOGUS = [0, 3];
  const LASTIK = { x: -4, z: 19.6, r: 1.15, inisX: -4, inisZ: 13.2, sure: 0.9 };   // traktör lastiği: dama zıplatır

  // ---------- Karakterler ----------
  const KARAKTER = {
    ciftci: { ad: 'Çiftçi', em: '👨‍🌾', hiz: 6.1, r: 0.5 },
    tombik: { ad: 'Tombik', em: '💪', hiz: 4.6, r: 0.6, cd: 9, yet: 'Göbek Atağı', yetEm: '💥', acik: 'İri, yavaş ama güçlü. Göbek Atağı ile ileri atılır: çiftçiyi devirir, tahtaları kırar. Tahtayı çabuk söker, iki vuruşta bayılır, çiftçinin elinden kolay kurtulur.' },
    heybeli: { ad: 'Heybeli', em: '🎒', hiz: 5.1, r: 0.45, kap: 2, cd: 4, yet: 'Yumurta Fırlat', yetEm: '🥚', acik: 'Sırtındaki heybeyle aynı anda 2 yumurta taşır. Yumurta Fırlat ile bir yumurtayı ileri atar: arkadaşına ya da doğrudan yuvaya!' },
    fisekci: { ad: 'Fişekçi', em: '🎆', hiz: 5.1, r: 0.45, cd: 10, yet: 'Havai Fişek', yetEm: '🎆', acik: 'Havai fişek atar: çiftçiyi sersemletir, elindeki sansarı düşürtür, çakılı tahtaları patlatır.' },
    golge: { ad: 'Gölge', em: '🌑', hiz: 5.2, r: 0.45, cd: 16, sure: 6, yet: 'Gölgelen', yetEm: '🌑', acik: '6 saniye görünmez olur. Çiftçi onu ancak dibindeyken görür.' },
    kazmaci: { ad: 'Kazmacı', em: '⛏️', hiz: 5.0, r: 0.45, cd: 7, yet: 'Tünel Kaz', yetEm: '⛏️', acik: 'Yere tünel ağzı kazar (en çok 2). İki ağız arasından bütün sansarlar E ile geçer. Çiftçi ağzı E ile kapatabilir.' },
    simsek: { ad: 'Şimşek', em: '⚡', hiz: 5.9, r: 0.42, cd: 4, yet: 'Sıçra', yetEm: '⚡', acik: 'En hızlı sansar. Sıçra ile ileri fırlar, çitlerin üstünden atlar.' },
  };
  const SANSARLAR = ['tombik', 'heybeli', 'fisekci', 'golge', 'kazmaci', 'simsek'];
  const YUMURTA_YAVAS = 0.78, YAG_YAVAS = 0.45, TASIRKEN_YAVAS = 0.8;
  const SILAH = { menzil: 16, bekle: 0.45, sarjor: 2, dolum: 2.2, sersem: 5, genis: 0.35 };
  const ENVANTER = { tahta: 6, kapan: 3, yag: 3 };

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

  // ===== Ev =====
  const T = 0.4;
  // Zemin kat dış duvarları
  duvar(-12, 0, 12, 0, 0, T, [[-9, -7], [-1.5, 1.5], [7, 9]]);
  duvar(-12, 16, 12, 16, 0, T, [[-6, -4], [5, 8]]);
  duvar(-12, 0, -12, 16, 0, T, [[3, 5]]);
  duvar(12, 0, 12, 16, 0, T, [[11, 13]]);
  aciklik('Ön pencere (sol)', 'pencere', [0], -9, -0.2, -7, 0.2, [-8, 1.4], [-8, -1.4]);
  aciklik('Ön kapı', 'kapi', [0], -1.5, -0.2, 1.5, 0.2, [0, 1.4], [0, -1.4]);
  aciklik('Ön pencere (sağ)', 'pencere', [0], 7, -0.2, 9, 0.2, [8, 1.4], [8, -1.4]);
  aciklik('Arka pencere', 'pencere', [0], -6, 15.8, -4, 16.2, [-5, 14.6], [-5, 17.4]);
  aciklik('Arka kapı', 'kapi', [0], 5, 15.8, 8, 16.2, [6.5, 14.6], [6.5, 17.4]);
  aciklik('Batı penceresi', 'pencere', [0], -12.2, 3, -11.8, 5, [-10.6, 4], [-13.4, 4]);
  aciklik('Doğu penceresi', 'pencere', [0], 11.8, 11, 12.2, 13, [10.6, 12], [13.4, 12]);
  // Zemin kat iç duvarlar
  duvar(-12, 7, -3, 7, 0, 0.3); duvar(3, 7, 12, 7, 0, 0.3);
  duvar(0, 7, 0, 16, 0, 0.3, [[10, 12]]);
  // Üst kat
  duvar(-12, 0, 12, 0, 1, T); duvar(-12, 16, 12, 16, 1, T); duvar(-12, 0, -12, 16, 1, T); duvar(12, 0, 12, 16, 1, T);
  duvar(-12, 6, -3, 6, 1, 0.3); duvar(3, 6, 12, 6, 1, 0.3);
  duvar(0, 6, 0, 16, 1, 0.3, [[10, 12]]);
  // Dam: korkuluk (doğuda merdiven, batıda ağaç dalı için boşluk)
  duvar(-12, 0, 12, 0, 2, 0.3, [], 'parapet'); duvar(-12, 16, 12, 16, 2, 0.3, [], 'parapet');
  duvar(-12, 0, -12, 16, 2, 0.3, [[11, 13]], 'parapet'); duvar(12, 0, 12, 16, 2, 0.3, [[3, 5]], 'parapet');
  // Merdivenler
  merdiven('İç merdiven', 'ic', -11.6, 8, -9.6, 14, 'z', 14, 8, 0, 1);
  const KAPAK_M = merdiven('Dam kapağı', 'kapak', 8, 11, 10, 14, 'z', 14, 11, 1, 2);
  merdiven('Dam merdiveni', 'dis', 12, 3, 16, 5, 'x', 16, 12, 0, 2);
  merdiven('Ceviz ağacı', 'agac', -16, 11, -12, 13, 'x', -16, -12, 0, 2);
  aciklik('Dam kapağı', 'kapak', [1, 2], KAPAK_M.x1, KAPAK_M.z1, KAPAK_M.x2, KAPAK_M.z2, [9, 15], [9, 10]);
  const KAPAK_ID = ACIKLIKLAR.length - 1;
  ACIKLIKLAR.forEach(a => { a.icKat = a.tur === 'kapak' ? 1 : 0; });

  // ===== Bahçe =====
  kutu(KAFES.x1, KAFES.z1, KAFES.x2, KAFES.z1 + 0.2, 0, 'kafes'); kutu(KAFES.x1, KAFES.z2 - 0.2, KAFES.x2, KAFES.z2, 0, 'kafes');
  kutu(KAFES.x1, KAFES.z1, KAFES.x1 + 0.2, KAFES.z2, 0, 'kafes'); kutu(KAFES.x2 - 0.2, KAFES.z1, KAFES.x2, KAFES.z2, 0, 'kafes');
  kutu(-33, 18, -23, 26, 0, 'ahir');                 // ahır
  kutu(26, 8, 29, 13, 0, 'traktor');                 // traktör
  kutu(14, 28, 17, 30, 0, 'odun');                   // odun yığını
  daire(-18, 21, 1.2, 0, 'kuyu');
  [[-20, -4, 1.6], [19, -4, 1.6], [-6, -18, 1.4], [7, -20, 1.3], [-24, 8, 1.3], [30, -8, 1.4], [-30, 30, 1.5]].forEach(([x, z, r]) => daire(x, z, r, 0, 'saman'));
  [[-15, -34], [15, -34], [-34, -22], [34, -22], [36, 10], [-37, 4], [34, 34], [26, 37], [-20, 36], [-36, 36], [-6, 36], [8, 34], [-30, -32], [30, -32]].forEach(([x, z]) => daire(x, z, 0.9, 0, 'agac'));
  daire(-16.7, 14.4, 0.6, 0, 'ceviz');              // ceviz ağacının gövdesi (dalı dama uzanır)
  duvar(-38, -8, -14, -8, 0, 0.3, [], 'cit'); duvar(14, -8, 38, -8, 0, 0.3, [], 'cit');
  duvar(-20, 2, -20, 10, 0, 0.3, [], 'cit'); duvar(21, -2, 21, 6, 0, 0.3, [], 'cit');
  // taş duvar ve delikleri (delik: sadece çiftçiyi durdurur)
  duvar(-SINIR, TAS_DUVAR.z, SINIR, TAS_DUVAR.z, 0, TAS_DUVAR.kalin, TAS_DUVAR.delikler, 'tas');
  TAS_DUVAR.delikler.forEach(([a, b]) => kutu(a, TAS_DUVAR.z - TAS_DUVAR.kalin / 2, b, TAS_DUVAR.z + TAS_DUVAR.kalin / 2, 0, 'delik'));
  const MISIR = [{ x1: -26, z1: -26, x2: -9, z2: -12 }, { x1: 9, z1: -26, x2: 26, z2: -12 }];
  // dünyanın kenarı
  kutu(-SINIR - 2, -SINIR - 2, SINIR + 2, -SINIR, 0, 'sinir'); kutu(-SINIR - 2, SINIR, SINIR + 2, SINIR + 2, 0, 'sinir');
  kutu(-SINIR - 2, -SINIR, -SINIR, SINIR, 0, 'sinir'); kutu(SINIR, -SINIR, SINIR + 2, SINIR, 0, 'sinir');

  // ---------- Yumurta sepeti yerleri (22 yer, her maçta 6'sı rastgele) ----------
  const SEPET_YERLERI = [
    [-10, 1.5, 0], [-5, 4.5, 0], [4.5, 5, 0], [10, 1.6, 0], [-2.5, 5.6, 0],
    [-7, 9, 0], [-4, 15, 0], [-1.5, 13.5, 0], [-8, 15, 0],
    [2, 8.5, 0], [10.5, 8.5, 0], [10.5, 14.5, 0], [2, 15, 0],
    [-10, 1.5, 1], [-5, 3, 1], [5, 3, 1], [10, 1.5, 1],
    [-6, 10, 1], [-2, 15, 1],
    [3, 9, 1], [5, 15, 1], [11, 7.5, 1],
  ];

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
    if (a.tur === 'kapi') return rol !== 'ciftci' && !!tahta[a.id];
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
      carpis(g, g.r, { ...ctx, citGec: g.dash > 0 && g.dcit });
      const md = merdivenTespit(g.x, g.z, g.kat);
      if (md) g.kat = md.t < 0.5 ? md.m.katAlt : md.m.katUst;
    }
    g.y = yukseklik(g.x, g.z, g.kat);
    if (g.dash <= 0) { g.dash = 0; g.dcit = false; }
    // traktör lastiği
    if (g.kat === 0 && !g.ucus && Math.hypot(g.x - LASTIK.x, g.z - LASTIK.z) < LASTIK.r - 0.2 && !ctx.hazirlikSansar) {
      g.ucus = { t: 0, x0: g.x, z0: g.z, x1: LASTIK.inisX + (Math.random() - 0.5) * 2, z1: LASTIK.inisZ };
    }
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
      if (opt.mermi && (k.tur === 'cit' || k.tur === 'merd' || k.tur === 'parapet' || k.tur === 'kafes')) continue;
      if (opt.gorus && (k.tur === 'cit' || k.tur === 'merd' || k.tur === 'kafes')) continue;
      if (k.tur === 'delik' && !opt.mermi && !opt.gorus && opt.rol !== 'ciftci') continue;   // sansar delikten geçer; mermi ve görüş geçmez
      kutuKes(k);
    }
    for (const d of DAIRELER[kat]) {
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
  const G_BEDEL = new Float32Array(HN * 3), ONCEKI = new Int32Array(HN * 3), ZIYARET = new Uint32Array(HN * 3);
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
        if (ciftci) return a.tur === 'pencere' ? -1 : 0;
        return tahta[a.id] ? 8 : 0;
      }
      return 0;
    };
    while (Y.n && adimSay++ < 120000) {
      const d = Y.al();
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
        ZIYARET[nd] = ziyaretNo; G_BEDEL[nd] = yb; ONCEKI[nd] = d; Y.ekle(nd, yb + h(nd));
      }
      const kp = KOPRU.get(d);
      if (kp) for (const [nd, bedel, mid] of kp) {
        if (mid >= 0 && MERDIVENLER[mid].tur === 'kapak' && !ciftci && tahta[KAPAK_ID]) continue;
        const yb = gb + bedel;
        if (ZIYARET[nd] === ziyaretNo && G_BEDEL[nd] <= yb) continue;
        ZIYARET[nd] = ziyaretNo; G_BEDEL[nd] = yb; ONCEKI[nd] = d; Y.ekle(nd, yb + h(nd));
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
    KAPAK_ID, KAT_Y, SINIR, EV, YUVA, TAS_DUVAR, guvenli, KAFES, LASTIK, HAZIRLIK_SINIRI, CIFTCI_DOGUS, KARAKTER, SANSARLAR, SILAH, ENVANTER,
    YUMURTA_YAVAS, YAG_YAVAS, TASIRKEN_YAVAS, KUTULAR, DAIRELER, ACIKLIKLAR, MERDIVENLER, MISIR, SEPET_YERLERI, DEKOR,
    evIcinde, misirda, yuvada, yukseklik, merdivenTespit, carpis, yeniGovde, adim, atil, isinKes, yolBul, yolIzle, serbestCizgi, aciklikKapali,
  };
})();
if (typeof module !== 'undefined') module.exports = Dunya;
