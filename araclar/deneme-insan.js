// Çiftçi deneme sahnesi: düz çayır, gök, çiftçi ve kucağındaki sansar.  await foto(ad, [{p,b,fov,once,kare}], sütun)
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.05, 2600); let sureler = {}, C = null, S = null;
const olc = (ad, f) => { const t = performance.now(), r = f(); sureler[ad] = Math.round(performance.now() - t); return r; };
olc('kur', () => { Gorsel.kur(document.getElementById('sahne')); Doku.gurultuKur(); Gorsel.gunesKur(scene); Gok.kur(scene); Gorsel.sabit = true; Gorsel.dinamik = 1; });
Alet.malzemeler(); { const t = new Alet.Torba(), k = new Alet.Kalem(t); for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) k.q(Q.get('zemin') || 'yol', [i * 12, 0, j * 12 + 12], [12, 0, 0], [0, 0, -12], '#ffffff', { uvx: i * 12, uvy: -j * 12 - 12, oyna: 0 }); const g = new THREE.Group(); t.bitir(g, Alet.M); scene.add(g); }
Gorsel.ORTAK.zIsikH.value = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 0, 0]), 1, 1); t.needsUpdate = true; return t; })();
function saat(ad) { olc('gok', () => { scene.environment = Gok.ayarla(ad, [0.17, 0.16, 0.10]); }); Gorsel.golgeYenile(); return ad; }
function don(n = 1, dt = 1 / 60) {
  for (let i = 0; i < n; i++) {
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); window.her?.(dt); Insan.guncelle(dt, cam);
    if (S) { S.gizli = !C.d.kucak; const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); C.tasiM.decompose(p, q, s); S.hx = p.x; S.hy = p.y; S.hz = p.z; const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); S.hyon = e.y; S.heg = e.x; S.hyt = e.z; S.d = { tasinan: 1, cirpin: C.d.cirpin ? 1 : 0 }; Hayvan.guncelle(dt, cam); }
    Gorsel.ciz(scene, cam, dt);
  } return Gorsel.olcum;
}
function bak(v) { cam.position.set(...v.p); cam.lookAt(...v.b); cam.fov = v.fov || 40; Gorsel.ekPoz = v.ekPoz ?? 1; Gorsel.odakla(new THREE.Vector3(...v.b), 0.35); Gorsel.golgeYenile(); }
function pano(L, sut = 1, kare = 2, W = 1500, H = 900) {
  let c = document.getElementById('pano'); if (!c) { c = document.createElement('canvas'); c.id = 'pano'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;object-fit:contain'; document.body.append(c); }
  const X = document.getElementById('sahne'), sat = Math.ceil(L.length / sut); c.width = W; c.height = H; const x = c.getContext('2d'), w = W / sut, h = H / sat, oran = w / h; let r;
  L.forEach((v, i) => { v.once?.(); bak(v); r = don(v.kare || kare); const kw = Math.min(X.width, X.height * oran), kh = kw / oran; x.drawImage(X, (X.width - kw) / 2, (X.height - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 2, h - 2); });
  return r;
}
async function foto(ad, L, sut = 1, o = {}) { const r = pano(L, sut, o.kare || 2, o.W || 1500, o.H || 900); const y = await kaydet(ad, null, o.W || 1500); return y + ' ' + JSON.stringify(r); }
// bir duruşu n kare oynat (çizmeden): d = durum
function oyna(d, sn, git) { C.d = d; const dt = 1 / 60; for (let i = 0; i < sn * 60; i++) { if (git) { C.hx += Math.sin(C.hyon) * git * dt; C.hz += Math.cos(C.hyon) * git * dt; } Insan.guncelle(dt, cam); } }
const yer = (x = 0, z = 0, y = 0) => { C.hx = x; C.hz = z; C.hyon = y; C.ilk = true; };
saat(Q.get('saat') || 'ikindi'); olc('hayvan', () => Hayvan.kur(scene)); S = Hayvan.sansar('tombik', '#e8b020');
Insan.hazirla(scene).then(() => { C = Insan.ciftci(); document.title = 'hazir'; document.getElementById('bilgi').textContent = JSON.stringify(sureler); }).catch(e => { window.HATA = String(e.stack); document.title = 'hata'; });
