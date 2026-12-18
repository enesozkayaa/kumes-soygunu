// =============================================================
// Kümes Soygunu - 3D sahne (three.js): gece köyü, iki katlı toprak damlı ev, karakterler, efektler.
// Bütün modeller kodla, basit şekillerden yapılır (dosya yok).
// =============================================================

const Sahne = (() => {
  const D = Dunya;
  const RENKLER = [0xffd84a, 0xff5a5a, 0x4ac0ff, 0x6ce07a, 0xc07aff, 0xff9a3a];
  let renderer, scene, camera, saat = 0;
  const mobil = matchMedia('(pointer: coarse)').matches;
  const KG = [null, null, null];         // kat eşyaları grupları (sepet, tuzak, tahta)
  let g0Duvar, g1Zemin, g1Duvar, g2Dam, g0Ust;
  const efektler = [];

  const mat = (renk, ek) => new THREE.MeshLambertMaterial({ color: renk, ...(ek || {}) });
  const M = {
    duvar: mat(0xc8b08a), duvarIc: mat(0xe6d6b8), ahsap: mat(0x7a5230), ahsapK: mat(0x4a3018), toprak: mat(0x7a5a3a), dam: mat(0x8a6a44),
    tas: mat(0x8a8478), kirmizi: mat(0xa8322a), siyah: mat(0x1a1a1a), metal: mat(0x7a7f88), saman: mat(0xd8b44a), yaprak: mat(0x1f4a2a), yaprakA: mat(0x2f6a32),
    govde: mat(0x4a3220), misir: mat(0x5a8a2a), misirB: mat(0xc8b040), cam: new THREE.MeshBasicMaterial({ color: 0xffc860 }), camK: new THREE.MeshBasicMaterial({ color: 0x2a3448 }),
    zemin: mat(0x3a2a1a), lastik: mat(0x202020), kumas: mat(0x3a6ac8),
  };

  function kur(canvas) {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobil, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobil ? 1.5 : 2));
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1226);
    scene.fog = new THREE.Fog(0x0a1226, 38, 95);
    camera = new THREE.PerspectiveCamera(64, 1, 0.15, 300);
    scene.add(new THREE.HemisphereLight(0x9ab4ea, 0x3a3a2a, 1.05));
    const ay = new THREE.DirectionalLight(0xc8d8ff, 1.0); ay.position.set(-30, 60, -20); scene.add(ay);
    const evIsik = new THREE.PointLight(0xffb050, 1.2, 26, 1.5); evIsik.position.set(0, 4.5, -2.5); scene.add(evIsik);
    const kafesIsik = new THREE.PointLight(0xffd070, 1, 14, 1.5); kafesIsik.position.set(D.KAFES.x, 4, D.KAFES.z - 3); scene.add(kafesIsik);
    const yuvaIsik = new THREE.PointLight(0x80ffb0, 1.1, 16, 1.5); yuvaIsik.position.set(D.YUVA.x, 3, D.YUVA.z); scene.add(yuvaIsik);
    addEventListener('resize', boyut); boyut();
    haritaKur();
  }
  function boyut() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  // ---------- Dokular ----------
  function doku(ciz, boy = 256, tekrar = 1) {
    const c = document.createElement('canvas'); c.width = c.height = boy; ciz(c.getContext('2d'), boy);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tekrar, tekrar); return t;
  }
  const parlakDoku = doku((g, b) => { const r = g.createRadialGradient(b / 2, b / 2, 0, b / 2, b / 2, b / 2); r.addColorStop(0, 'rgba(255,240,160,1)'); r.addColorStop(0.3, 'rgba(255,200,60,.5)'); r.addColorStop(1, 'rgba(255,180,0,0)'); g.fillStyle = r; g.fillRect(0, 0, b, b); }, 64);

  // ---------- Harita ----------
  function kutuMesh(x1, y1, z1, x2, y2, z2, m, grup) {
    const me = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), m);
    me.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); (grup || scene).add(me); return me;
  }
  // dikdörtgenden delik çıkar → parçalar
  function delikli(x1, z1, x2, z2, d) {
    return [[x1, z1, d.x1, z2], [d.x2, z1, x2, z2], [d.x1, z1, d.x2, d.z1], [d.x1, d.z2, d.x2, z2]].filter(([a, b, c, e]) => c - a > 0.01 && e - b > 0.01);
  }
  function haritaKur() {
    // zemin
    const cim = doku((g, b) => {
      g.fillStyle = '#22361e'; g.fillRect(0, 0, b, b);
      for (let i = 0; i < 2600; i++) { g.fillStyle = `hsl(${95 + Math.random() * 30},${30 + Math.random() * 25}%,${10 + Math.random() * 12}%)`; g.fillRect(Math.random() * b, Math.random() * b, 2, 3 + Math.random() * 3); }
    }, 256, 40);
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshLambertMaterial({ map: cim }));
    zemin.rotation.x = -Math.PI / 2; scene.add(zemin);
    // patika: yuvadan eve ve kafese
    const patika = mat(0x5a4630);
    [[0, -29.2, 0, -1, 2.4], [0, 16, 6.5, 30, 1.6], [3, -2, 20, 20, 1.6],
      [0, -35, -14, -30.8, 1.3], [0, -35, 14, -30.8, 1.3], [-14, -29.2, -1, -23, 1.3], [14, -29.2, 1, -23, 1.3]].forEach(([x1, z1, x2, z2, w]) => {
      const l = Math.hypot(x2 - x1, z2 - z1), p = new THREE.Mesh(new THREE.PlaneGeometry(w, l), patika);
      p.rotation.x = -Math.PI / 2; p.rotation.z = -Math.atan2(x2 - x1, z2 - z1); p.position.set((x1 + x2) / 2, 0.02, (z1 + z2) / 2); scene.add(p);
    });
    // ay ve yıldızlar
    const ay = new THREE.Sprite(new THREE.SpriteMaterial({ map: doku((g, b) => { const r = g.createRadialGradient(b / 2, b / 2, b * 0.18, b / 2, b / 2, b / 2); r.addColorStop(0, '#fffbe8'); r.addColorStop(0.36, '#fff4c8'); r.addColorStop(0.4, 'rgba(255,240,200,.35)'); r.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = r; g.fillRect(0, 0, b, b); }, 128), fog: false, depthWrite: false }));
    ay.scale.set(30, 30, 1); ay.position.set(-40, 70, -140); scene.add(ay);
    const yp = []; for (let i = 0; i < 500; i++) { const a = Math.random() * 6.28, e = 0.15 + Math.random() * 1.2, r = 180; yp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
    const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.Float32BufferAttribute(yp, 3));
    scene.add(new THREE.Points(yg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, fog: false, sizeAttenuation: false })));

    for (let k = 0; k < 3; k++) { KG[k] = new THREE.Group(); scene.add(KG[k]); }
    evKur();
    bahceKur();
  }

  function evKur() {
    const H = 3.2;
    g0Duvar = new THREE.Group(); scene.add(g0Duvar);
    g0Ust = new THREE.Group(); scene.add(g0Ust);   // pencere/kapı üst lentoları (kesitte saklanır)
    g1Zemin = new THREE.Group(); scene.add(g1Zemin);
    g1Duvar = new THREE.Group(); g1Duvar.position.y = H; scene.add(g1Duvar);
    g2Dam = new THREE.Group(); scene.add(g2Dam);
    // zemin kat döşemesi
    kutuMesh(D.EV.x1, 0, D.EV.z1, D.EV.x2, 0.05, D.EV.z2, M.ahsap, g0Duvar);
    // duvarlar (kat 0 / kat 1)
    D.KUTULAR[0].forEach(k => { if (k.tur === 'duvar') kutuMesh(k.x1, 0, k.z1, k.x2, H, k.z2, dis(k) ? M.duvar : M.duvarIc, g0Duvar); });
    D.KUTULAR[1].forEach(k => { if (k.tur === 'duvar') kutuMesh(k.x1, 0, k.z1, k.x2, H, k.z2, dis(k) ? M.duvar : M.duvarIc, g1Duvar); });
    // pencere ve kapı lentoları, pencere eşikleri
    D.ACIKLIKLAR.forEach(a => {
      if (a.tur === 'kapak') return;
      kutuMesh(a.x1, a.tur === 'kapi' ? 2.5 : 2.2, a.z1, a.x2, H, a.z2, M.duvar, g0Ust);
      if (a.tur === 'pencere') kutuMesh(a.x1, 0, a.z1, a.x2, 0.5, a.z2, M.duvar, g0Duvar);
      // kapı/pencere çerçevesi
      const ys = a.tur === 'kapi' ? 2.5 : 2.2, dik = a.x2 - a.x1 < a.z2 - a.z1;
      const kalin = 0.12;
      if (dik) { kutuMesh(a.x1 - 0.05, a.tur === 'kapi' ? 0 : 0.5, a.z1, a.x2 + 0.05, a.tur === 'kapi' ? 0 + 0.001 : 0.55, a.z2, M.ahsapK, g0Duvar); kutuMesh(a.x1 - 0.06, ys - kalin, a.z1, a.x2 + 0.06, ys, a.z2, M.ahsapK, g0Ust); }
      else kutuMesh(a.x1, ys - kalin, a.z1 - 0.06, a.x2, ys, a.z2 + 0.06, M.ahsapK, g0Ust);
    });
    // üst kat döşemesi (iç merdiven deliği)
    const m0 = D.MERDIVENLER.find(m => m.tur === 'ic'), mk = D.MERDIVENLER.find(m => m.tur === 'kapak');
    delikli(D.EV.x1, D.EV.z1, D.EV.x2, D.EV.z2, m0).forEach(([a, b, c, e]) => kutuMesh(a, H - 0.15, b, c, H + 0.02, e, M.ahsap, g1Zemin));
    // üst kat dekoratif pencereleri (dışarıdan ışıklı)
    [[-8, 0], [8, 0], [-5, 16], [5, 16]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M.cam); p.position.set(x, 1.7, z === 0 ? -0.22 : 16.22); if (z !== 0) p.rotation.y = Math.PI; g1Duvar.add(p); });
    [[-12, 8], [12, 4], [-12, 13], [12, 9]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M.camK); p.position.set(x < 0 ? x - 0.22 : x + 0.22, 1.7, z); p.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; g1Duvar.add(p); });
    // toprak dam (kapak deliği) + korkuluk + baca
    delikli(D.EV.x1, D.EV.z1, D.EV.x2, D.EV.z2, mk).forEach(([a, b, c, e]) => kutuMesh(a, 2 * H - 0.2, b, c, 2 * H + 0.02, e, M.dam, g2Dam));
    kutuMesh(D.EV.x1 - 0.3, 2 * H - 0.35, D.EV.z1 - 0.3, D.EV.x2 + 0.3, 2 * H - 0.2, D.EV.z2 + 0.3, M.ahsapK, g2Dam);   // saçak
    D.KUTULAR[2].forEach(k => { if (k.tur === 'parapet') kutuMesh(k.x1, 2 * H, k.z1, k.x2, 2 * H + 0.8, k.z2, M.toprak, g2Dam); });
    kutuMesh(-6, 2 * H, 12, -5, 2 * H + 1.6, 13, M.tas, g2Dam);   // baca
    kutuMesh(-6.15, 2 * H + 1.6, 11.85, -4.85, 2 * H + 1.75, 13.15, M.tas, g2Dam);
    // damda ufak eşyalar: loğ taşı, kurutmalık biber ipi
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.4, 12), M.tas); log.rotation.z = Math.PI / 2; log.position.set(4, 2 * H + 0.35, 4); g2Dam.add(log);
    // dam kapağı çerçevesi
    kutuMesh(mk.x1 - 0.15, 2 * H, mk.z1 - 0.15, mk.x2 + 0.15, 2 * H + 0.1, mk.z1, M.ahsapK, g2Dam);
    // merdivenler
    D.MERDIVENLER.forEach(m => merdivenCiz(m));
    // eşyalar: masa, sedir, soba (sadece görüntü)
    kutuMesh(-6, 0, 2, -3.5, 0.8, 3.4, M.ahsap, g0Duvar); kutuMesh(5.5, 0, 9.6, 8, 0.8, 11, M.ahsap, g0Duvar);
    kutuMesh(-11.6, 0, 0.5, -10.8, 0.5, 6.5, M.kirmizi, g0Duvar);
    const soba = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 12), M.siyah); soba.position.set(-3, 0.45, 15.2); g0Duvar.add(soba);
  }
  const dis = k => Math.abs(k.z1 + 0.2) < 0.05 || Math.abs(k.z2 - 16.2) < 0.05 || Math.abs(k.x1 + 12.2) < 0.05 || Math.abs(k.x2 - 12.2) < 0.05 || k.z1 < 0.1 || k.z2 > 15.9 || k.x1 < -11.9 || k.x2 > 11.9;

  function merdivenCiz(m) {
    const y0 = D.KAT_Y[m.katAlt], y1 = D.KAT_Y[m.katUst];
    const grup = m.tur === 'ic' ? g0Duvar : m.tur === 'kapak' ? g1Duvar : scene;
    const oy = m.tur === 'kapak' ? -D.KAT_Y[1] : 0;
    const uz = Math.abs(m.ust - m.alt);
    if (m.tur === 'ic') {
      const n = 12;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, v = m.alt + (m.ust - m.alt) * t, y = y0 + (y1 - y0) * (i + 1) / n;
        if (m.eks === 'z') kutuMesh(m.x1, 0, v - uz / n / 2, m.x2, y, v + uz / n / 2, M.ahsap, grup);
      }
      return;
    }
    if (m.tur === 'agac') {
      // ceviz ağacı: gövde + dama uzanan kalın dal + yapraklar
      const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 9, 9), M.govde); govde.position.set(-16.7, 4.5, 14.4); scene.add(govde);
      const ax = m.alt, bx = m.ust, l = Math.hypot(bx - ax, y1 - y0);
      const dal = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, l + 0.6, 8), M.govde);
      dal.position.set((ax + bx) / 2, (y0 + y1) / 2 - 0.25, (m.z1 + m.z2) / 2); dal.rotation.z = Math.atan2(bx - ax, y1 - y0) * -1 + 0; scene.add(dal);
      dal.rotation.z = -Math.atan2(bx - ax, y1 - y0);
      [[-17, 9.5, 14, 3.2], [-15, 8.4, 11, 2.4], [-18.5, 8, 16.5, 2.4], [-16, 10.5, 15.5, 2.2]].forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), Math.random() < 0.5 ? M.yaprak : M.yaprakA); s.position.set(x, y, z); scene.add(s); });
      // tırmanma basamakları (çakılı tahtalar)
      for (let i = 1; i < 6; i++) { const t = i / 6; kutuMesh(ax + (bx - ax) * t - 0.08, y0 + (y1 - y0) * t, m.z1 + 0.3, ax + (bx - ax) * t + 0.08, y0 + (y1 - y0) * t + 0.12, m.z2 - 0.3, M.ahsapK); }
      return;
    }
    // ahşap el merdiveni (dış merdiven ve dam kapağı)
    const n = Math.round(uz * 2.2), w = m.eks === 'x' ? m.z2 - m.z1 : m.x2 - m.x1;
    for (const kenar of [0.15, w - 0.15]) {
      const ax = m.eks === 'x' ? m.alt : (m.eks === 'z' ? m.x1 + kenar : 0), az = m.eks === 'z' ? m.alt : m.z1 + kenar;
      const bx = m.eks === 'x' ? m.ust : ax, bz = m.eks === 'z' ? m.ust : az;
      const l = Math.hypot(bx - ax, bz - az, y1 - y0);
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, l, 0.12), M.ahsapK);
      r.position.set((ax + bx) / 2, (y0 + y1) / 2 + oy, (az + bz) / 2);
      r.lookAt(new THREE.Vector3(bx, y1 + oy, bz).add(grup.position.clone().multiplyScalar(-1)));
      r.position.set((ax + bx) / 2, (y0 + y1) / 2 + oy, (az + bz) / 2);
      const yon = new THREE.Vector3(bx - ax, y1 - y0, bz - az).normalize();
      r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), yon);
      grup.add(r);
    }
    for (let i = 1; i < n; i++) {
      const t = i / n, v = m.alt + (m.ust - m.alt) * t, y = y0 + (y1 - y0) * t + oy;
      if (m.eks === 'x') kutuMesh(v - 0.05, y, m.z1 + 0.15, v + 0.05, y + 0.08, m.z2 - 0.15, M.ahsap, grup);
      else kutuMesh(m.x1 + 0.15, y, v - 0.05, m.x2 - 0.15, y + 0.08, v + 0.05, M.ahsap, grup);
    }
  }

  // Taş duvar (yuvanın önü): taş dokusu, alçak delikler
  const tasDoku = doku((g, b) => {
    g.fillStyle = '#4a4640'; g.fillRect(0, 0, b, b);
    for (let sira = 0; sira < 8; sira++) for (let i = 0; i < 5; i++) {
      const x = i * b / 4 - (sira % 2) * b / 8, y = sira * b / 8;
      g.fillStyle = `hsl(35,${6 + Math.random() * 8}%,${30 + Math.random() * 16}%)`;
      g.beginPath(); g.roundRect ? g.roundRect(x + 2, y + 2, b / 4 - 4, b / 8 - 4, 5) : g.rect(x + 2, y + 2, b / 4 - 4, b / 8 - 4); g.fill();
    }
  }, 128);
  function tasMat(uz) { const t = tasDoku.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, uz / 2.4), 1); return new THREE.MeshLambertMaterial({ map: t }); }
  function delikCiz(k) {
    const T = D.TAS_DUVAR, db = T.delikBoy;
    kutuMesh(k.x1, db, k.z1, k.x2, T.boy, k.z2, tasMat(k.x2 - k.x1));                     // deliğin üstü
    const kemer = new THREE.Mesh(new THREE.CylinderGeometry((k.x2 - k.x1) / 2, (k.x2 - k.x1) / 2, k.z2 - k.z1 + 0.02, 16, 1, false, 0, Math.PI), mat(0x15120e));
    kemer.rotation.x = Math.PI / 2; kemer.rotation.y = Math.PI / 2; kemer.scale.set(1, 1, 0.35);
    kemer.position.set((k.x1 + k.x2) / 2, db - 0.02, (k.z1 + k.z2) / 2); scene.add(kemer);
    // deliğin iki yanında küçük ok tabelası (sadece sansarlar sığar)
    const tab = yaziPlaka('🦡', '#2a1e10', '#ffe9a8'); tab.position.set((k.x1 + k.x2) / 2, T.boy + 0.5, k.z2 + 0.05); tab.scale.multiplyScalar(0.6); scene.add(tab);
  }

  function bahceKur() {
    D.KUTULAR[0].forEach(k => {
      if (k.tur === 'cit') citCiz(k);
      else if (k.tur === 'tas') kutuMesh(k.x1, 0, k.z1, k.x2, D.TAS_DUVAR.boy, k.z2, tasMat(k.x2 - k.x1));
      else if (k.tur === 'delik') delikCiz(k);
      else if (k.tur === 'ahir') ahirCiz(k);
      else if (k.tur === 'traktor') traktorCiz(k);
      else if (k.tur === 'odun') { for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, k.x2 - k.x1, 7), M.ahsap); c.rotation.z = Math.PI / 2; c.position.set((k.x1 + k.x2) / 2, 0.2 + Math.floor(i / 4) * 0.32, k.z1 + 0.3 + (i % 4) * 0.4 + (Math.floor(i / 4) % 2) * 0.2); scene.add(c); } }
    });
    kafesCiz();
    // kuyu, saman, ağaçlar
    D.DAIRELER[0].forEach(d => {
      if (d.tur === 'kuyu') {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(d.r, d.r, 0.9, 14, 1, true), M.tas); c.position.set(d.x, 0.45, d.z); scene.add(c);
        const su = new THREE.Mesh(new THREE.CircleGeometry(d.r - 0.1, 14), new THREE.MeshBasicMaterial({ color: 0x102030 })); su.rotation.x = -Math.PI / 2; su.position.set(d.x, 0.3, d.z); scene.add(su);
        [-1, 1].forEach(s => kutuMesh(d.x + s * d.r - 0.08, 0, d.z - 0.08, d.x + s * d.r + 0.08, 2.2, d.z + 0.08, M.ahsapK));
        const cat = new THREE.Mesh(new THREE.ConeGeometry(d.r + 0.4, 0.8, 4), M.kirmizi); cat.position.set(d.x, 2.5, d.z); cat.rotation.y = Math.PI / 4; scene.add(cat);
      } else if (d.tur === 'saman') {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(d.r, d.r * 1.05, 1.6, 14), M.saman); c.position.set(d.x, 0.8, d.z); scene.add(c);
        const u = new THREE.Mesh(new THREE.SphereGeometry(d.r, 14, 6, 0, 6.3, 0, Math.PI / 2), M.saman); u.scale.y = 0.5; u.position.set(d.x, 1.6, d.z); scene.add(u);
      } else if (d.tur === 'agac') agacCiz(d.x, d.z, 1);
    });
    // ormanın kenarı (çevrede sık ağaçlar)
    for (let i = 0; i < 150; i++) {
      const a = Math.random() * 6.28, r = 47 + Math.random() * 18;
      let x = Math.cos(a) * r, z = Math.sin(a) * r;
      x = Math.max(-70, Math.min(70, x)); z = Math.max(-70, Math.min(70, z));
      agacCiz(x, z, 0.8 + Math.random() * 0.8);
    }
    for (let i = 0; i < 40; i++) agacCiz(-30 + Math.random() * 60, -44 - Math.random() * 8, 0.8 + Math.random() * 0.6);
    misirCiz();
    yuvaCiz();
    lastikCiz();
    // ev önünde sokak feneri
    kutuMesh(-3.2, 0, -3.2, -3, 3.6, -3, M.ahsapK);
    const fen = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.4), M.cam); fen.position.set(-3.1, 3.7, -3.1); scene.add(fen);
  }
  function citCiz(k) {
    const yatay = k.x2 - k.x1 > k.z2 - k.z1, l = yatay ? k.x2 - k.x1 : k.z2 - k.z1, n = Math.ceil(l / 2);
    for (let i = 0; i <= n; i++) { const t = i / n, x = yatay ? k.x1 + l * t : (k.x1 + k.x2) / 2, z = yatay ? (k.z1 + k.z2) / 2 : k.z1 + l * t; kutuMesh(x - 0.08, 0, z - 0.08, x + 0.08, 1.1, z + 0.08, M.ahsapK); }
    [0.45, 0.9].forEach(y => { if (yatay) kutuMesh(k.x1, y, (k.z1 + k.z2) / 2 - 0.04, k.x2, y + 0.1, (k.z1 + k.z2) / 2 + 0.04, M.ahsap); else kutuMesh((k.x1 + k.x2) / 2 - 0.04, y, k.z1, (k.x1 + k.x2) / 2 + 0.04, y + 0.1, k.z2, M.ahsap); });
  }
  function ahirCiz(k) {
    kutuMesh(k.x1, 0, k.z1, k.x2, 4, k.z2, M.kirmizi);
    const w = k.x2 - k.x1, d = k.z2 - k.z1;
    const sek = new THREE.Shape(); sek.moveTo(-d / 2 - 0.4, 0); sek.lineTo(0, 2.6); sek.lineTo(d / 2 + 0.4, 0); sek.lineTo(-d / 2 - 0.4, 0);
    const cat = new THREE.Mesh(new THREE.ExtrudeGeometry(sek, { depth: w + 0.6, bevelEnabled: false }), M.ahsapK);
    cat.rotation.y = Math.PI / 2; cat.position.set(k.x1 - 0.3, 4, (k.z1 + k.z2) / 2); scene.add(cat);
    kutuMesh(k.x2 - 0.01, 0, (k.z1 + k.z2) / 2 - 1.5, k.x2 + 0.05, 3, (k.z1 + k.z2) / 2 + 1.5, M.ahsap);
    // çapraz kapı çıtası
    const c = kutuMesh(k.x2 + 0.05, 1.5, (k.z1 + k.z2) / 2 - 0.08, k.x2 + 0.1, 1.6, (k.z1 + k.z2) / 2 + 0.08, M.duvarIc); c.scale.z = 30; c.rotation.x = 0.8;
  }
  function traktorCiz(k) {
    const g = new THREE.Group(); scene.add(g);
    g.position.set((k.x1 + k.x2) / 2, 0, (k.z1 + k.z2) / 2);
    const govde = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 3.2), M.kirmizi); govde.position.set(0, 1.2, 0.3); g.add(govde);
    const kab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 1.4), M.kirmizi); kab.position.set(0, 2.2, 1.3); g.add(kab);
    const cam = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 1.2), M.camK); cam.position.set(0, 2.3, 1.3); g.add(cam);
    [[-1, 1.5, 1], [1, 1.5, 1], [-0.95, -1, 0.6], [0.95, -1, 0.6]].forEach(([x, z, r]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.5, 16), M.lastik); t.rotation.z = Math.PI / 2; t.position.set(x, r, z); g.add(t); });
    const egz = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2), M.siyah); egz.position.set(0.5, 2.2, -0.8); g.add(egz);
  }
  function kafesCiz() {
    const K = D.KAFES, g = new THREE.Group(); scene.add(g);
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(K.x2 - K.x1, K.z2 - K.z1), M.zemin); zemin.rotation.x = -Math.PI / 2; zemin.position.set(K.x, 0.03, K.z); g.add(zemin);
    const cubuk = new THREE.CylinderGeometry(0.05, 0.05, 2.4, 5);
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      [[K.x1 + (K.x2 - K.x1) * t, K.z1], [K.x1 + (K.x2 - K.x1) * t, K.z2], [K.x1, K.z1 + (K.z2 - K.z1) * t], [K.x2, K.z1 + (K.z2 - K.z1) * t]].forEach(([x, z]) => { const c = new THREE.Mesh(cubuk, M.metal); c.position.set(x, 1.2, z); g.add(c); });
    }
    kutuMesh(K.x1 - 0.2, 2.4, K.z1 - 0.2, K.x2 + 0.2, 2.6, K.z2 + 0.2, M.ahsapK, g);
    // kapı ve kilit
    kutuMesh(K.kapiX - 0.9, 0.1, K.z1 - 0.1, K.kapiX + 0.9, 0.2, K.z1, M.ahsapK, g);
    const kilit = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 0.15), new THREE.MeshLambertMaterial({ color: 0xd8b030 })); kilit.position.set(K.kapiX, 1.2, K.z1 - 0.1); g.add(kilit);
    // tabela
    const tab = yaziPlaka('KAFES', '#3a2210', '#ffe0a0'); tab.position.set(K.kapiX, 3.2, K.z1 - 0.2); g.add(tab);
    // kurtarma halkası
    const halka = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.4, 32), new THREE.MeshBasicMaterial({ color: 0x80ffb0, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
    halka.rotation.x = -Math.PI / 2; halka.position.set(K.kapiX, 0.05, K.kapiZ); scene.add(halka); kurtarmaHalka = halka;
  }
  let kurtarmaHalka = null;
  function yaziPlaka(yazi, arka, on) {
    const t = doku((g, b) => { g.fillStyle = arka; g.fillRect(0, 0, b, b / 2); g.fillStyle = on; g.font = `bold ${b / 5}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(yazi, b / 2, b / 4); }, 256);
    t.repeat.set(1, 0.5); t.offset.set(0, 0.5);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: t })); p.rotation.y = Math.PI; return p;
  }
  function agacCiz(x, z, s) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 2.4, 6), M.govde); govde.position.y = 1.2; g.add(govde);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2 - i * 0.45, 2.4, 7), i % 2 ? M.yaprakA : M.yaprak); c.position.y = 2.6 + i * 1.2; g.add(c); }
  }
  function misirCiz() {
    const sap = new THREE.BoxGeometry(0.08, 2.3, 0.08); sap.translate(0, 1.15, 0);
    const yaprak = new THREE.PlaneGeometry(0.9, 0.18); yaprak.translate(0.4, 0, 0);
    let n = 0; const yerler = [];
    D.MISIR.forEach(m => { for (let x = m.x1 + 0.4; x < m.x2; x += 0.85) for (let z = m.z1 + 0.4; z < m.z2; z += 0.85) yerler.push([x + (Math.random() - 0.5) * 0.4, z + (Math.random() - 0.5) * 0.4]); });
    const im = new THREE.InstancedMesh(sap, M.misirB, yerler.length);
    const im2 = new THREE.InstancedMesh(yaprak, new THREE.MeshLambertMaterial({ color: 0x4a7a22, side: THREE.DoubleSide }), yerler.length * 3);
    const o = new THREE.Object3D();
    yerler.forEach(([x, z], i) => {
      o.position.set(x, 0, z); o.rotation.set(0, Math.random() * 6, (Math.random() - 0.5) * 0.15); o.scale.set(1, 0.8 + Math.random() * 0.4, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      for (let k = 0; k < 3; k++) { o.position.set(x, 0.6 + k * 0.55, z); o.rotation.set(0, Math.random() * 6.28, -0.4 - Math.random() * 0.4); o.scale.set(1, 1, 1); o.updateMatrix(); im2.setMatrixAt(n++, o.matrix); }
    });
    scene.add(im, im2);
  }
  let yuvaYumurta = null;
  function yuvaCiz() {
    const Y = D.YUVA;
    const kutuk = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 5, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0x5a3a22, side: THREE.DoubleSide }));
    kutuk.rotation.z = Math.PI / 2; kutuk.position.set(Y.x, 1.2, Y.z - 3.6); scene.add(kutuk);
    const ic = new THREE.Mesh(new THREE.CircleGeometry(1.35, 14), M.siyah); ic.position.set(Y.x + 2.51, 1.2, Y.z - 3.6); ic.rotation.y = Math.PI / 2; scene.add(ic);
    const toprak = new THREE.Mesh(new THREE.CircleGeometry(Y.r, 30), new THREE.MeshLambertMaterial({ color: 0x4a3420 })); toprak.rotation.x = -Math.PI / 2; toprak.position.set(Y.x, 0.03, Y.z); scene.add(toprak);
    const halka = new THREE.Mesh(new THREE.RingGeometry(Y.r - 0.25, Y.r, 40), new THREE.MeshBasicMaterial({ color: 0x80ffb0, transparent: true, opacity: 0.55 })); halka.rotation.x = -Math.PI / 2; halka.position.set(Y.x, 0.05, Y.z); scene.add(halka);
    // ganimet yuvası: saman yatak
    const yatak = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.35, 8, 20), M.saman); yatak.rotation.x = -Math.PI / 2; yatak.position.set(Y.x, 0.25, Y.z); scene.add(yatak);
    yuvaYumurta = new THREE.Group(); yuvaYumurta.position.set(Y.x, 0.35, Y.z); scene.add(yuvaYumurta);
    const tab = yaziPlaka('YUVA', '#1a3a22', '#a0ffc0'); tab.position.set(Y.x, 3.6, Y.z - 3.6); tab.rotation.y = 0; scene.add(tab);
    kutuMesh(Y.x - 0.06, 0, Y.z - 3.7, Y.x + 0.06, 3.3, Y.z - 3.58, M.ahsapK);
  }
  function lastikCiz() {
    const L = D.LASTIK;
    const t = new THREE.Mesh(new THREE.TorusGeometry(L.r - 0.2, 0.35, 10, 24), M.lastik); t.rotation.x = -Math.PI / 2; t.position.set(L.x, 0.35, L.z); scene.add(t);
    const bez = new THREE.Mesh(new THREE.CircleGeometry(L.r - 0.3, 20), new THREE.MeshLambertMaterial({ color: 0x3a8a3a })); bez.rotation.x = -Math.PI / 2; bez.position.set(L.x, 0.5, L.z); scene.add(bez);
    lastikBez = bez;
    // dama uçuş okları
    const ok = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 3), new THREE.MeshBasicMaterial({ color: 0xffe040 })); ok.position.set(L.x, 1.4, L.z - 0.3); ok.rotation.x = -0.6; scene.add(ok); lastikOk = ok;
  }
  let lastikBez = null, lastikOk = null;

  // ---------- Yumurta, sepet ----------
  const yumGeo = new THREE.SphereGeometry(0.3, 16, 12); yumGeo.scale(1, 1.32, 1);
  const yumMat = new THREE.MeshLambertMaterial({ color: 0xffd23a, emissive: 0xc88a00, emissiveIntensity: 0.9 });
  function yumurtaYap() {
    const g = new THREE.Group();
    const y = new THREE.Mesh(yumGeo, yumMat); y.position.y = 0.38; g.add(y);
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: parlakDoku, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); p.scale.set(2.2, 2.2, 1); p.position.y = 0.38; g.add(p);
    g.userData.parlak = p; g.userData.y = y;
    scene.add(g); return g;
  }
  function sepetYap() {
    const g = new THREE.Group();
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.42, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0xa8783a, side: THREE.DoubleSide })); s.position.y = 0.21; g.add(s);
    const dip = new THREE.Mesh(new THREE.CircleGeometry(0.36, 14), M.saman); dip.rotation.x = -Math.PI / 2; dip.position.y = 0.06; g.add(dip);
    const kulp = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 16, Math.PI), M.ahsap); kulp.position.y = 0.42; g.add(kulp);
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 6, 14), M.saman); sm.rotation.x = -Math.PI / 2; sm.position.y = 0.36; g.add(sm);
    return g;
  }
  function yuvaSayisi(n) {
    while (yuvaYumurta.children.length > n) yuvaYumurta.remove(yuvaYumurta.children[0]);
    while (yuvaYumurta.children.length < n) {
      const i = yuvaYumurta.children.length, y = new THREE.Mesh(yumGeo, yumMat);
      y.position.set(Math.cos(i * 1.15) * 0.9, 0.25 + Math.floor(i / 5) * 0.4, Math.sin(i * 1.15) * 0.9); yuvaYumurta.add(y);
    }
  }

  // ---------- Tahta, tuzak, tünel ----------
  function tahtaYap(a) {
    const g = new THREE.Group();
    if (a.tur === 'kapak') {
      g.position.set(a.cx, D.KAT_Y[2] + 0.12, a.cz);
      [-0.8, 0, 0.8].forEach((o, i) => { const p = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.5), M.ahsap); p.position.set(0, i * 0.02, o); p.rotation.y = (i - 1) * 0.12; g.add(p); });
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 3.6), M.ahsapK); p.position.y = 0.08; p.rotation.y = 0.5; g.add(p);
      KG[2].add(g); return g;
    }
    const dik = a.x2 - a.x1 < a.z2 - a.z1, gen = dik ? a.z2 - a.z1 : a.x2 - a.x1;
    g.position.set(a.cx, 0, a.cz); if (dik) g.rotation.y = Math.PI / 2;
    const ust = a.tur === 'kapi' ? 2.4 : 2.1, alt = a.tur === 'kapi' ? 0.2 : 0.6;
    const n = a.tur === 'kapi' ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const y = alt + (ust - alt) * (i + 0.5) / n;
      const p = new THREE.Mesh(new THREE.BoxGeometry(gen + 0.5, 0.32, 0.08), M.ahsap); p.position.set(0, y, 0); p.rotation.z = (i % 2 ? 1 : -1) * 0.08; g.add(p);
      [-1, 1].forEach(s => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.1), M.metal); c.position.set(s * (gen / 2 + 0.1), y, 0.02); g.add(c); });
    }
    const capraz = new THREE.Mesh(new THREE.BoxGeometry(0.28, ust - alt + 0.4, 0.07), M.ahsapK); capraz.position.set(0, (ust + alt) / 2, 0.06); capraz.rotation.z = 0.6; g.add(capraz);
    KG[0].add(g); return g;
  }
  function tuzakYap(tur, kat) {
    const g = new THREE.Group();
    if (tur === 'kapan') {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 18), M.metal); r.rotation.x = -Math.PI / 2; r.position.y = 0.06; g.add(r);
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, d = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 4), M.metal); d.position.set(Math.cos(a) * 0.38, 0.14, Math.sin(a) * 0.38); d.rotation.z = Math.cos(a) * 0.5; d.rotation.x = -Math.sin(a) * 0.5; g.add(d); }
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 10), mat(0x9a8a6a)); p.position.y = 0.04; g.add(p);
    } else {
      const y = new THREE.Mesh(new THREE.CircleGeometry(1.5, 22), new THREE.MeshPhongMaterial({ color: 0x3a2a08, specular: 0xffe080, shininess: 90, transparent: true, opacity: 0.85 }));
      y.rotation.x = -Math.PI / 2; y.position.y = 0.04; y.scale.set(1, 0.85, 1); g.add(y);
      const ten = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.5, 10), mat(0x2a5a8a)); ten.rotation.z = Math.PI / 2 - 0.2; ten.position.set(1.1, 0.25, 0.5); g.add(ten);
    }
    KG[kat].add(g); return g;
  }
  function tunelYap() {
    const g = new THREE.Group();
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.75, 16), M.siyah); d.rotation.x = -Math.PI / 2; d.position.y = 0.04; g.add(d);
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.22, 6, 16), M.toprak); h.rotation.x = -Math.PI / 2; h.scale.z = 0.5; h.position.y = 0.06; g.add(h);
    scene.add(g); return g;
  }

  // ---------- Karakterler ----------
  function karakterYap(tip, renkNo) {
    const g = new THREE.Group(); scene.add(g);
    const K = { g, tip, ic: new THREE.Group(), bacaklar: [], kollar: [], mats: [] };
    g.add(K.ic);
    const renk = RENKLER[renkNo % RENKLER.length];
    const m = (c, e) => { const x = mat(c, { emissive: c, emissiveIntensity: 0.28, ...(e || {}) }); K.mats.push(x); return x; };
    if (tip === 'ciftci') {
      const pant = m(0x2a3a6a), gom = m(0xe8e0d0), yel = m(0x6a3a1a), ten = m(0xe0b088), sap = m(0xe8c870);
      [-0.17, 0.17].forEach(x => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.26), pant); b.geometry.translate(0, -0.42, 0); b.position.set(0, 0.85, x); K.ic.add(b); K.bacaklar.push(b); });
      const gov = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.66), gom); gov.position.y = 1.25; K.ic.add(gov);
      const yelek = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.6, 0.7), yel); yelek.position.y = 1.3; K.ic.add(yelek);
      const kusak = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.72), m(renk)); kusak.position.y = 0.95; K.ic.add(kusak);
      const bas = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), ten); bas.position.y = 1.88; K.ic.add(bas);
      const bıyık = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.34), m(0x2a1a10)); bıyık.position.set(0.25, 1.8, 0); K.ic.add(bıyık);
      const burun = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), ten); burun.position.set(0.27, 1.88, 0); K.ic.add(burun);
      [-0.1, 0.1].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), m(0x101010)); e.position.set(0.24, 1.95, z); K.ic.add(e); });
      const kenar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 18), sap); kenar.position.y = 2.06; K.ic.add(kenar);
      const tepe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.3, 14), sap); tepe.position.y = 2.22; K.ic.add(tepe);
      const serit = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.08, 14), m(0xa8322a)); serit.position.y = 2.12; K.ic.add(serit);
      // kollar + tüfek
      const kol = (z) => { const k = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), gom); k.geometry.translate(0, -0.3, 0); k.position.set(0, 1.58, z); K.ic.add(k); K.kollar.push(k); return k; };
      const k1 = kol(-0.42), k2 = kol(0.42); k1.rotation.z = 1.3; k2.rotation.z = 1.1; k1.rotation.x = -0.4; k2.rotation.x = 0.5;
      const tufek = new THREE.Group(); tufek.position.set(0.45, 1.3, 0); K.ic.add(tufek); K.tufek = tufek;
      const namlu = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), m(0x30343a)); namlu.rotation.z = -Math.PI / 2; namlu.position.x = 0.45; tufek.add(namlu);
      const namlu2 = namlu.clone(); namlu2.position.z = 0.09; tufek.add(namlu2);
      const dip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.12), m(0x6a3a18)); dip.position.set(-0.18, -0.04, 0.04); tufek.add(dip);
      // fener
      const fener = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.18), new THREE.MeshBasicMaterial({ color: 0xffd070 })); fener.position.set(-0.1, 0.9, -0.38); K.ic.add(fener);
      const isik = new THREE.PointLight(0xffc060, 1.1, 11, 1.6); isik.position.set(0, 1.6, 0); g.add(isik);
      K.boy = 2.4;
    } else {
      const kurk = { tombik: 0x7a4a24, heybeli: 0x8a5a2a, fisekci: 0x6a3a1e, golge: 0x2a2238, kazmaci: 0x5a3a22, simsek: 0xa85a22 }[tip] || 0x6a3a1e;
      const krem = tip === 'golge' ? 0x6a6080 : 0xf0dcb0;
      const kM = m(kurk), cM = m(krem), siyah = m(0x101010);
      const sis = tip === 'tombik' ? 1.4 : 1;
      const govde = new THREE.Mesh(new THREE.CapsuleGeometry(0.28 * sis, 0.8, 6, 12), kM); govde.rotation.z = Math.PI / 2; govde.position.y = 0.55 * (tip === 'tombik' ? 1.15 : 1); govde.scale.set(1, 1, 1); K.ic.add(govde); K.govde = govde;
      const gogus = new THREE.Mesh(new THREE.SphereGeometry(0.24 * sis, 10, 8), cM); gogus.position.set(0.42, govde.position.y - 0.05, 0); gogus.scale.set(1, 0.95, 0.9); K.ic.add(gogus);
      if (tip === 'tombik') { const gobek = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), cM); gobek.position.set(0, 0.42, 0); gobek.scale.set(1.3, 0.8, 1.1); K.ic.add(gobek); }
      const bas = new THREE.Group(); bas.position.set(0.72 + (sis - 1) * 0.3, govde.position.y + 0.22, 0); K.ic.add(bas); K.bas = bas;
      const kafa = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), kM); kafa.scale.set(1.15, 0.9, 1); bas.add(kafa);
      const burun = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 10), cM); burun.rotation.z = -Math.PI / 2; burun.position.set(0.26, -0.05, 0); bas.add(burun);
      const uc = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), siyah); uc.position.set(0.41, -0.04, 0); bas.add(uc);
      [-0.11, 0.11].forEach(z => {
        const goz = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), m(tip === 'golge' ? 0xb070ff : 0x101010, tip === 'golge' ? { emissive: 0x8040ff } : undefined)); goz.position.set(0.17, 0.07, z); bas.add(goz);
        const kulak = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), kM); kulak.scale.set(0.5, 1, 1); kulak.position.set(-0.04, 0.2, z * 1.6); bas.add(kulak);
      });
      // kuyruk (kabarık)
      const kuyruk = new THREE.Group(); kuyruk.position.set(-0.62 * sis, govde.position.y + 0.05, 0); K.ic.add(kuyruk); K.kuyruk = kuyruk;
      const k1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.55, 4, 8), kM); k1.rotation.z = Math.PI / 2 - 0.5; k1.position.set(-0.3, 0.15, 0); kuyruk.add(k1);
      const k2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.25, 4, 8), tip === 'golge' ? m(0x110a1a) : m(0x3a2010)); k2.rotation.z = Math.PI / 2 - 0.9; k2.position.set(-0.6, 0.38, 0); kuyruk.add(k2);
      // bacaklar
      [[0.3, -0.16], [0.3, 0.16], [-0.3, -0.16], [-0.3, 0.16]].forEach(([x, z]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 6), m(0x2a1808)); b.geometry.translate(0, -0.18, 0); b.position.set(x * sis, 0.36, z * sis); K.ic.add(b); K.bacaklar.push(b); });
      // tasma (oyuncu rengi)
      const tasma = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 14), m(renk, { emissive: renk, emissiveIntensity: 0.35 })); tasma.rotation.y = Math.PI / 2; tasma.position.set(0.55 + (sis - 1) * 0.3, govde.position.y + 0.12, 0); K.ic.add(tasma);
      // aksesuarlar
      if (tip === 'heybeli') {
        [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.16), m(0xc89a5a)); h.position.set(-0.05, 0.62, s * 0.34); K.ic.add(h); const k = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.17), m(0xa8322a)); k.position.set(-0.05, 0.75, s * 0.34); K.ic.add(k); });
        const kayis = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.72), m(0x6a3a18)); kayis.position.set(-0.05, 0.86, 0); K.ic.add(kayis);
      } else if (tip === 'fisekci') {
        const boru = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.8, 10), m(0xc82a2a)); boru.rotation.z = Math.PI / 2 - 0.3; boru.position.set(0, 0.98, 0.18); K.ic.add(boru);
        [0.15, -0.15].forEach(o => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.07, 10), m(0xffe040)); s.rotation.z = Math.PI / 2 - 0.3; s.position.set(o * Math.cos(0.3), 0.98 + o * Math.sin(0.3) * -1, 0.18); K.ic.add(s); });
      } else if (tip === 'golge') {
        const maske = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.46), m(0x7030c0)); maske.position.set(0.15, 0.07, 0); bas.add(maske);
      } else if (tip === 'kazmaci') {
        const kask = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8, 0, 6.3, 0, Math.PI / 2), m(0xffc820)); kask.position.set(0, 0.06, 0); bas.add(kask);
        const lamba = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })); lamba.rotation.z = Math.PI / 2; lamba.position.set(0.22, 0.18, 0); bas.add(lamba);
        const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), m(0x6a3a18)); sap.rotation.z = 0.9; sap.position.set(-0.1, 0.95, -0.12); K.ic.add(sap);
        const kazma = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.06), m(0x8a8a92)); kazma.rotation.z = 0.9 - Math.PI / 2; kazma.position.set(-0.36, 1.2, -0.12); K.ic.add(kazma);
      } else if (tip === 'simsek') {
        [-0.1, 0.1].forEach(z => { const gz = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 10), m(0x3a3a3a)); gz.rotation.y = Math.PI / 2; gz.position.set(0.2, 0.1, z); bas.add(gz); });
        const atki = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.16), m(renk)); atki.position.set(0.1, govde.position.y + 0.14, -0.2); atki.rotation.y = 0.3; K.ic.add(atki); K.atki = atki;
        const sim = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 3), new THREE.MeshBasicMaterial({ color: 0xffe040 })); sim.position.set(-0.05, 0.95, 0); K.ic.add(sim);
      } else if (tip === 'tombik') {
        const bant = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.035, 6, 14), m(0xff3030)); bant.rotation.y = Math.PI / 2; bant.position.set(0.02, 0.1, 0); bas.add(bant);
      }
      K.boy = tip === 'tombik' ? 1.5 : 1.25;
      // taşınan yumurta(lar)
      K.yumurtalar = [0, 1].map(i => { const y = new THREE.Mesh(yumGeo, yumMat); y.position.set(-0.15 - i * 0.35, govde.position.y + 0.55, 0); y.visible = false; K.ic.add(y); return y; });
    }
    // sersem yıldızları
    const yil = new THREE.Group(); yil.position.y = K.boy + 0.2; yil.visible = false; g.add(yil); K.yildiz = yil;
    for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: 0xffe040 })); s.position.set(Math.cos(i * 2.1) * 0.45, 0, Math.sin(i * 2.1) * 0.45); yil.add(s); }
    K.saydam = false;
    return K;
  }
  // durum: 0 serbest 1 sersem 2 kapan 3 taşınıyor 4 hapis
  function karakterCiz(K, s, dt) {
    const hiz = s.hiz || 0;
    K.g.position.set(s.x, s.y, s.z);
    K.g.rotation.y = -s.yaw;
    K.faz = (K.faz || 0) + dt * (4 + hiz * 2.2) * (hiz > 0.3 ? 1 : 0);
    const sal = hiz > 0.3 ? Math.sin(K.faz) : 0;
    K.bacaklar.forEach((b, i) => { b.rotation.z = sal * 0.6 * (i % 2 ? 1 : -1) * (K.tip === 'ciftci' ? 1 : (i < 2 ? 1 : -1)); });
    K.ic.position.y = hiz > 0.3 ? Math.abs(sal) * 0.06 : 0;
    K.ic.rotation.set(0, 0, 0);
    if (s.durum === 1 || s.durum === 2) { K.ic.rotation.x = Math.PI / 2 * 0.95; K.ic.position.y = 0.25; }
    if (s.durum === 3) { K.ic.rotation.z = Math.PI / 2; K.ic.position.y = -0.2; K.ic.rotation.x = Math.sin(saat * 18) * 0.3 * (s.kacis || 0.2); }
    if (s.ucus) K.ic.rotation.z = Math.sin(saat * 10) * 0.4 + 0.8;
    if (K.kuyruk) K.kuyruk.rotation.y = Math.sin(saat * 3 + (K.faz || 0)) * 0.3;
    if (K.atki) K.atki.rotation.y = 0.3 + Math.sin(saat * 12) * 0.25;
    K.yildiz.visible = s.durum === 1 || s.ciftciSersem;
    if (K.yildiz.visible) K.yildiz.rotation.y = saat * 4;
    if (K.yumurtalar) K.yumurtalar.forEach((y, i) => { y.visible = (s.yum || 0) > i; });
    if (K.tufek) K.tufek.rotation.z = s.tasiyor ? -1.2 : (s.atesT && saat - s.atesT < 0.15 ? 0.35 : 0);
    // görünmezlik (yarı saydam) / gizlilik
    const saydam = s.saydam || 0;
    if (saydam !== K.saydamD) { K.saydamD = saydam; K.mats.forEach(x => { x.transparent = saydam > 0; x.opacity = 1 - saydam; x.depthWrite = saydam < 0.5; }); }
    // dokunulmazken yanıp söner
    K.ic.visible = !(s.dok && Math.floor(saat * 10) % 2 === 0);
  }
  function karakterSil(K) { scene.remove(K.g); temizle(K.g); }
  function temizle(o) { o.traverse(c => { if (c.geometry && c.geometry !== yumGeo) c.geometry.dispose(); }); }

  function etiketYap(yazi, renk) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d'); g.font = 'bold 30px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = Math.min(250, g.measureText(yazi).width + 22);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect ? g.roundRect(128 - w / 2, 8, w, 48, 14) : g.rect(128 - w / 2, 8, w, 48); g.fill();
    g.fillStyle = renk; g.fillText(yazi, 128, 33);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    s.scale.set(1.1, 0.275, 1); s.renderOrder = 5; scene.add(s); return s;
  }

  // ---------- Efektler ----------
  function efekt(nesne, omur, guncelle) { scene.add(nesne); efektler.push({ nesne, omur, t: 0, guncelle }); }
  function atesIzi(x, y, z, yaw, l) {
    const cx = Math.cos(yaw), cz = Math.sin(yaw);
    // tuz saçması: noktalar
    const n = 40, p = [];
    for (let i = 0; i < n; i++) { const t = Math.random() * l, yan = (Math.random() - 0.5) * (0.1 + t * 0.05); p.push(x + cx * t - cz * yan, y + (Math.random() - 0.5) * 0.3, z + cz * t + cx * yan); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const pm = new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true });
    efekt(new THREE.Points(g, pm), 0.35, (o, k) => { pm.opacity = 1 - k; });
    const alev = new THREE.Sprite(new THREE.SpriteMaterial({ map: parlakDoku, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); alev.position.set(x + cx * 0.3, y, z + cz * 0.3); alev.scale.set(1.6, 1.6, 1);
    efekt(alev, 0.12, (o, k) => { o.material.opacity = 1 - k; });
  }
  function patlama(x, y, z, renk = 0xff6a2a) {
    const renkler = [0xff4a4a, 0xffe040, 0x4ac0ff, 0x6cff7a, 0xff80ff];
    const n = 50, p = [], v = [];
    for (let i = 0; i < n; i++) { p.push(x, y, z); const a = Math.random() * 6.28, e = Math.random() * 1.4 - 0.2, h = 4 + Math.random() * 5; v.push(Math.cos(a) * Math.cos(e) * h, Math.sin(e) * h + 2, Math.sin(a) * Math.cos(e) * h); }
    const g = new THREE.BufferGeometry(); const pos = new THREE.Float32BufferAttribute(p, 3); g.setAttribute('position', pos);
    const pm = new THREE.PointsMaterial({ color: renkler[Math.floor(Math.random() * renkler.length)], size: 0.25, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    efekt(new THREE.Points(g, pm), 0.9, (o, k, dt) => { for (let i = 0; i < n; i++) { pos.array[i * 3] += v[i * 3] * dt; pos.array[i * 3 + 1] += v[i * 3 + 1] * dt; pos.array[i * 3 + 2] += v[i * 3 + 2] * dt; v[i * 3 + 1] -= 9 * dt; } pos.needsUpdate = true; pm.opacity = 1 - k; });
    const flas = new THREE.Sprite(new THREE.SpriteMaterial({ map: parlakDoku, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, color: renk })); flas.position.set(x, y, z);
    efekt(flas, 0.3, (o, k) => { o.scale.setScalar(2 + k * 5); o.material.opacity = 1 - k; });
  }
  function toz(x, y, z, renk = 0xa08060, n = 14) {
    const p = [], v = [];
    for (let i = 0; i < n; i++) { p.push(x, y + 0.2, z); const a = Math.random() * 6.28, h = 1 + Math.random() * 2; v.push(Math.cos(a) * h, 1 + Math.random() * 2, Math.sin(a) * h); }
    const g = new THREE.BufferGeometry(); const pos = new THREE.Float32BufferAttribute(p, 3); g.setAttribute('position', pos);
    const pm = new THREE.PointsMaterial({ color: renk, size: 0.2, transparent: true });
    efekt(new THREE.Points(g, pm), 0.7, (o, k, dt) => { for (let i = 0; i < n; i++) { pos.array[i * 3] += v[i * 3] * dt; pos.array[i * 3 + 1] += v[i * 3 + 1] * dt; pos.array[i * 3 + 2] += v[i * 3 + 2] * dt; v[i * 3 + 1] -= 5 * dt; } pos.needsUpdate = true; pm.opacity = 1 - k; });
  }
  function fuzeYap() {
    const g = new THREE.Group();
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 8), new THREE.MeshBasicMaterial({ color: 0xff3a3a })); c.rotation.z = Math.PI / 2; g.add(c);
    const ates = new THREE.Sprite(new THREE.SpriteMaterial({ map: parlakDoku, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); ates.position.x = -0.35; ates.scale.set(0.9, 0.9, 1); g.add(ates);
    scene.add(g); return g;
  }

  // ---------- Kesit: içerideyken üst katları sakla ----------
  function kesit(vk, icerde) {
    // Omuz üstü kamera evin içinde tavanın altında kalır: duvarlar tam boy, sadece üst katlardaki eşyalar gizlenir
    const icZemin = vk === 0 && icerde;
    KG[1].visible = !icZemin;
    KG[2].visible = !(icerde && vk < 2);
  }

  // ---------- Kamera ve çizim ----------
  const kamHedef = new THREE.Vector3();
  let kamUzak = 1;
  // Omuz üstü kamera: karakterin arkasında, fareyle döner. Duvara girmez, evde tavanı delmez.
  let kamD = 5;
  function kameraAyarla(x, y, z, dt, anlik, yaw, pitch, kat, boy = 1.8) {
    const dar = camera.aspect < 1;
    const uzak = ((dar ? 3.6 : 3) + boy * 1.2) * kamUzak;
    const fx = Math.cos(yaw), fz = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    // omuz kayması: karakter ekranın ortasını kapatmasın (sağdaki duvara girmesin)
    let omuz = 0.3 + boy * 0.25;
    const sagX = -fz, sagZ = fx, duvarli = kat !== 2;
    if (duvarli) { const f = D.isinKes(x, z, x + sagX * (omuz + 0.3), z + sagZ * (omuz + 0.3), { kat, gorus: true }); if (f < 1) omuz = Math.max(0, f * (omuz + 0.3) - 0.3); }
    const P = kamHedef.set(x + sagX * omuz, y + 0.35 + boy * 0.65, z + sagZ * omuz);
    const ux = -fx * cp, uz = -fz * cp;
    let d = uzak;
    if (duvarli) {
      const yatay = cp * uzak;
      const f = D.isinKes(P.x, P.z, P.x + ux * uzak, P.z + uz * uzak, { kat, gorus: true });
      if (f < 1) d = Math.max(0.6, (f * yatay - 0.3) / Math.max(0.2, cp));
    }
    // duvar arkasından çekilen mesafeye yumuşak dön (hızlı yaklaş, yavaş uzaklaş)
    kamD = anlik || d < kamD ? d : kamD + (d - kamD) * Math.min(1, dt * 4);
    let cy = P.y + sp * kamD;
    const md = D.merdivenTespit(x, z, kat);
    if (kat < 2 && (D.evIcinde(x, z) || md && md.m.tur === 'ic')) cy = Math.min(cy, D.KAT_Y[kat] + (md ? 4.5 : 2.9));
    camera.position.set(P.x + ux * kamD, Math.max(0.3, cy), P.z + uz * kamD);
    camera.lookAt(P.x + fx * 4, P.y - sp * 1.6, P.z + fz * 4);
  }
  function ciz(dt) {
    saat += dt;
    for (let i = efektler.length - 1; i >= 0; i--) {
      const e = efektler[i]; e.t += dt; const k = Math.min(1, e.t / e.omur);
      e.guncelle && e.guncelle(e.nesne, k, dt);
      if (k >= 1) { scene.remove(e.nesne); temizle(e.nesne); efektler.splice(i, 1); }
    }
    if (lastikBez) lastikBez.position.y = 0.5 + Math.sin(saat * 3) * 0.03;
    if (lastikOk) { lastikOk.position.y = 1.4 + Math.sin(saat * 4) * 0.2; }
    if (kurtarmaHalka) kurtarmaHalka.material.opacity = 0.25 + Math.sin(saat * 3) * 0.1;
    renderer.render(scene, camera);
  }
  // ekran koordinatından yere (belirli yükseklikte) ışın
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), duz = new THREE.Plane();
  function yereIsin(sx, sy, y) {
    v2.set(sx / innerWidth * 2 - 1, -(sy / innerHeight) * 2 + 1);
    ray.setFromCamera(v2, camera);
    duz.set(new THREE.Vector3(0, 1, 0), -y);
    const p = new THREE.Vector3(); return ray.ray.intersectPlane(duz, p) ? p : null;
  }

  return {
    RENKLER, kur, ciz, kameraAyarla, kesit, yereIsin,
    karakterYap, karakterCiz, karakterSil, etiketYap, temizle,
    yumurtaYap, sepetYap, yuvaSayisi, tahtaYap, tuzakYap, tunelYap, fuzeYap,
    atesIzi, patlama, toz,
    set kamUzak(v) { kamUzak = v; }, get kamUzak() { return kamUzak; }, get kamYakin() { return kamD < 1.4; },
    KG, get scene() { return scene; }, get camera() { return camera; },
  };
})();
