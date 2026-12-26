// =============================================================
// GECE KAPAĞI (oyun bunu yüklemez; araclar/kapak.js'in üstüne eklenir): dolunayın altında altın yumurta soygunu.
//   geceKapak(); otur(86); await cek('n2', 4, { mercek: 0.0042 })                              → deneme karesi
//   await geceSon(); await gonder9('kapak', SON, 1280, 'image/jpeg', 0.84)                     → asıl kapak (ikonlar/kapak.jpg)
//   await geceSimge(48)                                                                        → ikonlar/ikon-512.png, ikon-192.png
// Işık: arkadan sağdan ay (gümüş kenarlar), yumurtaların kendi içinden sıcak ışık (yüzlere alttan), evden ve kasket fenerinden sarı ışık.
// =============================================================
var AY9 = AY9 || null, ISIK9 = ISIK9 || {}, GK9 = null;
// kasket fenerinin havadaki huzmesi ve merceği (gerçek ışığı değil) kapakta kısılır
if (!Efekt.fener.eski) { const e = Efekt.fener; Efekt.fener = o => e(o && { ...o, guc: o.guc * (GK9?.fener ?? 0.11) }); Efekt.fener.eski = e; }

// Dolunay: koyu düzlükler, kraterler, ışınlı genç kraterler; kenarına doğru hafifçe kararır
function ayDoku(n = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), D = x.createImageData(n, n), r = Sekil.rastgele(91), G = 64, T = Array.from({ length: 4 }, () => Float32Array.from({ length: G * G }, () => r()));
  const gur = (k, u, v, f) => { u *= f; v *= f; const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), q = (p, w) => T[k][((w % G) + G) % G * G + ((p % G) + G) % G]; return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; }, fb = (k, u, v, f) => gur(k, u, v, f) * 0.5 + gur(k, u + 7.3, v + 1.7, f * 2.03) * 0.27 + gur(k, u + 3.1, v + 9.2, f * 4.1) * 0.15 + gur(k, u + 5.7, v + 4.4, f * 8.2) * 0.08;
  // düzlüklerin (deniz) ana lekeleri: gerçek Ay'daki gibi sol üstte ve ortada toplanır
  const DEN = [[-0.34, 0.34, 0.34], [0.10, 0.40, 0.20], [0.33, 0.20, 0.20], [0.44, -0.02, 0.17], [-0.52, 0.02, 0.30], [-0.24, -0.28, 0.22], [0.68, 0.30, 0.11], [0.22, 0.02, 0.12]], KR = []; for (let i = 0; i < 230; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 0.98, b = 0.006 + Math.pow(r(), 5) * 0.075; KR.push([Math.cos(a) * q, Math.sin(a) * q, b, 0.4 + r() * 0.6]); }
  const ISN = [[-0.10, -0.66, 0.9], [-0.30, 0.10, 0.5], [-0.62, 0.38, 0.35]];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / (n - 1) * 2 - 1, v = 1 - j / (n - 1) * 2, q = Math.hypot(u, v), k = (j * n + i) * 4; if (q > 1.01) { D.data[k + 3] = 0; continue; } const z = Math.sqrt(Math.max(0, 1 - q * q)), U = u / (0.6 + 0.4 * z), W = v / (0.6 + 0.4 * z);
    let den = 0; for (const [a, b, s] of DEN) den = Math.max(den, 1 - Math.hypot(u - a, (v - b) * 1.05) / s); const g = fb(0, U + 4, W + 4, 3.2), m = Math.min(1, Math.max(0, (den + (g - 0.5) * 0.95) * 2.6 + 0.10)); let L = 0.93 - 0.36 * m + (fb(1, U + 2, W + 6, 11) - 0.5) * 0.20 + (fb(2, U, W, 40) - 0.5) * 0.10;
    for (const [a, b, s] of ISN) { const p = u - a, w = v - b, d = Math.hypot(p, w), t = Math.atan2(w, p); L += s * 0.22 * Math.pow(Math.abs(Math.sin(t * 5.5 + a * 9) * Math.cos(t * 3.0 + b * 5)), 2.5) * Math.exp(-d * 2.6) + s * 0.26 * Math.exp(-((d / 0.035) ** 2)); }
    L *= 0.80 + 0.20 * z; D.data[k] = 255 * Math.min(1, L * 1.0); D.data[k + 1] = 255 * Math.min(1, L * 0.965); D.data[k + 2] = 255 * Math.min(1, L * 0.895); D.data[k + 3] = 255 * Math.min(1, Math.max(0, (1 - q) * n * 0.22));
  }
  x.putImageData(D, 0, 0); for (const [a, b, s, g] of KR) { const X = (a + 1) / 2 * n, Y = (1 - b) / 2 * n, q = Math.hypot(a, b), z = Math.sqrt(Math.max(0.05, 1 - q * q)), R = s * n / 2; x.save(); x.translate(X, Y); x.rotate(Math.atan2(-b, a)); x.scale(z, 1); const y = x.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.25); y.addColorStop(0, `rgba(120,116,108,${0.30 * g})`); y.addColorStop(0.62, `rgba(120,116,108,${0.20 * g})`); y.addColorStop(0.80, `rgba(255,252,240,${0.38 * g})`); y.addColorStop(1, 'rgba(255,252,240,0)'); x.fillStyle = y; x.beginPath(); x.arc(0, 0, R * 1.25, 0, 7); x.fill(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function haleDoku(n = 512) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); [[0, 1], [0.10, 0.62], [0.20, 0.30], [0.36, 0.12], [0.60, 0.035], [1, 0]].forEach(([a, b]) => g.addColorStop(a, `rgba(255,255,255,${b})`)); x.fillStyle = g; x.fillRect(0, 0, n, n); return new THREE.CanvasTexture(c); }
// (u, v): karedeki yeri 0..1 · cap: karenin yüksekliğine göre çapı · guc: parlaklık
function ayKoy(u, v, cap, guc = 2.2, hale = 0.5) {
  if (!AY9) { AY9 = { g: new THREE.Group() }; AY9.d = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ayDoku(), transparent: true, depthWrite: false })); AY9.h = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haleDoku(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); AY9.h.renderOrder = 1; AY9.d.renderOrder = 2; AY9.g.add(AY9.h, AY9.d); Sahne.scene.add(AY9.g); }
  const y0 = V3(...KAM.yer), f = V3(...KAM.bak).sub(y0).normalize(), sag = f.clone().cross(V3(0, 1, 0)).normalize(), ust = sag.clone().cross(f), t = Math.tan(KAM.fov * PI / 360), or = BOY.w / BOY.h, yon = f.clone().addScaledVector(sag, (u * 2 - 1) * t * or).addScaledVector(ust, (1 - v * 2) * t).normalize(), L = Math.min(Sahne.camera.far * 0.9, 420);
  AY9.yon = yon; AY9.g.position.copy(y0).addScaledVector(yon, L); AY9.g.lookAt(y0); const s = cap * 2 * t * L; AY9.d.scale.setScalar(s); AY9.h.scale.setScalar(s * 6.5); AY9.d.material.color.setRGB(1.0 * guc, 0.98 * guc, 0.93 * guc); AY9.h.material.color.setRGB(0.42 * hale, 0.56 * hale, 0.86 * hale); return yon;
}
// Yumurtaların içindeki sıcak ışık: yumurtanın kendini değil, onu tutan pençeleri, göğsü ve yüzü aydınlatır
parlaKur = function (guc = 0.5) {
  const L = ['simsek', 'tombik', 'golge']; while (PARLA.length < L.length) { const l = new THREE.PointLight(0xff9c34, 0, 3.2, 2); Sahne.scene.add(l); PARLA.push(l); }
  L.forEach((ad, i) => { const K = KISI[ad], y = ad === 'golge' ? K?.s9.hava9 || K?.yum9[0] : K?.yum9[0], l = PARLA[i]; if (!y || K.s9.gizli || !y.visible) { l.intensity = 0; return; } const p = V3(), k = V3(...KAM.yer); y.getWorldPosition(p); k.sub(p).normalize(); const o = GK9 || {}; l.position.copy(p).addScaledVector(k, o.ileri ?? 0.10); l.position.y += o.yuk ?? 0.12; l.intensity = guc * (ad === 'golge' ? o.golgeG ?? 0.8 : 1); });
};
// ek ışık: ad başına bir nokta ışığı; yerel konum, renk, güç, erim
function isik9(ad, yer, renk, guc, erim = 7) { const l = ISIK9[ad] ||= (() => { const q = new THREE.PointLight(0xffffff, 0, 7, 2); Sahne.scene.add(q); return q; })(); l.color.set(renk); l.intensity = guc; l.distance = erim; l.position.set(...yerel(...yer)); return l; }

function geceKapak(o = {}) {
  GK9 = o; sahneKur({ kam: { egri: 0.78, kararti: 0.24, parlat: 1.12, doygun: 1.13, ...o.kam }, yazi: o.yazi, kayip: o.kayip }); Efekt.ortam({ ad: 'gece' });
  const ay = ayKoy(...(o.ayYer || [0.862, 0.095, 0.145]), o.ayGuc ?? 2.0, o.hale ?? 0.5), R = (r, g, b) => new THREE.Color(r, g, b);
  // ışığın yönü ayın olduğu yandan, ama biraz daha yukarıdan: kürklere, harflere, kaskete gümüş kenar
  Gorsel.gunesAyarla({ yon: yonYerel(...(o.isik || [0.52, 0.50, -0.70])), renk: R(...(o.isikR || [0.50, 0.68, 1.0])), siddet: o.siddet ?? 3.3, sis: o.sis ?? 0.0018, sisRenk: R(...(o.sisR || [0.008, 0.014, 0.034])), sisGunes: R(...(o.sisG || [0.045, 0.070, 0.140])), isinRenk: R(0.55, 0.70, 1.0), isinGuc: o.isin ?? 0.004 });
  if (o.poz) Gorsel.gunesAyarla({ poz: o.poz }); Gorsel.ORTAK.zGunYon.value.copy(ay); Gorsel.golgeYenile();
  Object.assign(DOLGU, { yer: [-1.5, 1.9, 1.5], guc: 2.6, renk: 0xbfd0ff, r: 0.5, ...o.dolgu }); Hayvan.gece = o.goz ?? 0;
  isik9('ciftci', o.cY || [-1.15, 1.95, -3.3], o.cR || 0xffb056, o.cG ?? 7, 5.5); isik9('kopek', o.kY || [1.5, 0.95, -2.7], 0xffb868, o.kG ?? 1.6, 3.2); isik9('golge', o.gY || [1.62, 1.25, -1.35], 0x9fc6ff, o.gG ?? 3.2, 3); golgeAyar(o.kayip9 ?? 0.43);
  const A = Nesne.Z.altin; A.emissive.set(o.korR || '#ff8a18'); A.emissiveIntensity = o.kor ?? 0.40; window.PARLAK = o.parla ?? 0.55;
}
// Asıl kapak: geceKapak() + otur(86), sonra Gölge'nin en güzel eridiği an (zZaman 10), 64 kare
async function geceSon(ad = 'k8', N = 64, zaman = 10) { geceKapak(); otur(86); await bekle(30); Gorsel.ORTAK.zZaman.value = zaman; otur(6, 0.0001); return cek(ad, N, { mercek: 0.0042 }); }
// Gece simgesi: dev dolunayın önünde, içi parlayan yumurtasıyla Şimşek (alçaktan bakış) → await geceSimge(48)
var SIMGE9 = { ileri: 0.02, yuk: 0.06, parla: 0.30, kor: 0.08, siddet: 7, sis: 0.0009, simge: { fov: 18, by: 0.79, y: 0.42, aci: -0.42, don: 0.16, guc: 13, bakis: -0.10, mercek: 0.010, dyer: [-1.5, 1.9, 1.5], once: () => { AY9.g.visible = true; ayKoy(0.548, 0.29, 0.62, 1.25, 0.28); otur(2, 0.0001); } } };
async function geceSimge(N = 4, o = SIMGE9) {
  geceKapak({ fener: 0, sis: 0.0012, siddet: 4.2, ileri: 0.17, yuk: 0.15, parla: 0.42, kor: 0.30, ...o, kam: { egri: 0.62, doygun: 1.12, parlat: 1.14, kararti: 0.10, ...o.kam } }); AY9.g.visible = false; for (const ad in ISIK9) ISIK9[ad].intensity = 0;
  const s = await simge(N, { dyer: [-1.5, 1.9, 1.5], guc: 4.5, ...o.simge }); AY9.g.visible = true; return s;
}
// Yükleme ekranı (1600×900): çatının üstünde dolunay, kapıda çiftçi, önde yumurtalarıyla soyguncular → await geceYukleme(48)
async function geceYukleme(N = 4) {
  const w = BOY.w, h = BOY.h; BOY.w = 1600; BOY.h = 900; Gorsel.boyutla(true); await bekle(60); GK9 = { fener: 0.18, ileri: 0.02, yuk: 0.06 }; Sahne.saatAyarla('gece'); Efekt.ortam({ ad: 'gece' });
  yuklemeKur({ kam: { egri: 0.62, parlat: 1.10, doygun: 1.12, kararti: 0.12 } }); for (const ad in KISI) KISI[ad].s9.gizli = false; for (const ad in ISIK9) ISIK9[ad].intensity = 0;
  Hayvan.gece = 0.35; const A = Nesne.Z.altin; A.emissive.set('#ff8a18'); A.emissiveIntensity = 0.10; window.PARLAK = 0.34; ayKoy(0.105, 0.115, 0.17, 1.6, 0.35); AY9.g.visible = true; Object.assign(DOLGU, { yer: [-1.6, 1.8, 1.4], guc: 3.2, renk: 0xa9bde8 }); otur(86); await bekle(30);
  await cek('yk', N, { mercek: 0.004 }); const s = await gonder9('yukleme', SON, 1600, 'image/jpeg', 0.80); BOY.w = w; BOY.h = h; Gorsel.boyutla(true); return s;
}
