// Fizik + efekt deneme sahnesi: düz çayırda eşyalar. await foto(ad, [{p,b,fov,once}], sütun) · sn(1.5): bir buçuk saniye ilerlet
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 0.08, 2600);
Gorsel.kur(document.getElementById('sahne')); Doku.gurultuKur(); Gorsel.gunesKur(scene); Gok.kur(scene); Gorsel.sabit = true; Gorsel.dinamik = 1; Alet.malzemeler();
const EVLI = typeof Ev !== 'undefined'; if (EVLI) { Ev.kur(scene); if (typeof Bahce !== 'undefined') Bahce.kur(scene); Gorsel.ORTAK.zIsikH.value = Ev.isikHaritasi(); }
if (typeof Bahce === 'undefined') { const t = new Alet.Torba(), k = new Alet.Kalem(t); for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) k.q(j < -1 ? 'yol' : 'cim', [i * 12, -0.01, j * 12 + 12], [12, 0, 0], [0, 0, -12], '#ffffff', { uvx: i * 12, uvy: -j * 12 - 12, oyna: 0 }); const g = new THREE.Group(); t.bitir(g, Alet.M); scene.add(g); }
Isik.kur(); let GECE = 0, YAG = 0;
function saat(ad) { GECE = { gece: 1, aksam: 0.4 }[ad] || 0; YAG = ad === 'yagmur' ? 1 : 0; scene.environment = Gok.ayarla(ad, [0.17, 0.19, 0.10]); Isik.saat(ad); { const l = Isik.lamba, L = Gorsel.ORTAK.zLamba.value; L.setRGB(l, l * 0.76, l * 0.50); } Gorsel.ORTAK.zLambaDis.value = GECE ? 0.3 + 0.7 * GECE : 0; if (typeof Bahce !== 'undefined') Bahce.gece(GECE > 0.2); Gorsel.golgeYenile(); Efekt.ortam({ ad, gece: GECE, yagmur: YAG }); return ad; }
const LISTE = []; ['top', 'top', 'top', 'kup', 'yumak', 'elma', 'kabak', 'kova', 'sepet', 'sepet', 'saksi', 'kutu', 'kitap', 'sise', 'vazo', 'kavanoz', 'tencere', 'teneke'].forEach((tip, i) => LISTE.push({ tip, x: -3.6 + (i % 9) * 0.9, y: 0, z: -8 + Math.floor(i / 9) * 0.9, ry: i, s: 1, renk: { kup: '#d0a03c', yumak: '#a8321f', elma: '#b03024', kabak: '#c8742c', kova: '#8f959a', sepet: '#b08a52', saksi: '#a8603c', kutu: '#a08050', kitap: '#5a7f92', sise: '#2a4a22', vazo: '#d8cba8', kavanoz: '#a83a24', tencere: '#b0703c', teneke: '#b8483a' }[tip] || null }));
Efekt.kur(scene); Oynak.kur(scene, EVLI ? null : LISTE); saat(Q.get('saat') || 'ikindi'); if (EVLI) Efekt.yerlestir({ baca: [{ ...Ev.bacaYeri }], ocak: Esya.ocakYeri.map(o => ({ x: o[0] ?? o.x, y: o[1] ?? o.y, z: o[2] ?? o.z })), lamba: Alet.lambalar });
const icerde = p => Dunya.evIcinde(p[0], p[2]) && p[1] < 6.3; let kisiler = [], her = null;
function kareCiz() { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); }
function don(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) { kareCiz(); her?.(dt); Oynak.guncelle(dt, cam, kisiler); Efekt.guncelle(dt, cam); Gorsel.ciz(scene, cam, dt); } return Gorsel.olcum; }
function sn(t) { kareCiz(); for (let i = Math.round(t * 60); i > 0; i--) { her?.(1 / 60); Oynak.guncelle(1 / 60, cam, kisiler); Gorsel.ORTAK.zZaman.value += 1 / 60; Efekt.guncelle(1 / 60, cam); } }
function bak(v) { cam.position.set(...v.p); cam.lookAt(...v.b); cam.fov = v.fov || 60; Gorsel.ekPoz = v.ekPoz ?? (icerde(v.p) ? 1 + (GECE > 0.9 ? 0.12 : 0.62) : 1); Gorsel.golgeYenile(); }
async function foto(ad, L, sut = 1, o = {}) {
  const W = o.W || 1500, H = o.H || 900; let c = document.getElementById('pano'); if (!c) { c = document.createElement('canvas'); c.id = 'pano'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;object-fit:contain'; document.body.append(c); }
  const S = document.getElementById('sahne'), sat = Math.ceil(L.length / sut); c.width = W; c.height = H; const x = c.getContext('2d'), w = W / sut, h = H / sat, oran = w / h; let r;
  L.forEach((v, i) => { bak(v); kareCiz(); v.once?.(); r = don(v.kare || 2); const kw = Math.min(S.width, S.height * oran), kh = kw / oran; x.drawImage(S, (S.width - kw) / 2, (S.height - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 2, h - 2); });
  return (await kaydet(ad, null, W)) + ' ' + JSON.stringify(r) + ' tanecik ' + Efekt.sayi + ' fizik ' + Fizik.ms.toFixed(2);
}
document.title = 'hazir';
