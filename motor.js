// =============================================================
// Kümes Soygunu - oyun motoru. Sadece oda sahibinde (ya da botlarla oyunda) çalışır.
// Hazırlık: çiftçi evi tahtalar, tuzak kurar; sansarlar ormanda bekler.
// Oyun: sansarlar sepetlerdeki altın yumurtaları yuvaya taşır. Çiftçi tuz tüfeğiyle sersemletir,
// sersemleyeni kucaklayıp kafese atar. Kafestekini arkadaşı kurtarmazsa elenir.
// Botları da burası sürer. Node'da araclar/test-motor.js ile denenir.
// =============================================================

const Motor = (() => {
  const D = typeof Dunya !== 'undefined' ? Dunya : require('./dunya.js');
  const K = D.KARAKTER, S = D.SILAH;
  const HAPIS_SURE = [40, 25, 12], KAPAN_SURE = 3.5, KURTARMA = 3, KIRMA = 4, SON_BEKLE = 1.5;
  let M = null, cikisFn = null, sayac = null, isci = null;
  const yay = m => cikisFn && cikisFn.herkese(m);
  const yuv = v => Math.round(v * 100) / 100;
  const ras = (a, b) => a + Math.random() * (b - a);
  const mesafe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const karistir = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // oyuncular: [{id, ad, bot, renk, rol: 'ciftci'|'sansar', tip}]
  function baslat(oyuncular, ayar, cikis) {
    durdur();
    cikisFn = cikis;
    M = {
      ayar, t: -ayar.hazirlik, faz: 'hazirlik', bitti: false,
      oyuncular: oyuncular.map((o, no) => ({ ...o, no })),
      govde: {}, s: {}, bot: {}, isin: {},
      yum: [], tahta: D.ACIKLIKLAR.map(a => a.tur === 'kapi' ? 1 : 0), kirma: D.ACIKLIKLAR.map(() => 0),
      tuzak: [], tuzakNo: 0, tunel: [], fuze: [], kur: 0, teslim: 0, sonDurum: -1e9, yolKota: 0,
      kopek: { x: D.KULUBE.yx, z: D.KULUBE.yz, y: 0, kat: 0, r: 0.4, yaw: D.KULUBE.yaw, icte: false, durum: 'uyu', h: 6, bitis: 0, hedef: -1, uykuT: -1e9, kork: 0, tip: 'heybeli', yol: null, yolT: -1e9, hx: 0, hz: 0, duy: 0, isaretT: -9 },
      istat: { vurus: 0, hapis: 0, kacis: 0, kurtarma: 0, tahtaKir: 0 },
    };
    M.ciftci = M.oyuncular.find(o => o.rol === 'ciftci').no;
    const sansarlar = M.oyuncular.filter(o => o.rol === 'sansar');
    M.oyuncular.forEach(o => {
      if (o.rol === 'ciftci') {
        M.govde[o.no] = D.yeniGovde(D.CIFTCI_DOGUS[0], D.CIFTCI_DOGUS[1], 0, -Math.PI / 2, 'ciftci');
        M.s[o.no] = { durum: 'serbest', bitis: 0, tasinan: -1, mermi: S.sarjor, dolumT: -1e9, sonAtes: -9, env: { ...D.ENVANTER } };
      } else {
        const i = sansarlar.indexOf(o);
        M.govde[o.no] = D.yeniGovde(-4.5 + i * 3, D.YUVA.z + 3 + (i % 2) * 1.5, 0, Math.PI / 2, o.tip);
        M.s[o.no] = { durum: 'serbest', bitis: 0, dokT: -1e9, hazirT: 0, gorT: -1e9, hapisSay: 0, hapisBitis: 0, kacis: 0, sarsikT: -1e9, atakT: -1e9, tunelT: -1e9 };
      }
      if (o.bot) M.bot[o.no] = yeniBot(o);
    });
    // 44 yerden rastgele 6'sına yumurta sepeti
    const yerler = karistir(D.SEPET_YERLERI.map((p, i) => i)).slice(0, 6);
    M.yum = yerler.map((si, id) => { const [x, z, kat] = D.SEPET_YERLERI[si]; return { id, yer: 'sepet', sepet: si, x, z, kat, sahip: -1 }; }); M.sepet = M.yum.map(y => ({ x: y.x, z: y.z, kat: y.kat }));
    yay({ tip: 'basla', oyuncular: M.oyuncular.map(o => ({ no: o.no, id: o.id, ad: o.ad, bot: !!o.bot, renk: o.renk, rol: o.rol, tip: o.tip })), ayar, ciftci: M.ciftci });
    if (!cikis.elle) {
      let son = Date.now();
      const adimla = () => { const simdi = Date.now(), dt = Math.min(0.5, (simdi - son) / 1000); son = simdi; if (dt <= 0) return; for (let k = Math.ceil(dt / 0.05), i = 0; i < k; i++) tik(dt / k); };
      try {
        const url = URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 33);'], { type: 'text/javascript' }));
        isci = new Worker(url); URL.revokeObjectURL(url);
        isci.onmessage = adimla;
      } catch (e) { isci = null; sayac = setInterval(adimla, 1000 / 30); }
    }
  }
  function durdur() { clearInterval(sayac); sayac = null; if (isci) { isci.terminate(); isci = null; } M = null; }

  const sansarNolar = () => M.oyuncular.filter(o => o.rol === 'sansar').map(o => o.no);
  const yumSay = no => M.yum.filter(y => y.yer === 'tasi' && y.sahip === no).length;
  const kapasite = no => K[M.oyuncular[no].tip].kap || 1;
  function isinla(no, x, z, kat, zy = 0) {      // zy: bastığı eşyanın yüksekliği (yerdeyse 0)
    const g = M.govde[no]; g.x = x; g.z = z; g.kat = kat; g.zy = zy; g.zv = 0; g.hava = false; g.y = D.yukseklik(x, z, kat) + zy; g.dash = 0; g.ucus = null;
    M.isin[no] = [x, z];
    yay({ tip: 'isin', no, x: yuv(x), z: yuv(z), kat, ...(zy ? { zy: yuv(zy) } : {}) });
  }
  const olay = (tur, ek) => yay({ tip: 'o', tur, ...ek });

  // ---------- Sansar durumları ----------
  // çiftçi kendi kurduğu kapanın içinden geçemez (etrafından dolanır)
  const kapanEngel = () => M.tuzak.filter(t => t.tur === 'kapan').map(t => ({ x: t.x, z: t.z, r: 0.35, kat: t.kat }));
  // Bu oyuncunun çarpacağı, yerinden oynayabilen her şey: diğer oyuncular, Karabaş, sepetler, yerdeki yumurtalar
  function engeller(no) {
    const g = M.govde[no], L = no === M.ciftci ? kapanEngel() : [], yakin = q => q.kat === g.kat && Math.abs(q.x - g.x) < 3 && Math.abs(q.z - g.z) < 3;
    M.oyuncular.forEach(o => { const h = M.govde[o.no], s = M.s[o.no]; if (o.no !== no && !h.ucus && s.durum !== 'elendi' && s.durum !== 'tasiniyor' && yakin(h)) L.push(...D.kisiEngeli(h.x, h.z, h.kat, h.zy || 0, o.rol === 'ciftci', s.durum === 'sersem', h.yaw, h.r)); });
    M.sepet.forEach(q => { if (yakin(q)) L.push(D.sepetEngeli(q.x, q.z, q.kat)); }); M.yum.forEach(y => { if (y.yer === 'yer' && yakin(y)) L.push(D.yumurtaEngeli(y.x, y.z, y.kat)); });
    if (g.kat === 0 && !M.kopek.icte) L.push(...D.kopekEngeli(M.kopek.x, M.kopek.z, M.kopek.yaw)); return L;
  }
  function yumurtaDusur(no) {
    const g = M.govde[no];
    M.yum.forEach(y => {
      if (y.yer !== 'tasi' || y.sahip !== no) return;
      const a = Math.random() * 6.28, p = { x: g.x + Math.cos(a) * 0.35, z: g.z + Math.sin(a) * 0.35, kat: g.kat };   // düştüğü yerde kalır
      D.carpis(p, 0.3, { rol: 'sansar', tahta: M.tahta });
      Object.assign(y, { yer: 'yer', x: p.x, z: p.z, kat: g.kat, sahip: -1 });
    });
  }
  function sersem(no, neden, dus = 0) {      // dus: havada vurulduysa kaç metreden düştüğü
    const s = M.s[no];
    if (s.durum !== 'serbest' || M.t < s.dokT) return false;
    if (M.oyuncular[no].tip === 'tombik' && M.t > s.sarsikT) { s.sarsikT = M.t + 6; olay('sarsik', { no }); return false; }
    s.durum = 'sersem'; s.bitis = M.t + S.sersem; s.gorT = -1e9; s.sarsikT = -1e9;
    { const g = M.govde[no]; g.dash = 0; g.zv = 0; g.hava = false; g.zy = D.destek({ x: g.x, z: g.z, kat: g.kat, zy: g.zy || 0, hava: true }); g.y = D.yukseklik(g.x, g.z, g.kat) + g.zy; }      // havadaysa altındaki yere (ya da eşyanın üstüne) düşer
    yumurtaDusur(no);
    M.istat.vurus++;
    olay('sersem', dus > 0.3 ? { no, neden, dus: yuv(dus) } : { no, neden });
    return true;
  }
  function serbestBirak(no, x, z, kat, dok, zy = 0) {
    const s = M.s[no]; s.durum = 'serbest'; s.dokT = M.t + dok; s.kacis = 0;
    const p = { x, z, kat, zy };
    D.carpis(p, M.govde[no].r, { rol: 'sansar', tahta: M.tahta });
    isinla(no, p.x, p.z, kat, zy && D.destek({ ...p, hava: true }));
  }
  function ciftciSersem(sure, neden) {
    const cs = M.s[M.ciftci];
    if (cs.durum === 'sersem') { cs.bitis = Math.max(cs.bitis, M.t + sure); return; }
    cs.durum = 'sersem'; cs.bitis = M.t + sure;
    const cg = M.govde[M.ciftci];
    if (cs.tasinan >= 0) { const n = cs.tasinan; cs.tasinan = -1; const [x, z] = D.yanindaYer(cg.x, cg.z, cg.kat, cg.yaw + Math.PI, 1.3, M.govde[n].r, 'sansar', M.tahta); serbestBirak(n, x, z, cg.kat, 2.5); }
    olay('ciftciSersem', { neden, sure });
  }
  function hapseAt(no) {
    const s = M.s[no], cs = M.s[M.ciftci];
    cs.tasinan = -1;
    s.durum = 'hapis'; s.hapisBitis = M.t + HAPIS_SURE[Math.min(s.hapisSay, 2)]; s.hapisSay++;
    const dolu = sansarNolar().filter(n => n !== no && M.s[n].durum === 'hapis').length;
    const [x, z] = D.KAFES.yerler[dolu % 4];
    isinla(no, x, z, 0);
    M.istat.hapis++;
    olay('hapis', { no, sure: HAPIS_SURE[Math.min(s.hapisSay - 1, 2)] });
  }
  function kurtar(kurtaran) {
    const l = sansarNolar().filter(n => M.s[n].durum === 'hapis');
    l.forEach((n, i) => serbestBirak(n, D.KAFES.kapiX - 1.2, D.KAFES.kapiZ - 1.8 + i * 0.9, 0, 3));
    M.kur = 0; M.istat.kurtarma++; M.duyum = { x: D.KAFES.kapiX, z: D.KAFES.kapiZ, kat: 0, t: M.t };
    olay('kurtarildi', { nolar: l, kurtaran });
  }

  // ---------- Eylemler ----------
  // iddia: oyuncunun artı işaretinin üstünde durduğu sansar. Ekrandaki sansar ağ gecikmesi yüzünden gerçek yerinin biraz
  // gerisinde görünür; o sansar için pay genişletilir ki "tam üstüne sıktım ama tutmadı" olmasın. Duvar yine keser.
  function ates(no, yaw, pitch = 0, iddia = -1) {
    if (!Number.isFinite(pitch)) pitch = 0;
    pitch = Math.max(-1.45, Math.min(1.45, pitch));
    if (M.faz !== 'oyun' || no !== M.ciftci) return;
    const cs = M.s[no], g = M.govde[no];
    if (cs.durum !== 'serbest' || cs.tasinan >= 0 || cs.mermi <= 0 || M.t - cs.sonAtes < S.bekle || g.ucus) return;
    cs.mermi--; cs.sonAtes = M.t;
    if (cs.mermi <= 0) cs.dolumT = M.t + S.dolum;
    const cx = Math.cos(yaw), cz = Math.sin(yaw);
    const ox = g.x + cx * 0.6, oz = g.z + cz * 0.6;
    const duvar = D.isinKes(ox, oz, ox + cx * S.menzil, oz + cz * S.menzil, { kat: g.kat, mermi: true, tahta: M.tahta }) * S.menzil;
    let vurulan = -1, en = duvar, iddiaBoy = 0;
    sansarNolar().forEach(n => {
      const s = M.s[n], h = M.govde[n];
      if (s.durum !== 'serbest' || h.kat !== g.kat || M.t < s.dokT || h.ucus || D.guvenli(h.x, h.z, h.kat)) return;
      const dx = h.x - ox, dz = h.z - oz, boy = dx * cx + dz * cz;
      const pay = n === iddia ? 1.8 : 0;
      if (boy < (pay ? -0.5 : 0) || boy > en + (pay ? 0.5 : 0)) return;
      const yan = Math.abs(dx * cz - dz * cx), dik = Math.abs(g.y + 1.5 + Math.tan(pitch) * (boy + 0.6) - (h.y + 0.28));   // yatay ve dikey sapma
      if (yan < h.r + S.genis + boy * 0.02 + pay && dik < 0.62 + boy * 0.02 + pay * 0.6) { en = pay ? 0 : boy; vurulan = n; if (pay) iddiaBoy = Math.max(0.3, boy); }
    });
    // Katlar arası atış: yerden dama (yukarı nişan) ya da damdan yere (aşağı nişan)
    if (iddiaBoy) en = iddiaBoy;
    let iz = en / Math.max(0.25, Math.cos(pitch));   // izin 3B boyu (nişan açısı boyunca)
    if (pitch < 0) iz = Math.min(iz, (g.y + 1.5 - D.KAT_Y[g.kat]) / Math.max(0.05, -Math.sin(pitch)));   // yere çarpar
    for (const k of [katArasiHedef(g, yaw, pitch, iddia), ucanHedef(g, yaw, pitch, iddia)]) if (k && !iddiaBoy && (vurulan < 0 || k.l < en)) { vurulan = k.no; en = k.l; iz = k.l; }   // yukarı/aşağı atışı aşağıdaki duvar kesmez
    yay({ tip: 'ates', no, x: yuv(ox), z: yuv(oz), kat: g.kat, yaw: yuv(yaw), l: yuv(iz), v: vurulan, p: yuv(pitch) });
    gurultu(g.x, g.z, 24);
    if (vurulan >= 0) { if (M.govde[vurulan].ucus) havadanDusur(vurulan); else sersem(vurulan, 'tufek'); }
  }
  // Lastikten dama uçan sansar: çiftçi bahçedeyken ya da damdayken onu havada vurabilir. Arada ev varsa göremez.
  function ucanHedef(g, yaw, pitch, iddia = -1) {
    if (g.kat === 1 || g.kat === 0 && D.evIcinde(g.x, g.z)) return null;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), dx = Math.cos(yaw) * cp, dz = Math.sin(yaw) * cp, oy = g.y + 1.5;
    let en = null, el = 1e9;
    sansarNolar().forEach(n => {
      const s = M.s[n], h = M.govde[n];
      if (s.durum !== 'serbest' || M.t < s.dokT || !h.ucus) return;
      const vx = h.x - g.x, vy = h.y + 0.28 - oy, vz = h.z - g.z, t = vx * dx + vy * sp + vz * dz;
      if (t < 0 || t > S.menzil + 8) return;
      if (Math.hypot(vx - dx * t, vy - sp * t, vz - dz * t) > h.r + S.genis + 0.1 + (n === iddia ? 1.6 : 0)) return;
      const k = kenarMesafe(g.x, g.z, h.x, h.z);      // çizgi evin üstünden geçiyorsa damın kenarını aşmalı
      if (k !== null && oy + vy * k / Math.max(0.1, Math.hypot(vx, vz)) < (g.kat === 2 ? 6.95 : 7.2)) return;
      if (t < el) { el = t; en = n; }
    });
    return en === null ? null : { no: en, l: el };
  }
  // Havada tuzu yiyen sansar düşer: altı evse dama, değilse bahçeye. Tombik ilk vuruşta sarsılır ama uçmaya devam eder.
  function havadanDusur(n) {
    const h = M.govde[n], y0 = h.y, dam = D.evIcinde(h.x, h.z);
    if (M.oyuncular[n].tip === 'tombik' && M.t > M.s[n].sarsikT) return sersem(n, 'tufek');
    h.ucus = null; h.kat = dam ? 2 : 0; h.zy = 0; h.zv = 0; h.hava = false; D.carpis(h, h.r, { rol: 'sansar', tahta: M.tahta }); h.y = D.yukseklik(h.x, h.z, h.kat);
    return sersem(n, 'tufek', Math.max(0, y0 - h.y));
  }
  const nisanEgim = (g, h, d) => Math.atan2(h.y + 0.28 - (g.y + 1.5), Math.max(0.3, d));
  // Çiftçi evin dışında yerdeyken damdakini, damdayken dışarıda yerdekini vurabilir.
  // Mermi korkuluğun (7.2 m) üstünden geçmeli; sansar damın kenarına yakınsa görünür.
  function katArasiHedef(g, yaw, pitch, iddia = -1) {
    const disarida = g.kat === 0 && !D.evIcinde(g.x, g.z);
    if (!disarida && g.kat !== 2) return null;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), dx = Math.cos(yaw) * cp, dz = Math.sin(yaw) * cp;
    const ox = g.x, oy = g.y + 1.5, oz = g.z;
    let en = null, el = 1e9;
    sansarNolar().forEach(n => {
      const s = M.s[n], h = M.govde[n];
      if (s.durum !== 'serbest' || M.t < s.dokT || h.ucus) return;
      if (disarida ? h.kat !== 2 : !(h.kat === 0 && !D.evIcinde(h.x, h.z))) return;
      const vx = h.x - ox, vy = h.y + 0.4 - oy, vz = h.z - oz, t = vx * dx + vy * sp + vz * dz;
      if (t < 0 || t > S.menzil + 8) return;
      const yan = Math.hypot(vx - dx * t, vy - sp * t, vz - dz * t);
      if (yan > h.r + S.genis + 0.25 + (n === iddia ? 1.6 : 0)) return;
      // dam kenarına yakın olan görünür (alçak korkuluktan başı çıkar); ortadaki görünmez
      const yatay = Math.hypot(vx, vz), kenar = kenarMesafe(ox, oz, h.x, h.z);
      if (kenar === null) return;
      if (disarida ? yatay - kenar > 3 : kenar > 4) return;
      if (t < el) { el = t; en = n; }
    });
    return en === null ? null : { no: en, l: el };
  }
  // A'dan B'ye giden çizginin evin kenarını kestiği yere A'dan yatay uzaklık
  function kenarMesafe(ax, az, bx, bz) {
    const E = D.EV, dx = bx - ax, dz = bz - az;
    let t0 = 0, t1 = 1;
    for (const [p, d, a, b] of [[ax, dx, E.x1, E.x2], [az, dz, E.z1, E.z2]]) {
      if (Math.abs(d) < 1e-9) { if (p < a || p > b) return null; continue; }
      let ta = (a - p) / d, tb = (b - p) / d; if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return null;
    }
    const ic = D.evIcinde(ax, az), t = ic ? t1 : t0;
    return t * Math.hypot(dx, dz);
  }
  function eylem(no) {
    const g = M.govde[no], s = M.s[no];
    if (M.bitti || g.ucus) return;
    if (no === M.ciftci) {
      if (s.durum !== 'serbest' || s.tasinan >= 0) return;
      // 1) sersemlemiş ya da kapana kısılmış sansarı kucakla
      if (M.faz === 'oyun') {
        let en = null, ed = 2.0;
        sansarNolar().forEach(n => { const ss = M.s[n], h = M.govde[n]; if ((ss.durum === 'sersem' || ss.durum === 'kapan') && h.kat === g.kat && !D.guvenli(h.x, h.z, h.kat)) { const d = mesafe(g, h); if (d < ed) { ed = d; en = n; } } });
        if (en !== null) { M.s[en].durum = 'tasiniyor'; M.s[en].kacis = 0; s.tasinan = en; olay('kucakladi', { no: en }); return; }
      }
      // 2) ev kapısını aç / kapat (sadece çiftçi)
      {
        const k = D.ACIKLIKLAR.filter(a => a.tur === 'kapi' && a.kats.includes(g.kat)).map(a => [a, Math.hypot(g.x - a.cx, g.z - a.cz)]).filter(([, d]) => d < 2.3).sort((p, q) => p[1] - q[1])[0];
        if (k) { kapiDegis(k[0].id, no); return; }
      }
      // 3) tahta çak
      if (s.env.tahta > 0) {
        let en = null, ed = 9;
        D.ACIKLIKLAR.forEach(a => {
          if (a.tur === 'kapi' || M.tahta[a.id] >= D.TAHTA_KAT || !a.kats.includes(g.kat)) return;
          const d = Math.hypot(g.x - a.cx, g.z - a.cz);
          if (d < a.kirR + 0.5 && d < ed) { ed = d; en = a; }
        });
        if (en && !sansarNolar().some(n => { const h = M.govde[n]; return M.s[n].durum !== 'elendi' && h.x > en.x1 - 0.5 && h.x < en.x2 + 0.5 && h.z > en.z1 - 0.5 && h.z < en.z2 + 0.5 && en.kats.includes(h.kat); })) {
          M.tahta[en.id] = D.TAHTA_KAT; M.kirma[en.id] = 0; s.env.tahta--;
          olay('tahta', { id: en.id }); return;
        }
      }
      // 3) tünel ağzını kapat
      const ti = M.tunel.findIndex(t => g.kat === 0 && Math.hypot(g.x - t.x, g.z - t.z) < 1.8);
      if (ti >= 0) { M.tunel.splice(ti, 1); olay('tunelKapandi', {}); }
      return;
    }
    // sansar: tünelden geç
    if (s.durum !== 'serbest' || M.faz !== 'oyun' || M.t < s.tunelT || g.kat !== 0 || M.tunel.length < 2) return;
    const i = M.tunel.findIndex(t => Math.hypot(g.x - t.x, g.z - t.z) < 1.5);
    if (i < 0) return;
    const h = M.tunel[1 - i];
    s.tunelT = M.t + 1.5;
    { const [x, z] = D.yanindaYer(h.x, h.z, 0, 0, 0.9, g.r, 'sansar', M.tahta); isinla(no, x, z, 0); }      // tünelin yanındaki boş yere çıkar, duvarın içine değil
    olay('tunel', { no });
  }
  // kapı aç/kapat; eşikte sansar varken kapanmaz
  function kapiDegis(id, no) {
    const a = D.ACIKLIKLAR[id];
    if (!M.tahta[id] && [...sansarNolar(), M.ciftci].some(n => { const h = M.govde[n]; return M.s[n].durum !== 'elendi' && h.x > a.x1 - 0.5 && h.x < a.x2 + 0.5 && h.z > a.z1 - 0.6 && h.z < a.z2 + 0.6 && h.kat === 0; })) return false;
    M.tahta[id] = M.tahta[id] ? 0 : 1;
    olay('kapi', { id, acik: !M.tahta[id], no });
    return true;
  }
  function tuzakKur(no, tur) {
    if (no !== M.ciftci || M.bitti || !['kapan', 'yag', 'ip'].includes(tur)) return;
    const s = M.s[no], g = M.govde[no];
    if (s.durum !== 'serbest' || s.env[tur] <= 0 || g.ucus || D.merdivenTespit(g.x, g.z, g.kat)) return;
    if (M.tuzak.some(t => t.kat === g.kat && Math.hypot(t.x - g.x, t.z - g.z) < 1.4)) return;
    if (g.kat === 0 && D.ACIKLIKLAR.some(a => a.tur === 'kapi' && Math.hypot(g.x - a.cx, g.z - a.cz) < 2.4)) return;   // kapının önüne tuzak kurulmaz
    s.env[tur]--;
    M.tuzak.push({ id: M.tuzakNo++, tur, x: yuv(g.x), z: yuv(g.z), kat: g.kat });
    olay('tuzak', { tt: tur });
  }
  function yetenek(no, yaw) {
    const o = M.oyuncular[no], s = M.s[no], g = M.govde[no];
    if (o.rol !== 'sansar' || M.faz !== 'oyun' || s.durum !== 'serbest' || M.t < s.hazirT || g.ucus) return false;
    if (!Number.isFinite(yaw)) yaw = g.yaw;
    const k = K[o.tip];
    if (s.hak === undefined || s.hak <= 0) s.hak = k.hak || 1;   // Fişekçi: art arda 2 fişek, sonra bekleme
    switch (o.tip) {
      case 'tombik': s.atakT = M.t + 0.5; if (o.bot) D.atil(g, yaw, 5, 0.4, false); break;
      case 'simsek': if (o.bot) D.atil(g, yaw, 6.5, 0.32, true); break;
      case 'heybeli': {
        const y = M.yum.find(v => v.yer === 'tasi' && v.sahip === no); if (!y) return false;
        const uz = 9, f = D.isinKes(g.x, g.z, g.x + Math.cos(yaw) * uz, g.z + Math.sin(yaw) * uz, { kat: g.kat, rol: 'sansar', tahta: M.tahta });
        const l = Math.max(0, f * uz - 0.5);
        Object.assign(y, { yer: 'ucus', sahip: -1, u: { x0: g.x, z0: g.z, x1: g.x + Math.cos(yaw) * l, z1: g.z + Math.sin(yaw) * l, t0: M.t, sure: 0.35 + l * 0.04 }, kat: g.kat });
        break;
      }
      case 'fisekci': M.fuze.push({ x: g.x + Math.cos(yaw) * 0.6, z: g.z + Math.sin(yaw) * 0.6, kat: g.kat, yaw, kalan: 22, sahip: no }); break;
      case 'golge': s.gorT = M.t + k.sure; break;
      case 'kazmaci': {
        if (g.kat !== 0 || (g.zy || 0) > 0.2 || D.merdivenTespit(g.x, g.z, 0) || D.guvenli(g.x, g.z, 0) || Math.abs(g.z - D.TAS_DUVAR.z) < 1.5) return false;
        M.tunel.push({ x: yuv(g.x), z: yuv(g.z) });
        if (M.tunel.length > 2) M.tunel.shift();
        break;
      }
    }
    s.hak--;
    s.hazirT = M.t + (s.hak > 0 ? 0.8 : k.cd);
    olay('yet', { no, yt: o.tip, yaw: yuv(yaw) });
    return true;
  }
  function cirpin(no) {
    const s = M.s[no];
    if (s.durum !== 'tasiniyor') return;
    s.kacis += M.oyuncular[no].tip === 'tombik' ? 0.065 : 0.036;
    if (s.kacis >= 1) {
      const cg = M.govde[M.ciftci];
      M.istat.kacis++;
      olay('kacti', { no });
      ciftciSersem(2.6, 'kacis');   // ciftciSersem taşınanı bırakır
    }
  }

  // ---------- Karabaş: bahçede uyuyan bekçi köpeği ----------
  // Gürültüyü (koşma, tahta sökme, patlama, tüfek) duyarsa uyanır, sansarı bulup havlar: çiftçi yerini görür. Eve girmez.
  // Sinsi yürüyen, duvarın arkasındaki ve görünmez sansarı fark etmez. Göbek atağı ve yakınında patlayan fişek onu kaçırır.
  const KOPEK = { hiz: 6.3, gor: 13, sure: 9, dinlen: 7 };
  function gurultu(x, z, menzil) {
    const k = M.kopek; if (M.faz !== 'oyun' || k.durum === 'kork' || M.t < k.uykuT) return;
    if (Math.hypot(x - k.x, z - k.z) > menzil) return;
    if (k.durum === 'uyu' || k.durum === 'don') { k.durum = 'ara'; k.bitis = M.t + KOPEK.sure; k.hedef = -1; k.yolT = -1; olay('kopekUyandi', { x: yuv(k.x), z: yuv(k.z) }); }
    if (k.hedef < 0) { k.hx = x; k.hz = z; }
  }
  function kopekKork(x, z) { const k = M.kopek; if (k.durum === 'kork' || Math.hypot(x - k.x, z - k.z) > 4.5) return; k.durum = 'kork'; k.bitis = M.t + 8; k.hedef = -1; k.yolT = -1; olay('kopekKorktu', {}); }
  const kopekGorur = n => { const h = M.govde[n], s = M.s[n], k = M.kopek; return s.durum === 'serbest' && h.kat === 0 && !h.ucus && M.t >= s.gorT && !D.guvenli(h.x, h.z, 0) && !D.evIcinde(h.x, h.z) && Math.hypot(h.x - k.x, h.z - k.z) < KOPEK.gor && (!D.misirda(h.x, h.z) || Math.hypot(h.x - k.x, h.z - k.z) < 4); };
  function kopekTik(dt) {
    const k = M.kopek, Q = D.KULUBE, don = (a, q) => { let f = a - k.yaw; while (f > Math.PI) f -= 6.2832; while (f < -Math.PI) f += 6.2832; k.yaw += f * Math.min(1, dt * q); }; let hx = null, hz = 0, hiz = 0; k.h = 0;
    if (k.icte) {      // kulübenin içi: kapıdan düz girer, dönüp yüzünü kapıya verir; geçince çıkar
      const gir = k.durum === 'kork', tz = gir ? Q.z + 0.05 : Q.z - 1.45, d = Math.hypot(Q.x - k.x, tz - k.z);
      if (d > 0.05) { const v = Math.min(gir ? 2.6 : 1.9, d / dt); don(Math.atan2(tz - k.z, Q.x - k.x), 9); k.x += (Q.x - k.x) / d * v * dt; k.z += (tz - k.z) / d * v * dt; k.h = 1; }
      else if (gir) { k.h = 6; don(-Math.PI / 2, 5); if (M.t > k.bitis) { k.durum = 'don'; k.hedef = -1; k.yolT = -1; } } else k.icte = false;
      return;
    }
    if (k.durum === 'uyu') {
      k.h = 6; don(Q.yaw, 3); k.duy = Math.max(0, k.duy - dt * 0.4);
      if (M.faz === 'oyun') sansarNolar().forEach(n => { const h = M.govde[n], s = M.s[n]; if (s.durum !== 'serbest' || h.kat !== 0 || D.evIcinde(h.x, h.z) || h.sinsi || Math.hypot(h.vx || 0, h.vz || 0) < 1.5) return; const d = Math.hypot(h.x - k.x, h.z - k.z); if (d < 9) k.duy += dt * (1.5 - d / 9); });
      if (k.duy > 1) { k.duy = 0; gurultu(k.x, k.z, 1); } return;
    }
    if (k.durum === 'ara') {
      if (k.hedef < 0 || !kopekGorur(k.hedef)) { let en = -1, ed = 1e9; sansarNolar().forEach(n => { if (!kopekGorur(n)) return; const h = M.govde[n], d = Math.hypot(h.x - k.x, h.z - k.z) + (h.sinsi ? 5 : 0); if (d < ed && d < KOPEK.gor) { ed = d; en = n; } }); k.hedef = en; }
      if (k.hedef >= 0) { const h = M.govde[k.hedef], d = Math.hypot(h.x - k.x, h.z - k.z); if (d < 2.6) { k.h = 4; k.yaw = Math.atan2(h.z - k.z, h.x - k.x); if (M.t > k.isaretT) { k.isaretT = M.t + 2.5; M.duyum = { x: h.x, z: h.z, kat: 0, t: M.t }; olay('havladi', { no: k.hedef, x: yuv(h.x), z: yuv(h.z) }); } } else { hx = h.x; hz = h.z; hiz = KOPEK.hiz; } }
      else if (Math.hypot(k.hx - k.x, k.hz - k.z) > 2.5) { hx = k.hx; hz = k.hz; hiz = KOPEK.hiz * 0.8; } else k.h = 3;
      if (M.t > k.bitis) { k.durum = 'don'; k.uykuT = M.t + KOPEK.dinlen; k.hedef = -1; k.yolT = -1; }
    }
    if (k.durum === 'don' || k.durum === 'kork') {
      const kac = k.durum === 'kork', ex = kac ? Q.x : Q.yx, ez = kac ? Q.z - 1.45 : Q.yz, d = Math.hypot(ex - k.x, ez - k.z); if (d > (kac ? 0.35 : 0.2)) { hx = ex; hz = ez; hiz = kac ? 7.5 : Math.min(2.6, 0.6 + d * 1.6); } else if (kac) { k.icte = true; return; } else { k.durum = 'uyu'; k.duy = 0; k.uykuT = Math.max(k.uykuT, M.t + 3); }
    }
    if (hx === null) return;
    if (M.t > k.yolT) { k.yolT = M.t + 0.7; k.yol = D.yolBul(k.x, k.z, 0, hx, hz, 0, { rol: 'kopek', tahta: M.tahta }); }
    const p = D.yolIzle(k, k.yol, { rol: 'kopek', tahta: M.tahta }) || { x: hx, z: hz }, [gx, gz] = yon(k, p.x, p.z);
    const o = { x: k.x, z: k.z }; k.x += gx * hiz * dt; k.z += gz * hiz * dt; D.carpis(k, 0.4, { rol: 'kopek', tahta: M.tahta }); k.y = 0;
    const v = Math.hypot(k.x - o.x, k.z - o.z) / dt; if (v > 0.3) { const a = Math.atan2(k.z - o.z, k.x - o.x); let f = a - k.yaw; while (f > Math.PI) f -= 6.2832; while (f < -Math.PI) f += 6.2832; k.yaw += f * Math.min(1, dt * 9); k.h = v > 3.2 ? 2 : 1; }
  }

  // ---------- Botlar ----------
  const ZORLUK = { kolay: { rk: 0.90, sap: 0.17, bas: 4.5, cesur: 0.25 }, orta: { rk: 0.56, sap: 0.112, bas: 5.5, cesur: 0.5 }, zor: { rk: 0.26, sap: 0.05, bas: 6.5, cesur: 0.75 } };
  function yeniBot(o) { return { yol: null, yolT: -1e9, hedef: null, takT: -1e9, tx: 0, tz: 0, itT: -1e9, ix: 0, iz: 0, gorduT: {}, plan: null, sinsi: Math.random() < 0.6, cesur: Math.random() < (ZORLUK[M.ayar.botZorluk] || ZORLUK.orta).cesur, kacT: -1e9, kx: 0, kz: 0 }; }
  const Z = () => ZORLUK[M.ayar.botZorluk] || ZORLUK.orta;
  // hedefe giden yönü ver (yol bul + izle)
  function yolaGit(no, b, hx, hz, hkat) {
    const g = M.govde[no], rol = M.oyuncular[no].rol;
    const yeni = !b.hedef || b.hedef.kat !== hkat || Math.hypot(b.hedef.x - hx, b.hedef.z - hz) > 1.5;
    if ((yeni || M.t > b.yolT) && M.yolKota > 0) {
      M.yolKota--;
      b.hedef = { x: hx, z: hz, kat: hkat };
      b.yol = D.yolBul(g.x, g.z, g.kat, hx, hz, hkat, { rol, tahta: M.tahta });
      b.yolT = M.t + ras(0.9, 1.4);
    }
    if (M.t < b.itT) return [b.ix, b.iz];
    const p = D.yolIzle(g, b.yol, { rol, tahta: M.tahta });
    if (!p) { if (g.kat === hkat) return yon(g, hx, hz); return [0, 0]; }
    if (b.yol.length === 1 && g.kat === hkat && Math.hypot(g.x - hx, g.z - hz) < 0.4) return [0, 0];
    return yon(g, p.x, p.z);
  }
  function yon(g, x, z) { const dx = x - g.x, dz = z - g.z, l = Math.hypot(dx, dz); return l < 0.05 ? [0, 0] : [dx / l, dz / l]; }
  function takilmaKontrol(no, b, hareketli) {
    const g = M.govde[no];
    if (M.t > b.takT) {
      if (hareketli && Math.hypot(g.x - b.tx, g.z - b.tz) < 0.5 && !g.ucus) {
        const a = Math.random() * 6.28; b.itT = M.t + 0.5; b.ix = Math.cos(a); b.iz = Math.sin(a); b.yolT = -1;
      }
      b.takT = M.t + 1.4; b.tx = g.x; b.tz = g.z;
    }
  }
  // Çiftçi bu sansarı görüyor mu?
  function ciftciGorur(n) {
    const g = M.govde[M.ciftci], h = M.govde[n], s = M.s[n];
    if (h.kat !== g.kat || s.durum === 'hapis' || s.durum === 'elendi' || s.durum === 'tasiniyor' || D.guvenli(h.x, h.z, h.kat)) return false;
    const d = mesafe(g, h);
    if (d > 24) return false;
    if (M.t < s.gorT && d > 3) return false;
    if (D.misirda(h.x, h.z) && d > 5) return false;
    // arkasını görmez; çok yakındakinin ayak sesini duyar (sinsi yürüyeni duymaz)
    const a = Math.atan2(h.z - g.z, h.x - g.x) - g.yaw, izliyor = M.bot[M.ciftci]?.gorduT[n] !== undefined;
    if (d > (h.sinsi ? 2.2 : 4.5) && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > (izliyor ? 2.2 : 1.35)) return false;
    return D.isinKes(g.x, g.z, h.x, h.z, { kat: g.kat, gorus: true, tahta: M.tahta }) >= 1;
  }

  function botCiftci(no, b) {
    const g = M.govde[no], s = M.s[no], z = Z();
    if (s.durum !== 'serbest' || g.ucus) return [0, 0];
    // ----- hazırlık: tahta çak, tuzak kur -----
    if (M.faz === 'hazirlik') {
      if (!b.plan) {
        const ac = D.ACIKLIKLAR.map(a => a.id);
        const kapilar = karistir(ac.filter(i => D.ACIKLIKLAR[i].tur === 'kapak'));   // ev kapılarına tahta çakılmaz (kapı zaten kilitli)
        const pencereler = karistir(ac.filter(i => D.ACIKLIKLAR[i].tur === 'pencere'));
        const tahtalar = [...kapilar.slice(0, 2), ...pencereler, ...kapilar.slice(2)].slice(0, D.ENVANTER.tahta);
        b.plan = [];
        tahtalar.forEach(id => { const a = D.ACIKLIKLAR[id]; b.plan.push({ tur: 'tahta', x: a.ic[0], z: a.ic[1], kat: a.icKat }); });
        const sepetler = karistir(M.yum.map(y => y));
        for (let i = 0; i < D.ENVANTER.kapan; i++) { const y = sepetler[i % sepetler.length], a = ras(0, 6.28); b.plan.push({ tur: 'kapan', x: y.x + Math.cos(a) * 1.3, z: y.z + Math.sin(a) * 1.3, kat: y.kat }); }
        const yagYer = karistir(D.ACIKLIKLAR.filter(a => a.tur === 'pencere').map(a => [a.ic[0], a.ic[1], 0]));   // pencerelerin iç dibine
        for (let i = 0; i < D.ENVANTER.yag; i++) { const [x, zz, k] = yagYer[i]; b.plan.push({ tur: 'yag', x, z: zz, kat: k }); }
        karistir(D.GECIT.map(q => q)).slice(0, D.ENVANTER.ip).forEach(q => { const m = (q[2] + q[3]) / 2; b.plan.push({ tur: 'ip', x: q[0] === 'x' ? q[1] : m, z: q[0] === 'x' ? m : q[1], kat: q[4] }); });   // odalar arasındaki kemerlere
        b.plan.forEach(p => { const q = { x: p.x, z: p.z, kat: p.kat }; D.carpis(q, 0.5, { rol: 'ciftci', tahta: [] }); p.x = q.x; p.z = q.z; });
        // en yakından başlayarak sırala (kat değiştirmek pahalı)
        const sirali = []; let cx = g.x, cz = g.z, ck = g.kat;
        while (b.plan.length) {
          let en = 0, ed = 1e9;
          b.plan.forEach((p, i) => { const d = Math.hypot(p.x - cx, p.z - cz) + Math.abs(p.kat - ck) * 15; if (d < ed) { ed = d; en = i; } });
          const p = b.plan.splice(en, 1)[0]; sirali.push(p); cx = p.x; cz = p.z; ck = p.kat;
        }
        b.plan = sirali; b.planT = M.t + 8;
      }
      const p = b.plan[0];
      if (!p) return [0, 0];
      if (M.t > b.planT) { b.plan.shift(); b.planT = M.t + 8; return [0, 0]; }
      if (p.kat === g.kat && Math.hypot(p.x - g.x, p.z - g.z) < 0.8) {
        if (p.tur === 'tahta') eylem(no); else tuzakKur(no, p.tur);
        b.plan.shift(); b.planT = M.t + 8; return [0, 0];
      }
      const r = yolaGit(no, b, p.x, p.z, p.kat); takilmaKontrol(no, b, true); return r;
    }
    // ----- oyun -----
    if (s.tasinan >= 0) { const r = yolaGit(no, b, D.KAFES.kapiX - 0.3, D.KAFES.kapiZ, 0); takilmaKontrol(no, b, true); return r; }
    // sersem sansarı al
    let al = null, ad = 26;
    sansarNolar().forEach(n => { const ss = M.s[n], h = M.govde[n]; if ((ss.durum === 'sersem' || ss.durum === 'kapan') && h.kat === g.kat) { const d = mesafe(g, h); if (d < ad) { ad = d; al = n; } } });
    if (al === null) sansarNolar().forEach(n => { const ss = M.s[n], h = M.govde[n]; if (ss.durum === 'sersem' && ss.bitis - M.t > 2.5) { const d = mesafe(g, h) + Math.abs(h.kat - g.kat) * 8; if (d < ad) { ad = d; al = n; } } });
    if (al !== null) {
      const h = M.govde[al];
      if (h.kat === g.kat && ad < 1.7) { eylem(no); return [0, 0]; }
      const r = yolaGit(no, b, h.x, h.z, h.kat); takilmaKontrol(no, b, true); return r;
    }
    // görünen sansar: nişan al, vur
    let hedef = null, hd = 1e9;
    sansarNolar().forEach(n => {
      const ss = M.s[n];
      if (ss.durum !== 'serbest' || M.t < ss.dokT) return;
      if (!ciftciGorur(n)) { delete b.gorduT[n]; return; }
      if (b.gorduT[n] === undefined) b.gorduT[n] = M.t;
      const d = mesafe(g, M.govde[n]) - yumSay(n) * 6;
      if (d < hd) { hd = d; hedef = n; }
    });
    if (hedef !== null) {
      const h = M.govde[hedef], d = mesafe(g, h);
      const ongoru = Math.min(0.25, d / 60);
      const aim = Math.atan2(h.z + (h.vz || 0) * ongoru - g.z, h.x + (h.vx || 0) * ongoru - g.x);
      g.yaw = aim; g.egim = nisanEgim(g, h, d); g.nisT = M.t + 1.2;
      if (d < S.menzil - 2 && M.t - b.gorduT[hedef] > z.rk && s.mermi > 0) ates(no, aim + (Math.random() - 0.5) * 2 * z.sap, nisanEgim(g, M.govde[hedef], d));
      if (d > 7) { const r = yolaGit(no, b, h.x, h.z, h.kat); takilmaKontrol(no, b, true); return r; }
      return [Math.cos(aim) * 0.25, Math.sin(aim) * 0.25];
    }
    // damdaki sansar: aşağıdan yukarı nişan al (ya da damdan aşağıdakine)
    if (s.mermi > 0) {
      let dh = null, dd = 18;
      sansarNolar().forEach(n => {
        const h = M.govde[n], ss = M.s[n];
        if (ss.durum !== 'serbest' || h.kat === g.kat || M.t < ss.dokT || (M.t < ss.gorT)) return;
        const d = mesafe(g, h); if (d > dd) return;
        const yaw = Math.atan2(h.z - g.z, h.x - g.x), pitch = Math.atan2(h.y + 0.4 - (g.y + 1.5), d);
        const k = katArasiHedef(g, yaw, pitch);
        if (k && k.no === n) { dd = d; dh = { n, yaw, pitch }; }
      });
      if (dh) {
        g.yaw = dh.yaw; g.egim = dh.pitch; g.nisT = M.t + 1.2;
        if (b.gorduT[dh.n] === undefined) b.gorduT[dh.n] = M.t;
        if (M.t - b.gorduT[dh.n] > z.rk) ates(no, dh.yaw + (Math.random() - 0.5) * 2 * z.sap, dh.pitch + (Math.random() - 0.5) * z.sap);
        return [0, 0];
      }
    }
    // yerdeki yumurtanın başında nöbet tut (yumurta yerinde kalır)
    const yer = M.yum.filter(y => y.yer === 'yer').sort((a, c) => mesafe(g, a) - mesafe(g, c))[0];
    if (yer && mesafe(g, yer) < 30 && mesafe(g, yer) > 3.5) { const r = yolaGit(no, b, yer.x, yer.z, yer.kat); takilmaKontrol(no, b, true); return r; }
    // kırılan tahtayı yenile
    if (s.env.tahta > 0) {
      const a = D.ACIKLIKLAR.filter(a => a.tur !== 'kapi' && M.tahta[a.id] < D.TAHTA_KAT).sort((p, q) => Math.hypot(g.x - p.cx, g.z - p.cz) - Math.hypot(g.x - q.cx, g.z - q.cz))[0];
      if (a && Math.hypot(g.x - a.cx, g.z - a.cz) < 14) {
        if (g.kat === a.icKat && Math.hypot(g.x - a.ic[0], g.z - a.ic[1]) < 0.9) { eylem(no); return [0, 0]; }
        const r = yolaGit(no, b, a.ic[0], a.ic[1], a.icKat); takilmaKontrol(no, b, true); return r;
      }
    }
    // tünel ağzı
    const tn = M.tunel.find(t => Math.hypot(g.x - t.x, g.z - t.z) < 12 && g.kat === 0);
    if (tn) { if (Math.hypot(g.x - tn.x, g.z - tn.z) < 1.5) { eylem(no); return [0, 0]; } const r = yolaGit(no, b, tn.x, tn.z, 0); takilmaKontrol(no, b, true); return r; }
    // devriye: yumurtalı sepetler, kafes, son görülen yer
    if (M.duyum && M.t - M.duyum.t < 6 && M.duyum !== b.duyum) { b.duyum = M.duyum; b.devriye = { x: M.duyum.x, z: M.duyum.z, kat: M.duyum.kat }; b.devriyeT = M.t + 8; }
    if (!b.devriye || M.t > b.devriyeT || (b.devriye.kat === g.kat && Math.hypot(g.x - b.devriye.x, g.z - b.devriye.z) < 1.5)) {
      const adaylar = M.yum.filter(y => y.yer === 'sepet').map(y => ({ x: y.x, z: y.z, kat: y.kat }));
      if (sansarNolar().some(n => M.s[n].durum === 'hapis')) adaylar.push({ x: 6.2, z: 16.4, kat: 0 }, { x: -0.6, z: 15.4, kat: 0 });
      adaylar.push({ x: ras(-9, 9), z: ras(-6, -2), kat: 0 }, { x: ras(-3, 1), z: ras(3, 17), kat: 0 }, ...[0, 1].map(k => { const y = karistir(D.SEPET_YERLERI.filter(q => q[2] === k))[0]; return { x: y[0], z: y[1], kat: k }; }));
      b.devriye = adaylar[Math.floor(Math.random() * adaylar.length)];
      b.devriyeT = M.t + ras(6, 12);
    }
    const r = yolaGit(no, b, b.devriye.x, b.devriye.z, b.devriye.kat); takilmaKontrol(no, b, true); return r;
  }

  function botSansar(no, b, dt) {
    const g = M.govde[no], s = M.s[no], o = M.oyuncular[no], z = Z();
    if (s.durum === 'tasiniyor') { if (Math.random() < dt * z.bas) cirpin(no); return [0, 0]; }
    if (s.durum !== 'serbest' || g.ucus) return [0, 0];
    if (M.faz === 'hazirlik') {
      if (!b.bekle || M.t > b.bekleT) { b.bekle = { x: ras(-8, 8), z: ras(D.YUVA.z - 6, D.HAZIRLIK_SINIRI - 1) }; b.bekleT = M.t + ras(2, 5); }
      return Math.hypot(g.x - b.bekle.x, g.z - b.bekle.z) < 0.6 ? [0, 0] : yon(g, b.bekle.x, b.bekle.z).map(v => v * 0.5);
    }
    const C = M.govde[M.ciftci], cs = M.s[M.ciftci];
    const ayniKat = C.kat === g.kat, cd = ayniKat ? mesafe(g, C) : 99;
    const ciftciAktif = cs.durum === 'serbest' && !C.ucus;
    const tehlike = ciftciAktif && cs.tasinan < 0 && cd < 7 && M.t > s.dokT;
    const hazir = M.t >= s.hazirT;
    const yum = yumSay(no), kap = kapasite(no);
    // --- yetenekler ---
    if (hazir) {
      switch (o.tip) {
        case 'tombik': if (ciftciAktif && cd < 3.6) yetenek(no, Math.atan2(C.z - g.z, C.x - g.x)); break;
        case 'fisekci': {
          const tasiyor = cs.tasinan >= 0;
          if (ciftciAktif && cd < (tasiyor ? 16 : 11) && D.isinKes(g.x, g.z, C.x, C.z, { kat: g.kat, mermi: true, tahta: M.tahta }) >= 1) yetenek(no, Math.atan2(C.z + (C.vz || 0) * cd / 40 - g.z, C.x + (C.vx || 0) * cd / 40 - g.x));
          break;
        }
        case 'golge': if (ciftciAktif && cd < 11) yetenek(no); break;
        case 'simsek': if (tehlike) { const a = Math.atan2(g.z - C.z, g.x - C.x) + ras(-0.5, 0.5); yetenek(no, a); } break;
        case 'heybeli': if (yum > 0 && g.kat === 0 && Math.hypot(g.x - D.YUVA.x, g.z - D.YUVA.z) < 11 && D.isinKes(g.x, g.z, D.YUVA.x, D.YUVA.z, { kat: 0, rol: 'sansar', tahta: M.tahta }) >= 1) yetenek(no, Math.atan2(D.YUVA.z - g.z, D.YUVA.x - g.x)); break;
        case 'kazmaci': {
          if (g.kat !== 0 || D.merdivenTespit(g.x, g.z, 0) || D.guvenli(g.x, g.z, 0) || Math.abs(g.z - D.TAS_DUVAR.z) < 1.5) break;
          const yuvaya = Math.hypot(g.x - D.YUVA.x, g.z - D.YUVA.z), eve = Math.max(D.EV.x1 - g.x, g.x - D.EV.x2, D.EV.z1 - g.z, g.z - D.EV.z2);
          const varYuva = M.tunel.some(t => t.z < D.TAS_DUVAR.z + 12), varEv = M.tunel.some(t => t.z > -6);
          if (!varYuva && g.z > D.TAS_DUVAR.z + 2 && g.z < D.TAS_DUVAR.z + 7 && yuvaya < 18) yetenek(no);   // duvarın hemen önüne
          else if (!varEv && eve > 1.5 && eve < 5 && !D.evIcinde(g.x, g.z)) yetenek(no);
          break;
        }
      }
    }
    // tombik ve fişekçi tahtalı açıklıklara saldırır
    if (hazir && (o.tip === 'tombik' || o.tip === 'fisekci')) {
      const a = D.ACIKLIKLAR.find(a => a.tur !== 'kapi' && M.tahta[a.id] && a.kats.includes(g.kat) && Math.hypot(g.x - a.cx, g.z - a.cz) < (o.tip === 'tombik' ? 3 : 9));
      if (a && D.isinKes(g.x, g.z, a.cx, a.cz, { kat: g.kat, mermi: true, tahta: [] }) >= 1) yetenek(no, Math.atan2(a.cz - g.z, a.cx - g.x));
    }
    // önünde çakılı tahta varsa vur (tık tık)
    if (M.t >= (s.vurT ?? -9) && vur(no)) s.vurT += ras(0, 0.2);
    // --- hedef seç ---
    let hx, hz, hkat = 0;
    const musait = M.yum.filter(y => (y.yer === 'sepet' || y.yer === 'yer'));
    const tehlikeli = y => (ciftciAktif && y.kat === C.kat ? Math.max(0, 9 - mesafe(y, C)) * 3 : 0);
    const yumHedef = musait.map(y => ({ y, d: mesafe(g, y) + Math.abs(y.kat - g.kat) * 10 + tehlikeli(y) + (b.yumId === y.id ? -4 : 0) })).sort((a, c) => a.d - c.d)[0];
    const hapiste = sansarNolar().filter(n => M.s[n].durum === 'hapis');
    const kafesC = Math.hypot(C.x - D.KAFES.kapiX, C.z - D.KAFES.kapiZ);
    let kurtarici = false;
    if (hapiste.length && yum === 0) {
      const serbestler = sansarNolar().filter(n => M.s[n].durum === 'serbest' && M.yum.every(y => !(y.yer === 'tasi' && y.sahip === n))).sort((p, q) => Math.hypot(M.govde[p].x - D.KAFES.kapiX, M.govde[p].z - D.KAFES.kapiZ) - Math.hypot(M.govde[q].x - D.KAFES.kapiX, M.govde[q].z - D.KAFES.kapiZ));
      const acil = hapiste.some(n => M.s[n].hapisBitis - M.t < 15);
      kurtarici = (serbestler[0] === no || (acil && serbestler[1] === no)) && (b.cesur || acil || !ciftciAktif || C.kat !== 0 || kafesC > 9 || D.isinKes(C.x, C.z, D.KAFES.kapiX - 0.6, D.KAFES.kapiZ, { kat: 0, gorus: true, tahta: M.tahta }) < 1);
    }
    if (tehlike && !(o.tip === 'tombik' && hazir) && M.t > b.kacT) { const a = Math.atan2(g.z - C.z, g.x - C.x) + ras(-0.7, 0.7); b.kx = g.x + Math.cos(a) * 9; b.kz = g.z + Math.sin(a) * 9; b.kkat = g.kat; b.kacT = M.t + 1.4; }
    if (M.t < b.kacT - 0.2 && tehlike) { hx = b.kx; hz = b.kz; hkat = b.kkat; }
    else if (yum > 0 && (yum >= kap || !yumHedef || yumHedef.d > 14 || cd < 9)) { hx = D.YUVA.x; hz = D.YUVA.z + 1; hkat = 0; }
    else if (kurtarici) { hx = D.KAFES.kapiX - 0.6; hz = D.KAFES.kapiZ; hkat = 0; }
    else if (yumHedef) { hx = yumHedef.y.x; hz = yumHedef.y.z; hkat = yumHedef.y.kat; b.yumId = yumHedef.y.id; }
    else { hx = D.YUVA.x + ras(-4, 4); hz = D.YUVA.z + 4; hkat = 0; }
    // tünel kullan
    if (M.tunel.length === 2 && g.kat === 0 && M.t >= s.tunelT && hkat === 0) {
      const i = M.tunel.findIndex(t => Math.hypot(g.x - t.x, g.z - t.z) < 1.4);
      if (i >= 0) { const d = M.tunel[1 - i]; if (Math.hypot(d.x - hx, d.z - hz) + 6 < Math.hypot(g.x - hx, g.z - hz)) { eylem(no); return [0, 0]; } }
    }
    const r = yolaGit(no, b, hx, hz, hkat); takilmaKontrol(no, b, true);
    return r;
  }

  // ---------- Girdiler ----------
  function girdi(id, m) {
    if (!M || M.bitti) return;
    const o = M.oyuncular.find(x => x.id === id && !x.bot); if (!o) return;
    const no = o.no;
    switch (m.tip) {
      case 'ben': {
        const g = M.govde[no], s = M.s[no];
        if (!Array.isArray(m.d) || m.d.length < 6 || !m.d.slice(0, 6).every(Number.isFinite)) return;
        if (o.rol === 'sansar' && s.durum !== 'serbest' && s.durum !== 'hapis') return;
        if (o.rol === 'ciftci' && s.durum !== 'serbest') return;
        const is = M.isin[no];
        if (is) { if (Math.hypot(m.d[0] - is[0], m.d[1] - is[1]) > 3) return; delete M.isin[no]; }
        const ox = g.x, oz = g.z;
        [g.x, g.z] = m.d; g.kat = Math.max(0, Math.min(2, m.d[2] | 0)); g.yaw = m.d[3]; g.anim = m.d[4] | 0; g.sinsi = !!(g.anim & 32); g.y = m.d[5]; g.zy = Math.max(0, g.y - D.yukseklik(g.x, g.z, g.kat)); g.hava = !!(g.anim & 16); g.egim = Number.isFinite(m.d[6]) ? Math.max(-1.45, Math.min(1.45, m.d[6])) : 0;
        g.ucus = (g.anim & 4) ? (g.ucus || {}) : null;
        if (s.durum === 'hapis') { const I = D.KAFES.ic; g.x = Math.max(I.x1, Math.min(I.x2, g.x)); g.z = Math.max(I.z1, Math.min(I.z2, g.z)); g.kat = 0; g.ucus = null; }
        const dtt = Math.max(0.03, M.t - (g.sonBen ?? M.t - 0.066)); g.sonBen = M.t;
        g.vx = (g.x - ox) / dtt; g.vz = (g.z - oz) / dtt;
        break;
      }
      case 'ates': ates(no, +m.yaw, +m.p || 0, Number.isInteger(m.h) ? m.h : -1); break;
      case 'vur': vur(no); break;
      case 'e': eylem(no); break;
      case 'kur': tuzakKur(no, String(m.tur)); break;
      case 'yet': yetenek(no, +m.yaw); break;
      case 'cirpin': cirpin(no); break;
    }
  }
  // oyuncu çıktı: yerine bot geçer
  function cikis(id) {
    if (!M) return;
    const o = M.oyuncular.find(x => x.id === id && !x.bot); if (!o) return;
    o.bot = true; o.ad += ' 🤖';
    M.bot[o.no] = yeniBot(o);
    yay({ tip: 'botOldu', no: o.no, ad: o.ad });
  }

  // ---------- Zaman ----------
  function tik(dt) {
    if (!M) return;
    M.t += dt;
    if (M.bitti) { return; }
    if (M.faz === 'hazirlik' && M.t >= 0) { M.faz = 'oyun'; olay('basladi', {}); }
    M.yolKota = 2;
    const oyunda = M.faz === 'oyun';
    const C = M.govde[M.ciftci], cs = M.s[M.ciftci];
    // çiftçinin durumu
    if (cs.durum === 'sersem' && M.t >= cs.bitis) { cs.durum = 'serbest'; olay('ciftciAyildi', {}); }
    if (cs.mermi <= 0 && M.t >= cs.dolumT) { cs.mermi = S.sarjor; }
    // botlar
    for (const nos in M.bot) {
      const no = +nos, o = M.oyuncular[no], g = M.govde[no], s = M.s[no], b = M.bot[no];
      if (s.durum === 'elendi') continue;
      let gi = [0, 0];
      try { gi = o.rol === 'ciftci' ? botCiftci(no, b) : botSansar(no, b, dt); } catch (e) { console.warn('bot hatası', e); }
      if (M.bitti) return;
      const hareketli = (o.rol === 'ciftci' ? s.durum === 'serbest' : s.durum === 'serbest');
      if (!hareketli) continue;
      // bot çiftçi: kapalı kapıya gelince açar, uzaklaşınca arkasından kapatır
      if (o.rol === 'ciftci') D.ACIKLIKLAR.forEach(a => {
        if (a.tur !== 'kapi' || g.kat !== 0) return;
        const d = Math.hypot(g.x - a.cx, g.z - a.cz); b.actigi = b.actigi || {};
        if (M.tahta[a.id] && d < 1.7) { if (kapiDegis(a.id, no)) b.actigi[a.id] = true; }
        else if (!M.tahta[a.id] && b.actigi[a.id] && d > 3.2) { if (kapiDegis(a.id, no)) delete b.actigi[a.id]; }
      });
      const ox = g.x, oz = g.z;
      { const k = M.kopek; g.sinsi = o.rol === 'sansar' && oyunda && b.sinsi && k.durum === 'uyu' && g.kat === 0 && !D.evIcinde(g.x, g.z) && Math.hypot(g.x - k.x, g.z - k.z) < 9.5; }
      if (o.rol === 'sansar' && g.dash <= 0 && (gi[0] || gi[1]) && D.esikte(g, gi[0], gi[1], M.tahta)) D.zipla(g);      // pencerenin eşiği: zıplayıp girer
      D.adim(g, gi[0], gi[1], dt, hizCarpan(no) * (g.sinsi ? D.SINSI : 1), { rol: o.rol, tahta: M.tahta, hazirlik: M.faz === 'hazirlik', engel: engeller(no) });
      g.vx = (g.x - ox) / dt; g.vz = (g.z - oz) / dt; if (M.t > (g.nisT ?? -1)) g.egim = 0;
      g.anim = (g.hiz > 0.5 ? 2 : 0) | (g.dash > 0 ? 8 : 0) | (g.ucus ? 4 : 0) | (g.hava ? 16 : 0) | (g.sinsi ? 32 : 0) | (M.t < (g.nisT ?? -1) ? 64 : 0);
    }
    // sansarlar
    let tasinanGovde = null;
    sansarNolar().forEach(n => {
      const s = M.s[n], g = M.govde[n], o = M.oyuncular[n];
      if (s.durum === 'elendi') return;
      if ((s.durum === 'sersem' || s.durum === 'kapan') && M.t >= s.bitis) { serbestBirak(n, g.x, g.z, g.kat, s.durum === 'sersem' ? 1.5 : 0.5, g.zy || 0); olay('ayildi', { no: n }); return; }
      if (s.durum === 'tasiniyor') {
        s.kacis = Math.max(0, s.kacis - dt * 0.1);
        g.x = C.x + Math.cos(C.yaw) * 0.5; g.z = C.z + Math.sin(C.yaw) * 0.5; g.kat = C.kat; g.y = C.y + 1.05; g.yaw = C.yaw + Math.PI / 2;
        tasinanGovde = n;
        return;
      }
      if (s.durum === 'hapis') { if (M.t >= s.hapisBitis) { s.durum = 'elendi'; g.x = 0; g.z = -90; olay('elendi', { no: n }); } return; }
      if (s.durum !== 'serbest' || !oyunda || g.ucus) return;
      const havada = g.y - D.yukseklik(g.x, g.z, g.kat) > 0.3;   // zıplayan tuzağa basmaz
      // tuzaklar
      for (let i = M.tuzak.length - 1; i >= 0; i--) {
        const t = M.tuzak[i];
        if (!havada && t.tur === 'kapan' && t.kat === g.kat && Math.hypot(t.x - g.x, t.z - g.z) < 0.75 && M.t >= s.dokT) {
          M.tuzak.splice(i, 1); olay('kapandi', { x: t.x, z: t.z, kat: t.kat }); s.durum = 'kapan'; s.bitis = M.t + KAPAN_SURE; g.dash = 0; olay('kapan', { no: n, x: t.x, z: t.z }); return;
        }
        // çıngıraklı ip: basınca çalar, çiftçi yerini görür (sinsi yürüyen de takılır, zıplayan geçer)
        if (!havada && t.tur === 'ip' && t.kat === g.kat && Math.hypot(t.x - g.x, t.z - g.z) < 0.95 && M.t > (t.calT ?? -9)) { t.calT = M.t + 5; M.duyum = { x: t.x, z: t.z, kat: t.kat, t: M.t }; olay('cingirak', { no: n, x: t.x, z: t.z, kat: t.kat }); gurultu(t.x, t.z, 18); }
      }
      // tombik atağı
      if (M.t < s.atakT) {
        kopekKork(g.x, g.z);
        if (cs.durum === 'serbest' && C.kat === g.kat && mesafe(g, C) < 1.9) { s.atakT = 0; ciftciSersem(2.2, 'atak'); }
        if (M.t - (s.atakKir ?? -9) > 0.6) D.ACIKLIKLAR.forEach(a => { if (a.tur !== 'kapi' && M.tahta[a.id] && a.kats.includes(g.kat) && Math.hypot(g.x - a.cx, g.z - a.cz) < (a.tur === 'kapak' ? 2.6 : 2)) { tahtaKir(a.id, n, 1); s.atakKir = M.t; } });
      }
      // yumurta topla
      if (yumSay(n) < kapasite(n)) {
        const y = M.yum.find(y => (y.yer === 'sepet' || y.yer === 'yer') && y.kat === g.kat && Math.hypot(y.x - g.x, y.z - g.z) < 1.15);
        if (y) { Object.assign(y, { yer: 'tasi', sahip: n }); olay('aldi', { no: n, id: y.id }); }
      }
      // yuvaya teslim
      if (D.yuvada(g.x, g.z, g.kat)) M.yum.forEach(y => { if (y.yer === 'tasi' && y.sahip === n) teslimEt(y, n); });
    });
    // çiftçi kafese ulaştı
    if (cs.tasinan >= 0 && C.kat === 0 && Math.hypot(C.x - D.KAFES.kapiX, C.z - D.KAFES.kapiZ) < 1.7) hapseAt(cs.tasinan);
    // çiftçi yerdeki yumurtayı geri koyar
    kopekTik(dt);
    // yere düşen yumurta düştüğü yerde kalır (çiftçi başka yere götürmez)
    // kurtarma
    if (sansarNolar().some(n => M.s[n].durum === 'hapis')) {
      const kurt = sansarNolar().filter(n => M.s[n].durum === 'serbest' && M.govde[n].kat === 0 && Math.hypot(M.govde[n].x - D.KAFES.kapiX, M.govde[n].z - D.KAFES.kapiZ) < 2.4);
      if (kurt.length) { M.kur += dt; if (M.kur >= KURTARMA) kurtar(kurt[0]); } else M.kur = Math.max(0, M.kur - dt * 0.5);
    } else M.kur = 0;
    // fişekler
    for (let i = M.fuze.length - 1; i >= 0; i--) {
      const f = M.fuze[i], h = 24 * dt, cx = Math.cos(f.yaw), cz = Math.sin(f.yaw);
      const kes = D.isinKes(f.x, f.z, f.x + cx * h, f.z + cz * h, { kat: f.kat, mermi: true, tahta: M.tahta });
      let patla = false;
      if (cs.durum === 'serbest' && C.kat === f.kat && !C.ucus) {
        // çiftçiye çarpma: doğru parçasına uzaklık
        const dx = C.x - f.x, dz = C.z - f.z, boy = Math.max(0, Math.min(h * kes, dx * cx + dz * cz)), yan = Math.hypot(dx - cx * boy, dz - cz * boy);
        if (yan < 1.05) { f.x += cx * boy; f.z += cz * boy; patla = true; ciftciSersem(3, 'fisek'); }
      }
      if (!patla) {
        f.x += cx * h * kes; f.z += cz * h * kes; f.kalan -= h;
        if (kes < 1) {
          patla = true;
          D.ACIKLIKLAR.forEach(a => { if (a.tur !== 'kapi' && M.tahta[a.id] && a.kats.includes(f.kat) && f.x > a.x1 - 0.7 && f.x < a.x2 + 0.7 && f.z > a.z1 - 0.7 && f.z < a.z2 + 0.7) tahtaKir(a.id, f.sahip, 2); });
          f.x -= cx * Math.min(0.55, h * kes + 0.4); f.z -= cz * Math.min(0.55, h * kes + 0.4);   // duvarın içinde değil, önünde patlar
        } else if (f.kalan <= 0) patla = true;
      }
      if (patla) { M.fuze.splice(i, 1); olay('patlama', { x: yuv(f.x), z: yuv(f.z), kat: f.kat }); gurultu(f.x, f.z, 30); kopekKork(f.x, f.z); }
    }
    // uçan yumurtalar
    M.yum.forEach(y => {
      if (y.yer !== 'ucus') return;
      const p = Math.min(1, (M.t - y.u.t0) / y.u.sure);
      y.x = y.u.x0 + (y.u.x1 - y.u.x0) * p; y.z = y.u.z0 + (y.u.z1 - y.u.z0) * p;
      if (p >= 1) {
        if (D.yuvada(y.x, y.z, y.kat)) teslimEt(y, -1);
        else { y.yer = 'yer'; olay('dustu', { id: y.id }); }
      }
    });
    if (M.bitti) return;
    // bitiş
    const kalanlar = sansarNolar().filter(n => M.s[n].durum !== 'elendi');
    if (oyunda && (!kalanlar.length || kalanlar.every(n => M.s[n].durum === 'hapis'))) return oyunSonu('ciftci', 'yakaladi');
    if (oyunda && M.t >= M.ayar.sure) return oyunSonu('ciftci', 'sure');
    // durum yayını
    if (M.t - M.sonDurum >= 1 / 15) { M.sonDurum = M.t; durumYay(); }
  }
  function hizCarpan(no) {
    const o = M.oyuncular[no], s = M.s[no], g = M.govde[no];
    if (o.rol === 'ciftci') return s.tasinan >= 0 ? D.TASIRKEN_YAVAS : 1;
    let c = Math.pow(D.YUMURTA_YAVAS, yumSay(no));
    if (g.y - D.yukseklik(g.x, g.z, g.kat) < 0.3 && M.tuzak.some(t => t.tur === 'yag' && t.kat === g.kat && Math.hypot(t.x - g.x, t.z - g.z) < 1.5)) c *= D.YAG_YAVAS;
    if (M.t < s.sarsikT - 3.5) c *= 0.7;
    return c;
  }
  // Bir açıklıktan tahta sök (adet kadar). Hepsi gidince açıklık açılır.
  function tahtaKir(id, no, adet = 1) {
    if (!M.tahta[id]) return;
    M.tahta[id] = Math.max(0, M.tahta[id] - adet); M.kirma[id] = 0;
    if (M.tahta[id] === 0) { M.istat.tahtaKir++; olay('tahtaKirildi', { id, no }); gurultu(D.ACIKLIKLAR[id].cx, D.ACIKLIKLAR[id].cz, 22); }
    else olay('tahtaDustu', { id, no, kalan: M.tahta[id] });
  }
  // Sansar en yakındaki tahtaya vurur (tık tık). Her tahta VURUS kadar vuruşta düşer.
  function vur(no) {
    const o = M.oyuncular[no], s = M.s[no], g = M.govde[no];
    if (!o || o.rol !== 'sansar' || M.faz !== 'oyun' || s.durum !== 'serbest' || M.t < (s.vurT ?? -9)) return false;
    let en = null, ed = 1e9;
    D.ACIKLIKLAR.forEach(a => { if (a.tur === 'kapi' || !M.tahta[a.id] || !a.kats.includes(g.kat)) return; const d = Math.hypot(g.x - a.cx, g.z - a.cz); if (d < a.kirR + 0.5 && d < ed) { ed = d; en = a; } });
    if (!en) return false;
    s.vurT = M.t + 0.33;
    M.kirma[en.id] += o.tip === 'tombik' ? 2 : 1;
    olay('vur', { id: en.id, no }); gurultu(g.x, g.z, 15);
    if (M.kirma[en.id] >= D.VURUS) tahtaKir(en.id, no, 1);
    return true;
  }
  function teslimEt(y, no) {
    y.yer = 'teslim'; y.sahip = -1; M.teslim++;
    olay('teslim', { no, n: M.teslim, hedef: M.ayar.hedef });
    if (M.teslim >= M.ayar.hedef) oyunSonu('sansar', 'yumurta');
  }
  function yerineKoy(y) {
    const dolu = new Set(M.yum.filter(v => v.yer === 'sepet').map(v => v.sepet));
    const bos = D.SEPET_YERLERI.map((p, i) => i).filter(i => !dolu.has(i));
    const si = bos[Math.floor(Math.random() * bos.length)];
    const [x, z, kat] = D.SEPET_YERLERI[si];
    Object.assign(y, { yer: 'sepet', sepet: si, x, z, kat, sahip: -1 });
    olay('geriKoydu', { id: y.id });
  }
  function durumYay() {
    const o = M.oyuncular.map(p => {
      const g = M.govde[p.no], s = M.s[p.no];
      const kod = { serbest: 0, sersem: 1, kapan: 2, tasiniyor: 3, hapis: 4, elendi: 5 }[s.durum] || 0;
      const bay = (M.t < (s.gorT ?? -1e9) ? 1 : 0) | (M.t < (s.dokT ?? -1e9) ? 2 : 0) | (M.t < (s.sarsikT ?? -1e9) - 3.5 ? 4 : 0);
      return [p.no, yuv(g.x), yuv(g.z), g.kat, yuv(g.yaw), g.anim | 0, yuv(g.y), kod, p.rol === 'sansar' ? yumSay(p.no) : 0, bay,
        p.rol === 'sansar' ? yuv(Math.max(0, s.hazirT - M.t)) : 0,
        s.durum === 'hapis' ? yuv(s.hapisBitis - M.t) : s.durum === 'sersem' || s.durum === 'kapan' ? yuv(s.bitis - M.t) : s.durum === 'tasiniyor' ? yuv(s.kacis) : 0];
    });
    const cs = M.s[M.ciftci];
    yay({
      tip: 'd', t: yuv(M.t), faz: M.faz, o,
      c: [cs.tasinan, cs.mermi, cs.mermi > 0 ? 0 : yuv(Math.max(0, cs.dolumT - M.t)), cs.durum === 'sersem' ? yuv(cs.bitis - M.t) : 0, cs.env.tahta, cs.env.kapan, cs.env.yag, cs.env.ip, yuv(M.govde[M.ciftci].egim || 0)],
      y: M.yum.map(y => [y.id, { sepet: 0, yer: 1, tasi: 2, teslim: 3, ucus: 4 }[y.yer], yuv(y.x), yuv(y.z), y.kat, y.sahip]),
      th: M.tahta.map(Number), kr: M.kirma.map(k => yuv(k / D.VURUS)),
      tz: M.tuzak.map(t => [t.id, t.tur === 'kapan' ? 0 : t.tur === 'yag' ? 1 : 2, t.x, t.z, t.kat]),
      tn: M.tunel.map(t => [t.x, t.z]),
      f: M.fuze.map(f => [yuv(f.x), yuv(f.z), f.kat, yuv(f.yaw)]),
      kur: yuv(M.kur / KURTARMA), ts: M.teslim,
      kp: [yuv(M.kopek.x), yuv(M.kopek.z), yuv(M.kopek.yaw), M.kopek.h, M.kopek.h === 4 ? M.kopek.hedef : -1],
    });
  }
  function oyunSonu(kazanan, neden) {
    if (M.bitti) return;
    M.bitti = true; M.faz = 'son';
    durumYay();
    setTimeout(() => { if (M) yay({ tip: 'son', kazanan, neden, teslim: M.teslim, hedef: M.ayar.hedef, istat: M.istat, sure: yuv(Math.max(0, M.t)) }); }, SON_BEKLE * 1000);
    if (isci) { isci.terminate(); isci = null; } clearInterval(sayac); sayac = null;
  }

  return {
    baslat, durdur, tik, girdi, cikis,
    get durum() { return M; },
  };
})();
if (typeof module !== 'undefined') module.exports = Motor;
