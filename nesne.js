// =============================================================
// Kümes Soygunu - OYUN NESNELERİ: altın yumurta, samanlı sepet, çivili pencere tahtaları, çift kanatlı kapılar,
// çelik kapan, yağ birikintisi, çıngıraklı ip, tünel ağzı, havai fişek, isim etiketi.
// Modeller burada çizilir; ne zaman nerede duracaklarına oyun.js ile sahne.js karar verir.
// =============================================================

const Nesne = (() => {
  const T = THREE, D = Dunya, PI = Math.PI, P2 = PI * 2, { yer, torna, kure, boru, silindir, halka, egrit, uzat } = Sekil, rs = (a = 1, b = 0) => b + Math.random() * (a - b), rn = a => (Math.random() - 0.5) * 2 * a;
  let sahne = null; const G = {}, Z = {}, EF = () => typeof Efekt === 'undefined' ? null : Efekt;
  // f(k) kalemle çizer; bütün parçalar tek geometride toplanır ve bir kez kurulur
  const geo = (ad, f) => G[ad] ||= (() => { const Y = new Sekil.Yapi(); f(new Alet.Kalem({ al: () => Y })); return Y.bitir(); })();
  const ag = (g, m, golge = true) => { const a = new T.Mesh(g, m); a.castShadow = golge; a.receiveShadow = true; return a; };
  const grup = (...L) => { const g = new T.Group(); L.forEach(m => g.add(m)); return g; };

  function kur(scene) {
    if (sahne) return; sahne = scene;
    Z.altin = Doku.mat('dovme', { metal: 1, renk: '#ffc24a', puruz: 0.62, normal: 0.22, olcek: 0.5, anahtar: 'altin' }); Z.altin.emissive = new T.Color('#5a3200'); Z.altin.emissiveIntensity = 0.34; Z.altin.envMapIntensity = 1.5;
    Z.altinIc = Doku.mat('dovme', { metal: 1, renk: '#ffc64e', puruz: 0.42, normal: 0.20, olcek: 0.5, anahtar: 'altinic' }); Z.altinIc.emissive = new T.Color('#5a3400'); Z.altinIc.emissiveIntensity = 0.30; Z.altinIc.envMapIntensity = 1; studyo(); Gorsel.onarinca(studyo);
    Z.altinKor = Doku.mat('dovme', { metal: 1, renk: '#ffc24a', puruz: 0.62, normal: 0.22, olcek: 0.5, anahtar: 'altinkor' }); Z.altinKor.emissive = new T.Color('#ff8a18'); Z.altinKor.emissiveIntensity = 0.34; Z.altinKor.envMapIntensity = 1.5; Z.altinKor.defines.ZKOR = 1;      // gece taşınan yumurta: içinden parlar
    { const q = ag(yumurtaG(), Z.altinKor); q.visible = false; sahne.add(q); }      // görünmez örnek: gölgelendiricisi yüklenirken derlensin, ilk yumurta alınınca oyun takılmasın
    Z.toprak = Doku.mat('kum', { kose: true, puruz: 1.2, normal: 2.2, olcek: 0.5, anahtar: 'ntoprak' }); Z.toprak.envMapIntensity = 0.5; Z.toprak.side = T.DoubleSide;
    yagKur(); cukurKur(); tahtaKur(); brandaKur();
  }

  // Altının içerideki yansıması: karanlık odada iki pencere ve bir tavan ışığı. Yumurta dönünce parıltılar üstünde gezer
  function studyo() {
    const s = new T.Scene(), isik = (w, h, x, y, z, g, r = [1, 0.93, 0.80]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(r[0] * g, r[1] * g, r[2] * g), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new T.Color(0.20, 0.125, 0.055); isik(7, 7, 0, -3, 0, 0.30, [1, 0.62, 0.30]); isik(3.4, 3.4, 0.4, 4, 0.6, 3.6); for (const [x, z, g] of [[4, 1.6, 9], [-3.4, 2.8, 6], [-1.2, -4.2, 8]]) for (const [a, b] of [[-0.46, 0.5], [0.46, 0.5], [-0.46, -0.5], [0.46, -0.5]]) { const L = Math.hypot(x, z); isik(0.84, 0.92, x + z / L * a, 1.3 + b, z - x / L * a, g); }
    const p = new T.PMREMGenerator(Gorsel.ren), r = p.fromScene(s, 0.012, 0.1, 40); p.dispose(); Z.altinIc.envMap = r.texture; Z.altinIc.needsUpdate = true; Z.altinIc.userData.rt?.dispose(); Z.altinIc.userData.rt = r; s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  }

  // ================= Altın yumurta ve sepeti =================
  // Taban y = 0; en 16,4 cm, boy 21 cm. Belinde kabartma kuşak, tepesinde küçük taç taşları
  const yumurtaG = () => geo('yumurta', k => {
    const p = []; for (let i = 0; i <= 30; i++) { const t = i / 30 * PI, y = -Math.cos(t); p.push([Math.sin(t) * 0.082 * (1 - 0.13 * y), 0.106 + 0.106 * y]); } p[0][0] = p[30][0] = 0;
    k.g('a', torna(p, 40), null, [1, 1, 1], { oyna: 0 }); const R = y => { const q = (y - 0.106) / 0.106; return 0.082 * Math.sqrt(Math.max(0, 1 - q * q)) * (1 - 0.13 * q); };
    [[0.086, 0.0028], [0.112, 0.0028]].forEach(([y, r]) => k.g('a', halka(R(y), r, 44, 7), yer(0, y, 0), [0.92, 0.86, 0.72])); for (let i = 0; i < 18; i++) { const a = i / 18 * P2, y = 0.099; k.g('a', kure([0.0058, 0.0072, 0.0030], 8, 6), yer(Math.sin(a) * R(y), y, Math.cos(a) * R(y), 0, a), [1.05, 0.98, 0.86]); }
  });
  function samanli(k, R, h, n, tohum) {      // iç içe geçmiş saman çöpleri
    const r = Sekil.rastgele(tohum); for (let i = 0; i < n; i++) { const a = r() * P2, u = Math.sqrt(r()), q = R * (0.25 + 0.80 * u), y = h * (0.15 + u * u * 0.95) + r() * 0.03, L = 0.10 + r() * 0.13, b = a + PI / 2 + (r() - 0.5) * 1.5, c = Math.cos(b) * L / 2, s = Math.sin(b) * L / 2, e = (r() - 0.35) * 0.05, x = Math.cos(a) * q, z = Math.sin(a) * q; k.g('s', boru([[x - c, y - e, z - s], [x + (r() - 0.5) * 0.03, y + 0.012 + r() * 0.012, z + (r() - 0.5) * 0.03], [x + c, y + e, z + s]], 0.0022 + r() * 0.0016, { seg: 4, adim: 3 }), null, ['#cfae62', '#b99548', '#dcc383', '#a88640', '#c4a050'][i % 5], { oyna: 0.12 }); }
  }
  const sepetG = () => geo('sepet', k => { const r = 0.25, h = 0.135, p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([r * (0.74 + 0.25 * Math.sqrt(t)) + (i % 2) * 0.008, h * t]); } k.g('h', torna([[0, 0.004], ...p, [r * 1.04, h + 0.008], [r * 0.98, h + 0.014], [r * 0.92, h], [r * 0.70, 0.02], [0, 0.02]], 40), null, '#e0bd84', { oyna: 0 }); for (let i = 0; i < 24; i++) { const a = i / 24 * P2; k.g('h', boru([[Math.cos(a) * r * 0.77, 0, Math.sin(a) * r * 0.77], [Math.cos(a) * r * 0.99, h * 0.55, Math.sin(a) * r * 0.99], [Math.cos(a) * r * 1.03, h + 0.004, Math.sin(a) * r * 1.03]], 0.0052, { seg: 5, adim: 4 }), null, '#c29a5c'); } });
  const samanG = () => geo('saman', k => samanli(k, 0.235, 0.125, 190, 41));
  function yumurtaYap() { const y = ag(yumurtaG(), Z.altin), g = grup(y); g.userData.y = y; g.visible = false; sahne.add(g); return g; }
  function sepetYap() { const g = grup(ag(sepetG(), Alet.M.ohasir), ag(samanG(), Alet.M.oboya, false)); g.rotation.y = rs(6); g.visible = false; sahne.add(g); return g; }

  // ================= Pencerelere çakılan tahtalar =================
  // Dört çeşit kalas; her biri ayrı çekilir, sarsılır, gevşer, sökülünce fizik kalasına dönüşür (oynak.js)
  const tahta = { yuva: [], ag: [] }; const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _e = new T.Euler(), _c = new T.Color();
  const RENK = ['#a98a5c', '#8f7450', '#b59a6e', '#7d6446', '#a07a4c'];
  function kalasG(v) {
    return geo('kalas' + v, k => {
      const r = Sekil.rastgele(90 + v * 7), h = [0.20, 0.235, 0.18, 0.215][v], uc = [0.02, -0.03, 0.035, 0][v];
      const g = egrit(Sekil.kutu(2.34, h, 0.034, 0.005), (x, y, z) => { const e = Math.abs(x) / 1.17; return [x + (e > 0.98 ? Math.sign(x) * ((r() - 0.5) * 0.02 + y * uc * 4) : 0), y + Math.sin(x * 2.1 + v) * 0.006, z + Math.cos(x * 1.4 + v * 2) * 0.004]; }, 30); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getY(i) + v * 0.31 + (Math.abs(p.getZ(i)) < 0.016 ? p.getZ(i) : 0), p.getX(i) + v * 0.7); k.g('o', g, null, [1, 1, 1], { oyna: 0 });
      [-1, 1].forEach(s => { for (let i = 0; i < 2; i++) { const x = s * (1.00 + r() * 0.07), y = (i ? 1 : -1) * h * 0.26 + (r() - 0.5) * 0.02, egik = r() < 0.25; k.g('o', torna([[0, 0], [0.0075, 0], [0.0082, 0.0014], [0.006, 0.0030], [0, 0.0034]], 9), yer(x, y, 0.0168, PI / 2 + (egik ? 0.5 : (r() - 0.5) * 0.2), 0, (r() - 0.5) * 0.3), [0.17, 0.165, 0.17]); if (egik) k.g('o', silindir(0.003, 0.003, 0.018, 6), yer(x, y, 0.010, PI / 2 + 0.5), [0.2, 0.19, 0.19]); } });
      const cx = (r() - 0.5) * 1.2; k.g('o', new T.PlaneGeometry(0.5, 0.004), yer(cx, (r() - 0.5) * h * 0.4, 0.0176, 0, 0, (r() - 0.5) * 0.05), [0.12, 0.10, 0.09]); k.g('o', new T.PlaneGeometry(0.36, 0.0035), yer(-cx, (r() - 0.5) * h * 0.5, -0.0176, 0, PI, (r() - 0.5) * 0.05), [0.12, 0.10, 0.09]);
    });
  }
  // Dam kapağına çakılan kapak: dört tahta, iki kuşak, ip kulp
  const kapakG = on => geo('damkapak' + on, k => { if (on) { k.k('o', 0, -0.165, -0.485, 2.02, 0.150, 0.030, '#8f7450', 0.005); [-0.72, 0.72].forEach(x => k.k('o', x, -0.150, -0.462, 0.09, 0.150, 0.022, '#7d6446', 0.004)); } for (let i = 0; i < 4; i++) k.k('o', 0, -0.018, -0.375 + i * 0.25, 2.16, 0.036, 0.243, RENK[i], 0.006, { oyna: 0.14 }); [-0.72, 0.72].forEach(x => { k.k('o', x, 0.018, 0, 0.13, 0.032, 0.98, '#7d6446', 0.005); for (let i = 0; i < 4; i++) [-0.05, 0.05].forEach(z => k.g('o', kure([0.010, 0.004, 0.010], 7, 5), yer(x + (i % 2 ? 0.03 : -0.03), 0.051, -0.375 + i * 0.25 + z), [0.17, 0.165, 0.17])); }); k.g('o', boru([[-0.16, 0.02, 0.02], [-0.14, 0.09, 0.03], [0, 0.115, 0.045], [0.14, 0.09, 0.03], [0.16, 0.02, 0.02]], 0.013, { seg: 7 }), null, '#b89a68'); });
  function tahtaKur() {
    const say = [0, 0, 0, 0, 0, 0]; let t = 7; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
    for (const a of D.ACIKLIKLAR) {
      if (a.tur === 'kapi') continue; const nx = a.ic[0] - a.cx, nz = a.ic[1] - a.cz, L = Math.hypot(nx, nz) || 1, ry = Math.atan2(nx, nz);
      for (let i = 0; i < D.TAHTA_KAT; i++) {
        const v = a.tur === 'kapak' ? (i ? 4 : 5) : (a.id + i * 2) % 4, y = { id: a.id, i, v, no: say[v]++, var: 0, vurT: 9, gir: 1, kr: 0, n: [nx / L, nz / L], ry, renk: new T.Color(RENK[Math.floor(r() * 5)]).multiplyScalar(0.9 + r() * 0.25), kapak: a.tur === 'kapak' };
        if (y.kapak) { y.p = [a.cx + (r() - 0.5) * 0.06, D.KAT_Y[2] + 0.17 + (i === 1 ? 0.045 : 0), a.cz + (i - 1) * 0.95]; y.rz = 0; y.ry = (r() - 0.5) * 0.08; } else { y.p = [a.cx + nx / L * 0.245, 0.60 + i * 0.285 + (r() - 0.5) * 0.03, a.cz + nz / L * 0.245]; y.rz = (r() - 0.5) * 0.15 + (i === 1 ? 0.05 : 0); }
        tahta.yuva.push(y);
      }
    }
    for (let v = 0; v < 6; v++) { const m = new T.InstancedMesh(v < 4 ? kalasG(v) : kapakG(v === 5 ? 1 : 0), Alet.M.oahsap, say[v] || 1); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array((say[v] || 1) * 3).fill(1), 3); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.visible = false; tahta.ag.push(m); sahne.add(m); }
    tahta.yuva.forEach(y => { if (!y.kapak) tahta.ag[y.v].setColorAt(y.no, y.renk); tahtaYaz(y); });
  }
  function tahtaYaz(y) {      // gevşeyen tahta çivilerinden ayrılıp sarkar; vurulunca titrer; çakılırken yerine oturur
    const sar = Math.max(0, 1 - y.vurT / 0.20), g = 1 - y.gir, kr = y.kr, s = y.var ? 1 : 0; if (!s) { _m.makeScale(0, 0, 0); } else {
      const t = y.vurT * 75, ileri = g * 0.30 + kr * 0.045 + Math.sin(t) * 0.020 * sar, rz = y.rz - kr * 0.13 * (y.i % 2 ? 1 : -1) + Math.sin(t * 1.3) * 0.030 * sar + g * 0.12; if (y.kapak) { _e.set(kr * 0.06 + Math.sin(t) * 0.02 * sar, y.ry, Math.sin(t * 1.3) * 0.02 * sar, 'YXZ'); _p.set(y.p[0], y.p[1] + ileri, y.p[2]); } else { _e.set(kr * 0.10, y.ry, rz, 'YXZ'); _p.set(y.p[0] + y.n[0] * ileri, y.p[1] - kr * 0.02, y.p[2] + y.n[1] * ileri); }
      _m.compose(_p, _q.setFromEuler(_e), _s);
    }
    const m = tahta.ag[y.v]; m.setMatrixAt(y.no, _m); m.instanceMatrix.needsUpdate = true; y.kirli = false;
  }
  // th: her açıklıktaki tahta sayısı, kr: sökülmekte olanın ilerlemesi. Azalan tahta fırlayıp yere düşer
  function tahtalar(th, kr, sessiz) {
    for (const y of tahta.yuva) { const v = y.i < (th[y.id] || 0) ? 1 : 0, k = v && y.i === th[y.id] - 1 ? kr?.[y.id] || 0 : 0; if (v !== y.var) { if (y.var && !v && !sessiz) sok(y); y.var = v; if (v) { y.gir = sessiz ? 1 : 0; y.vurT = 9; } y.kirli = true; } if (Math.abs(k - y.kr) > 0.01 || k !== y.kr && !k) { y.kr = k; y.kirli = true; } }
  }
  function sok(y) {
    const [x, h, z] = y.p, F = EF(); if (typeof Oynak !== 'undefined') { if (y.kapak) for (let i = 0; i < 4; i++) Oynak.kalas(x, h + 0.06, z - 0.375 + i * 0.25, { boy: 2.1, s: 1.1, renk: RENK[i], q: _q.setFromEuler(_e.set(PI / 2, 0, 0)).toArray(), v: [rn(1.2), 2.2 + rs(1.6), rn(1.4)], w: [rn(4), rn(3), rn(5)] }); else Oynak.kalas(x, h, z, { boy: 2.34, s: 1.25, renk: y.renk.toArray(), q: _q.setFromEuler(_e.set(0, y.ry, y.rz, 'YXZ')).toArray(), v: [y.n[0] * rs(2.4, 1.2) + rn(0.4), rs(1.6, 0.6), y.n[1] * rs(2.4, 1.2) + rn(0.4)], w: [rn(3), rn(2), (y.i % 2 ? 1 : -1) * rs(4, 1.5)] }); }
    F?.tahtaYar?.(x, h, z, y.kapak ? 0 : y.n[0], y.kapak ? 0 : y.n[1], 1);
  }
  function tahtaVur(id) { let en = null; for (const y of tahta.yuva) if (y.id === id && y.var && (!en || y.i > en.i)) en = y; if (!en) return null; en.vurT = 0; const F = EF(); F?.tahtaYar?.(en.p[0] - en.n[0] * 0.03 + (en.kapak ? 0 : en.n[1] * rn(0.7)), en.p[1], en.p[2] - en.n[1] * 0.03 + (en.kapak ? 0 : en.n[0] * rn(0.7)), en.kapak ? 0 : -en.n[0], en.kapak ? 0 : -en.n[1], 0.35); return en; }
  function tahtaYeri(id, i = 0) { return tahta.yuva.find(y => y.id === id && y.i === i); }

  // ================= Ev kapıları: çift kanat, demir kuşaklı, kabaralı =================
  const KG = 1.375, KH = 2.385;
  function kanatG(s, d) {      // s: +1 menteşesi solda (kanat +x'e uzanır), -1 sağda. Dış yüzü -z, iç yüzü +z. d: ahşap | demir
    return geo('kanat' + s + d, k => {
      const X = x => s * x; if (d === 'ahsap') {
        const n = 5, w = (KG - 0.02) / n; for (let i = 0; i < n; i++) k.k('o', X(0.01 + w * (i + 0.5)), 0.012, 0, w - 0.005, KH - 0.02, 0.046, ['#5e4732', '#544030', '#665038', '#594434', '#4f3c2b'][i], 0.007, { oyna: 0.10 });
        [0.30, 1.22, 2.12].forEach(y => k.k('o', X(KG / 2), y - 0.07, 0.040, KG - 0.09, 0.14, 0.036, '#513c2a', 0.008)); [[0.30, 1.22], [1.22, 2.12]].forEach(([a, b]) => k.cubuk('o', [X(KG - 0.10), a + 0.05, 0.040], [X(0.10), b - 0.05, 0.040], 0.12, 0.030, '#544030', 0.006)); if (s < 0) k.k('o', X(KG - 0.008), 0.01, -0.032, 0.062, KH - 0.02, 0.020, '#4f3a28', 0.006); return;
      }
      const dm = '#3c3936', pk = '#54504b'; [0.42, 2.00].forEach(y => { k.g('d', uzat([[0, -0.028], [1.02, -0.020], [1.08, -0.045], [1.13, 0], [1.08, 0.045], [1.02, 0.020], [0, 0.028]].map(([a, b]) => [X(a), b]), 0.007, 0.002), yer(0, y, -0.0275), dm); for (let i = 0; i < 6; i++) k.g('d', kure([0.013, 0.013, 0.008], 9, 6), yer(X(0.07 + i * 0.17), y, -0.032), pk); k.g('d', silindir(0.017, 0.017, 0.15, 12, 0.003), yer(X(0.0), y - 0.075, -0.030), dm); });
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) k.g('d', torna([[0, 0], [0.017, 0], [0.013, 0.007], [0, 0.011]], 8), yer(X(0.145 + i * 0.271), [0.17, 0.80, 1.52, 2.25][j], -0.024, -PI / 2, 0, 0.4), pk);
      const tx = X(KG - 0.16); k.g('d', torna([[0, 0], [0.050, 0], [0.047, 0.005], [0.028, 0.008], [0, 0.009]], 22), yer(tx, 1.12, -0.023, -PI / 2), dm).g('d', halka(0.052, 0.0075, 26, 8), yer(tx, 1.070, -0.040, PI / 2 - 0.18), pk).g('d', kure(0.013, 10, 8), yer(tx, 1.122, -0.034), pk); if (s < 0) k.k('d', X(KG - 0.05), 0.92, -0.0445, 0.05, 0.12, 0.004, dm, 0.002).g('d', silindir(0.006, 0.006, 0.006, 10), yer(X(KG - 0.05), 0.985, -0.0445, -PI / 2), '#0d0b0a').k('d', X(KG - 0.05), 0.940, -0.0475, 0.006, 0.030, 0.002, '#0d0b0a', 0);
      k.k('d', X(KG - 0.14), 1.09, 0.062, 0.20, 0.030, 0.014, dm, 0.003).g('d', kure(0.014, 9, 7), yer(X(KG - 0.22), 1.105, 0.074), pk); [0.30, 2.12].forEach(y => { for (let i = 0; i < 4; i++) k.g('d', kure([0.009, 0.009, 0.005], 7, 5), yer(X(0.16 + i * 0.34), y, 0.059), pk); });
    });
  }
  function kapiYap(a) {
    const g = new T.Group(), arka = a.cz > 10; g.position.set(a.cx, 0.012, a.cz); if (arka) g.rotation.y = PI; const L = [-1, 1].map(s => { const m = new T.Group(); m.position.set(s * 1.392, 0, 0.02); m.add(ag(kanatG(-s, 'ahsap'), Alet.M.oahsap), ag(kanatG(-s, 'demir'), Alet.M.ometal)); g.add(m); return m; }); g.userData = { kapi: true, kanat: L, t: 0, hiz: 0, acik: false }; sahne.add(g); return g;
  }
  function kapiGuncelle(g, dt) {      // ağır kapı: hızlanır, yaylanır, durur
    const u = g.userData, h = u.acik ? 1 : 0; u.hiz += ((h - u.t) * 46 - u.hiz * 8.5) * dt; u.t += u.hiz * dt; if (u.t < 0) { u.t = 0; u.hiz *= -0.22; } u.kanat[0].rotation.y = -u.t * 1.74; u.kanat[1].rotation.y = u.t * 1.66;
  }

  // ================= Çelik kapan =================
  const KR = 0.31;
  const kapanTabanG = () => geo('kapantaban', k => {
    const c = '#5d5047', p = '#6f6157'; k.k('d', 0, 0.004, 0, 0.74, 0.009, 0.036, c, 0.002).k('d', 0, 0.004, 0, 0.034, 0.008, 0.40, c, 0.002); [-1, 1].forEach(s => { k.g('d', uzat([[0, -0.030], [0.010, -0.034], [0.18, -0.026], [0.235, -0.012], [0.25, 0.006], [0.235, 0.022], [0.18, 0.028], [0.17, 0.021], [0.226, 0.014], [0.238, 0.005], [0.226, -0.006], [0.18, -0.019], [0.012, -0.026], [0, -0.022]].map(([a, b]) => [s * (a + 0.33), b + 0.046]), 0.040, 0.0015), null, p); k.k('d', s * 0.325, 0.006, 0, 0.022, 0.062, 0.050, c, 0.004); });
    k.g('d', torna([[0, 0.030], [0.078, 0.028], [0.081, 0.031], [0.078, 0.035], [0, 0.037]], 26), null, '#7a6a5c').g('d', silindir(0.006, 0.006, 0.03, 7), null, c).cubuk('d', [0.05, 0.030, 0], [0.20, 0.022, 0.13], 0.010, 0.005, p); for (let i = 0; i < 12; i++) k.g('d', boru([[-0.017, 0, 0], [0, 0, 0.0095], [0.017, 0, 0], [0, 0, -0.0095]], 0.0032, { kapali: true, seg: 5, adim: 12 }), yer(-0.10 - i * 0.026, 0.012 + (i % 2) * 0.004, 0.24 + i * 0.014, i % 2 ? PI / 2 : 0, -0.45), p); k.g('d', torna([[0, -0.03], [0.012, 0], [0.013, 0.085], [0.019, 0.09], [0.019, 0.10], [0, 0.102]], 10), yer(-0.43, -0.02, 0.41, 0.12, 0, 0.16), c);
  });
  const ceneG = () => geo('cene', k => {      // yarım çene: menteşe ekseni x, yatıkken +z'ye uzanır; dişler yukarı bakar
    const c = '#6a5c51', L = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * PI; L.push([Math.cos(a) * KR, 0, Math.sin(a) * KR]); } k.g('d', boru(L, 0.0095, { seg: 8, yassi: [1, 0.6], ust: [0, 1, 0] }), null, c); for (let i = 1; i < 12; i++) { const a = i / 12 * PI, r = KR - 0.002; k.g('d', torna([[0.0105, -0.004], [0.0085, 0.012], [0.0055, 0.026], [0, 0.040]], 6), yer(Math.cos(a) * r, 0.003, Math.sin(a) * r, 0.10 * Math.sin(a), 0, 0.10 * Math.cos(a)), i % 2 ? '#83746a' : '#74665c'); }
    [-1, 1].forEach(s => k.g('d', silindir(0.011, 0.011, 0.034, 10, 0.002), yer(s * KR, 0, -0.004, 0, 0, s * PI / 2), c));
  });
  function kapanYap(gizli) {      // gizli: sansar gözüyle; uzaktan belli olmaz, yaklaşınca seçilir
    const m = gizli ? Alet.M.ometal.clone() : Alet.M.ometal; if (gizli) { m.onBeforeCompile = Alet.M.ometal.onBeforeCompile; m.customProgramCacheKey = () => 'kapangizli'; m.userData = Alet.M.ometal.userData; m.defines = { ...Alet.M.ometal.defines }; m.alphaHash = true; m.opacity = 0; }
    const a = ag(ceneG(), m), b = ag(ceneG(), m), g = grup(ag(kapanTabanG(), m, !gizli), a, b); if (gizli) a.castShadow = b.castShadow = false; a.position.y = b.position.y = 0.030; b.rotation.y = PI; g.userData = { a, b, m, t: 0, kapali: 0 }; b.rotation.order = 'YXZ'; kapanAci(g, 0); sahne.add(g); return g;
  }
  function kapanAci(g, t) { const u = g.userData; u.a.rotation.x = -0.10 - t * 1.36; u.b.rotation.x = -0.10 - t * 1.36; }

  // ================= Yağ birikintisi =================
  function yagKur() {
    for (const ic of [0, 1]) { const m = Z[ic ? 'yagIc' : 'yag'] = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: ic ? 4.5 : 2.2 }); if (ic) m.defines = { ...m.defines, ZIC: 1 }; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYg = vec3( position.x, position.z, fract( ( modelMatrix[ 3 ].x + modelMatrix[ 3 ].z ) * 0.37 ) );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vYg;
float ygN( vec2 p ) { return texture2D( zGurultu, p ).r; }
float ygK( vec2 p, float t ) { float a = atan( p.y, p.x ); return 1.16 + ( ygN( vec2( cos( a ), sin( a ) ) * 0.11 + t ) - 0.5 ) * 0.75 + ( ygN( p * 0.21 + t * 3.0 ) - 0.5 ) * 0.42 - length( p ); }`).replace('#include <color_fragment>', `#include <color_fragment>
	float ygH = ygK( vYg.xy, vYg.z ), ygD = max( smoothstep( 0.0, 0.016, ygH ), smoothstep( 0.63, 0.66, ygN( vYg.xy * 0.55 + vYg.z ) ) * smoothstep( -0.26, -0.10, ygH ) ); if ( ygD < 0.02 || length( vYg.xy ) > 1.52 ) discard;
	float ygT = smoothstep( 0.0, 0.42, ygH ); vec3 ygR = 0.5 + 0.5 * cos( 6.2831853 * ( ygN( vYg.xy * 0.16 + zZaman * 0.002 ) * 3.0 + ygH * 1.4 + vec3( 0.0, 0.33, 0.67 ) ) );
	diffuseColor.rgb = mix( vec3( 0.125, 0.062, 0.010 ), vec3( 0.020, 0.012, 0.005 ), ygT ); diffuseColor.rgb += ygR * ygR * 0.016 * ( 1.0 - ygT ); diffuseColor.a = opacity * ygD * mix( 0.78, 0.97, ygT );`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	{ float e = 0.02; vec2 gr = vec2( ygK( vYg.xy + vec2( e, 0.0 ), vYg.z ) - ygH, ygK( vYg.xy + vec2( 0.0, e ), vYg.z ) - ygH ) / e; float k = 1.05 * exp( - max( ygH, 0.0 ) * 21.0 ); vec2 dl = ( vec2( ygN( vYg.xy * 0.10 + zZaman * 0.004 ), ygN( vYg.yx * 0.10 - zZaman * 0.004 ) ) - 0.5 ) * 0.045; normal = normalize( ( viewMatrix * vec4( normalize( vec3( - gr.x * k + dl.x, 1.0, - gr.y * k + dl.y ) ), 0.0 ) ).xyz ); }`);
      if (!/uniform sampler2D zGurultu/.test(sh.fragmentShader)) { sh.uniforms.zGurultu = Gorsel.ORTAK.zGurultu; sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vYg;', 'varying vec3 vYg; uniform sampler2D zGurultu;'); }
    }; m.customProgramCacheKey = () => 'yagbirikinti' + ic; }
  }
  const yagDaireG = () => G.yagd ||= (() => { const g = new T.CircleGeometry(1.52, 40); g.rotateX(-PI / 2); return g; })();
  const bidonG = () => geo('bidon', k => {      // devrilmiş yağ tenekesi
    const c = '#b8892c', w = 0.23, h = 0.34, d = 0.15; k.k('o', 0, 0, 0, w, h, d, c, 0.012, { oyna: 0 }); [0.012, h - 0.018].forEach(y => k.k('o', 0, y - 0.004, 0, w + 0.008, 0.010, d + 0.008, '#8f8a80', 0.004)); k.k('o', 0, 0.075, 0, w + 0.002, 0.185, d + 0.002, '#2e5a34', 0.010, { oyna: 0 }).k('o', 0, 0.105, 0, w + 0.004, 0.125, d + 0.004, '#e2cf8e', 0.010, { oyna: 0 }); for (let i = 0; i < 9; i++) k.g('o', kure([0.007, 0.020, 0.002], 6, 5), yer(Math.sin(i / 9 * P2) * 0.030, 0.168 + Math.cos(i / 9 * P2) * 0.030, d / 2 + 0.003, 0, 0, -i / 9 * P2), '#d08a1c'); k.g('o', kure([0.018, 0.018, 0.004], 10, 7), yer(0, 0.168, d / 2 + 0.003), '#4a2c12');
    k.g('o', torna([[0, 0], [0.026, 0], [0.026, 0.022], [0.021, 0.024], [0.021, 0.006], [0, 0.006]], 16), yer(0.066, h, 0.03), '#8f8a80').g('o', boru([[-0.07, h, 0], [-0.065, h + 0.032, 0], [-0.005, h + 0.036, 0], [0.01, h, 0]], 0.0055, { seg: 6 }), null, '#8f8a80');
  });
  const kopyala = m => { const k = m.clone(); k.onBeforeCompile = m.onBeforeCompile; k.customProgramCacheKey = m.customProgramCacheKey; k.defines = { ...m.defines }; k.envMap = m.envMap; return k; };
  function yagYap(x, z, kat = 0, gizli) { const m0 = kat < 2 && D.evIcinde(x, z) ? Z.yagIc : Z.yag, m = gizli ? kopyala(m0) : m0, d = new T.Mesh(yagDaireG(), m); if (gizli) m.opacity = 0; d.position.y = 0.004; d.renderOrder = 3; d.receiveShadow = true; const b = ag(bidonG(), Alet.M.oboya), a = ((x * 7.3 + z * 3.1) % P2 + P2) % P2; b.position.set(Math.cos(a) * 0.95, 0.077, Math.sin(a) * 0.95); b.rotation.set(PI / 2, 0, a + PI / 2 + 0.5, 'YXZ'); b.rotation.order = 'YXZ'; b.rotation.set(PI / 2, -a - PI / 2, 0); if (gizli) b.visible = false; const g = grup(d, b); g.userData = { m: gizli ? m : null }; sahne.add(g); return g; }
  // Sansarın gözüyle: k 0 seçilmez … 1 apaçık
  function gizliAyar(g, k) { const m = g.userData.m; g.visible = k > 0.02; if (m && Math.abs(m.opacity - k) > 0.004) m.opacity = k; }

  // ================= Çıngıraklı ip =================
  // İp, geçidin en dar yönüne gerilir: iki yanda duvar varsa halkalara, yoksa yere çakılmış kazıklara bağlanır
  const cingirakG = n => geo('cingirak' + n, k => { const L = [], r = Sekil.rastgele(n * 13 + 5); for (let i = 0; i < 5; i++) { const x = -0.40 + i * 0.20 + (r() - 0.5) * 0.05; k.g('m', torna([[0.0040, 0], [0.0075, -0.004], [0.0150, -0.012], [0.0185, -0.024], [0.0175, -0.035], [0.0215, -0.042], [0.0200, -0.0435], [0.0150, -0.036], [0.0140, -0.020], [0, -0.010]], 16), yer(x, -0.008, 0, 0, r() * 3, (r() - 0.5) * 0.3), ['#c79a45', '#b5863a', '#d2a954'][i % 3]).g('m', kure(0.0052, 7, 6), yer(x, -0.046, 0), '#6a5230').g('m', halka(0.0062, 0.0016, 10, 5), yer(x, -0.004, 0, PI / 2), '#8a6a34'); } });
  function ipYap(x, z, kat) {
    let en = null; for (let i = 0; i < 8; i++) { const a = i / 8 * PI, cx = Math.cos(a), cz = Math.sin(a), M = 1.35, f = s => D.isinKes(x, z, x + cx * M * s, z + cz * M * s, { kat }) * M, p = f(1), n = f(-1); if (!en || p + n < en.t - 0.05) en = { t: p + n, a, p, n }; }
    const p = Math.max(0.25, en.p - (en.p < 1.3 ? 0.0 : 0)), n = Math.max(0.25, en.n), h = 0.125, g = new T.Group(); g.rotation.y = -en.a; const L = []; for (let i = 0; i <= 14; i++) { const t = i / 14; L.push([-n + (p + n) * t, h - 0.020 * Math.sin(t * PI), 0]); }
    const Y = new Sekil.Yapi(), k = new Alet.Kalem({ al: () => Y }); k.g('o', boru(L, 0.0030, { seg: 5, adim: 26 }), null, '#c9b48a', { oyna: 0 }); [[p, 1, en.p < 1.3], [n, -1, en.n < 1.3]].forEach(([d, s, duvar]) => { if (duvar) k.g('o', halka(0.011, 0.0028, 14, 6), yer(s * (d - 0.012), h, 0, 0, 0, PI / 2), '#4a4540').g('o', halka(0.0065, 0.0032, 10, 5), yer(s * (d - 0.028), h, 0, 0, 0, PI / 2), '#c9b48a'); else k.g('o', torna([[0, -0.05], [0.013, 0], [0.016, 0.15], [0.020, 0.160], [0.017, 0.175], [0, 0.178]], 9), yer(s * d, 0, 0, 0, 0, -s * 0.16), '#8a6c48').g('o', halka(0.017, 0.0036, 12, 5), yer(s * (d + 0.004), h, 0), '#c9b48a').g('o', halka(0.017, 0.0036, 12, 5), yer(s * (d + 0.005), h + 0.006, 0), '#b9a47a'); });
    const ip = ag(Y.bitir(), Alet.M.oboya, false), zil = ag(cingirakG(1), Alet.M.ometal); zil.position.set((p - n) / 2, h - 0.018, 0); zil.scale.x = Math.min(1, (p + n) / 1.1); g.add(ip, zil); g.userData = { zil, sal: 9, yil: new T.Vector3((p - n) / 2, 0, 0) }; sahne.add(g); return g;
  }
  function ipSalla(g) { g.userData.sal = 0; }
  function ipGuncelle(g, dt) { const u = g.userData; if (u.sal > 1.8) { if (u.zil.rotation.x) u.zil.rotation.x = 0; return; } u.sal += dt; const k = Math.max(0, 1 - u.sal / 1.8); u.zil.rotation.x = Math.sin(u.sal * 34) * 0.75 * k; u.zil.position.y = 0.107 + Math.sin(u.sal * 51) * 0.012 * k; }

  // ================= Tünel ağzı: içine bakınca dibi görünen çukur (düz zeminde derinlik yanılsaması) =================
  function cukurKur() {
    const m = Z.cukur = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }); m.polygonOffset = true; m.polygonOffsetFactor = -5; m.polygonOffsetUnits = -5;
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); sh.uniforms.zGurultu = Gorsel.ORTAK.zGurultu; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp, vCw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCp = position; vCw = ( modelMatrix * vec4( position, 1.0 ) ).xyz;');
      const f = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp, vCw;' + (/uniform sampler2D zGurultu/.test(sh.fragmentShader) ? '' : ' uniform sampler2D zGurultu;')).replace('#include <color_fragment>', `#include <color_fragment>
	vec3 ck = normalize( vCw - cameraPosition ); float cR = 0.60 + ( texture2D( zGurultu, normalize( vCp.xz + 0.0001 ) * 0.09 + 0.3 ).r - 0.5 ) * 0.10; if ( length( vCp.xz ) > cR ) discard;
	vec2 cp = vCp.xz, cv = ck.xz; float ca = max( dot( cv, cv ), 1e-5 ), cb = dot( cp, cv ), cc = dot( cp, cp ) - cR * cR, ct = ( - cb + sqrt( max( 0.0, cb * cb - ca * cc ) ) ) / ca, cd = - ck.y * ct; vec2 cq = cp + cv * ct;
	vec4 cn = texture2D( zGurultu, vec2( atan( cq.y, cq.x ) * 0.32, cd * 0.55 ) ), cn2 = texture2D( zGurultu, vec2( atan( cq.y, cq.x ) * 1.1, cd * 1.9 ) ); diffuseColor.rgb = vec3( 0.105, 0.066, 0.038 ) * ( 0.35 + 1.1 * cn.r ) * ( 0.6 + 0.8 * cn2.g ) * exp( - cd * 5.2 );`).replace('#include <opaque_fragment>', 'outgoingLight = reflectedLight.directDiffuse * 0.35 + reflectedLight.indirectDiffuse;\n#include <opaque_fragment>'); sh.fragmentShader = f;
    }; m.customProgramCacheKey = () => 'cukur';
  }
  const tumsekG = () => geo('tumsek', k => {
    const r = Sekil.rastgele(17), g = egrit(torna([[0.50, -0.14], [0.55, -0.02], [0.60, 0.055], [0.67, 0.100], [0.75, 0.112], [0.84, 0.094], [0.94, 0.066], [1.05, 0.040], [1.17, 0.018], [1.30, 0.002], [1.46, -0.030]], 96), (x, y, z) => { const R = Math.hypot(x, z), n = Sekil.fbm(x * 2.6 + 4, 2, z * 2.6, 4) - 0.5, n2 = Sekil.fbm(x * 15, y * 9, z * 15, 4) - 0.5, ust = Math.max(0, Math.min(1, (1.40 - R) / 0.35)), q = 1 + n * 0.20 * Math.max(0, Math.min(1, (R - 0.55) / 0.3)); return [x * q, y * (1 + n * 1.2 * ust) + n2 * 0.060 * ust * (R > 0.56 ? 1 : 0), z * q]; }, 60); k.g('t', g, null, (x, y, z) => { const n = 0.42 + 0.75 * Sekil.fbm(x * 5, y * 5, z * 5, 4); return [0.52 * n, 0.375 * n, 0.27 * n]; }, { oyna: 0 });
    for (let i = 0; i < 190; i++) { const a = r() * P2, q = 0.60 + Math.pow(r(), 1.35) * 1.05, s = 0.008 + r() * r() * r() * 0.060, t = 0.55 + r() * 0.5; k.g('t', Sekil.boz(kure([s, s * 0.78, s * 0.9], s > 0.03 ? 10 : 6, s > 0.03 ? 7 : 4), s * 0.42, 1.1 / s, { tohum: i }), yer(Math.cos(a) * q, Math.max(0, 0.115 - Math.abs(q - 0.75) * 0.24) + s * 0.25, Math.sin(a) * q, r() * 3, r() * 3), [0.44 * t, 0.32 * t, 0.23 * t], { oyna: 0 }); }
  });
  function tunelYap() { const c = new T.Mesh(G.cukurd ||= (() => { const g = new T.CircleGeometry(0.72, 40); g.rotateX(-PI / 2); return g; })(), Z.cukur), t = ag(tumsekG(), Z.toprak); c.position.y = 0.014; c.renderOrder = 2; const g = grup(c, t); g.visible = false; sahne.add(g); return g; }

  // ================= Havai fişek (uçarken) =================
  const fuzeG = () => geo('fuze', k => { const R = 0.034; for (let i = 0; i < 8; i++) k.g('o', silindir(R, R, 0.035, 20), yer(0, 0, -0.15 + i * 0.035, PI / 2), i % 2 ? '#d9cba4' : '#b3271d', { oyna: 0 }); k.g('o', torna([[0, 0], [R * 1.25, 0], [R * 1.22, 0.004], [0, 0.105]], 22), yer(0, 0, 0.13, PI / 2), '#274d80', { oyna: 0 }).g('o', silindir(0.0055, 0.0045, 0.62, 7), yer(0.036, -0.012, 0.04, -PI / 2), '#b8945c').g('o', halka(R + 0.002, 0.0028, 16, 5), yer(0, 0, -0.09, PI / 2), '#d8c48c').g('o', halka(R + 0.002, 0.0028, 16, 5), yer(0, 0, 0.07, PI / 2), '#d8c48c').g('o', boru([[0, 0, -0.15], [0.006, -0.004, -0.175], [0.002, 0.006, -0.20]], 0.0028, { seg: 5 }), null, '#3a3028'); });
  function fuzeYap() { const g = grup(ag(fuzeG(), Alet.M.oparlak)); g.visible = false; sahne.add(g); return g; }

  // ================= İsim etiketi (her şeyin üstüne, en son çizilir) =================
  function etiketYap(yazi, renk) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; let son = ''; const ciz = y => { if (y === son) return; son = y; x.clearRect(0, 0, 512, 96); x.font = '800 46px Nunito, Segoe UI, sans-serif'; const w = Math.min(430, x.measureText(y).width) + 48; x.fillStyle = 'rgba(18,14,10,.58)'; x.beginPath(); x.roundRect(256 - w / 2, 12, w, 70, 35); x.fill(); x.fillStyle = renk; x.beginPath(); x.roundRect(256 - w / 2, 12, w, 70, 35); x.lineWidth = 4; x.strokeStyle = renk; x.globalAlpha = 0.85; x.stroke(); x.globalAlpha = 1; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff8ea'; x.fillText(y, 256, 49, 430); t.needsUpdate = true; };
    ciz(yazi); document.fonts?.load?.('800 46px Nunito').then(() => { son = ''; ciz(yazi); }).catch(() => {}); const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, sizeAttenuation: true })); s.scale.set(0.96, 0.18, 1); s.layers.set(1); s.visible = false; s.userData.yaz = ciz; sahne.add(s); return s;
  }
  // Yer işareti: her uzaklıktan aynı boyda, duvarların üstünden görünen küçük rozet
  function isaretYap(em) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = 'rgba(18,14,10,.62)'; x.beginPath(); x.arc(64, 56, 44, 0, P2); x.fill(); x.beginPath(); x.moveTo(50, 94); x.lineTo(78, 94); x.lineTo(64, 116); x.fill(); x.lineWidth = 4; x.strokeStyle = 'rgba(255,214,110,.95)'; x.beginPath(); x.arc(64, 56, 44, 0, P2); x.stroke(); x.font = '50px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(em, 64, 60);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, sizeAttenuation: false })); s.scale.set(0.055, 0.055, 1); s.center.set(0.5, 0.1); s.layers.set(1); s.userData.em = em; sahne.add(s); return s;
  }
  function sil(o) { if (!o) return; o.parent?.remove(o); if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } }

  // ================= Her kare =================
  // ================= Traktör lastiğindeki branda: basınca çöker, sonra yay gibi titreyerek durulur (sönümlü salınım) =================
  const BR = { m: null, t: 9, a: 0, R: 0.645 };
  function brandaKur() {
    const nR = 9, nA = 44, g = geo('branda', k => { const P = [], N = [], U = [], I = []; for (let i = 0; i <= nR; i++) for (let j = 0; j <= nA; j++) { const r = BR.R * i / nR, a = j / nA * P2, x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(x, 0, z); N.push(0, 1, 0); U.push(x, z); if (i < nR && j < nA) { const q = i * (nA + 1) + j; I.push(q, q + 1, q + nA + 1, q + 1, q + nA + 2, q + nA + 1); } }
      k.g('b', Sekil.geoYap(P, N, U, I), null, (x, y, z) => { const r = Math.hypot(x, z) / BR.R, c = (r > 0.92 ? 1.9 : 1 + 0.5 * Math.exp(-r * r * 7)) * (0.85 + 0.3 * Sekil.fbm(x * 6 + 3, 1, z * 6, 3)); return [0.050 * c, 0.052 * c, 0.058 * c]; }, { oyna: 0 }); });
    BR.m = ag(g, Alet.M.kumas, false); BR.m.position.set(D.LASTIK.x, 0.852, D.LASTIK.z); BR.m.name = 'branda'; sahne.add(BR.m);
  }
  function brandaBas(guc = 1) { BR.t = 0; BR.a = D.LASTIK.derin * guc; }
  function brandaSalla(dt) {
    if (BR.t > 2.6 || !BR.m) return; BR.t += dt; const t = BR.t, L = D.LASTIK, s = t - L.cok - L.fir, A = t > 2.6 ? 0 : t < L.cok ? -BR.a * Math.sin(t / L.cok * P2 / 4) : s < 0 ? -BR.a * Math.cos((t - L.cok) / L.fir * P2 / 4) : BR.a * 0.60 * Math.exp(-2.6 * s) * Math.sin(P2 * 3.1 * s) * Math.min(1, (2.39 - s) * 2), p = BR.m.geometry.attributes.position, n = BR.m.geometry.attributes.normal;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), R = Math.hypot(x, z), u = Math.max(0, 1 - R * R / (BR.R * BR.R)), e = -2.5 * A * Math.sqrt(Math.sqrt(u)) * R / (BR.R * BR.R), l = Math.hypot(1, e), q = R > 1e-5 ? -e / (l * R) : 0; p.setY(i, A * Math.pow(u, 1.25)); n.setXYZ(i, x * q, 1 / l, z * q); } p.needsUpdate = n.needsUpdate = true;
  }

  function guncelle(dt) {
    brandaSalla(dt);
    for (const y of tahta.yuva) { if (y.vurT < 0.22) { y.vurT += dt; y.kirli = true; } if (y.gir < 1) { y.gir = Math.min(1, y.gir + dt * 6); y.kirli = true; } if (y.kirli) tahtaYaz(y); }
    for (const m of tahta.ag) { let v = false; for (const y of tahta.yuva) if (tahta.ag[y.v] === m && y.var) { v = true; break; } m.visible = v; }
  }

  return { kur, guncelle, brandaBas, yumurtaYap, sepetYap, yumurtaG, tahtalar, tahtaVur, tahtaYeri, kapiYap, kapiGuncelle, kapanYap, kapanAci, yagYap, ipYap, ipSalla, ipGuncelle, tunelYap, fuzeYap, etiketYap, isaretYap, gizliAyar, sil, Z, G };
})();
