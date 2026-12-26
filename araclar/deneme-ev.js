// Ev + bahçe deneme sahnesi. Konsoldan: await foto('ad', [{p:[x,y,z], b:[x,y,z], fov, ekPoz}, …], sütun)
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(+(Q.get('fov') || 70), 1, 0.08, 2600); let KEV = null, KB = null, sureler = {};
const olc = (ad, f) => { const t = performance.now(), r = f(); sureler[ad] = Math.round(performance.now() - t); return r; };
olc('kur', () => { Gorsel.kur(document.getElementById('sahne')); Doku.gurultuKur(); Gorsel.gunesKur(scene); Gok.kur(scene); Gorsel.sabit = true; Gorsel.dinamik = 1; });
if (Q.get('ev') !== '0') KEV = olc('ev', () => Ev.kur(scene));
if (Q.get('bahce') !== '0') KB = olc('bahce', () => Bahce.kur(scene));
if (Q.get('bahce') === '0') { Alet.malzemeler(); const t = new Alet.Torba(), k = new Alet.Kalem(t); for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) k.q('cim', [i * 12, -0.01, j * 12 + 12], [12, 0, 0], [0, 0, -12], '#ffffff', { uvx: i * 12, uvy: -j * 12 - 12, oyna: 0 }); const g = new THREE.Group(); t.bitir(g, Alet.M); scene.add(g); }      // bahçesiz denemede düz çayır
if (KEV) olc('isik', () => { Gorsel.ORTAK.zIsikH.value = Ev.isikHaritasi(); });
let GECE = 0;
function saat(ad) { GECE = { gece: 1, aksam: 0.4 }[ad] || 0; olc('gok', () => { scene.environment = Gok.ayarla(ad, [0.17, 0.19, 0.10]); }); Isik.saat(ad); { const l = Isik.lamba, L = Gorsel.ORTAK.zLamba.value; L.setRGB(l, l * 0.76, l * 0.50); } Gorsel.ORTAK.zLambaDis.value = GECE ? 0.3 + 0.7 * GECE : 0; Gorsel.golgeYenile(); return ad; }
Isik.kur();
saat(Q.get('saat') || 'ikindi');
// odanın içinden çekilen küp fotoğraf: parlak yüzeyler pencereyi ve lambayı yansıtır
function yansit(p = [-9.3, 1.5, 7.9]) { const t = Gorsel.yansimaCek(scene, new THREE.Vector3(...p)); for (const k in Alet.M) if (Alet.M[k].defines?.ZIC) { Alet.M[k].envMap = t; Alet.M[k].needsUpdate = true; } Gorsel.ORTAK.zYansO.value = Math.max(0.05, Isik.aydinlik(...p)); return Gorsel.ORTAK.zYansO.value; }
const icerde = p => typeof Dunya !== 'undefined' && Dunya.evIcinde(p[0], p[2]) && p[1] < 6.3;
function don(n = 1) { for (let i = 0; i < n; i++) { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); Gorsel.ciz(scene, cam, 1 / 60); } return Gorsel.olcum; }
function bak(v) { cam.position.set(...v.p); cam.lookAt(...v.b); cam.fov = v.fov || 70; Gorsel.ekPoz = v.ekPoz ?? (icerde(v.p) ? 1 + (GECE > 0.9 ? 0.12 : 0.62) : 1); Gorsel.golgeYenile(); }
function pano(L, sut = 1, kare = 2, W = 1500, H = 900) {
  let c = document.getElementById('pano'); if (!c) { c = document.createElement('canvas'); c.id = 'pano'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;object-fit:contain'; document.body.append(c); }
  const S = document.getElementById('sahne'), sat = Math.ceil(L.length / sut); c.width = W; c.height = H; const x = c.getContext('2d'), w = W / sut, h = H / sat, oran = w / h; let r;
  L.forEach((v, i) => { v.once?.(); bak(v); r = don(kare); const kw = Math.min(S.width, S.height * oran), kh = kw / oran; x.drawImage(S, (S.width - kw) / 2, (S.height - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 2, h - 2); });
  return r;
}
async function foto(ad, L, sut = 1, o = {}) { const r = pano(L, sut, o.kare || 2, o.W || 1500, o.H || 900); const y = await kaydet(ad, null, o.W || 1500); return y + ' ' + JSON.stringify(r); }
document.title = 'hazir'; document.getElementById('bilgi').textContent = JSON.stringify(sureler);

// Işık pişirici için gökyüzü tablosu: her saat için 48 × 24 yön (yalnız üst yarı küre kullanılır) → gok.json
async function gokOku() {
  const w = 48, h = 24, S = {};
  for (const ad in Gok.SAATLER) { const b = Gok.birlesik(ad, w, h), s = Gok.SAATLER[ad], y = Gok.yonBul(s); S[ad] = { yon: y.toArray(), gunes: s.renk.map(v => v * s.siddet), poz: s.poz, renk: Array.from({ length: w * h * 3 }, (_, i) => +b[Math.floor(i / 3) * 4 + i % 3].toPrecision(4)) }; }
  return (await fetch('http://127.0.0.1:8873/gok.json', { method: 'POST', body: JSON.stringify({ w, h, saat: S }) })).text();
}
