// =============================================================
// Kümes Soygunu - SAHNE: her şeyi bir araya getirir.
// Yükleme, günün saati, karakterlerin oynatılması, omuz kamerası, menüdeki takım fotoğrafı, neyin ne zaman çizileceği.
// Modeller: ev.js, esya.js, bahce.js, hayvan.js, insan.js, nesne.js · görüntü: gorsel.js, gok.js, isik.js, efekt.js · fizik: fizik.js, oynak.js
// Kurallar burada değil: dunya.js ve motor.js. Neyin nerede olduğunu oyun.js söyler.
// =============================================================

const Sahne = (() => {
  const T = THREE, D = Dunya, KY = D.KAT_Y, { PI, sin, cos, min, max, hypot, abs, atan, atan2, random, sqrt, floor, exp, sign } = Math;
  const kis = (v, a, b) => (v < a ? a : v > b ? b : v), yum = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, yak = (e, h, s, dt) => e + (h - e) * (1 - exp(-dt * s)), rn = a => (random() - 0.5) * 2 * a;
  const RENKLER = [0xffd84a, 0xff5a5a, 0x4ac0ff, 0x6ce07a, 0xc07aff, 0xff9a3a], hex = n => '#' + n.toString(16).padStart(6, '0');
  const SES = (ad, x, y, z, g) => { if (typeof Ses !== 'undefined' && Ses.yer) Ses.yer(ad, x, y, z, g); };
  const scene = new T.Scene(), kamera = new T.PerspectiveCamera(70, 1, 0.08, 2600);
  let hazirMi = false, SAAT = '', GECE = 0, YAG = 0, sn = 0, alisma = 0, uyum = 1, evIsik = 1;
  const KAR = [], KAPI = {}, tuzaklar = new Set(), fuzeler = [], isaretler = new Map();

  // ================= Merdiven ve zemin =================
  const MER = D.MERDIVENLER, DAL = MER.find(m => m.tur === 'agac'), icinde = (m, x, z) => x > m.x1 && x < m.x2 && z > m.z1 && z < m.z2, oran = (m, x, z) => kis(((m.eks === 'z' ? z : x) - m.alt) / (m.ust - m.alt), 0, 1), rampa = (m, x, z) => KY[m.katAlt] + (KY[m.katUst] - KY[m.katAlt]) * oran(m, x, z);
  // (x, z)'de, y yüksekliğindeki ayağın basacağı yer: merdivende basamağın üstü, dalda dalın sırtı
  // Eşyanın üstündeyse eşyanın tepesi: patiler masaya, samana, köke basar
  function zeminH(x, z, y) { if (DAL && icinde(DAL, x, z)) { const h = max(rampa(DAL, x, z), D.tumsek(x, z)); if (abs(h - y) < 0.8) return h; } return max(Fizik.yerY(x, z, y + 0.22), D.ustY(x, z, y + 0.26)); }
  function basamak(x, z, y) { for (const m of MER) { if (m === DAL || !icinde(m, x, z)) continue; const t = oran(m, x, z); if (t <= 0 || t >= 1 || abs(rampa(m, x, z) - y) > 0.7) continue; const n = Fizik.BAS[m.tur] * t; return [n - floor(n)]; } return null; }

  // ================= Yükleme =================
  const nefes = () => new Promise(r => { let b = false; const f = () => { if (!b) { b = true; setTimeout(r, 0); } }; requestAnimationFrame(f); setTimeout(f, 70); });
  async function hazirla(kanvas, ilerle = () => { }, saat = 'ikindi') {
    const is = [
      ['Güneş doğuyor', 3, async p => { Gorsel.kur(kanvas); Doku.gurultuKur(); kamera.layers.set(0); scene.add(kamera); Gorsel.gunesKur(scene); Gok.kur(scene); p(0.3); await nefes(); Alet.malzemeler(); Isik.kur(); await Alet.resimYukle(); }],
      ['Sansarlar uyanıyor', 3, () => { Hayvan.kur(scene); Hayvan.zeminY = zeminH; }],
      ['Çiftçi çizmelerini giyiyor', 3, async () => { await Insan.hazirla(scene); Insan.zeminY = zeminH; Insan.basamak = basamak; }],
      ['Ev döşeniyor', 5, () => { Ev.kur(scene); }],
      ['Çimenler uzuyor', 3, async p => { Bahce.kur(scene); p(0.7); await nefes(); Gorsel.ORTAK.zIsikH.value = Ev.isikHaritasi(); Kumas.kur(); Kumas.bagla([Ev.G.ic0, Ev.G.ic1, scene.getObjectByName('camasir')]); }],
      ['Kapanlar yağlanıyor', 2, () => { Fizik.kur(); Efekt.kur(scene); Oynak.kur(scene); Nesne.kur(scene); D.ACIKLIKLAR.forEach(a => { if (a.tur === 'kapi') KAPI[a.id] = Nesne.kapiYap(a); }); Efekt.yerlestir({ baca: [Ev.bacaYeri, { x: 9.3, y: 8.15, z: 1.5, guc: 0.8 }], ocak: Esya.ocakYeri.map(o => (Array.isArray(o) ? { x: o[0], y: o[1], z: o[2] } : o)), lamba: Alet.lambalar, cicek: [] }); tahtalar(MENU_TAHTA, null, true); }],
      ['Gökyüzü boyanıyor', 2, async p => { const g = Gok.hazirla(saat); if (g) while (!g.adim(64)) { p(g.oran); await nefes(); } }],
      ['Lambalar yakılıyor', 9, async p => { isikAyarla(saat); await derle(v => p(v * 0.55)); saatAyarla(saat); await isit(v => p(0.55 + 0.45 * v)); }],
    ];
    const top = is.reduce((a, b) => a + b[1], 0); let v = 0; for (const [ad, w, f] of is) { ilerle(v / top, ad); await nefes(); await f(p => ilerle((v + w * p) / top, ad)); v += w; } ilerle(1, 'Hazır'); hazirMi = true;
    Gorsel.onarinca(() => { Gok.unut(); setTimeout(() => saatAyarla(SAAT), 0); }); Gorsel.degisince(() => { Bahce.otTamamla(scene); /* düşük ayarla açılıp yükseltilince uzun otlar da gelir */ Bahce.otlar.forEach(m => { m.visible = Gorsel.A.ot > 0; }); if (!Gok.varMi(SAAT)) saatAyarla(SAAT); });
  }
  // Bütün gölgelendiriciler aynı anda (ekran kartı sürücüsünün bütün çekirdeklerinde) derlenir; sonra dokular yüklensin diye birkaç yere bakılır: oyunun ilk saniyeleri takılmaz
  async function derle(p) {
    const ren = Gorsel.ren; Gorsel.boyutla(false); kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); gorHepsi(); if (!ren.compileAsync) return; const L = [scene, Gorsel.ekSahne, Gorsel.kiranSahne].filter(Boolean); let bit = 0;
    for (const q of L) { ren.setRenderTarget(Gorsel.hedefler.ana || null); let is; try { is = ren.compileAsync(q, kamera); } catch (e) { } ren.setRenderTarget(null); await Promise.race([is, new Promise(r => setTimeout(r, 15000))]).catch(() => { }); p(++bit / L.length); await nefes(); }
  }
  async function isit(p) {
    const Y = [[[-9, 1.4, 8], [-12, 1, 12]], [[0, 1.6, 12], [0, 1.4, 0]], [[10, 1.5, 6], [6, 1, 2]], [[0, 4.8, 12], [2, 4, 4]], [[-7, 2, -14], [0, 2, 0]], [[0, 1.2, -38], [0, 1, -46]]]; for (let i = 0; i < Y.length; i++) { kamera.position.set(...Y[i][0]); kamera.lookAt(...Y[i][1]); kamera.updateMatrixWorld(); Efekt.guncelle(1 / 60, kamera); Gorsel.golgeYenile(); Gorsel.ciz(scene, kamera, 1 / 60); p((i + 1) / Y.length); await nefes(); }
  }

  // ================= Günün saati =================
  const SAATLER = { sabah: ['🌅', 'Sabah'], ogle: ['☀️', 'Öğle'], ikindi: ['🌤️', 'İkindi'], aksam: ['🌇', 'Akşam'], gece: ['🌙', 'Gece'], yagmur: ['🌧️', 'Yağmur'] };
  const ODALAR = [[0, 8, 1.3], [0, 16, 1.3], [-9, 8, 1.3], [-9, 16, 1.3], [9, 5, 1.3], [7, 15, 1.3], [-9, 6, 4.6], [0, 10, 4.6], [9, 10, 4.6]], bakY = new T.Vector3();
  // Göz loş odaya alışır: bakılan yerin ışığı evin ortalamasından azsa görüntü yavaşça aydınlanır (kafes odası gibi)
  function gozUyumu(kp, ic) { if (!ic) return 1; kamera.getWorldDirection(bakY); let L = 0; for (const u of [0, 1.4, 2.8]) L += Isik.aydinlik(kp.x + bakY.x * u, kis(kp.y + bakY.y * u, 0.4, 6), kp.z + bakY.z * u) / 3; return kis(Math.pow(evIsik / max(0.02, L), 0.42), 0.95, 1.55); }
  function isikAyarla(ad) {
    if (!Gok.SAATLER[ad]) ad = 'ikindi'; SAAT = ad; GECE = { gece: 1, aksam: 0.4 }[ad] || 0; YAG = ad === 'yagmur' ? 1 : 0;
    scene.environment = Gok.ayarla(ad, [0.18, 0.18, 0.105]); Isik.saat(ad); evIsik = ODALAR.reduce((t, [x, z, y]) => t + Isik.aydinlik(x, y, z), 0) / ODALAR.length; lambaYaz(1); Gorsel.ORTAK.zLambaDis.value = GECE ? 0.3 + 0.7 * GECE : 0; Gorsel.ORTAK.zGecIs.value.setRGB(0.10, 0.14, 0.245).multiplyScalar(ad === 'gece' ? 1 : 0); Alet.M.isik_alev.color.setRGB(1, 0.62, 0.25).multiplyScalar(1.5 + 7.5 * GECE); Bahce.gece(GECE > 0.2); Hayvan.gece = GECE ** 3; Efekt.ortam({ ad, gece: GECE, yagmur: YAG });
  }
  function saatAyarla(ad) { isikAyarla(ad); Gorsel.kesinti(); yansit(); Gorsel.golgeYenile(); if (typeof Ses !== 'undefined') Ses.ortam?.({ saat: SAAT, gece: GECE, yagmur: YAG }); }
  // Bekleme odasında, oyunu takmadan: gökyüzünü her karede birkaç satır boyar
  let gokIs = null, istenen = '';
  function saatHazirla(ad) { if (!hazirMi || !Gok.SAATLER[ad] || Gok.varMi(ad) || gokIs?.ad === ad) return; gokIs = Gok.hazirla(ad); if (gokIs) gokIs.ad = ad; }
  // Hazır olunca (kararıp açılarak) o saate geçer
  function saatIste(ad) { if (!Gok.SAATLER[ad]) return; istenen = ad; saatHazirla(ad); }
  function lambaYaz(k) { const l = Isik.lamba * k, L = Gorsel.ORTAK.zLamba.value; L.setRGB(l, l * 0.76, l * 0.50); }
  // Odanın ortasından çekilen küp fotoğraf: parlak yüzeyler pencereyi ve lambayı yansıtır
  function yansit() { const p = new T.Vector3(-9.3, 1.5, 7.9); gorHepsi(); const t = Gorsel.yansimaCek(scene, p, KAR.map(K => K.m.g).filter(Boolean)); for (const m of [...Object.values(Alet.M), Nesne.Z.yagIc]) if (m?.defines?.ZIC) { const ilk = !m.envMap; m.envMap = t; if (ilk) m.needsUpdate = true; } Gorsel.ORTAK.zYansO.value = max(0.05, Isik.aydinlik(p.x, p.y, p.z)); }

  // ================= Görünürlük (hız) =================
  // Kameranın bulunduğu odadan başlar; kemerlerden, pencerelerden ve merdiven boşluğundan hangi odanın görülebildiğini plan üzerinde
  // açıyla izler. Görülmeyen oda, arkada kalan cephe, evin arkasındaki bahçe çizilmez; gölgesi ise sürer (Gorsel.GK katmanı).
  const _fr = new T.Frustum(), _pm = new T.Matrix4(), B3 = (a, b, c, d, e, f) => new T.Box3(new T.Vector3(a, b, c), new T.Vector3(d, e, f)), E = D.EV, UST = D.OLCU.ust, CU = D.CUMBA;
  const PARCA = { s: [['ic0', 's0', -15, 0, -4, 10], ['ic0', 's1', -15, 10, -4, 20]], h: [['ic0', 'h0', -4, 0, 4, 10], ['ic0', 'h1', -4, 10, 4, 20]], m: [['ic0', 'm', 4, 0, 15, 10]], k: [['ic0', 'k', 4, 10, 15, 20]], y: [['ic1', 'y0', -15, 0, -4, 10], ['ic1', 'y1', -15, 10, -4, 20]], o: [['ic1', 'o0', -4, -1.3, 4, 10], ['ic1', 'o1', -4, 10, 4, 20]], d: [['ic1', 'd0', 4, 0, 15, 10], ['ic1', 'd1', 4, 10, 15, 20]] };
  const odaAd = (x, z, kat) => kat ? (x < -4 ? 'y' : x > 4 ? 'd' : 'o') : x < -4 ? 's' : x > 4 ? (z < 10 ? 'm' : 'k') : 'h';
  const KOM = { s: [], h: [], m: [], k: [], y: [], o: [], d: [] }, PENC = [];
  D.GECIT.forEach(([ek, c, a, b, kat]) => { const x = ek === 'x', g = x ? [c, a, c, b] : [a, c, b, c], y = KY[kat], kutu = B3(g[0] - 0.15, y, g[1] - 0.15, g[2] + 0.15, y + 2.55, g[3] + 0.15), m = (a + b) / 2, A1 = x ? odaAd(c - 1, m, kat) : odaAd(m, c - 1, kat), A2 = x ? odaAd(c + 1, m, kat) : odaAd(m, c + 1, kat); KOM[A1].push({ oda: A2, g, kutu }); KOM[A2].push({ oda: A1, g, kutu }); });
  { const ekle = (yon, kat, a, b, y1, y2, sab) => { const yz = yon === 'on' || yon === 'arka', c = sab ?? { on: E.z1, arka: E.z2, bati: E.x1, dogu: E.x2 }[yon], g = yz ? [a, c, b, c] : [c, a, c, b], m = (a + b) / 2, oda = yz ? odaAd(m, yon === 'on' ? 1 : 19, kat) : odaAd(yon === 'bati' ? -14 : 14, m, kat); PENC.push({ yon, kat, oda, g, kutu: B3(g[0] - 0.3, y1, g[1] - 0.3, g[2] + 0.3, y2, g[3] + 0.3) }); };
    D.ACIKLIKLAR.forEach(a => { if (a.tur === 'kapak') return; const w = a.x2 - a.x1, yz = w > a.z2 - a.z1, yon = yz ? (a.cz < 10 ? 'on' : 'arka') : a.cx < 0 ? 'bati' : 'dogu'; ekle(yon, 0, yz ? a.x1 : a.z1, yz ? a.x2 : a.z2, 0, 2.5); }); for (const yon in UST) UST[yon].forEach(([a, b]) => ekle(yon, 1, a, b, 3.95, 5.7)); ekle('on', 1, CU.x1, CU.x2, 3.2, 6.2, CU.z); [CU.x1, CU.x2].forEach(x => PENC.push({ yon: 'on', kat: 1, oda: 'o', g: [x, CU.z, x, 0], kutu: B3(x - 0.2, 3.2, CU.z, x + 0.2, 6.2, 0) })); }
  const KUT = { mUst: B3(1.4, 3.2, 6.5, 3.7, 6.3, 12.9), mAlt: B3(1.4, 0, 6.5, 3.7, 3.2, 12.9), kapak: B3(-3.7, 5.6, 9.5, -1.7, 6.7, 12.9), ev: B3(-15.8, 0, -1.6, 15.8, 6.9, 20.8) };
  // açı aralığı: [orta, yarım genişlik]; yarım ≥ π her yön demek
  const sar = a => a - 2 * PI * Math.round(a / (2 * PI)), HER = [0, 9];
  function aralik(px, pz, g) { const ax = g[0] - px, az = g[1] - pz, bx = g[2] - px, bz = g[3] - pz, dx = bx - ax, dz = bz - az, t = kis(-(ax * dx + az * dz) / (dx * dx + dz * dz || 1), 0, 1); if (hypot(ax + dx * t, az + dz * t) < 0.5) return HER; const a = atan2(az, ax), u = sar(atan2(bz, bx) - a); return [a + u / 2, abs(u) / 2 + 0.004]; }
  function aralikK(px, pz, x1, z1, x2, z2) { if (px > x1 && px < x2 && pz > z1 && pz < z2) return HER; const c = atan2((z1 + z2) / 2 - pz, (x1 + x2) / 2 - px); let w1 = 0, w2 = 0; for (const [x, z] of [[x1, z1], [x2, z1], [x1, z2], [x2, z2]]) { const u = sar(atan2(z - pz, x - px) - c); w1 = min(w1, u); w2 = max(w2, u); } return [c + (w1 + w2) / 2, (w2 - w1) / 2]; }
  function kesis(a, b) { if (a[1] > PI) return b; if (b[1] > PI) return a; const u = sar(b[0] - a[0]), l = max(-a[1], u - b[1]), h = min(a[1], u + b[1]); return l > h ? null : [a[0] + (l + h) / 2, (h - l) / 2]; }
  // plan üzerinde: kamera ile nokta arasına ev giriyor mu
  function evArada(px, pz, qx, qz) { let a = 0, b = 1; for (const [p, u, l, h] of [[px, qx - px, E.x1 + 0.3, E.x2 - 0.3], [pz, qz - pz, E.z1 + 0.3, E.z2 - 0.3]]) { if (abs(u) < 1e-6) { if (p < l || p > h) return false; continue; } const s = (l - p) / u, t = (h - p) / u; a = max(a, min(s, t)); b = min(b, max(s, t)); } return a < b; }
  const CEP = { on: [], arka: [], bati: [], dogu: [[17, 7.8], [19.2, 7.8], [19.2, 10.2], [17, 10.2]] }; for (let i = -16; i <= 16; i += 4) { CEP.on.push([i, -1.5]); CEP.arka.push([i, 21]); } for (let i = -1; i <= 21; i += 4) { CEP.bati.push([-16.2, i]); CEP.dogu.push([16.2, i]); }
  const CEPK = { on: [-16, -1.5, 16, 1], arka: [-16, 19, 16, 21], bati: [-16, -1, -14, 21], dogu: [14, -1, 19, 21], dam: [-15, 0, 15, 20, 7], damUst: [-15, 0, 15, 20, 8] };
  const goz = new Set(), dis = []; let disGor = true, ziyaret = 0;
  const katman = (L, v) => { const m = v ? 1 : 1 << Gorsel.GK; for (const o of L) o.layers.mask = m; };
  // Bölünmüş takım (Alet.Torba): hal 0 gizli (yalnız gölge) · 1 yakın (ayrıntılı) · 2 uzak (sade)
  function takim(g, hal) { const u = g.userData; if (u.hal === hal) return; u.hal = hal; const G5 = 1 << Gorsel.GK; for (const o of u.H) o.layers.mask = hal ? 1 : G5; for (const o of u.U) o.layers.mask = hal === 2 ? 1 : G5; for (const o of u.N) o.layers.mask = hal === 1 ? 1 : 0; }
  const uzaklik = (px, pz, a, b, c, d) => hypot(max(a - px, 0, px - c), max(b - pz, 0, pz - d)), hal = (g, v, u, es) => (!v ? 0 : u < es + (g.userData.hal === 1 ? 1.2 : 0) ? 1 : 2);
  function gez(oda, px, pz, a, derin) {
    if (++ziyaret > 60) return; for (const p of PARCA[oda]) if (!goz.has(p[1]) && kesis(a, aralikK(px, pz, p[2], p[3], p[4], p[5]))) goz.add(p[1]);
    if (derin === 0 || disGor) for (const p of PENC) if (p.oda === oda && _fr.intersectsBox(p.kutu)) { const q = kesis(a, aralik(px, pz, p.g)); if (q) { goz.add(p.yon); dis.push(q); } }
    if (derin > 3) return; for (const k of KOM[oda]) { if (!_fr.intersectsBox(k.kutu)) continue; const q = kesis(a, aralik(px, pz, k.g)); if (q) gez(k.oda, px, pz, q, derin + 1); }
  }
  // döşemedeki delikten (merdiven boşluğu, dam kapağı) bakınca öbür katta hangi kemerin ardı görünüyor: ışın döşeme hizasını delikte mi geçiyor
  const DEL = { ic: [1.38, 6.48, 3.72, 12.92, 3.15], kapak: [-3.72, 9.48, -1.68, 12.92, 6.3] }, KAC = [0.02, 0.26, 0.5, 0.74, 0.98];
  function delikten(p, x, y, z, d) { const t = (d[4] - p.y) / (y - p.y); if (!(t > 0 && t < 1)) return false; const u = p.x + (x - p.x) * t, v = p.z + (z - p.z) * t; return u > d[0] && u < d[2] && v > d[1] && v < d[3]; }
  function delikGez(oda, p, d, Y) { const gor = g => KAC.some(t => Y.some(y => delikten(p, g[0] + (g[2] - g[0]) * t, y, g[1] + (g[3] - g[1]) * t, d))); for (const k of KOM[oda]) if (_fr.intersectsBox(k.kutu) && gor(k.g)) gez(k.oda, p.x, p.z, aralik(p.x, p.z, k.g), 2); for (const q of PENC) if (q.oda === oda && _fr.intersectsBox(q.kutu) && gor(q.g)) { goz.add(q.yon); dis.push(aralik(p.x, p.z, q.g)); } }
  function gorHepsi() { for (const ad in PARCA) for (const p of PARCA[ad]) { const g = Ev.G[p[0]].userData.bol[p[1]]; if (g) takim(g, 1); } for (const k in Ev.G.dis.userData.bol) takim(Ev.G.dis.userData.bol[k], 1); Ev.G.kafesKapi.visible = true; Bahce.DISARI.forEach(e => { if (e.o.isGroup) takim(e.o, 1); else katman(e.L, true); e.acik = true; }); }
  function gorunurluk() {
    const G = Ev.G, p = kamera.position, px = p.x, pz = p.z, ev = px > E.x1 && px < E.x2 && pz > E.z1 && pz < E.z2 || px > CU.x1 && px < CU.x2 && pz > CU.z && pz <= 0 && p.y > 3.2, kat = p.y < 3.14 ? 0 : p.y < 6.36 ? 1 : 2, ic = ev && kat < 2; kamera.updateMatrixWorld(); _pm.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse.copy(kamera.matrixWorld).invert()); _fr.setFromProjectionMatrix(_pm);
    goz.clear(); dis.length = 0; ziyaret = 0; disGor = ic; Gorsel.golgeIc = ic || ev || hypot(max(0, abs(px) - 15), max(0, -pz, pz - 20)) < 3;
    if (ic) {
      const o = odaAd(px, pz, kat); gez(o, px, pz, HER, 0); if (o === 'h' && p.y > 2.3 && px > 1 && pz > 6 && pz < 13.4) gez('o', px, pz, HER, 1); if (o === 'o' && p.y < 4.2 && px > 1 && pz > 6 && pz < 13.4) gez('h', px, pz, HER, 1);
      if (goz.has('h0') || goz.has('h1')) if (kat === 0 && _fr.intersectsBox(KUT.mUst)) { goz.add('o0'); goz.add('o1'); delikGez('o', p, DEL.ic, [5.6, 4.6, 3.6]); } if (kat === 1 && (goz.has('o0') || goz.has('o1'))) { if (_fr.intersectsBox(KUT.mAlt)) { goz.add('h0'); goz.add('h1'); delikGez('h', p, DEL.ic, [0.1, 1.2, 2.4]); } if (_fr.intersectsBox(KUT.kapak)) { goz.add('dam'); goz.add('damUst'); dis.push(HER); } }
    } else {
      dis.push(HER); goz.add('damUst'); if (p.y > 6.3) for (const k of ['dam', 'on', 'arka', 'bati', 'dogu']) goz.add(k); else for (const k in CEP) for (const q of CEP[k]) if (!evArada(px, pz, q[0], q[1])) { goz.add(k); break; }
      if (_fr.intersectsBox(KUT.ev)) { for (const q of PENC) { const g = q.g, on = q.yon === 'on' ? pz < g[1] + 0.05 || g[0] === g[2] : q.yon === 'arka' ? pz > g[1] - 0.05 : q.yon === 'bati' ? px < g[0] + 0.05 : px > g[0] - 0.05; if (!on || hypot(px - (g[0] + g[2]) / 2, pz - (g[1] + g[3]) / 2) > (q.kat ? 32 : 42) || !_fr.intersectsBox(q.kutu)) continue; gez(q.oda, px, pz, aralik(px, pz, g), 1); } if (kat === 2 && ev && _fr.intersectsBox(KUT.kapak)) { goz.add('o0'); goz.add('o1'); goz.add('h1'); delikGez('o', p, DEL.kapak, [3.3, 4.4, 5.6]); } }
    }
    for (const ad in PARCA) for (const q of PARCA[ad]) { const g = G[q[0]].userData.bol[q[1]]; if (g) takim(g, hal(g, goz.has(q[1]), uzaklik(px, pz, q[2], q[3], q[4], q[5]) + (kat !== (q[0] === 'ic1' ? 1 : 0) ? 2.5 : 0), 5.5)); } G.kafesKapi.visible = goz.has('k');
    for (const k in G.dis.userData.bol) { const g = G.dis.userData.bol[k], c = CEPK[k]; takim(g, hal(g, goz.has(k), uzaklik(px, pz, c[0], c[1], c[2], c[3]) + (c[4] ? max(0, c[4] - p.y) : 0), 7.5)); }
    const evA = ic ? null : aralikK(px, pz, E.x1 + 0.5, E.z1 + 0.5, E.x2 - 0.5, E.z2 - 0.5); disGor = dis.length > 0;
    for (const e of Bahce.DISARI) { let v = disGor; if (v && e.r) { const a = aralikK(px, pz, ...e.r); if (ic) v = dis.some(q => kesis(q, a)); else if (evA[1] < PI && a[1] < PI && p.y < 3.4 && !e.uz) v = !(abs(sar(a[0] - evA[0])) + a[1] < evA[1] && hypot(px - (e.r[0] + e.r[2]) / 2, pz - (e.r[1] + e.r[3]) / 2) > hypot(px, pz - 10)); } if (e.o.isGroup) { takim(e.o, hal(e.o, v, uzaklik(px, pz, ...e.r), 8)); e.acik = v; } else { if (v !== e.acik) { e.acik = v; katman(e.L, v); } if (v && e.kd) { const u = uzaklik(px, pz, ...e.r), k = u < 16 ? 3 : u < 28 ? 2 : u < 40 ? 1 : 0; if (e.kn !== k) { e.kn = k; e.o.geometry.setDrawRange(0, e.kd[k]); } } } }
  }
  // (x, y, z)'deki eşya kameranın görebildiği bir yerde mi
  function gorulur(x, y, z) { if (x > E.x1 && x < E.x2 && z > E.z1 && z < E.z2 && y < 6.3) { const o = odaAd(x, z, y < 3.1 ? 0 : 1); return goz.has(o === 'm' || o === 'k' ? o : o + (z < 10 ? 0 : 1)); } return disGor; }
  const DUZ = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
  function otlariSec() { if (!disGor) return; for (let i = 0; i < 4; i++) { const q = _fr.planes[i]; DUZ[i][0] = q.normal.x; DUZ[i][1] = q.normal.y; DUZ[i][2] = q.normal.z; DUZ[i][3] = q.constant; } Bahce.otSec(kamera.position, DUZ); }

  // ================= Karakterler =================
  // K: { tip, sansar, boy, m: model (hayvan.js / insan.js), et: isim etiketi } · her karede karakterCiz(K, s, dt)
  function karakterYap(tip, renkNo = 0, ad = null) {
    const sansar = tip !== 'ciftci', renk = hex(RENKLER[renkNo % RENKLER.length]), m = sansar ? Hayvan.sansar(tip, renk) : Insan.ciftci(), K = { tip, sansar, renk, boy: sansar ? (tip === 'tombik' ? 0.62 : 0.56) : 1.78, m, kayip: 0, pus: 1, yuk: [], var: false, x: 0, y: 0, z: -90, yaw: 0, vx: 0, vz: 0, isli: 0, islak: 0, et: ad ? Nesne.etiketYap(ad, renk) : null, etGor: 0, etT: random() * 0.15, etAcik: false, kapan: null, kapT: 0, sonDurum: 0, parT: 0 };
    if (sansar && m) m.adim = l => { const on = l < 2, yan = l & 1 ? -1 : 1, s = sin(m.hyon), c = cos(m.hyon), i = on ? 0.27 : -0.20, px = m.hx + s * i + c * yan * 0.075, pz = m.hz + c * i - s * yan * 0.075; Efekt.adimTozu(px, m.hy, pz, m); if (l === 0 || l === 3) SES('pati', px, m.hy, pz, K.sinsi ? 0.10 : 0.35); };
    if (!sansar) { m.adim = (x, y, z, yon, v) => { Efekt.botAdimi(x, y, z, yon, v); SES('bot', x, y, z, kis(0.35 + v * 0.13, 0.3, 1)); }; m.haber = (ad2, k) => { const s = sin(k.hyon), c = cos(k.hyon), x = k.hx + s * 0.38, y = k.hy + 1.18, z = k.hz + c * 0.38; if (ad2 === 'cekic') { const q = K.cakYer; if (q) { Efekt.cekic(q[0], q[1], q[2], q[3], q[4]); SES('cekic', q[0], q[1], q[2], 1); } } else if (ad2 === 'kovan') { for (const e of [-1, 1]) Oynak.kovan(x + c * 0.03 * e, y, z - s * 0.03 * e, [-s * (1.6 + random()) + rn(0.4), 1.9 + random() * 0.7, -c * (1.6 + random()) + rn(0.4)]); Efekt.duman(x, y + 0.02, z, { boy: 0.05, yogun: 0.4, buyu: 6, omur: 1.4, v: [0, 0.4, 0] }); } else SES({ kir: 'tufekac', sur: 'fiseksur', kapat: 'tufekkapa' }[ad2] || 'tik', x, y, z, 0.8); }; }
    KAR.push(K); return K;
  }
  function karakterSil(K) { const i = KAR.indexOf(K); if (i >= 0) KAR.splice(i, 1); K.sansar ? Hayvan.birak(K.m) : Insan.birak(K.m); if (K.et) Nesne.sil(K.et); if (K.kapan) Nesne.sil(K.kapan); }
  // s: { x, y, z, yaw, durum (0 serbest, 1 sersem, 2 kapan, 3 taşınıyor, 4 hapis, 5 elendi), gizli, benim, etiket (0 yok, 1 görünce, 2 hep) …
  //   sansar: hava, ucus, atilma, sinsi, kacis, kayip, pusMod (1: hep hafif görünür), yum, dok, fisek, yagli · çiftçi: egim, nisan, dolum, sersem, kucak, is }
  // Lastiğin brandasına değince: branda çöker, toz kalkar, "boing". K.brT: brandaya değeli geçen süre (değmeden önce -1)
  function lastikte(K, s, dt, guc) {
    if (!s.ucus) { K.brT = -1; return; } if (K.brT >= 0) { K.brT += dt; return; } const L = D.LASTIK;
    if (hypot(s.x - L.x, s.z - L.z) < 0.16 && s.y < 1.3 || s.y > 1.7) { K.brT = s.y > 1.7 ? L.cok + L.fir : 0; Nesne.brandaBas(guc); Efekt.dusme(L.x, 0.9, L.z, 0.3); SES('lastik', L.x, 0.6, L.z, 1); if (!K.sansar) SES('hey', s.x, s.y + 1.5, s.z, 1); }
  }
  function karakterCiz(K, s, dt) {
    const m = K.m; if (!m) return; const gz = !!s.gizli || s.durum === 5, ilk = !K.var && !gz; if (dt > 0 && !ilk) { const g = 1 - exp(-dt * 16), vx = (s.x - K.x) / dt, vz = (s.z - K.z) / dt; if (hypot(vx, vz) < 30) { K.vx += (vx - K.vx) * g; K.vz += (vz - K.vz) * g; } } K.var = !gz; K.x = s.x; K.y = s.y; K.z = s.z; K.yaw = s.yaw; K.durum = s.durum; K.benim = !!s.benim; K.etiket = s.etiket || 0; K.sinsi = !!s.sinsi; K.yuk.length = 0;
    m.gizli = gz || !!s.kisiselGizli; m.hx = s.x; m.hy = s.y; m.hz = s.z; m.hyon = atan2(cos(s.yaw), sin(s.yaw)); const acik = !(D.evIcinde(s.x, s.z) && s.y < 6.3); K.islak = kis(K.islak + (YAG && acik ? dt * 0.12 : -dt * 0.03), 0, 1); m.islak = K.islak; const d = m.d;
    if (K.sansar) {
      const v = hypot(K.vx, K.vz); K.kayip = kis(K.kayip + kis((s.kayip ? 1 : 0) - K.kayip, -dt / 0.85, dt / 0.70), 0, 1); m.kayip = K.kayip;
      if (s.pusMod) K.pus = 1; else { const u = hypot(s.x - kamera.position.x, s.y + 0.3 - kamera.position.y, s.z - kamera.position.z); K.pus = (1 - yum(4.5, 11, u)) * (0.22 + 0.48 * kis(v / 5, 0, 1)); } m.pus = K.pus;
      d.hava = !!s.hava || !!s.ucus; d.ucus = !!s.ucus; d.atilma = !!s.atilma; d.sinsi = !!s.sinsi; d.baygin = s.durum === 1; d.kapan = s.durum === 2; d.tasinan = s.durum === 3 ? 1 : 0; d.cirpin = s.durum === 3 ? kis(0.25 + (s.kacis || 0), 0, 1) : 0; d.yumurta = s.yum || 0; d.saril = s.saril || 0; d.fisek = s.fisek ?? 2; m.yag = s.yagli ? 1 : 0;
      if (!gz) {
        if (s.durum === 1) Efekt.sersem(s.x + sin(m.hyon) * 0.30, s.y + 0.52, s.z + cos(m.hyon) * 0.30, 0.20, dt);
        if (s.durum === 2 && !K.kapan) { K.kapan = Nesne.kapanYap(false); K.kapan.position.set(s.x + sin(m.hyon) * 0.26, zeminH(s.x, s.z, s.y) + 0.004, s.z + cos(m.hyon) * 0.26); K.kapan.rotation.y = m.hyon + PI / 2; K.kapT = 0; Efekt.kapan(K.kapan.position.x, K.kapan.position.y, K.kapan.position.z); }
        if (s.dok) { K.parT -= dt; if (K.parT < 0) { K.parT = 0.16; Efekt.parla(s.x + rn(0.35), s.y + 0.15 + random() * 0.35, s.z + rn(0.35), true); } }
        lastikte(K, s, dt, K.tip === 'tombik' ? 1.25 : 1); d.takla = s.ucus && K.brT > 0 ? PI * 2 * (K.tip === 'simsek' ? 2 : 1) * yum(0.30, 1.22, K.brT - D.LASTIK.cok - D.LASTIK.fir) : 0;
        if (K.havaE && !d.hava && s.durum === 0 && !s.ucus) { Efekt.dusme(s.x, s.y, s.z, K.ucusE ? 0.7 : 0.3); SES('dusus', s.x, s.y, s.z, K.ucusE ? 0.9 : 0.35); } K.havaE = d.hava; K.ucusE = !!s.ucus;
      }
    } else {
      if (s.sersem && !K.serE) { m.dusSure = s.sersemSure || 2.6; Efekt.dusme(s.x, s.y, s.z, 0.8); } K.serE = !!s.sersem; d.dus = !!s.sersem; d.ucus = !!s.ucus; if (!gz) { lastikte(K, s, dt, 1.5); if (K.ucusE && !s.ucus && !s.sersem) { Efekt.dusme(s.x, s.y, s.z, 1); SES('dusus', s.x, s.y, s.z, 1); SES('of', s.x, s.y + 1.5, s.z, 1); } K.ucusE = !!s.ucus; } d.nisan = !!s.nisan; d.egim = s.egim || 0; d.kucak = s.kucak ? 1 : 0; d.cirpin = s.kacis > 0 ? 1 : 0; d.dolum = s.dolum || 0; d.is = s.is || null; K.isli = max(0, K.isli - dt / 45); m.isli = K.isli;
      if (s.sersem && !gz) Efekt.sersem(m.basM.x, m.basM.y - 0.16, m.basM.z, 0.27, dt);
    }
    if (K.kapan) { K.kapT += dt; Nesne.kapanAci(K.kapan, 1 - pow3(1 - min(1, K.kapT / 0.07))); if (s.durum !== 2) { K.kapan.userData.son = (K.kapan.userData.son || 0) + dt; if (K.kapan.userData.son > 4) { Nesne.sil(K.kapan); K.kapan = null; } } }
  }
  const pow3 = x => x * x * x, _e = new T.Euler(0, 0, 0, 'YXZ'), _q = new T.Quaternion(), _v = new T.Vector3(), _v2 = new T.Vector3(), _s = new T.Vector3(), _m = new T.Matrix4(), _m2 = new T.Matrix4();
  // Çiftçinin kucağındaki sansar iki kolunun arasında durur
  const KARIN = 0.105;      // hayvanın karnı yerden ne kadar yukarıda: kucakta kollara değen yer ayakları değil karnıdır
  function tasinan() { const C = KAR.find(K => !K.sansar && K.var && K.m.d.kucak); for (const K of KAR) { if (!K.sansar || !K.var || K.durum !== 3 || !C) continue; C.m.tasiM.decompose(_v, _q, _s); _e.setFromQuaternion(_q, 'YXZ'); const m = K.m; _v.addScaledVector(_v2.set(0, 1, 0).applyQuaternion(_q), -KARIN * (m.ol || 1)); m.hx = _v.x; m.hy = _v.y; m.hz = _v.z; m.hyon = _e.y; m.heg = _e.x; m.hyt = _e.z; K.x = _v.x; K.y = _v.y; K.z = _v.z; K.tasiE = 1; } for (const K of KAR) if (K.tasiE && K.durum !== 3) { K.tasiE = 0; K.m.heg = K.m.hyt = 0; } }
  // Ağızdaki, heybedeki yumurtalar
  const YUM_A = new T.Matrix4().makeTranslation(0, 0.004, 0.030).multiply(new T.Matrix4().makeRotationZ(PI / 2)).multiply(new T.Matrix4().makeTranslation(0, -0.106, 0)), YUM_C = new T.Matrix4().makeTranslation(0, -0.10, 0), YUM_K = new T.Matrix4().makeRotationX(1.02).multiply(new T.Matrix4().makeTranslation(0, -0.10, 0));
  function yukler() { for (const K of KAR) for (let i = 0; i < K.yuk.length; i++) { const y = K.yuk[i], kc = K.m.d.saril && i === 0, c = !kc && K.tip === 'heybeli', M = kc ? K.m.kucM : c ? K.m.cepM?.[i] : K.m.agizM; if (!M) continue; y.visible = K.var && !K.m.gizli && K.kayip < 0.6; if (!y.visible) continue; _m.multiplyMatrices(M, kc ? YUM_K : c ? YUM_C : YUM_A); _m.decompose(y.position, y.quaternion, y.scale); y.scale.setScalar(c ? 0.92 : 0.86); altinSec(y, true); } }
  // kor: çalınmış yumurta (taşınan, düşen, fırlatılan, yuvadaki) gece içinden parlar. Sepette saklı duranlar parlamaz, yoksa yerleri belli olurdu
  const korY = [], altinSec = (y, kor) => { const p = y.position, a = y.userData.y; let h; if (kor && GECE) { h = Nesne.Z.altinKor; if (y.visible) korY.push(y); } else h = D.evIcinde(p.x, p.z) && p.y < 6.2 ? Nesne.Z.altinIc : Nesne.Z.altin; if (a.material !== h) a.material = h; };
  // Parlayan yumurtaların ışığı: taşıyanın yüzünü, önündeki yeri, yuvanın samanını ısıtır (en yakın beşi; feneri çizen döngüyle birlikte hesaplanır)
  const korL = []; function korlar(n) {
    korL.length = 0; const O = Gorsel.ORTAK, p = kamera.position, sol = 1 + 0.07 * sin(sn * 2.1) + 0.04 * sin(sn * 5.3 + 1), g = (0.35 + 0.70 * GECE) * sol; Nesne.Z.altinKor.emissiveIntensity = 0.34 * sol; if (GECE) { for (const y of korY) { _v.set(0, 0.106, 0).applyQuaternion(y.quaternion).multiplyScalar(y.scale.x).add(y.position); const u = _v.distanceTo(p); if (u < 30) korL.push([u, _v.x, _v.y, _v.z, g]); } const s = YUVA_Y.reduce((t, y) => t + (y.visible ? 1 : 0), 0), u = hypot(D.YUVA.x - p.x, D.YUVA.z - p.z); if (s && u < 30) korL.push([u, D.YUVA.x, 0.36, D.YUVA.z, g * min(2, 0.7 + s * 0.25)]); } for (const y of YUVA_Y) altinSec(y, true); korY.length = 0;
    if (korL.length > 5) korL.sort((a, b) => a[0] - b[0]); for (const [, x, y, z, w] of korL) { if (n > 5) break; O.zFarP.value[n].set(x, y, z, w); O.zFarD.value[n].set(0, 0, 0); n++; } O.zFarN.value = n;
  }
  // İsimler: arkadaşlarınki duvar arkasından da silik görünür, rakibinki yalnız gerçekten görünüyorsa
  function etiketler(dt) {
    const p = kamera.position; for (const K of KAR) {
      const e = K.et; if (!e) continue; let h = 0; if (K.var && K.etiket && !K.benim) { if (K.sansar) { const b = K.m.basM, q = b?.elements; _v.set(K.x, K.y + K.boy + 0.22, K.z); if (q && K.m.gor !== false && K.durum !== 3 && hypot(q[12] - K.x, q[14] - K.z) < 2) _v.set(q[12], q[13] + 0.06, q[14]); if (K.durum === 3) _v.y = K.y + 0.75; } else _v.set(K.x, K.y + 2.10, K.z); const u = _v.distanceTo(p); K.etT -= dt; if (K.etT < 0) { K.etT = 0.13 + random() * 0.05; _v2.subVectors(_v, p).divideScalar(u || 1); const r = Fizik.isin(p.x, p.y, p.z, _v2.x, _v2.y, _v2.z, u); K.etGor = !r || r.t > u - 0.25 ? 1 : 0; } h = K.etGor ? 1 : K.etiket === 2 ? 0.45 : 0; if (K.kayip > 0.5 && K.etiket !== 2) h = 0; if (K.etiket !== 2) h *= 1 - yum(22, 34, u); e.position.copy(_v); const b = max(0.55, min(3.2, u / 6.5)); e.scale.set(0.96 * b, 0.18 * b, 1); e.position.y += 0.09 * b; }
      K.etAcik = yak(K.etAcik || 0, h, 10, dt); e.material.opacity = K.etAcik; e.visible = K.etAcik > 0.02;
    }
  }
  // Yerini gösteren işaretler (hazırlıkta çiftçiye yumurtalar, sansarlara kafesteki arkadaş): isaret('ad', emoji, x, y, z) · isaret('ad') siler
  function isaret(ad, em, x, y, z) { let i = isaretler.get(ad); if (!em) { if (i) { Nesne.sil(i); isaretler.delete(ad); } return; } if (!i || i.userData.em !== em) { if (i) Nesne.sil(i); i = Nesne.isaretYap(em); isaretler.set(ad, i); } i.userData.y0 = y; i.position.set(x, y, z); }

  // ================= Tahtalar, kapılar, tuzaklar, tüneller =================
  const MENU_TAHTA = D.ACIKLIKLAR.map(a => (a.tur === 'kapi' ? (a.id === 2 ? 0 : 1) : [3, 1, 0, 2][a.id % 4])); let kafesT = 0;
  function tahtalar(th, kr, sessiz) { Nesne.tahtalar(D.ACIKLIKLAR.map((a, i) => (a.tur === 'kapi' ? 0 : th[i])), kr, sessiz); for (const id in KAPI) { const u = KAPI[id].userData, a = !th[id]; if (u.acik !== a) { u.acik = a; if (sessiz) { u.t = a ? 1 : 0; u.hiz = 0; Nesne.kapiGuncelle(KAPI[id], 0.001); } } } Fizik.tahta = th.map(v => v > 0); }
  function kafesAc() { kafesT = 3.4; Fizik.kafesAcik = true; }
  function kafesGuncelle(dt) { const k = Ev.G.kafesKapi; if (!k) return; if (kafesT > 0) { kafesT -= dt; if (kafesT <= 0) Fizik.kafesAcik = false; } const h = kafesT > 0 ? -1.95 : 0, u = k.userData; u.hz = (u.hz || 0) + ((h - k.rotation.y) * 60 - (u.hz || 0) * (h ? 7 : 11)) * dt; k.rotation.y += u.hz * dt; if (!h && k.rotation.y > 0) { if (u.hz > 0.6) SES('kafes', D.KAFES.x1, 1, D.KAFES.kapiZ, 0.7); k.rotation.y = 0; u.hz = 0; } }
  // tur 0 kapan, 1 yağ, 2 çıngıraklı ip · gizli: sansarın gözüyle (yaklaşınca seçilir)
  function tuzakYap(tur, kat, x, z, gizli) {
    const g = tur === 0 ? Nesne.kapanYap(gizli) : tur === 1 ? Nesne.yagYap(x, z, kat, gizli) : Nesne.ipYap(x, z, kat), y = max(KY[kat] + (kat ? 0.010 : D.evIcinde(x, z) ? 0.010 : 0), D.ustY(x, z, KY[kat] + 0.27)); g.position.set(x, y, z); if (tur === 0) g.rotation.y = (x * 12.9 + z * 7.3) % (2 * PI); g.userData.tuzak = { tur, kat, x, z, gizli: !!gizli }; tuzaklar.add(g); if (!gizli) { if (tur === 0) { SES('kapankur', x, y, z, 0.8); Efekt.dusme(x, y, z, 0.25); } else if (tur === 1) Efekt.yagSicra(x, y, z); } return g;
  }
  function tuzakSil(g) { tuzaklar.delete(g); Nesne.sil(g); if (g.userData.tuzak?.tur === 2) g.children[0]?.geometry.dispose(); }
  function tuzaklarGuncelle(dt, gor) { for (const g of tuzaklar) { const t = g.userData.tuzak; if (t.tur === 2) Nesne.ipGuncelle(g, dt); if (!t.gizli) continue; const u = gor ? hypot(gor.x - t.x, gor.z - t.z) + (gor.kat === t.kat ? 0 : 9) : 9; Nesne.gizliAyar(g, t.tur === 2 ? 1 - yum(6, 8.5, u) : 1 - yum(3.2, 5.2, u)); } }
  function cingirak(x, z, kat) { for (const g of tuzaklar) { const t = g.userData.tuzak; if (t.tur === 2 && t.kat === kat && hypot(t.x - x, t.z - z) < 2.2) Nesne.ipSalla(g); } }
  const TUN = []; function tunel(i, x, z) { const t = (TUN[i] ||= Nesne.tunelYap()), v = x !== null && x !== undefined; if (v && (!t.visible || t.position.x !== x || t.position.z !== z)) { t.position.set(x, 0, z); t.rotation.y = x * 3; t.scale.setScalar(0.76); Efekt.tunel(x, 0, z); Bahce.cukur(i, x, z, 0.62); } else if (!v && t.visible) { Efekt.dusme(t.position.x, 0, t.position.z, 0.8); Bahce.cukur(i, 0, 0, 0); } t.visible = v; }
  function fuze(i, x, y, z, yaw, dt) { const f = (fuzeler[i] ||= Nesne.fuzeYap()), v = x !== null && x !== undefined; if (!v) { f.visible = false; return; } if (!f.visible || hypot(f.position.x - x, f.position.z - z) > 6) f.position.set(x, y, z); else { f.position.x = yak(f.position.x, x, 16, dt); f.position.z = yak(f.position.z, z, 16, dt); f.position.y = y; } f.visible = true; f.rotation.set(sin(sn * 31) * 0.05, PI / 2 - yaw, sn * 9, 'YXZ'); const p = f.position; Efekt.fisekIz(p.x - cos(yaw) * 0.18, p.y, p.z - sin(yaw) * 0.18, cos(yaw) * 24, 0, sin(yaw) * 24, dt); }

  // ================= Yuvadaki yumurtalar =================
  const YUVA_Y = []; function yuvaSayisi(n) { while (YUVA_Y.length < n) { const i = YUVA_Y.length, y = Nesne.yumurtaYap(), [x, z] = D.yuvaYumurta(i); y.position.set(x, 0.10 + (i > 5 ? 0.10 : 0), z); y.rotation.set(rn(0.35), random() * 6, rn(0.35)); y.visible = true; YUVA_Y.push(y); } YUVA_Y.forEach((y, i) => { y.visible = i < n; }); }

  // ================= Karabaş =================
  let kop = null; function kopek(kp, dt) { if (!kp) { if (kop) kop.gizli = true; return; } if (!kop) { kop = Hayvan.kopek(); if (!kop) return; kop.kopek = 1; kop.adim = l => { const s = sin(kop.hyon), c = cos(kop.hyon), i = l < 2 ? 0.34 : -0.34, y = l & 1 ? -0.10 : 0.10; Efekt.adimTozu(kop.hx + s * i + c * y, kop.hy, kop.hz + c * i - s * y, kop); if (!(l & 1)) SES('pati', kop.hx, kop.hy, kop.hz, 0.4); }; } const [x, z, yaw, h] = kp; kop.gizli = false; if (kop.sx === undefined || hypot(kop.sx - x, kop.sz - z) > 6) { kop.sx = x; kop.sz = z; kop.syaw = yaw; } const ex = kop.sx, ez = kop.sz; kop.sx = yak(kop.sx, x, 11, dt); kop.sz = yak(kop.sz, z, 11, dt); let f = (yaw - kop.syaw) % (2 * PI); if (f > PI) f -= 2 * PI; if (f < -PI) f += 2 * PI; kop.syaw += f * (1 - exp(-dt * 9)); kop.hx = kop.sx; kop.hz = kop.sz; { const Q = D.KULUBE, u = max(0, 1 - hypot(kop.sx - Q.yx, kop.sz - Q.yz) / 0.9), ic = abs(kop.sx - Q.x) < 0.7 && kop.sz > Q.z - 0.78 && kop.sz < Q.z + 0.78 ? 0.06 : 0; const h = max(ic, 0.035 * min(1, u * 2), D.ustY(kop.sx, kop.sz, 0.27)); kop.hy = kop.hy === undefined ? h : yak(kop.hy, h, 14, dt); } kop.hyon = atan2(cos(kop.syaw), sin(kop.syaw)); kop.d.h = h; kop.vX = dt > 0 ? (kop.sx - ex) / dt : 0; kop.vZ = dt > 0 ? (kop.sz - ez) / dt : 0; }

  // ================= Ateş ve patlama =================
  const KURK = { tombik: [0.26, 0.20, 0.15], heybeli: [0.33, 0.21, 0.12], fisekci: [0.36, 0.20, 0.10], golge: [0.06, 0.055, 0.06], kazmaci: [0.24, 0.19, 0.15], simsek: [0.42, 0.28, 0.14] };
  function ates(C, V, x, y, z, yaw, l, p, benim) {
    const cp = cos(p), d = { x: cos(yaw) * cp, y: sin(p), z: sin(yaw) * cp }, o = { x: x + d.x * 0.85, y: y + 0.05 + d.y * 0.85, z: z + d.z * 0.85 }; if (C?.var && !C.sansar) { Insan.ates(C.m); const a = C.m.agizM; if (a[0].lengthSq() > 0 && hypot(a[0].x - o.x, a[0].z - o.z) < 1.6 && !C.m.gizli) { o.x = (a[0].x + a[1].x) / 2; o.y = (a[0].y + a[1].y) / 2; o.z = (a[0].z + a[1].z) / 2; } }
    Efekt.atis({ o, d, hedef: V ? { x: V.x, y: V.y + 0.24, z: V.z, renk: KURK[V.tip] } : null }); if (benim) sars = max(sars, 0.9); else { const u = hypot(x - kamera.position.x, z - kamera.position.z); if (u < 9) sars = max(sars, 0.35 * (1 - u / 9)); } if (typeof Karga !== 'undefined') Karga.urk(x, z);
  }
  function patlama(x, y, z, no) { Efekt.patlama(x, y, z, no); const u = hypot(x - kamera.position.x, y - kamera.position.y, z - kamera.position.z); if (u < 16) sars = max(sars, 1.4 * (1 - u / 16)); for (const K of KAR) if (!K.sansar && K.var && hypot(K.x - x, K.z - z) < 3.4 && abs(K.y - y) < 2.5) K.isli = 1; if (typeof Karga !== 'undefined') Karga.urk(x, z); }

  // ================= Omuz kamerası =================
  // Karakterin omzunun üstünden, tam farenin gösterdiği yöne bakar. Duvara, tavana, eşyaya girmez: önce beş ışınla yoklar.
  const P = new T.Vector3(); let kamF = 1, kamB = 3, kamYk = 0, kamY = null, omuzE = 0.3, kamUzak = 1, sars = 0, sarsS = 0, fovE = 70, sonYaw = 0, sonPitch = 0, darbeK = 0; const KOSE = [[0, 0], [0.13, 0.10], [-0.13, 0.10], [0.13, -0.10], [-0.13, -0.10]];
  let kamL; const kamIsin = (x, y, z, dx, dy, dz, en) => { const l = hypot(dx, dy, dz) || 1, r = Fizik.isin(x, y, z, dx / l, dy / l, dz / l, en, true, kamL); return r ? r.t : en; };
  // kamera bir sandalyenin, dolabın içinde durmasın
  const kamDolu = (x, y, z, kat) => D.evIcinde(x, z) && y < D.KAT_Y[kat] + 2.4 && D.engelMi(x, z, kat, y - D.KAT_Y[kat] - 0.10, 0.25);
  function kameraAyarla(x, y, z, dt, anlik, yaw, pitch, kat, boy = 1.78) {
    const ins = boy > 1.2, dar = kamera.aspect < 1, fx = cos(yaw), fz = sin(yaw), cp = cos(pitch), sp = sin(pitch), h = ins ? 1.60 : 0.60, uzak = (ins ? 2.75 : 2.30) * (dar ? 1.2 : 1) * kamUzak * (1 - 0.42 * nisanK); sonYaw = yaw; sonPitch = pitch; kamL = Fizik.yakin(x, z, uzak + 0.8);
    if (anlik || kamY === null || abs(y - kamY) > 1.6) kamY = y; else kamY = yak(kamY, y, y < kamY ? 15 : 19, dt); const py = kamY + h, sx = -fz, sz = fx; let om = (ins ? 0.56 : 0.30) * (dar ? 0.55 : 1) * min(1.15, 0.4 + 0.6 * kamUzak);
    om = min(om, max(0, kamIsin(x, py, z, sx, 0, sz, om + 0.24) - 0.24)); omuzE = anlik || om < omuzE ? om : yak(omuzE, om, 5, dt); P.set(x + sx * omuzE, py, z + sz * omuzE);
    // geriye giden yol: yukarı bakarken kamera yere gömülmez, yer boyunca kayar
    const ux = -fx * cp * uzak, uz = -fz * cp * uzak, uy = max(sp * uzak, 0.26 - h), bak = q => { let f = 1; for (const [a, b] of KOSE) { const dx = ux + sx * a, dy = uy + b, dz = uz + sz * a, L = hypot(dx, dy, dz), t = kamIsin(P.x, P.y + q, P.z, dx, dy, dz, L + 0.12); f = min(f, max(0, t - 0.12) / L); } for (let i = 0; i < 12 && f > 0.04 && kamDolu(P.x + ux * f, P.y + q + uy * f, P.z + uz * f, kat); i++) f = max(0, f - 0.06); return f; }; let f = bak(0);
    // arkası eşyayla kapalıysa sansarın kamerası yükselir, alçak eşyanın üstünden bakar
    if (!ins) { let hed = 0, en = f; if (f < 0.72) for (const q of [0.35, 0.70, 1.05]) { if (kamIsin(P.x, P.y, P.z, 0, 1, 0, q + 0.16) < q + 0.15) break; const k = bak(q) - q * 0.12; if (k > en + 0.06) { en = k; hed = q; } } kamYk = anlik ? hed : yak(kamYk, hed, hed > kamYk ? 9 : 2.2, dt); if (kamYk > 0.01) f = bak(kamYk); } else kamYk = 0;
    // kafesteyken kamera demirlerin içinde kalır (kafesin içinde yalnız hapisteki sansar bulunur)
    { const F = D.KAFES, u = (p, d, a, b) => (d > 1e-4 ? (b - p) / d : d < -1e-4 ? (a - p) / d : 1); if (!ins && kat === 0 && x > F.x1 && x < F.x2 && z > F.z1 && z < F.z2) f = max(0, min(f, u(P.x, ux, F.x1 + 0.16, F.x2 + 0.05), u(P.z, uz, F.z1 + 0.16, F.z2 + 0.05))); }
    kamF = anlik || f < kamF ? (anlik ? f : yak(kamF, f, 26, dt)) : yak(kamF, f, 3.2, dt); if (kamF > f + 0.02) kamF = f + 0.02; const cx = P.x + ux * kamF, cz = P.z + uz * kamF; let cy = P.y + kamYk + uy * kamF; cy = max(cy, zeminH(cx, cz, cy) + 0.16); kamB = hypot(ux, uy, uz) * kamF; kamera.position.set(cx, cy, cz); if (anlik) alisma = D.evIcinde(cx, cz) && cy < 6.3 ? 1 : 0;
    sars = max(0, sars - dt * 3.2); darbeK = max(0, darbeK - dt * 1.4); sarsS += dt; const q = sars * sars; if (q > 0.0005) { kamera.position.x += sin(sarsS * 71) * 0.05 * q; kamera.position.y += sin(sarsS * 83 + 1) * 0.05 * q; } kamera.up.set(0, 1, 0); kamera.lookAt(kamera.position.x + fx * cp, kamera.position.y - sp - kamYk * 0.30, kamera.position.z + fz * cp); if (q > 0.0005) { kamera.rotateX(sin(sarsS * 57) * 0.014 * q); kamera.rotateZ(sin(sarsS * 47 + 2) * 0.016 * q); }
  }
  // Artı işaretinin gösterdiği nokta. ben: kendi karakterim (ışın onu saymaz)
  function nisanNokta(ben, en = 60) {
    kamera.getWorldDirection(_v2); const p = kamera.position, s0 = max(0, (P.x - p.x) * _v2.x + (P.y - p.y) * _v2.y + (P.z - p.z) * _v2.z) * 0.9, ox = p.x + _v2.x * s0, oy = p.y + _v2.y * s0, oz = p.z + _v2.z * s0; let t = en, kim = null; const r = Fizik.isin(ox, oy, oz, _v2.x, _v2.y, _v2.z, en); if (r) t = r.t;
    for (const K of KAR) { if (K === ben || !K.var || !K.sansar || K.durum !== 0 || K.kayip > 0.8 && K.pus < 0.05) continue; const a = K.x - ox, b = K.y + 0.24 - oy, c = K.z - oz, k = a * _v2.x + b * _v2.y + c * _v2.z; if (k < 0.3 || k > t) continue; if (hypot(a - _v2.x * k, (b - _v2.y * k) * 1.2, c - _v2.z * k) < 0.42 + k * 0.006) { t = k; kim = K; } } return { x: ox + _v2.x * t, y: oy + _v2.y * t, z: oz + _v2.z * t, t, K: kim, var: !!r || !!kim };
  }

  // ================= Menü: bahçede gezen kamera; bekleme odasında ve sonda takım fotoğrafı =================
  // a → b: kameranın yolu; n → m: baktığı yer; s: saniye
  const CEKIM = [
    { a: [-9.4, 0.62, -15.2], b: [-5.6, 1.05, -12.4], n: [0.2, 2.2, 0], m: [0.9, 2.5, 0], fov: 44, s: 11 },
    { a: [-6.4, 1.35, 12.6], b: [-8.6, 1.25, 11.2], n: [-13.6, 0.95, 8.2], m: [-13.6, 1.0, 8.6], fov: 52, s: 9 },
    { a: [2.6, 0.55, -37.2], b: [-1.6, 0.80, -37.6], n: [0, 0.75, -44.5], m: [0, 0.95, -45], fov: 46, s: 10 },
    { a: [13.2, 1.55, 8.6], b: [11.0, 1.5, 7.6], n: [6.5, 1.0, 1.5], m: [6.2, 1.05, 1.2], fov: 52, s: 9 },
    { a: [-22.5, 0.75, -7.4], b: [-20.8, 0.85, -7.8], n: [-18.4, 0.45, -2.4], m: [-18.2, 0.5, -2.3], fov: 40, s: 9 },
    { a: [12.5, 9.0, 18.0], b: [9.5, 9.4, 17.0], n: [-4, 6.6, 4], m: [-5, 6.9, 0], fov: 50, s: 10 },
    { a: [6.4, 1.3, 15.2], b: [5.2, 1.4, 14.6], n: [11.6, 1.0, 17.2], m: [11.6, 1.05, 17.0], fov: 50, s: 8 },
  ];
  let gecK = 0, nisanK = 0, kip = 'menu', cekNo = 0, cekT = 0, kadroL = [], menuK = null, sonucT = 0, karart = 1; const KAMK = { kay: [0, 0], kayE: [0, 0] };
  function menuKur() { if (menuK) return; const yer = [['ciftci', 0, [0.9, -3.0], -PI / 2], ['simsek', 1, [-6.2, -9.8], 0.8], ['tombik', 3, [1.4, -40.2], 1.9], ['golge', 4, [-1.3, -40.6], 1.2], ['heybeli', 2, [-8.8, 11.0], 2.8], ['fisekci', 5, [-1.2, 3.6], -1.4, 2]]; menuK = yer.map(([tip, r, [x, z], yaw, kat = 0]) => { const K = karakterYap(tip, r); K.s = { x, y: KY[kat], z, yaw, durum: 0, pusMod: 1 }; return K; }); kopek([D.KULUBE.yx, D.KULUBE.yz, D.KULUBE.yaw, 6], 0.016); }
  function menuSil() { if (menuK) { menuK.forEach(karakterSil); menuK = null; } }
  // kip: 'menu' | 'lobi' | 'sonuc' | 'oyun'
  function kipAyarla(k, o = {}) { if (!hazirMi) { kip = k; return; } if (k !== 'lobi' && k !== 'sonuc') kadro([]); if (k !== 'menu') menuSil(); kip = k; karart = 1; Gorsel.kesinti(); if (k === 'menu') { cekT = 0; } if (k === 'sonuc') { sonucT = 0; SON = o; } if (k === 'oyun') { kamY = null; Gorsel.ekran({ zKararti: 0.22 }); } else if (k !== 'sonuc') { tahtalar(MENU_TAHTA, null, true); yuvaSayisi(k === 'lobi' ? 0 : 3); } }
  let SON = {};
  // L: [{ no, tip, renk, ad }] · tip null: henüz seçmedi
  function kadro(L) {
    if (!hazirMi) return; const say = L.filter(p => p.tip && p.tip !== 'ciftci' && !p.ben).length; let i = 0; const yeni = []; for (const p of L) { if (!p.tip) continue; const cf = p.tip === 'ciftci', n = cf || p.ben ? 0 : i++, an = p.no + '|' + p.tip + '|' + p.renk + '|' + p.ad, e = kadroL.find(q => q.an === an) || (() => { const K = karakterYap(p.tip, p.renk, p.ad); return { an, K, t: 0, rs: random() }; })(); { const cv = L.some(q => q.tip === 'ciftci') ? 0.52 : 0; e.x = cf ? max(0, say - 1) / 2 * 0.94 - cv + (p.ben ? 1.02 : 1.08) : p.ben ? (say % 2 ? 0.43 : 0) - cv : (n - (say - 1) / 2) * 0.94 - cv + (L.some(q => q.ben && q.tip && q.tip !== 'ciftci') ? (n < Math.ceil(say / 2) ? -0.20 : 0.20) : 0); } e.z = p.ben ? (cf ? -40.7 : -39.4) : cf ? -42.0 : -40.9 - (n % 2) * 0.55; /* kendi karakterin herkesin önünde */ e.no = p.no; e.ben = !!p.ben; e.sira = n; yeni.push(e); }
    kadroL.forEach(e => { if (!yeni.includes(e)) { if (kip === 'lobi') Efekt.dusme(e.x, 0, e.z, 0.4); karakterSil(e.K); if (e.yum) Nesne.sil(e.yum); } }); yeni.forEach(e => { if (!kadroL.includes(e) && kip === 'lobi') Efekt.dusme(e.x, 0, e.z, 0.4); }); kadroL = yeni;
  }
  function kadroCiz(dt) {
    for (const e of kadroL) { e.t += dt; const sv = kip === 'sonuc', c = !e.K.sansar, kz = sv && (SON.kazanan === 'ciftci') === c, sar = kz && !c && (e.ben || e.sira % 2 === 0); /* kazananların yarısı altın yumurtasına sarılır, yarısı hoplar */ let y = 0, hv = false; if (kz && !c && !sar) { const u = (e.t * 1.5 + e.rs) % 1.35; if (u < 0.55) { y = 1.35 * u * (0.55 - u) * 3.2; hv = y > 0.03; } } const bx = kamera.position.x - e.x, bz = kamera.position.z - e.z, yaw = atan2(bz, bx) + (c ? 0.10 : sin(e.t * 0.35 + e.rs * 6) * 0.45 + (e.rs - 0.5) * 0.4); karakterCiz(e.K, { x: e.x, y, z: e.z, yaw, durum: sv && !c && !kz ? 1 : 0, hava: hv, pusMod: 1, etiket: 2, kayip: e.K.tip === 'golge' && !sv && (e.t % 9) > 6.2, is: sv ? (kz ? 'sevin' : 'uzgun') : null, saril: sar ? 1 : 0 }, dt); if (sar) e.K.yuk.push(e.yum ||= Nesne.yumurtaYap()); else if (e.yum) e.yum.visible = false; }
  }
  function menuKamera(dt) {
    karart = max(0, karart - dt * 2.2); const dar = innerWidth < innerHeight * 1.05;
    if (kip === 'menu') {
      menuKur(); for (const K of menuK) karakterCiz(K, K.s, dt); kopek([D.KULUBE.yx, D.KULUBE.yz, D.KULUBE.yaw, 6], dt); const C = CEKIM[cekNo]; cekT += dt; if (cekT > C.s) { cekT = 0; cekNo = (cekNo + 1) % CEKIM.length; Gorsel.kesinti(); } const c = CEKIM[cekNo], t = cekT / c.s, k = t * t * (3 - 2 * t) * 0.6 + t * 0.4; karart = max(karart, 1 - cekT / 0.7, 1 - (c.s - cekT) / 0.7);
      kamera.position.set(c.a[0] + (c.b[0] - c.a[0]) * k, c.a[1] + (c.b[1] - c.a[1]) * k, c.a[2] + (c.b[2] - c.a[2]) * k); _v.set(c.n[0] + (c.m[0] - c.n[0]) * k, c.n[1] + (c.m[1] - c.n[1]) * k, c.n[2] + (c.m[2] - c.n[2]) * k); kamera.fov = c.fov * (dar ? 1.35 : 1);
    } else {
      sonucT += dt; kadroCiz(dt); let a = 1e9, b = -1e9, y = 1.25; for (const e of kadroL) { a = min(a, e.x - 0.62); b = max(b, e.x + (e.K.sansar ? 0.62 : 0.72)); if (!e.K.sansar) y = 2.0; } if (!kadroL.length) { a = -1.4; b = 1.4; } let uz = 4.65, hz = -41.4, ust = 66; if (dar && kadroL.length) { const o = kadroL.find(e => e.ben), m = o ? o.x : (a + b) / 2; a = m - 0.95; b = m + 0.95; if (o) { uz = -36.25 - o.z; hz = o.z; ust = 80; y = o.K.sansar ? 1.12 : 2.1; } else y = 1.15; const f = kamera.aspect > 0.62 && o?.K.sansar && kadroL.find(e => !e.K.sansar); if (f) { a = min(a, f.x - 0.75); b = max(b, f.x + 0.75); y = 2.2; } } /* dik telefon: yalnız sen · kareye yakın pencerede çiftçi de başı kesilmeden sığar */ const mx = (a + b) / 2; kamera.position.set(mx + sin(sn * 0.10) * 0.28, 0.86 + sin(sn * 0.13) * 0.06, -36.25); _v.set(mx, y * 0.44, hz); const yt = (b - a) / 2 / (uz * kamera.aspect * max(0.3, 1 - 2 * abs(KAMK.kay[0]))), dk = (y / 2 + 0.12) / (uz * max(0.2, 1 - 2 * abs(KAMK.kay[1]))); kamera.fov = min(ust, max(26, 2 * atan(max(yt, dk)) * 180 / PI));
      if (kip === 'sonuc' && SON.kazanan === 'sansar' && random() < dt * 1.1) { const x = rn(9), z = -52 - random() * 10; Efekt.havaiFisek(x, 9 + random() * 6, z); SES('patla', x, 9, z, 0.5); }
    }
    kamera.up.set(0, 1, 0); kamera.lookAt(_v);
    KAMK.kayE[0] = yak(KAMK.kayE[0], KAMK.kay[0], 5, dt); KAMK.kayE[1] = yak(KAMK.kayE[1], KAMK.kay[1], 5, dt);
  }

  // ================= Her kare =================
  const kisiler = [], basan = [], iten = []; let darbeE = 0;
  // Yaprakları iten beden: baştan kuyruğa uzanır, hızlıyken arkasında kapanan bir iz bırakır
  const ITEN = { sansar: [0.50, -0.42, 0.30, 0.50], kopek: [0.62, -0.50, 0.36, 0.85], ciftci: [0.10, -0.10, 0.44, 1.80] };
  function iter(k) { const [on, arka, r, boy] = ITEN[k.tur], o = k.ol, s = sin(k.yon), c = cos(k.yon), h = hypot(k.vx, k.vz), iz = min(1.5, h * 0.26), ix = h > 0.2 ? k.vx / h : 0, iz2 = h > 0.2 ? k.vz / h : 0, gx = -s * (on - arka) * o - ix * iz, gz = -c * (on - arka) * o - iz2 * iz, L = hypot(gx, gz); iten.push([k.x + s * on * o, k.y, k.z + c * on * o, r * o, gx, gz, boy * o, min(1, (on - arka) * o / max(L, 0.01))]); }
  function ciz(dt, gor) {
    if (!hazirMi) return; sn += dt; const W = innerWidth, H = innerHeight; if (gokIs) { if (gokIs.adim(10)) gokIs = null; } else Gok.guncelle(dt); if (istenen && !gokIs) { if (istenen === SAAT) istenen = ''; else if (Gok.varMi(istenen)) { gecK = min(1, gecK + dt * 2.4); if (gecK >= 1) { saatAyarla(istenen); istenen = ''; karart = 1; } } } if (!istenen) gecK = 0;
    const oyunda = kip === 'oyun'; if (!oyunda) menuKamera(dt); else { karart = max(0, karart - dt * 1.6); fovE = yak(fovE, 70 + (gor?.hizli ? 9 : 0) - 22 * nisanK, 9, dt); kamera.fov = fovE; }
    kamera.aspect = W / H; if (!oyunda && (abs(KAMK.kayE[0]) > 0.001 || abs(KAMK.kayE[1]) > 0.001)) kamera.setViewOffset(W, H, W * KAMK.kayE[0], H * KAMK.kayE[1], W, H); else if (kamera.view?.enabled) kamera.clearViewOffset(); kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(); gorunurluk();
    // canlılar
    Insan.guncelle(dt, kamera); tasinan(); Hayvan.guncelle(dt, kamera); yukler(); etiketler(dt); for (const i of isaretler.values()) i.position.y = i.userData.y0 + sin(sn * 3) * 0.06; Nesne.guncelle(dt); for (const id in KAPI) { const u = KAPI[id].userData; if (u.acik !== (u.t > 0.5) || abs(u.hiz) > 0.002) Nesne.kapiGuncelle(KAPI[id], dt); } kafesGuncelle(dt); tuzaklarGuncelle(dt, gor);
    // fizik: yürüyenler eşyaları iter, otlara basar
    kisiler.length = basan.length = 0; const kp = kamera.position; for (const K of KAR) { if (!K.var || K.durum === 3) continue; const v = K.m; kisiler.push({ no: K, x: K.x, y: K.y, z: K.z, yon: v.hyon, vx: K.vx, vz: K.vz, tur: K.sansar ? 'sansar' : 'ciftci', ol: K.sansar ? v.ol || 1 : 1 }); if (K.y < 0.4 && !D.evIcinde(K.x, K.z)) { const s = sin(v.hyon), c = cos(v.hyon); if (K.sansar) basan.push([K.x + s * 0.05, K.z + c * 0.05, 0.46, 0.95]); else basan.push([K.x, K.z, 0.44, 1]); } }
    if (kop && !kop.gizli) { kisiler.push({ no: kop, x: kop.hx, y: 0, z: kop.hz, yon: kop.hyon, vx: kop.vX || 0, vz: kop.vZ || 0, tur: 'kopek', ol: 1 }); basan.push([kop.hx, kop.hz, 0.62, 1]); } if (basan.length > 6) basan.sort((a, b) => hypot(a[0] - kp.x, a[1] - kp.z) - hypot(b[0] - kp.x, b[1] - kp.z)); iten.length = 0; for (const k of kisiler) if (!D.evIcinde(k.x, k.z) || k.y > 6) iter(k); Bahce.guncelle(kp, basan, iten); Kumas.guncelle(dt, kisiler, kp, Fizik.tahta);
    Oynak.guncelle(dt, kamera, kisiler, gorulur); if (typeof Karga !== 'undefined') Karga.guncelle(dt, kamera); Efekt.guncelle(dt, kamera);
    // ışık: göz karanlığa alışır, lambalar titrer, şimşek çakar, el feneri
    const ic = D.evIcinde(kp.x, kp.z) && kp.y < 6.3; alisma = yak(alisma, ic ? 1 : 0, 2.4, dt); uyum = yak(uyum, gozUyumu(kp, ic), 1.5, dt); Gorsel.ekPoz = uyum * (1 + alisma * (GECE > 0.9 ? 0.16 : 1.18)) * (1 + Efekt.simsek * (ic ? 0.30 : 0.95)); lambaYaz(1 + (GECE ? 0.035 : 0.012) * (sin(sn * 11.3) * 0.5 + sin(sn * 17.9 + 1) * 0.3 + sin(sn * 5.1 + 2) * 0.4)); fener(dt); Alet.M.isik_koz.color.setScalar(0.86 + 0.16 * sin(sn * 1.7) * sin(sn * 2.9 + 1) + 0.05 * sin(sn * 9.1));
    darbeE = yak(darbeE, darbeK, 14, dt); const dg = alisma * (1 - 0.45 * GECE); denge.setRGB(1 - DENGE[0] * dg, 1, 1 + DENGE[1] * dg); Gorsel.ekran({ zDenge: denge, zKararti: 0.22 + max(karart, gecK) * 3.2 + nisanK * 0.25, zKirmizi: darbeE * 0.5, zSars: min(1, sars * sars * 0.6), zDamla: YAG && !ic ? 0.55 : 0 });
    otlariSec(); Gorsel.odakla(oyunda && gor ? gor.nokta || null : null, 1, gor?.hizli ? 0.55 : 0); Gorsel.ciz(scene, kamera, dt);
  }
  const denge = new T.Color(1, 1, 1), DENGE = [0.055, 0.10];
  // Çiftçinin kasketindeki fener (akşam ve gece): baktığı yeri aydınlatır, huzmesi havada görünür, duvardan öteye geçmez.
  // Oyuncunun fareyle baktığı yere döner, nişan alırken namluyu izler; sersemleyince başıyla birlikte savrulur
  let fenerU = 12, fenerT = 0, fenC = null; const fenD = new T.Vector3(0, 0, 1);
  function fener(dt) {
    const O = Gorsel.ORTAK, C = GECE > 0.2 && !(kip === 'menu' && GECE < 0.9) ? KAR.find(K => !K.sansar && K.var && !K.m.gizli) : null, guc = 0.35 + 0.65 * GECE, poz = kip === 'lobi' || kip === 'sonuc'; Insan.fenerYak(C ? guc * (poz ? 0.22 : 1) : 0); if (!C) { korlar(0); Efekt.fener(null); fenC = null; return; }
    const m = C.m, f = m.fenM, uz = f.lengthSq() > 0 && hypot(f.x - C.x, f.z - C.z) < 2.2, x = uz ? f.x : C.x, y = uz ? f.y : C.y + 1.72, z = uz ? f.z : C.z; let { x: dx, y: dy, z: dz } = m.namluYon;
    if (!m.d.nisan || m.d.dus) { const b = m.basYon, w = m.d.dus ? 1 : 0.12, e = poz ? -0.66 : m.d.egim ? Math.max(-1.2, Math.min(1.2, m.nisE)) : -0.15, h = cos(e), s = sin(m.hyon) * h, c = cos(m.hyon) * h, v = sin(e); dx = s + (b.x - s) * w; dy = v + (b.y - v) * w; dz = c + (b.z - c) * w; }
    _v.set(dx, dy, dz).normalize(); if (fenC !== C) { fenC = C; fenD.copy(_v); } else fenD.lerp(_v, 1 - Math.exp(-dt * 16)).normalize(); dx = fenD.x; dy = fenD.y; dz = fenD.z;
    fenerT -= dt; if (fenerT < 0) { fenerT = 0.05; let u = 2; for (const [p, q] of [[0, 0], [0.14, 0], [-0.14, 0], [0.28, 0.02], [-0.28, 0.02]]) { const ax = dx + dz * p, az = dz - dx * p, ay = dy + q, l = hypot(ax, ay, az), r = Fizik.isin(x, y, z, ax / l, ay / l, az / l, 26); u = max(u, r ? r.t : 26); } C.fenU = u; } fenerU = yak(fenerU, (C.fenU || 12) + 0.7, (C.fenU || 12) < fenerU ? 18 : 9, dt);
    korlar(1); O.zFarRenk.value.setRGB(1, 0.90, 0.70); const oy = poz ? 0.42 / max(0.2, hypot(dx, dz)) : 0; O.zFarP.value[0].set(x + dx * oy, y, z + dz * oy, 40 * guc); O.zFarD.value[0].set(dx, dy, dz).multiplyScalar(fenerU); Efekt.fener({ x, y, z, dx, dy, dz, uz: fenerU, guc: poz ? guc * 0.14 : guc, mer: poz ? 0.012 : guc });   // bekleme odasında ve sonuçta kameraya bakıyor: önünü aydınlatır, göz kamaştırmaz
  }
  // Tur bitti ya da bekleme odasına dönülüyor: her şey yerine
  function temizle() { [...tuzaklar].forEach(tuzakSil); for (const ad of [...isaretler.keys()]) isaret(ad); fuzeler.forEach(f => { f.visible = false; }); TUN.forEach((t, i) => { t.visible = false; Bahce.cukur(i, 0, 0, 0); }); yuvaSayisi(0); kafesT = 0; Fizik.kafesAcik = false; if (hazirMi) { Efekt.temizle(); Oynak.yenile(); Kumas.temizle(); } if (kop) kop.sx = undefined; }

  return {
    RENKLER, SAATLER, hazirla, saatAyarla, saatHazirla, saatIste, ciz, temizle, kipAyarla, kadro, kameraAyarla, nisanNokta, karakterYap, karakterCiz, karakterSil, isaret, tahtalar, kafesAc, tuzakYap, tuzakSil, cingirak, tunel, fuze, yuvaSayisi, kopek, ates, patlama, zeminH, altinSec,
    // kamera elle taşındıysa (resim çekme araçları) görünenleri yeniden seçer
    gozYenile() { gorunurluk(); Bahce.guncelle(kamera.position); otlariSec(); },
    sarsinti(g) { sars = max(sars, g); }, darbe(g = 1) { darbeK = max(darbeK, g); }, kaydir(x, y) { KAMK.kay = [x, y]; },
    get hazir() { return hazirMi; }, get saat() { return SAAT; }, get gece() { return GECE; }, get kip() { return kip; }, set kamUzak(v) { kamUzak = v; }, get kamUzak() { return kamUzak; }, set nisan(v) { nisanK = v; }, set goz(v) { alisma = v; uyum = gozUyumu(kamera.position, v > 0.5); }, get nisan() { return nisanK; }, get kamYakin() { return hypot(kamB, kamYk) < 1.05; }, get kopekM() { return kop; }, get karakterler() { return KAR; }, get scene() { return scene; }, get camera() { return kamera; },
  };
})();
