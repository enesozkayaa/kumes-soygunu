// Oyun nesnelerini (yumurta, kapan, yağ, ip, tünel, kapı, tahta) yakından gösterir. deneme-fizik.js'in üstüne kurulur.
const N = {}; Nesne.kur(scene);
N.yer = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; o.visible = true; return o; };
N.diz = (Z0 = -24) => {
  Oynak.esya.forEach(e => { e.var = false; }); for (let i = 0; i < 3; i++) { N.yer(Nesne.sepetYap(), -3 + i * 0.8, 0, Z0); N.yer(Nesne.yumurtaYap(), -3 + i * 0.8, 0.075, Z0).rotation.z = 0.1 * i; } N.yer(Nesne.yumurtaYap(), -3.4, 0.078, Z0 + 0.7).rotation.set(0, 0.7, 1.45);
  N.k1 = N.yer(Nesne.kapanYap(), -0.2, 0, Z0); N.k2 = N.yer(Nesne.kapanYap(), 0.8, 0, Z0, 0.6); Nesne.kapanAci(N.k2, 1); N.yag = N.yer(Nesne.yagYap(3, Z0), 3.4, 0.01, Z0); N.ip = N.yer(Nesne.ipYap(0, Z0 + 2.5, 0), 0, 0, Z0 + 2.5); N.tun = N.yer(Nesne.tunelYap(), 6.5, 0, Z0); N.fuze = N.yer(Nesne.fuzeYap(), 1.6, 0.5, Z0, 1.2);
  N.kap = Nesne.kapiYap({ cx: -7, cz: Z0 }); N.kap.userData.acik = true; for (let i = 0; i < 14; i++) Nesne.kapiGuncelle(N.kap, 1 / 60); N.kap2 = Nesne.kapiYap({ cx: -11, cz: Z0 });
};
N.acilar = (Z0 = -24) => [{ p: [-2.4, 0.75, Z0 + 1.9], b: [-2.6, 0.1, Z0 + 0.1], fov: 42 }, { p: [0.35, 0.7, Z0 + 1.5], b: [0.35, 0.05, Z0], fov: 46 }, { p: [3.0, 1.3, Z0 + 3.2], b: [3.4, 0, Z0], fov: 50 }, { p: [6.3, 1.4, Z0 + 2.6], b: [6.5, 0, Z0], fov: 46 }, { p: [-9, 1.6, Z0 - 5.2], b: [-9, 1.1, Z0], fov: 52 }, { p: [-9, 1.6, Z0 + 5.2], b: [-9, 1.1, Z0], fov: 52 }, { p: [0.3, 0.5, Z0 + 3.6], b: [0, 0.08, Z0 + 2.5], fov: 44 }, { p: [1.0, 0.7, Z0 + 0.8], b: [1.6, 0.5, Z0], fov: 40 }];
document.title = 'hazir';
