// Oyun Dükkanı kapağı ve simge: oyunun gerçek sahnesinde "fotoğraf" çeker. Aynı kare; mercek, güneş ve piksel her seferinde
// azıcık kaydırılarak onlarca kez çizilir, ortalaması alınır (yumuşak gölge, gerçek mercek bulanıklığı, pürüzsüz kenar).
//   deneme.html?js=…,sahne.js,araclar/kapak-yazi.js&d=deneme-sahne,kapak&saat=aksam&grafik=ultra      konsol: await cek('K-1', 24)
window.HATA ||= []; addEventListener('error', e => HATA.push(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno));
// BOY: deneme.html verir (w=1280&h=800)
const bekle = ms => new Promise(r => setTimeout(r, ms)), PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
{ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Rakkas&display=block'; document.head.append(l); }
const KISI = {}; let kopekYer = null;
function kisi(ad, tip, renk, s) { const K = KISI[ad] ||= Sahne.karakterYap(tip, renk); K.s9 = { durum: 0, pusMod: 1, y: 0, ...s }; K.yum9 ||= []; while (K.yum9.length < (s.yumSay || (s.yum || s.saril ? 1 : 0))) K.yum9.push(Nesne.yumurtaYap()); return K; }
function herkes(dt) { for (const ad in KISI) { const K = KISI[ad], s = K.s9; s.once?.(K, dt); Sahne.karakterCiz(K, s, dt); if (!s.gizli) K.yum9.forEach(y => K.yuk.push(y)); K.yum9.forEach(y => { y.visible = !s.gizli; }); if (s.hava9) { const y = s.hava9; y.visible = !s.gizli && !!K.m.kucM; if (y.visible) { new THREE.Matrix4().multiplyMatrices(K.m.kucM, YK9).decompose(y.position, y.quaternion, y.scale); y.scale.setScalar(0.86); } } } if (kopekYer) { const q = kopekYer, k = Math.max(0, KOSU.sure - KOSU.t) * KOSU.hiz; KOSU.t += dt; Sahne.kopek([q[0] - Math.cos(q[2]) * k, q[1] - Math.sin(q[2]) * k, q[2], q[3]], dt); } else Sahne.kopek(null, dt); }
const KOSU = { t: 0, sure: 0, hiz: 5.4 };
const YK9 = new THREE.Matrix4().makeRotationX(1.02).multiply(new THREE.Matrix4().makeTranslation(0, -0.10, 0));
const sus = () => { for (const ad in KISI) KISI[ad].s9.gizli = true; kopekYer = null; };
// kamera: yer, bak, fov, mercek yarıçapı (m), odak noktası, pozlama çarpanı
const KAM = { yer: [0, 1, -8], bak: [0, 0.6, 0], fov: 34, mercek: 0, odak: [0, 0.6, -6], poz: 1, ic: 0 };
const elma = (u, v) => { const r = Math.sqrt(u), a = v * 2 * PI; return [r * Math.cos(a), r * Math.sin(a)]; }, dizi = (i, a) => (0.5 + a * (i + 1)) % 1;
let kilit = null;      // çekerken Sahne.ciz kameranın açısını ve kaydırmasını bozamasın
function kilitle() { if (kilit) return; const k = Sahne.camera; kilit = { sil: k.clearViewOffset }; let f = k.fov; Object.defineProperty(k, 'fov', { get: () => KAM.fov, set() { }, configurable: true }); k.clearViewOffset = () => { }; }
function kameraKur(mx = 0, my = 0, px = 0, py = 0) {
  const k = Sahne.camera, W = BOY.w, H = BOY.h, y0 = V3(...KAM.yer), b0 = V3(...KAM.bak), ileri = b0.clone().sub(y0).normalize(), sag = ileri.clone().cross(V3(0, 1, 0)).normalize(), ust = sag.clone().cross(ileri), uz = V3(...KAM.odak).sub(y0).dot(ileri), a = KAM.mercek * mx, b = KAM.mercek * my, pb = H / 2 / Math.tan(KAM.fov * PI / 360) / uz;
  k.aspect = W / H; k.position.copy(y0).addScaledVector(sag, a).addScaledVector(ust, b); k.up.set(0, 1, 0); k.lookAt(k.position.clone().add(ileri)); if (KAM.yatik) k.rotateZ(KAM.yatik); THREE.PerspectiveCamera.prototype.setViewOffset.call(k, W, H, -a * pb + px, b * pb + py, W, H); k.updateProjectionMatrix(); k.updateMatrixWorld(); Sahne.goz = KAM.ic;
  for (const t of Object.values(Agac.takim)) t.L.forEach(q => q.l = -1);
}
// sahneyi yerleştir (n kare canlandır)
function otur(n = 60, dt = 1 / 30) { kilitle(); KOSU.t = 0; KOSU.sure = Math.min(1.6, (n - 2) * dt); if (n * dt > 1.6) KOSU.t = 1.6 - (n - 2) * dt; oncesi = dt => { herkes(dt); dolguKur(); kameraKur(); }; don(n, dt); }
const DOLGU = { yer: [-1.0, 1.55, 2.3], r: 0.55, guc: 9, renk: 0xffdfba, l: null, k: null };
function dolguKur(gx = 0, gy = 0) { if (!S9) return; if (!DOLGU.l) { DOLGU.l = new THREE.PointLight(DOLGU.renk, 0, 12, 2); Sahne.scene.add(DOLGU.l); } const l = DOLGU.l, y = DOLGU.yer; l.color.set(DOLGU.renk); l.intensity = DOLGU.guc; l.position.set(...yerel(y[0] + gx * DOLGU.r, y[1] + gy * DOLGU.r, y[2])); }
async function cek(ad, N = 1, o = {}) {
  Object.assign(KAM, o); kilitle(); const W = BOY.w, H = BOY.h, ren = Gorsel.ren, gl = ren.getContext(), T = new Float32Array(W * H * 3), P = new Uint8Array(W * H * 4), t0 = performance.now(), P0 = Gorsel.pozlama; Gorsel.pozlama = P0 * KAM.poz; oncesi = null; const gun = Gorsel.gunes.clone();
  for (let i = 0; i < N; i++) {
    const [mx, my] = N > 1 ? elma(dizi(i, 0.7548776662), dizi(i, 0.5698402910)) : [0, 0], [gx, gy] = N > 1 ? elma(dizi(i, 0.8191725134), dizi(i, 0.6710436067)) : [0, 0];
    if (N > 1) { Gorsel.gunes.copy(gun).add(V3(gx * 0.009, gy * 0.009, -gx * 0.009)).normalize(); if (i % 2 === 0) Gorsel.golgeYenile(); } Gorsel.kesinti();
    dolguKur(gy, gx); kameraKur(mx, my, N > 1 ? dizi(i, 0.6180339887) - 0.5 : 0, N > 1 ? dizi(i, 0.4142135624) - 0.5 : 0); Sahne.ciz(0.00001, null); ren.setRenderTarget(null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, P); for (let q = 0, s = 0; q < P.length; q += 4) { T[s++] += P[q]; T[s++] += P[q + 1]; T[s++] += P[q + 2]; } if (i % 4 === 3) await bekle(0);
  }
  Gorsel.gunes.copy(gun); Gorsel.pozlama = P0; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), D = x.createImageData(W, H), S = KAM.egri ?? 0.55, kar = KAM.kararti ?? 0.16, PK = KAM.parlat ?? 1.06, DY = KAM.doygun ?? 1.10; let g = 7;
  for (let y = 0; y < H; y++) for (let u = 0; u < W; u++) { const q = (y * W + u) * 4, s = ((H - 1 - y) * W + u) * 3; g = (g * 1103515245 + 12345) & 0x7fffffff; const n = N > 1 ? (g / 0x7fffffff - 0.5) * 1.6 : 0, kx = u / W * 2 - 1, ky = y / H * 2 - 1, kk = 1 - kar * Math.max(0, kx * kx * 0.8 + ky * ky * 0.8 - 0.35), eg = t => { const c = Math.min(1, Math.max(0, t / N / 255 * PK)); return (c + S * (c * c * (3 - 2 * c) - c)) * 255 * kk; }, r = eg(T[s]), gg = eg(T[s + 1]), b = eg(T[s + 2]), L = r * 0.30 + gg * 0.59 + b * 0.11; D.data[q] = L + (r - L) * DY + n; D.data[q + 1] = L + (gg - L) * DY + n; D.data[q + 2] = L + (b - L) * DY + n; D.data[q + 3] = 255; }
  x.putImageData(D, 0, 0); window.SON = c; const w = o.w || W; await gonder9(ad, c, w); return ad + ' ' + Math.round(performance.now() - t0) + ' ms ' + JSON.stringify(HATA.slice(0, 4));
}
async function gonder9(ad, c, w, tip = 'image/jpeg', q = 0.93) { const k = document.createElement('canvas'); k.width = w; k.height = Math.round(w * c.height / c.width); const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, k.width, k.height); const b = await new Promise(r => k.toBlob(r, tip, q)); await fetch('http://127.0.0.1:8873/' + ad + (tip === 'image/png' ? '.png' : '.jpg'), { method: 'POST', body: b }); return ad + ' ' + Math.round(b.size / 1024) + ' KB'; }

// ================= Dekor: içi samanlı yumurta kasası, altın harfler =================
let S9 = null;      // yerel eksen: x sağ, y yukarı, z kameraya doğru
const parca = (f, golge = true, ek = {}) => { const t = {}, k = new Alet.Kalem({ al: ad => t[ad] ||= new Sekil.Yapi() }), g = new THREE.Group(); f(k); for (const ad in t) { const m = new THREE.Mesh(t[ad].bitir(), ek[ad] || Alet.M[ad]); m.castShadow = golge; m.receiveShadow = true; g.add(m); } return g; };
function dekor(wx, wz, don9 = PI) {
  if (S9) Sahne.scene.remove(S9); const S = S9 = new THREE.Group(), { yer, boru, kure, silindir, rastgele } = Sekil, r = rastgele(77), W = 1.60, H = 0.232, D = 0.36; S.position.set(wx, 0, wz); S.rotation.y = don9; Sahne.scene.add(S);
  // kasa: kalın eski tahtalar, demir köşebentler, iri çiviler
  S.add(parca(k => {
    k.k('tahta', 0, 0.012, 0, W - 0.05, 0.02, D - 0.04, '#5a4028', 0.003);
    for (const s of [1, -1]) for (const [y, h, o] of [[0, 0.112, 0.004], [0.118, 0.114, -0.003]]) k.k('tahta', o, y, s * (D / 2 - 0.013), W, h, 0.026, s > 0 ? ['#7e5630', '#8a6036'][y ? 1 : 0] : '#6e4c2a', 0.005, { rz: (r() - 0.5) * 0.006, oyna: 0.05 });
    for (const s of [1, -1]) for (const [y, h] of [[0, 0.112], [0.118, 0.114]]) k.k('tahta', s * (W / 2 - 0.013), y, 0, 0.026, h, D - 0.055, '#78522e', 0.005, { oyna: 0.06 });
    for (const x of [-1, 1]) { k.k('tahta', x * (W / 2 - 0.05), 0, D / 2 + 0.012, 0.085, H + 0.004, 0.024, '#694826', 0.005); for (const y of [0.03, 0.085, 0.150, 0.205]) for (const q of [-0.022, 0.022]) k.g('demir', kure([0.0062, 0.0062, 0.0036], 10, 7), yer(x * (W / 2 - 0.05) + q, y, D / 2 + 0.025), '#4a4038'); }
  }));
  // saman: kasanın ağzında kabarık, kenardan sarkan çöpler
  S.add(parca(k => { const R = ['#d2b060', '#bd9848', '#dfc584', '#aa8840', '#c8a452', '#e6cf96']; for (let i = 0; i < 1500; i++) { const u = (r() - 0.5) * (W - 0.03), v = (r() - 0.5) * (D - 0.03), ku = 1 - Math.pow(Math.abs(v) / (D / 2), 3), y = H - 0.055 + (0.055 + 0.035 * Math.sin(u * 7 + 1) * Math.sin(v * 9)) * ku * (0.3 + 0.7 * r()) + 0.02, a = r() * PI, L = 0.07 + r() * 0.13, c = Math.cos(a) * L / 2, s = Math.sin(a) * L / 2, e = (r() - 0.5) * 0.045; k.g('oboya', boru([[u - c, y - e, v - s], [u + (r() - 0.5) * 0.03, y + 0.010 + r() * 0.014, v + (r() - 0.5) * 0.03], [u + c, y + e, v + s]], 0.0014 + r() * 0.0014, { seg: 4, adim: 3 }), null, R[i % 6], { oyna: 0.12 }); }
    for (let i = 0; i < 64; i++) { const u = (r() - 0.5) * (W - 0.1), L = 0.03 + r() * r() * 0.10, z = D / 2 + 0.004; k.g('oboya', boru([[u, H - 0.02 + r() * 0.03, z - 0.05], [u + (r() - 0.5) * 0.03, H + 0.012 + r() * 0.01, z + 0.012], [u + (r() - 0.5) * 0.08, H - L * 0.8, z + 0.02 + r() * 0.025]], 0.0014 + r() * 0.001, { seg: 4, adim: 4 }), null, R[i % 6], { oyna: 0.12 }); }
    for (let i = 0; i < 420; i++) { const u = (r() - 0.5) * 2.6, v = D / 2 + (r() - 0.35) * 0.9, a = r() * PI, L = 0.05 + r() * 0.12, c = Math.cos(a) * L / 2, s = Math.sin(a) * L / 2; k.g('oboya', boru([[u - c, 0.004 + r() * 0.01, v - s], [u, 0.010 + r() * 0.012, v], [u + c, 0.004 + r() * 0.012, v + s]], 0.0013 + r() * 0.001, { seg: 4, adim: 3 }), null, R[i % 6], { oyna: 0.12 }); } }));
  return S;
}
// yerel noktayı dünyaya çevir
const bakYaw = (x, z, hx = KAM.yer[0], hz = KAM.yer[2]) => Math.atan2(hz - z, hx - x), yerXZ = (x, z) => { const q = yerel(x, 0, z); return { x: q[0], z: q[2] }; };
const yerel = (x, y, z) => { S9.updateMatrixWorld(true); const v = S9.localToWorld(V3(x, y, z)); return [v.x, v.y, v.z]; };
let HARF_ORTAM = null;
function harfOrtam() {
  if (HARF_ORTAM) return HARF_ORTAM; const s = new THREE.Scene(), F = V3(...yerel(0, 0, 1)).sub(V3(...yerel(0, 0, 0))), R = V3(...yerel(1, 0, 0)).sub(V3(...yerel(0, 0, 0))), pano = (sag, ust, on, w, h, r, g) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...r).multiplyScalar(g), side: THREE.DoubleSide })); m.position.copy(F).multiplyScalar(on).addScaledVector(R, sag); m.position.y = ust; m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(0.16, 0.095, 0.040); pano(0, 1.9, 4.2, 9, 2.6, [1, 0.86, 0.62], 1.15); pano(0, -1.8, 4.2, 9, 1.8, [1, 0.60, 0.26], 0.42); pano(0, 5, 0.4, 8, 3.2, [1, 0.93, 0.80], 3.4); pano(4.6, 1.2, 1.2, 2.0, 4.5, [1, 0.80, 0.52], 5.2); pano(-4.6, 1.0, 1.6, 1.6, 4.0, [0.92, 0.95, 1], 2.0); pano(0, -4, 0.5, 8, 5, [1, 0.62, 0.30], 0.30);
  const p = new THREE.PMREMGenerator(Gorsel.ren), r = p.fromScene(s, 0.006, 0.1, 40); p.dispose(); return HARF_ORTAM = r.texture;
}
function altinHarf() { return new THREE.MeshPhysicalMaterial({ color: 0xffbf4a, metalness: 1, roughness: 0.20, emissive: 0x7a4400, emissiveIntensity: 0.30, clearcoat: 0.4, clearcoatRoughness: 0.12, envMap: harfOrtam(), envMapIntensity: 1.0 }); }
function yazilar(o = {}) {
  const mat = o.mat || altinHarf(), f = '400|Rakkas', a = Yazi.yazi('KUMES', { font: f, boy: o.b1 || 0.21, kalin: 0.05, ara: o.a1 ?? 0.02, mat, oyma: { egim: 0.55, kalin: 0.2 } }), b = Yazi.yazi('SOYGUNU', { font: f, boy: o.b2 || 0.15, kalin: 0.028, ara: o.a2 ?? 0.028, mat, oyma: { egim: 0.5, kalin: 0.16 } });
  for (const q of [a, b]) { q.g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); S9.add(q.g); } a.g.position.set(0, o.y1 ?? 0.236, o.z1 ?? 0.155); b.g.position.set(0, o.y2 ?? 0.040, o.z2 ?? 0.196);
  // Ü'nün noktaları iki altın yumurta (oyunun logosundaki gibi)
  const u = a.kutular[1], ux = (u[0] + u[1]) / 2; for (const s of [-1, 1]) { const e = new THREE.Mesh(Nesne.yumurtaG(), Nesne.Z.altin); e.scale.setScalar(o.nokta || 0.32); e.position.set(ux + s * (o.nx || 0.042), (o.y1 ?? 0.236) + (o.b1 || 0.21) * 1.07, (o.z1 ?? 0.155)); e.rotation.z = -s * 0.14; e.castShadow = e.receiveShadow = true; S9.add(e); }
  window.OLCU = { a: a.W, b: b.W, u, kutular: a.kutular }; return [a, b];
}
function yumurta(x, y, z, rx, ry, rz, s = 1) { const e = new THREE.Mesh(Nesne.yumurtaG(), Nesne.Z.altin), g = new THREE.Group(); e.position.y = -0.106; g.add(e); g.position.set(x, y, z); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(s); e.castShadow = e.receiveShadow = true; S9.add(g); return g; }

// ================= Kapak karesi =================
const GUNES9 = [-0.62, 0.40, -0.66];
function sahneKur(o = {}) {
  Sahne.kipAyarla('oyun'); Efekt.ortam({ ad: 'sabah' }); Gorsel.gunes.set(...(o.gunes || GUNES9)).normalize(); Gorsel.golgeYenile(); dekor(5.9, -22.7, 2.51); yazilar({ b1: 0.232, a1: 0.022, nokta: 0.36, nx: 0.047, b2: 0.163, a2: 0.032, y2: 0.030, ...o.yazi });
  Object.assign(KAM, { yer: yerel(0, 0.60, 2.2), bak: yerel(0, 0.60, 0), odak: yerel(0, 0.4, 0.05), fov: 35, ...o.kam });
  const h = yerXZ(0.485, -0.34), t = yerXZ(-0.62, -0.30), c = yerXZ(-0.03, -4.4), g = yerXZ(1.12, -0.62), kp = yerXZ(0.72, -3.7);
  kisi('simsek', 'simsek', 1, { ...h, y: 0, yaw: bakYaw(h.x, h.z) + 0.22, saril: 1, once: K => { K.m.d.bakis = -0.05; K.m.d.bakisX = 0.03; } });
  kisi('tombik', 'tombik', 2, { ...t, y: 0, yaw: bakYaw(t.x, t.z) - 0.26, saril: 1, once: K => { K.m.d.bakis = 0.10; K.m.d.bakisX = 0.0; } });
  kisi('golge', 'golge', 3, { ...g, y: 0, yaw: bakYaw(g.x, g.z) + 0.40, saril: 1, kayip: 1, hava9: (o.kayip ?? 1) < 0.6 ? null : KISI.golge?.s9.hava9 || Nesne.yumurtaYap(), once: K => { K.m.d.bakis = -0.2; K.kayip = Math.min(K.kayip, o.kayip ?? 1); } });
  kisi('ciftci', 'ciftci', 0, { ...c, yaw: bakYaw(c.x, c.z, h.x, h.z) + 0.05, nisan: 1, egim: -0.05 });
  const kd = bakYaw(kp.x, kp.z, ...Object.values(yerXZ(0.55, 0))); kopekYer = [kp.x, kp.z, kd, 2];
  yumurta(0.715, 0.285, 0.02, 0.2, 2, -1.1); yumurta(-0.735, 0.262, 0.05, 0.5, 0.6, 1.25, 0.94); isiltilar();
}
// Yakın bakış tablosu: aynı kareyi, bakış yönünü ve açısını değiştirerek inceler. L = [[başlık, u, v, açı]…]: (u, v) karedeki yer (0..1)
async function yakinlar(ad, L, sutun = 3, W = 620) {
  const H = Math.round(W * BOY.h / BOY.w), c = document.createElement('canvas'), n = L.length; c.width = W * sutun; c.height = H * Math.ceil(n / sutun); const x = c.getContext('2d'), s = { bak: KAM.bak, fov: KAM.fov, odak: KAM.odak }, y0 = V3(...KAM.yer), f = V3(...s.bak).sub(y0).normalize(), sag = f.clone().cross(V3(0, 1, 0)).normalize(), ust = sag.clone().cross(f), t = Math.tan(s.fov * PI / 360), or = BOY.w / BOY.h;
  for (let i = 0; i < n; i++) { const [ba, u, v, a] = L[i], yon = f.clone().addScaledVector(sag, (u * 2 - 1) * t * or).addScaledVector(ust, (1 - v * 2) * t); KAM.bak = y0.clone().add(yon).toArray(); KAM.fov = a; KAM.odak = KAM.bak; const m = KAM.mercek; KAM.mercek = 0; Gorsel.kesinti(); dolguKur(); kameraKur(); Sahne.ciz(0.00001, null); x.drawImage(document.getElementById('sahne'), (i % sutun) * W, (i / sutun | 0) * H, W, H); KAM.mercek = m; }
  Object.assign(KAM, s); return gonder9(ad, c, c.width);
}

// Havada asılı, güneşte parlayan tozlar: mercek bulanıklığıyla yumuşak ışık toplarına dönüşür
function isiltilar() {
  const r = Sekil.rastgele(31), g = new THREE.SphereGeometry(1, 10, 8), koy = (x, y, z, b, p) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1, 0.56 + r() * 0.14, 0.14 + r() * 0.10).multiplyScalar(p) })); m.renderOrder = 5; m.scale.setScalar(b); m.position.set(x, y, z); S9.add(m); };
  // önde: yazının ve yüzlerin üstüne gelmeyen köşelerde iri, yumuşak toplar ([kare içi x, y] -1..1, kameradan uzaklık)
  for (const [u, v, d, b, p] of [[-0.93, -0.34, 0.95, 2.4, 5], [-0.80, -0.62, 0.80, 1.8, 6], [-0.97, 0.12, 1.10, 2.2, 4], [-0.70, 0.86, 1.00, 1.8, 3], [0.96, -0.62, 0.85, 2.2, 5], [0.88, -0.86, 1.00, 2.0, 5], [0.99, 0.30, 0.90, 1.8, 3.5], [-0.42, -0.95, 0.90, 1.8, 5], [0.40, -0.97, 1.05, 2.0, 4], [0.22, 0.60, 1.15, 1.6, 2.2]]) { const t = Math.tan(35 * PI / 360); koy(u * d * t * 1.6, 0.60 + v * d * t, 2.2 - d, b * 0.0031, p * 0.075); }
  for (let i = 0; i < 26; i++) { const z = -0.5 - r() * 5, u = 2.2 - z; koy((r() - 0.5) * u * 1.0, 0.18 + r() * 0.22 * u, z, 0.0080 * (0.6 + r() * 0.9), 0.5 + r() * 0.9); }
}

// Aynı karede bir kişinin farklı halleri yan yana: await dizi9('ad', [değer…], (v) => {…}, u, v, açı)
async function dizi9(ad, L, ayar, u0, v0, aci, sutun = 3, W = 620) {
  const H = Math.round(W * BOY.h / BOY.w), c = document.createElement('canvas'); c.width = W * sutun; c.height = H * Math.ceil(L.length / sutun); const x = c.getContext('2d'), s = { bak: KAM.bak, fov: KAM.fov, odak: KAM.odak }, y0 = V3(...KAM.yer), f = V3(...s.bak).sub(y0).normalize(), sag = f.clone().cross(V3(0, 1, 0)).normalize(), ust = sag.clone().cross(f), t = Math.tan(s.fov * PI / 360), yon = f.clone().addScaledVector(sag, (u0 * 2 - 1) * t * BOY.w / BOY.h).addScaledVector(ust, (1 - v0 * 2) * t);
  for (let i = 0; i < L.length; i++) { ayar(L[i]); Object.assign(KAM, s); otur(6, 0.0001); KAM.bak = y0.clone().add(yon).toArray(); KAM.fov = aci; Gorsel.kesinti(); kameraKur(); don(2, 0.0001); x.drawImage(document.getElementById('sahne'), (i % sutun) * W, (i / sutun | 0) * H, W, H); }
  Object.assign(KAM, s); return gonder9(ad, c, c.width);
}
const golgeAyar = v => { const g = KISI.golge; g.h9 ||= g.s9.hava9 || Nesne.yumurtaYap(); g.h9.visible = false; g.s9.once = K => { K.m.d.bakis = -0.2; K.kayip = v; }; g.s9.hava9 = v < 0.6 ? null : g.h9; };

// ================= Simge: yumurtasına sarılmış Şimşek'in portresi (karenin ortası kesilir) =================
async function simge(N = 1, o = {}) {
  for (const ad in KISI) KISI[ad].s9.gizli = ad !== 'simsek'; kopekYer = null; S9.visible = false; const K = KISI.simsek, s = K.s9; s.y = 0; s.once = K => { K.m.d.bakis = o.bakis ?? -0.04; K.m.d.bakisX = o.bakisX ?? 0.02; }; const a = Math.atan2(KAM.yer[2] - s.z, KAM.yer[0] - s.x) + (o.aci ?? -0.42), u = o.uzak ?? 1.7; s.yaw = a + (o.don ?? 0.16);
  Object.assign(KAM, { yer: [s.x + Math.cos(a) * u, o.y ?? 0.72, s.z + Math.sin(a) * u], bak: [s.x, o.by ?? 0.770, s.z], odak: [s.x + Math.cos(a) * 0.10, 0.77, s.z + Math.sin(a) * 0.10], fov: o.fov ?? 22, mercek: o.mercek ?? 0.012 });
  DOLGU.yer = o.dyer || [-0.5, 1.4, 2.0]; DOLGU.guc = o.guc ?? 8; otur(70); o.once?.(); await cek('simge', N); const c = document.createElement('canvas'), H = BOY.h, b = o.boy || 512; c.width = c.height = b; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(SON, (BOY.w - H) / 2, 0, H, H, 0, 0, b, b); window.SIMGE = c;
  await gonder9('ikon-512', c, 512, 'image/png'); return gonder9('ikon-192', c, 192, 'image/png');
}

// ================= Yükleme ekranı: ay ışığında soygun (yazısız; deneme.html?…&saat=gece&w=1600&h=900) =================
function yuklemeKur(o = {}) {
  Sahne.kipAyarla('oyun'); if (!S9) { S9 = new THREE.Group(); Sahne.scene.add(S9); } S9.visible = false; if (o.ay) { Gorsel.gunes.set(...o.ay).normalize(); Gorsel.golgeYenile(); }
  Object.assign(KAM, { yer: [-3.4, 0.62, -17.6], bak: [-1.2, 1.55, -6], odak: [-1.9, 0.5, -15.2], fov: 38, egri: 0.35, parlat: 1.0, doygun: 1.06, kararti: 0.1, ...o.kam });
  const y0 = V3(...KAM.yer), f = V3(...KAM.bak).sub(y0); f.y = 0; f.normalize(); const sg = [-f.z, f.x], koy = (sag, ileri) => ({ x: y0.x + f.x * ileri + sg[0] * sag, z: y0.z + f.z * ileri + sg[1] * sag });
  S9.position.set(y0.x + f.x * 2.2, 0, y0.z + f.z * 2.2); S9.rotation.y = Math.atan2(-f.x, -f.z); S9.updateMatrixWorld(true); KAM.odak = [y0.x + f.x * 2.5, 0.5, y0.z + f.z * 2.5];
  const a = koy(0.62, 2.35), b = koy(1.98, 4.3), g = koy(0.05, 5.0), bk = (p, ek = 0) => bakYaw(p.x, p.z) + ek;
  kisi('simsek', 'simsek', 1, { ...a, yaw: bk(a, 0.55), saril: 1, once: K => { K.m.d.bakis = -0.25; K.m.d.bakisX = 0.02; } });
  kisi('tombik', 'tombik', 2, { ...b, yaw: bk(b, -0.45), yum: 1, once: K => { K.m.d.bakis = -0.3; } });
  kisi('golge', 'golge', 3, { ...g, yaw: bk(g, 2.7), kayip: 1, hava9: null, once: K => { K.kayip = 1; } });
  kisi('ciftci', 'ciftci', 0, { x: 0.55, z: -1.5, yaw: -PI / 2 - 0.35, nisan: 0, egim: 0 }); kopekYer = [-1.3, -2.6, -PI / 2 + 0.2, 5]; Object.assign(DOLGU, { guc: 2.2, renk: 0xa9bde8, yer: [-0.9, 1.3, 2.0] });
}
// Altı saat yan yana: aynı kare, yalnız ışık değişir
async function saatler9(ad, kur, W = 620, L = ['sabah', 'ogle', 'ikindi', 'aksam', 'gece', 'yagmur'], sutun = 3) {
  const H = Math.round(W * BOY.h / BOY.w), c = document.createElement('canvas'); c.width = W * sutun; c.height = H * Math.ceil(L.length / sutun); const x = c.getContext('2d');
  for (let i = 0; i < L.length; i++) { const is = Gok.hazirla(L[i]); if (is) while (!is.adim(64)) await bekle(0); Sahne.saatAyarla(L[i]); kur(L[i]); otur(50); x.drawImage(document.getElementById('sahne'), (i % sutun) * W, (i / sutun | 0) * H, W, H); await bekle(0); }
  return gonder9(ad, c, c.width);
}

// ================= Gece kapağı: arkadan ay ışığı, önde yumurtaların altın parıltısı (saat=gece) =================
const yonYerel = (x, y, z) => { S9.updateMatrixWorld(true); return V3(x, y, z).applyQuaternion(S9.quaternion).normalize(); };
const PARLA = [];      // yumurtaların ısıttığı ışıklar: sansarların yüzüne alttan vurur
function parlaKur(guc = 0.5) {
  const L = ['simsek', 'tombik', 'golge']; while (PARLA.length < L.length) { const l = new THREE.PointLight(0xffa238, 0, 2.4, 2); Sahne.scene.add(l); PARLA.push(l); }
  L.forEach((ad, i) => { const K = KISI[ad], y = ad === 'golge' ? K?.s9.hava9 : K?.yum9[0], l = PARLA[i]; if (!y || K.s9.gizli) { l.intensity = 0; return; } const p = V3(), k = V3(...KAM.yer); y.getWorldPosition(p); k.sub(p); k.y = 0; k.normalize(); l.position.copy(p).addScaledVector(k, 0.17); l.position.y += 0.05; l.intensity = guc * (ad === 'golge' ? 0.5 : 1); });
}
function geceKur(o = {}) {
  sahneKur({ kam: { egri: 0.42, kararti: 0.20, parlat: 1.05, doygun: 1.10, ...o.kam }, yazi: o.yazi }); Efekt.ortam({ ad: 'gece' });
  Gorsel.gunes.copy(yonYerel(...(o.ay || [-0.62, 0.62, -0.72]))); Gorsel.golgeYenile(); Object.assign(DOLGU, { yer: [-0.7, 1.5, 2.2], guc: 3.0, renk: 0xc4d2ff, r: 0.5, ...o.dolgu });
  const A = Nesne.Z.altin; A.emissive.set('#ff8c1a'); A.emissiveIntensity = o.kor ?? 0.55; const e = herkes; window.PARLAK = o.parla ?? 0.5;
}
{ const e = dolguKur; dolguKur = (...a) => { e(...a); if (window.PARLAK !== undefined) parlaKur(window.PARLAK); }; }
// Aynı sayfada birkaç kare: L = [[başlık, kur()]…]
async function pano9(ad, L, sutun = 2, W = 930, n = 50) {
  const H = Math.round(W * BOY.h / BOY.w), c = document.createElement('canvas'); c.width = W * sutun; c.height = H * Math.ceil(L.length / sutun); const x = c.getContext('2d');
  for (let i = 0; i < L.length; i++) { L[i][1](); otur(n); const X = (i % sutun) * W, Y = (i / sutun | 0) * H; x.drawImage(document.getElementById('sahne'), X, Y, W, H); x.font = 'bold 20px sans-serif'; x.fillStyle = '#000'; x.fillText(L[i][0], X + 9, Y + 25); x.fillStyle = '#fff'; x.fillText(L[i][0], X + 8, Y + 24); await bekle(0); }
  return gonder9(ad, c, c.width);
}
const fenerKareleri = () => [['önden yakın', () => { kisi('c', 'ciftci', 0, { x: 0, z: -12, yaw: -PI / 2, nisan: 0 }); Object.assign(KAM, { yer: [0.35, 1.75, -13.0], bak: [0, 1.72, -12], odak: [0, 1.7, -12], fov: 30 }); }],
  ['fener yakın', () => { kisi('c', 'ciftci', 0, { x: 0, z: -12, yaw: -PI / 2, nisan: 0 }); Object.assign(KAM, { yer: [0.28, 1.84, -12.52], bak: [0.0, 1.78, -12], odak: [0, 1.7, -12], fov: 30 }); }],
  ['yandan huzme', () => { kisi('c', 'ciftci', 0, { x: -5, z: -14, yaw: 0, nisan: 0 }); Object.assign(KAM, { yer: [0, 1.5, -21], bak: [0, 1.2, -14], fov: 50 }); }],
  ['karşıdan', () => { kisi('c', 'ciftci', 0, { x: 0, z: -10, yaw: -PI / 2, nisan: 1, egim: -0.03 }); Object.assign(KAM, { yer: [0.4, 0.7, -18], bak: [0, 1.3, -10], fov: 50 }); }],
  ['arkadan', () => { kisi('c', 'ciftci', 0, { x: 0, z: -16, yaw: PI / 2, nisan: 0 }); Object.assign(KAM, { yer: [0.7, 2.1, -18.6], bak: [0, 1.5, -10], fov: 58 }); }]];
