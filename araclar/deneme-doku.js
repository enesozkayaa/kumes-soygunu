// Malzeme deneme duvarı: her malzeme 2,4 x 2,4 m bir levhada. Konsoldan: await levha('ad', ['blok','ahsap:#805030', …], sütun, boy)
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 2600);
Gorsel.kur(document.getElementById('sahne')); Doku.gurultuKur(); Gorsel.gunesKur(scene); Gok.kur(scene); Gorsel.sabit = true; Gorsel.dinamik = 1;
{ const v = new Uint8Array([255, 255, 0, 0]), t = new THREE.DataTexture(v, 1, 1); t.needsUpdate = true; Gorsel.ORTAK.zIsikH.value = t; }
scene.environment = Gok.ayarla(Q.get('saat') || 'ikindi', [0.3, 0.3, 0.25]); Gorsel.gunesAyarla({ yon: new THREE.Vector3(-0.75, 0.55, 0.62), sis: 0.0001, isinGuc: 0 });
let grup = null;
function don(n = 1) { for (let i = 0; i < n; i++) { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); Gorsel.ciz(scene, cam, 1 / 60); } return Gorsel.olcum; }
async function levha(ad, L, sut = 4, boy = 2.4, egik = 0) {
  if (grup) { scene.remove(grup); } grup = new THREE.Group(); scene.add(grup); const sat = Math.ceil(L.length / sut), ar = boy * 1.04;
  L.forEach((s, i) => { let m; if (typeof s === 'string') { const [a, r] = s.split(':'); m = Doku.mat(a, r ? { renk: r } : {}); } else m = s; const g = new THREE.PlaneGeometry(boy, boy, 1, 1), u = g.attributes.uv; for (let j = 0; j < u.count; j++) u.setXY(j, u.getX(j) * boy, u.getY(j) * boy); const o = new THREE.Mesh(g, m); o.position.set((i % sut - (sut - 1) / 2) * ar, ((sat - 1) / 2 - Math.floor(i / sut)) * ar + 50, 0); o.rotation.x = -egik; o.receiveShadow = o.castShadow = true; grup.add(o); });
  const en = sut * ar, yuk = sat * ar, u1 = yuk / 2 / Math.tan(15 * Math.PI / 180), u2 = en / 2 / Math.tan(15 * Math.PI / 180) / (innerWidth / innerHeight); cam.position.set(0, 50, Math.max(u1, u2) * 1.01); cam.lookAt(0, 50, 0); cam.fov = 30; Gorsel.golgeYenile(); don(3); return kaydet(ad, document.getElementById('sahne'));
}
document.title = 'hazir';
