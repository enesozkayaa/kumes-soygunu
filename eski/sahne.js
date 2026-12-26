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
    scene.fog = new THREE.Fog(0x0a1226, 45, 120);
    camera = new THREE.PerspectiveCamera(64, 1, 0.15, 300);
    scene.add(new THREE.HemisphereLight(0x9ab4ea, 0x3a3a2a, 1.05));
    const ay = new THREE.DirectionalLight(0xc8d8ff, 1.0); ay.position.set(-30, 60, -20); scene.add(ay);
    const evIsik = new THREE.PointLight(0xffb050, 1.3, 30, 1.5); evIsik.position.set(0, 4.5, -3); scene.add(evIsik);
    const kafesIsik = new THREE.PointLight(0xffd070, 1, 14, 1.5); kafesIsik.position.set(D.KAFES.x - 2, 2.8, D.KAFES.z); scene.add(kafesIsik);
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

  // kürk dokusu (gri tonlu; malzemenin rengiyle çarpılır)
  const kurkDoku = doku((g, b) => {
    g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, b, b);
    for (let i = 0; i < 2200; i++) { const x = Math.random() * b, y = Math.random() * b, l = 4 + Math.random() * 9, v = 150 + Math.random() * 105 | 0; g.strokeStyle = `rgba(${v},${v},${v},.55)`; g.lineWidth = 1 + Math.random(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.25, y + l); g.stroke(); }
  }, 128, 2);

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
    }, 256, 54);
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), new THREE.MeshLambertMaterial({ map: cim }));
    zemin.rotation.x = -Math.PI / 2; scene.add(zemin);
    // patika: yuvadan eve ve kafese
    const patika = mat(0x5a4630);
    const TZ = D.TAS_DUVAR.z, Y = D.YUVA;
    [[0, TZ + 0.8, 0, -1, 2.4], [-6.5, 40, -12, 52, 1.6], [30, 11, 38, 11, 1.4],
      [Y.x, Y.z + 3, -18, TZ - 0.8, 1.3], [Y.x, Y.z + 3, 18, TZ - 0.8, 1.3], [-18, TZ + 0.8, -1, TZ + 9, 1.3], [18, TZ + 0.8, 1, TZ + 9, 1.3]].forEach(([x1, z1, x2, z2, w]) => {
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
    const E = D.EV;
    [-24, -14, -4, 4, 14, 24].forEach((x, i) => {
      [[x, E.z1 - 0.22, 0], [x + 1, E.z2 + 0.22, Math.PI]].forEach(([px, pz, r], j) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), (i + j) % 3 ? M.cam : M.camK); p.position.set(px, 1.7, pz); p.rotation.y = r; g1Duvar.add(p); });
    });
    [6, 16, 26, 34].forEach((z, i) => [[E.x1 - 0.22, -Math.PI / 2], [E.x2 + 0.22, Math.PI / 2]].forEach(([x, r], j) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), (i + j) % 2 ? M.cam : M.camK); p.position.set(x, 1.7, z); p.rotation.y = r; g1Duvar.add(p); }));
    // toprak dam (kapak deliği) + korkuluk + bacalar
    delikli(E.x1, E.z1, E.x2, E.z2, mk).forEach(([a, b, c, e]) => kutuMesh(a, 2 * H - 0.2, b, c, 2 * H + 0.02, e, M.dam, g2Dam));
    kutuMesh(E.x1 - 0.3, 2 * H - 0.35, E.z1 - 0.3, E.x2 + 0.3, 2 * H - 0.2, E.z2 + 0.3, M.ahsapK, g2Dam);   // saçak
    D.KUTULAR[2].forEach(k => { if (k.tur === 'parapet') kutuMesh(k.x1, 2 * H, k.z1, k.x2, 2 * H + 0.5, k.z2, M.toprak, g2Dam); });
    [[-20, 30], [14, 8]].forEach(([x, z]) => { kutuMesh(x, 2 * H, z, x + 1, 2 * H + 1.6, z + 1, M.tas, g2Dam); kutuMesh(x - 0.15, 2 * H + 1.6, z - 0.15, x + 1.15, 2 * H + 1.75, z + 1.15, M.tas, g2Dam); });
    // damda loğ taşı, kurutmalık
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.4, 12), M.tas); log.rotation.z = Math.PI / 2; log.position.set(-8, 2 * H + 0.35, 10); g2Dam.add(log);
    // dam kapağı çerçevesi
    kutuMesh(mk.x1 - 0.15, 2 * H, mk.z1 - 0.15, mk.x2 + 0.15, 2 * H + 0.1, mk.z1, M.ahsapK, g2Dam);
    // merdivenler
    D.MERDIVENLER.forEach(m => merdivenCiz(m));
    // eşyalar (hepsinin çarpışması var)
    D.ESYALAR.forEach(esyaCiz);
    // odaların içinde sıcak lamba ışıkları (az sayıda: performans)
    [[-20, 1.5, 8], [20, 1.5, 8], [-20, 1.5, 32], [6, 1.5, 32], [0, 4.6, 10], [-18, 4.6, 30], [18, 4.6, 30]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0xffb060, 0.9, 16, 1.6); l.position.set(x, y + 1.2, z); scene.add(l); });
  }
  // dış duvar mı (sıva rengi), yoksa iç duvar mı
  const dis = k => k.z1 < D.EV.z1 + 0.1 || k.z2 > D.EV.z2 - 0.1 || k.x1 < D.EV.x1 + 0.1 || k.x2 > D.EV.x2 - 0.1;

  // ---------- Ev eşyaları ----------
  const EM = {
    ceviz: mat(0x6a4426), cevizK: mat(0x3e2614), kilim: mat(0x9a2a24), kilimS: mat(0xd8a040), yatak: mat(0xe8e0d0), yorgan: mat(0x4a6ab0),
    bakir: mat(0xb8743a), cuval: mat(0xbca27a), firin: mat(0x9a6a4a), siyah: mat(0x222222), cam: mat(0x88aacc),
  };
  function esyaCiz(k) {
    const kat = k.kat, y0 = D.KAT_Y[kat], ek = k.ek || k, tip = ek.tip || k.tip, h = ek.h || k.h || 0.8;
    const grup = kat === 0 ? g0Duvar : g1Duvar, oy = kat === 0 ? 0 : 0;
    const g = new THREE.Group(); grup.add(g);
    if (k.r !== undefined) {   // yuvarlak eşya
      g.position.set(k.x, oy, k.z);
      if (tip === 'soba') {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(k.r, k.r, h, 14), EM.siyah); c.position.y = h / 2; g.add(c);
        const bo = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2 - h, 6), EM.siyah); bo.position.y = h + (3.2 - h) / 2; g.add(bo);
        const ates = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), M.cam); ates.position.set(0, h * 0.4, k.r + 0.01); g.add(ates);
      } else if (tip === 'varil') {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(k.r, k.r * 0.92, h, 14), EM.ceviz); c.position.y = h / 2; g.add(c);
        [0.2, 0.8].forEach(t => { const r = new THREE.Mesh(new THREE.TorusGeometry(k.r + 0.01, 0.03, 4, 16), M.metal); r.rotation.x = Math.PI / 2; r.position.y = h * t; g.add(r); });
      } else {   // çuval
        const c = new THREE.Mesh(new THREE.SphereGeometry(k.r, 10, 8), EM.cuval); c.scale.y = h / k.r * 0.55; c.position.y = h * 0.5; g.add(c);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.2, 6), EM.cuval); b.position.y = h; g.add(b);
      }
      return;
    }
    const w = k.x2 - k.x1, d = k.z2 - k.z1;
    g.position.set((k.x1 + k.x2) / 2, oy, (k.z1 + k.z2) / 2);
    const kut = (x, y, z, a, b, c, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); me.position.set(x, y, z); g.add(me); return me; };
    if (tip === 'masa') {
      kut(0, h - 0.05, 0, w, 0.1, d, EM.ceviz);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => kut(a * (w / 2 - 0.12), (h - 0.1) / 2, b * (d / 2 - 0.12), 0.1, h - 0.1, 0.1, EM.cevizK));
      kut(0, h + 0.08, 0, 0.3, 0.16, 0.3, EM.bakir);   // bakır sahan
    } else if (tip === 'sedir') {
      kut(0, 0.2, 0, w, 0.4, d, EM.cevizK); kut(0, 0.45, 0, w, 0.12, d, EM.kilim);
      const uzun = w > d; kut(uzun ? 0 : -w / 2 + 0.08, 0.75, uzun ? -d / 2 + 0.08 : 0, uzun ? w : 0.16, 0.5, uzun ? 0.16 : d, EM.kilimS);
    } else if (tip === 'yatak') {
      kut(0, 0.2, 0, w, 0.4, d, EM.cevizK); kut(0, 0.48, 0, w - 0.1, 0.16, d - 0.1, EM.yatak);
      const uzun = w > d; kut(uzun ? w * 0.15 : 0, 0.6, uzun ? 0 : d * 0.15, uzun ? w * 0.68 : w - 0.05, 0.1, uzun ? d - 0.05 : d * 0.68, EM.yorgan);
      kut(uzun ? -w / 2 + 0.35 : 0, 0.62, uzun ? 0 : -d / 2 + 0.35, uzun ? 0.45 : w * 0.6, 0.14, uzun ? d * 0.6 : 0.45, EM.yatak);
    } else if (tip === 'dolap') {
      kut(0, h / 2, 0, w, h, d, EM.ceviz);
      const uzun = w > d, on = uzun ? (d / 2 + 0.01) : (w / 2 + 0.01);
      [-1, 1].forEach(s => { const p = uzun ? kut(s * w / 4, h / 2, d / 2 + 0.01, w / 2 - 0.1, h - 0.3, 0.02, EM.cevizK) : kut(w / 2 + 0.01, h / 2, s * d / 4, 0.02, h - 0.3, d / 2 - 0.1, EM.cevizK); p.position[uzun ? 'z' : 'x'] = on; });
      kut(0, h + 0.05, 0, w + 0.1, 0.1, d + 0.1, EM.cevizK);
    } else if (tip === 'raf') {
      [0, 1, 2, 3].forEach(i => kut(0, 0.1 + i * (h - 0.15) / 3, 0, w, 0.06, d, EM.ceviz));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => kut(a * (w / 2 - 0.04), h / 2, b * (d / 2 - 0.04), 0.06, h, 0.06, EM.cevizK));
      for (let i = 0; i < 8; i++) { const ka = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.3, 8), i % 2 ? EM.bakir : M.kirmizi); const uzun = w > d; ka.position.set(uzun ? -w / 2 + 0.3 + (i % 4) * (w - 0.6) / 3 : 0, 0.28 + Math.floor(i / 4) * (h - 0.15) / 3 * 1.4, uzun ? 0 : -d / 2 + 0.3 + (i % 4) * (d - 0.6) / 3); g.add(ka); }
    } else if (tip === 'sandik') {
      kut(0, h / 2, 0, w, h, d, EM.ceviz); kut(0, h - 0.04, 0, w + 0.04, 0.08, d + 0.04, EM.cevizK);
      kut(0, h * 0.6, 0, w + 0.03, 0.06, d + 0.03, M.metal);
    } else if (tip === 'tezgah') {
      kut(0, h / 2, 0, w, h, d, mat(0xd8cbb0)); kut(0, h + 0.03, 0, w + 0.05, 0.06, d + 0.05, EM.cevizK);
      for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.22, 10), EM.bakir); const uzun = w > d; t.position.set(uzun ? (i - 1) * w / 3.5 : 0, h + 0.17, uzun ? 0 : (i - 1) * d / 3.5); g.add(t); }
    } else if (tip === 'firin') {
      kut(0, h / 2, 0, w, h, d, EM.firin);
      const agiz = new THREE.Mesh(new THREE.CircleGeometry(0.4, 12, 0, Math.PI), M.siyah); agiz.position.set(0, 0.2, -d / 2 - 0.01); agiz.rotation.y = Math.PI; g.add(agiz);
      const kor = new THREE.Mesh(new THREE.CircleGeometry(0.25, 10, 0, Math.PI), M.cam); kor.position.set(0, 0.2, -d / 2 - 0.02); kor.rotation.y = Math.PI; g.add(kor);
    } else if (tip === 'kasa') {
      for (let i = 0; i < 6; i++) kut(-w / 4 + (i % 2) * w / 2, 0.35 + Math.floor(i / 2) * 0.48, 0, w / 2 - 0.08, 0.44, d - 0.1, i % 3 ? EM.ceviz : EM.cevizK);
    } else if (tip === 'dokuma') {
      kut(0, 0.05, 0, w, 0.1, d, EM.cevizK);
      [-1, 1].forEach(s => kut(s * (w / 2 - 0.1), h / 2, 0, 0.12, h, d, EM.cevizK));
      kut(0, h * 0.6, 0, w - 0.2, h * 0.7, 0.05, EM.kilim);
    } else if (tip === 'buzdolabi' || tip === 'dondurucu' || tip === 'camasirMak') {
      // beyaz eşya: hangi yüzü odaya bakıyor? (duvara yakın olmayan taraf)
      const beyaz = mat(0xe8ecef), gri = mat(0x9aa2a8);
      kut(0, h / 2, 0, w, h, d, beyaz);
      const on = onYuz(k, kat), ox = on[0] * (w / 2 + 0.01), oz = on[1] * (d / 2 + 0.01), yan = on[0] ? d : w;
      const yuz = (y, hh, ww, m) => { const p = new THREE.Mesh(new THREE.BoxGeometry(on[0] ? 0.02 : ww, hh, on[0] ? ww : 0.02), m); p.position.set(ox, y, oz); g.add(p); return p; };
      if (tip === 'buzdolabi') { yuz(h * 0.7, 0.02, yan - 0.05, gri); const kol = yuz(h * 0.55, 0.5, 0.05, gri); kol.position[on[0] ? 'z' : 'x'] += yan * 0.35; }
      else if (tip === 'dondurucu') { kut(0, h + 0.02, 0, w + 0.02, 0.05, d + 0.02, gri); }
      else { const cam = new THREE.Mesh(new THREE.CircleGeometry(0.26, 18), mat(0x3a4a5a)); cam.position.set(ox * 1.01, h * 0.45, oz * 1.01); cam.rotation.y = on[0] ? on[0] * Math.PI / 2 : (on[1] > 0 ? 0 : Math.PI); g.add(cam); yuz(h - 0.1, 0.1, yan - 0.05, gri); }
    } else if (tip === 'camasirlik') {
      // katlanır çamaşırlık + asılı renkli çamaşırlar
      const uzun = w > d, l = uzun ? w : d;
      [-1, 1].forEach(s => { const a = kut(uzun ? s * (l / 2 - 0.05) : 0, h / 2, uzun ? 0 : s * (l / 2 - 0.05), 0.04, h, 0.04, M.metal); a.rotation[uzun ? 'x' : 'z'] = 0.25; });
      const renkler = [0xc83a3a, 0x3a6ac8, 0xf0f0e8, 0xe8b830, 0x6ab04a, 0xd87aa8];
      for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5 - 0.5, c = mat(renkler[(i + Math.floor(k.x1 * 7)) % renkler.length], { side: THREE.DoubleSide }); const cm = new THREE.Mesh(new THREE.PlaneGeometry(l / 5 - 0.06, 0.55 + (i % 3) * 0.15), c); cm.position.set(uzun ? t * l : 0, h - 0.35 - (i % 3) * 0.07, uzun ? 0 : t * l); if (!uzun) cm.rotation.y = Math.PI / 2; g.add(cm); }
      kut(0, h, 0, uzun ? l : 0.03, 0.03, uzun ? 0.03 : l, M.metal);
    } else if (tip === 'koltuk' || tip === 'kanepe') {
      const kumas = mat(tip === 'koltuk' ? 0x7a3a2a : 0x4a5a3a), on = onYuz(k, kat);
      kut(0, 0.25, 0, w, 0.5, d, kumas); kut(0, 0.53, 0, w - 0.05, 0.1, d - 0.05, mat(tip === 'koltuk' ? 0x8a4a3a : 0x5a6a4a));
      // sırtlık odaya bakmayan tarafta
      const sx = -on[0] * (w / 2 - 0.12), sz = -on[1] * (d / 2 - 0.12);
      kut(sx, 0.75, sz, on[0] ? 0.24 : w, 0.55, on[0] ? d : 0.24, kumas);
      [-1, 1].forEach(s => { if (on[0]) kut(0, 0.62, s * (d / 2 - 0.08), w, 0.25, 0.16, kumas); else kut(s * (w / 2 - 0.08), 0.62, 0, 0.16, 0.25, d, kumas); });
    } else if (tip === 'komodin') {
      kut(0, h / 2, 0, w, h, d, EM.ceviz); kut(0, h + 0.03, 0, w + 0.04, 0.05, d + 0.04, EM.cevizK);
      const lamba = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 10, 1, true), mat(0xf0e0b0, { side: THREE.DoubleSide, emissive: 0xffd080, emissiveIntensity: 0.5 })); lamba.position.set(0, h + 0.32, 0); g.add(lamba);
      kut(0, h + 0.12, 0, 0.04, 0.2, 0.04, M.metal);
    } else if (tip === 'tvdolap') {
      kut(0, h / 2, 0, w, h, d, EM.cevizK);
      const on = onYuz(k, kat), uzun = w > d;
      const tv = kut(0, h + 0.3, 0, uzun ? Math.min(1.2, w * 0.6) : 0.08, 0.6, uzun ? 0.08 : Math.min(1.2, d * 0.6), M.siyah);
      const ekran = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(1.1, (uzun ? w : d) * 0.55), 0.5), mat(0x2a3a5a, { emissive: 0x3a5a8a, emissiveIntensity: 0.6 }));
      ekran.position.set(on[0] * 0.05, h + 0.3, on[1] * 0.05); ekran.rotation.y = on[0] ? on[0] * Math.PI / 2 : (on[1] > 0 ? 0 : Math.PI); g.add(ekran);
    } else if (tip === 'kitaplik') {
      kut(0, h / 2, 0, w, h, d, EM.cevizK);
      const uzun = w > d, l = uzun ? w : d, renkler = [0xa83a2a, 0x2a5aa8, 0x3a8a3a, 0xc8a040, 0x6a3a8a];
      for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(uzun ? l / 7 : 0.2, 0.32, uzun ? 0.2 : l / 7), mat(renkler[(r * 3 + i) % 5])); b.position.set(uzun ? -l / 2 + l / 7 * (i + 0.8) : 0.06 * Math.sign(-k.x1), 0.3 + r * (h - 0.3) / 4, uzun ? 0.06 : -l / 2 + l / 7 * (i + 0.8)); g.add(b); }
    } else if (tip === 'bufe') {
      kut(0, h / 2, 0, w, h, d, EM.ceviz); kut(0, h + 0.03, 0, w + 0.06, 0.06, d + 0.06, EM.cevizK);
      for (let i = 0; i < 3; i++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.28, 10), i === 1 ? EM.bakir : mat(0x2a6a8a)); v.position.set((i - 1) * w / 3.5, h + 0.2, 0); g.add(v); }
    } else kut(0, h / 2, 0, w, h, d, EM.ceviz);
  }
  // eşyanın odaya bakan yüzü: en yakın duvarın tersi
  function onYuz(k, kat) {
    const cx = (k.x1 + k.x2) / 2, cz = (k.z1 + k.z2) / 2, yw = (k.x2 - k.x1) / 2 + 0.05, yd = (k.z2 - k.z1) / 2 + 0.05;
    const yonler = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let en = null, ed = 1e9;
    yonler.forEach(([dx, dz]) => { const uz = 3, sx = cx + dx * yw, sz = cz + dz * yd, f = D.isinKes(sx, sz, sx + dx * uz, sz + dz * uz, { kat, gorus: true }); const d = f * uz; if (d < ed) { ed = d; en = [-dx, -dz]; } });
    return en || [0, 1];
  }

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
      const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 9, 9), M.govde); const cv = D.DAIRELER[0].find(d => d.tur === 'ceviz'); govde.position.set(cv.x, 4.5, cv.z); scene.add(govde);
      const ax = m.alt, bx = m.ust, l = Math.hypot(bx - ax, y1 - y0);
      const dal = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, l + 0.6, 8), M.govde);
      dal.position.set((ax + bx) / 2, (y0 + y1) / 2 - 0.25, (m.z1 + m.z2) / 2); dal.rotation.z = Math.atan2(bx - ax, y1 - y0) * -1 + 0; scene.add(dal);
      dal.rotation.z = -Math.atan2(bx - ax, y1 - y0);
      [[-0.3, 9.5, -0.4, 3.2], [1.7, 8.4, -3.4, 2.4], [-1.8, 8, 2.1, 2.4], [0.7, 10.5, 1.1, 2.2]].map(([x, y, z, r]) => [cv.x + x, y, cv.z + z, r]).forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), Math.random() < 0.5 ? M.yaprak : M.yaprakA); s.position.set(x, y, z); scene.add(s); });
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
      else if (k.tur === 'tas') { kutuMesh(k.x1, 0, k.z1, k.x2, D.TAS_DUVAR.boy, k.z2, tasMat(k.x2 - k.x1)); kutuMesh(k.x1, D.TAS_DUVAR.boy, k.z1 - 0.12, k.x2, D.TAS_DUVAR.boy + 0.25, k.z2 + 0.12, M.tas); }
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
    for (let i = 0; i < 220; i++) {
      const a = Math.random() * 6.28, r = 68 + Math.random() * 22;
      let x = Math.cos(a) * r, z = Math.sin(a) * r;
      x = Math.max(-90, Math.min(90, x)); z = Math.max(-90, Math.min(90, z));
      agacCiz(x, z, 0.8 + Math.random() * 0.8);
    }
    for (let i = 0; i < 40; i++) { const x = -60 + Math.random() * 120; if (Math.abs(x) < 9) continue; agacCiz(x, D.YUVA.z - 10 - Math.random() * 6, 0.8 + Math.random() * 0.6); }
    misirCiz();
    yuvaCiz();
    lastikCiz();
    // ev önünde sokak feneri
    const dr = D.DAIRELER[0].find(d => d.tur === 'direk');
    kutuMesh(dr.x - 0.1, 0, dr.z - 0.1, dr.x + 0.1, 3.6, dr.z + 0.1, M.ahsapK);
    const fen = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.4), M.cam); fen.position.set(dr.x, 3.7, dr.z); scene.add(fen);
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
    // kapı (batı yüzü) ve kilit
    kutuMesh(K.x1 - 0.12, 0.05, K.kapiZ - 1, K.x1 - 0.04, 2.3, K.kapiZ + 1, mat(0x5a5f68, { transparent: true, opacity: 0.55 }), g);
    kutuMesh(K.x1 - 0.14, 0, K.kapiZ - 1.05, K.x1 - 0.02, 2.35, K.kapiZ - 0.95, M.ahsapK, g); kutuMesh(K.x1 - 0.14, 0, K.kapiZ + 0.95, K.x1 - 0.02, 2.35, K.kapiZ + 1.05, M.ahsapK, g);
    const kilit = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.35, 0.3), new THREE.MeshLambertMaterial({ color: 0xd8b030, emissive: 0x604000 })); kilit.position.set(K.x1 - 0.18, 1.2, K.kapiZ + 0.6); g.add(kilit);
    // tabela
    const tab = yaziPlaka('KAFES', '#3a2210', '#ffe0a0'); tab.position.set(K.x1 - 0.2, 2.95, K.kapiZ); tab.rotation.y = -Math.PI / 2; tab.scale.multiplyScalar(0.8); g.add(tab);
    // saman döşek (içeride)
    const sm = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.12, 12), M.saman); sm.position.set(K.x2 - 1.4, 0.06, K.z); g.add(sm);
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
    kutuk.rotation.z = Math.PI / 2; kutuk.position.set(Y.x, 1.4, Y.z - 3.6); scene.add(kutuk);
    [-1, 1].forEach(s => { const u = new THREE.Mesh(new THREE.CircleGeometry(1.4, 14), new THREE.MeshLambertMaterial({ color: 0x8a6a44 })); u.position.set(Y.x + s * 2.51, 1.4, Y.z - 3.6); u.rotation.y = s * Math.PI / 2; scene.add(u); });
    const ic = new THREE.Mesh(new THREE.CircleGeometry(0.9, 14), M.siyah); ic.position.set(Y.x + 2.52, 1.2, Y.z - 3.6); ic.rotation.y = Math.PI / 2; scene.add(ic);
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
  const yumMat = new THREE.MeshLambertMaterial({ color: 0xffd23a, emissive: 0xc88a00, emissiveIntensity: 0.45 });
  function yumurtaYap() {
    const g = new THREE.Group();
    const y = new THREE.Mesh(yumGeo, yumMat); y.position.y = 0.38; g.add(y);
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: parlakDoku, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); p.scale.set(0.9, 0.9, 1); p.position.y = 0.38; p.material.opacity = 0.6; g.add(p);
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
      // dam kapağı: 3 kalın tahta (her biri ayrı sökülür)
      g.userData.parcalar = [-0.8, 0, 0.8].map((o, i) => { const p = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.6), i % 2 ? M.ahsapK : M.ahsap); p.position.set(0, i * 0.03, o); p.rotation.y = (i - 1) * 0.12; g.add(p); return p; });
      KG[2].add(g); return g;
    }
    const dik = a.x2 - a.x1 < a.z2 - a.z1, gen = dik ? a.z2 - a.z1 : a.x2 - a.x1;
    g.position.set(a.cx, 0, a.cz); if (dik) g.rotation.y = Math.PI / 2;
    if (a.tur === 'kapi') {
      // ev kapısı: menteşeden dönen ahşap kanat, kollu, demir kuşaklı
      const mentese = new THREE.Group(); mentese.position.x = -gen / 2; g.add(mentese);
      const kanat = new THREE.Group(); kanat.position.x = gen / 2; mentese.add(kanat);
      const tahtaG = (gen - 0.04) / 5;
      for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(tahtaG - 0.02, 2.45, 0.1), i % 2 ? M.ahsap : mat(0x6a4428)); p.position.set(-gen / 2 + 0.02 + tahtaG * (i + 0.5), 1.25, 0); kanat.add(p); }
      [0.5, 2.0].forEach(y => { const k = new THREE.Mesh(new THREE.BoxGeometry(gen - 0.1, 0.12, 0.14), M.metal); k.position.set(0, y, 0); kanat.add(k); });
      [-1, 1].forEach(s => { const kol = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 12), mat(0xb08a3a)); kol.position.set(gen / 2 - 0.35, 1.15, s * 0.09); kanat.add(kol); });
      const icYon = dik ? Math.sign(a.ic[0] - a.cx) : Math.sign(a.ic[1] - a.cz);
      g.userData.kapi = true; g.userData.mentese = mentese; g.userData.acikAci = -(dik ? -icYon : icYon) * 1.75; g.userData.parcalar = [];
      KG[0].add(g); return g;
    }
    const ust = a.tur === 'kapi' ? 2.3 : 2.05, alt = a.tur === 'kapi' ? 0.3 : 0.65;
    const n = D.TAHTA_KAT;
    // her tahta: kalın kalas + iki çivi; ilk çakılan en altta, sökülen en üstteki
    g.userData.parcalar = [];
    for (let i = 0; i < n; i++) {
      const y = alt + (ust - alt) * (i + 0.5) / n, p = new THREE.Group();
      const k = new THREE.Mesh(new THREE.BoxGeometry(gen + 0.5, (ust - alt) / n * 0.8, 0.1), i % 2 ? M.ahsapK : M.ahsap); p.add(k);
      [-1, 1].forEach(s => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.12), M.metal); c.position.set(s * (gen / 2 + 0.1), 0, 0.02); p.add(c); });
      p.position.set(0, y, 0); p.rotation.z = (i % 2 ? 1 : -1) * 0.07; g.add(p); g.userData.parcalar.push(p);
    }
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
      // Gerçekçi sansar: uzun ince gövde, kısa bacaklar, gür uzun kuyruk, krem gerdanlık, yuvarlak küçük kulaklar
      const kurk = { tombik: 0x6a4428, heybeli: 0x5e3c22, fisekci: 0x553420, golge: 0x24202a, kazmaci: 0x4e3622, simsek: 0x7a4a26 }[tip] || 0x5a3a22;
      const krem = tip === 'golge' ? 0x8a8496 : 0xeadcc0;
      const fm = (c, e) => m(c, { map: kurkDoku, emissiveIntensity: 0.12, ...(e || {}) });
      const kM = fm(kurk), kK = fm(new THREE.Color(kurk).multiplyScalar(0.55).getHex()), cM = fm(krem), siyah = m(0x0c0a08, { emissiveIntensity: 0.05 }), patiM = m(0x2a1a10, { emissiveIntensity: 0.08 });
      const sis = tip === 'tombik' ? 1.32 : 1, yuk = tip === 'tombik' ? 0.4 : 0.34;
      // gövde: torna profili (arkadan öne), x ekseni boyunca yatırılır
      const prof = [[0.01, -0.56], [0.11, -0.52], [0.17, -0.42], [0.2, -0.25], [0.21, -0.05], [0.2, 0.15], [0.17, 0.3], [0.13, 0.42], [0.1, 0.5], [0.08, 0.56]].map(([r, y]) => new THREE.Vector2(r * sis, y * (tip === 'tombik' ? 0.95 : 1)));
      const govdeG = new THREE.LatheGeometry(prof, 16); govdeG.rotateZ(-Math.PI / 2);
      const govde = new THREE.Mesh(govdeG, kM); govde.position.y = yuk; govde.scale.set(1, 0.92, 0.9); K.ic.add(govde); K.govde = govde;
      // karın (açık renk, altta)
      const karin = new THREE.Mesh(new THREE.SphereGeometry(0.17 * sis, 12, 8), kK); karin.scale.set(2.4, 0.6, 0.9); karin.position.set(-0.05, yuk - 0.1 * sis, 0); K.ic.add(karin);
      // gerdanlık (krem göğüs lekesi)
      const gerdan = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), cM); gerdan.scale.set(1.5, 1, 1.05); gerdan.position.set(0.44 + (sis - 1) * 0.12, yuk + 0.02, 0); K.ic.add(gerdan);
      // baş
      const bas = new THREE.Group(); bas.position.set(0.66 + (sis - 1) * 0.15, yuk + 0.13, 0); K.ic.add(bas); K.bas = bas;
      const kafa = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), kM); kafa.scale.set(1.25, 0.9, 1); bas.add(kafa);
      const yanak = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), cM); yanak.scale.set(1.2, 0.7, 1.1); yanak.position.set(0.06, -0.06, 0); bas.add(yanak);
      const burunG = new THREE.ConeGeometry(0.075, 0.2, 12); burunG.rotateZ(-Math.PI / 2);
      const burun = new THREE.Mesh(burunG, kM); burun.position.set(0.22, -0.02, 0); burun.scale.set(1, 0.8, 1); bas.add(burun);
      const uc = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), siyah); uc.position.set(0.32, -0.015, 0); bas.add(uc);
      [-1, 1].forEach(s => {
        const goz = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshPhongMaterial({ color: tip === 'golge' ? 0x6a30c0 : 0x050505, emissive: tip === 'golge' ? 0x4020a0 : 0x000000, shininess: 120, specular: 0xffffff }));
        goz.position.set(0.12, 0.04, s * 0.085); bas.add(goz);
        const kulak = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), kM); kulak.scale.set(0.45, 1, 1); kulak.position.set(-0.04, 0.11, s * 0.09); kulak.rotation.x = s * 0.35; bas.add(kulak);
        const kIc = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), cM); kIc.position.set(-0.012, 0.125, s * 0.095); kIc.rotation.y = Math.PI / 2; kIc.rotation.x = s * 0.35; bas.add(kIc);
        // bıyık telleri
        [0, 1].forEach(j => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.18, 3), mat(0xd8d0c0)); b.rotation.x = Math.PI / 2 + s * (0.2 + j * 0.18); b.rotation.z = 0.15; b.position.set(0.28, -0.03 - j * 0.015, s * 0.07); bas.add(b); });
      });
      // bacaklar: üst + pati (arka bacaklar daha kalın); kalçadan aşağı sarkar
      [[0.3, -1], [0.3, 1], [-0.33, -1], [-0.33, 1]].forEach(([x, s], i) => {
        const arka = i >= 2, kalin = (arka ? 0.065 : 0.052) * (tip === 'tombik' ? 1.25 : 1), boyB = yuk - 0.04;
        const b = new THREE.Group(); b.position.set(x * (1 + (sis - 1) * 0.6), yuk - 0.02, s * 0.1 * sis); K.ic.add(b); K.bacaklar.push(b);
        const ust = new THREE.Mesh(new THREE.CapsuleGeometry(kalin, Math.max(0.02, boyB - kalin * 2), 4, 8), kK); ust.position.y = -boyB / 2; b.add(ust);
        const pati = new THREE.Mesh(new THREE.SphereGeometry(kalin * 0.95, 8, 6), patiM); pati.scale.set(1.5, 0.55, 0.9); pati.position.set(0.03, -boyB + 0.01, 0); b.add(pati);
      });
      // kuyruk: 6 halkalı zincir, gür ve uca doğru koyu
      const kuyruk = new THREE.Group(); kuyruk.position.set(-0.52 * (1 + (sis - 1) * 0.5), yuk + 0.04, 0); K.ic.add(kuyruk); K.kuyruk = kuyruk;
      K.kuyrukP = [];
      let ana = kuyruk;
      for (let i = 0; i < 6; i++) {
        const p = new THREE.Group(); p.position.x = i === 0 ? 0 : -0.15; p.rotation.z = i === 0 ? -0.35 : 0.1; ana.add(p); K.kuyrukP.push(p);
        const r = [0.07, 0.09, 0.1, 0.1, 0.09, 0.07][i] * (tip === 'tombik' ? 1.15 : 1);
        const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), i >= 4 ? kK : kM); seg.scale.set(1.7, 1, 1); seg.position.x = -0.07; p.add(seg);
        ana = p;
      }
      // tasma (oyuncu rengi, ince)
      const tasma = new THREE.Mesh(new THREE.TorusGeometry(0.11 * (1 + (sis - 1) * 0.5), 0.025, 6, 16), m(renk, { emissive: renk, emissiveIntensity: 0.4 })); tasma.rotation.y = Math.PI / 2; tasma.position.set(0.53 + (sis - 1) * 0.12, yuk + 0.07, 0); K.ic.add(tasma);
      // aksesuarlar (gerçekçi, küçük)
      const deri = mat(0x6a4020), deriK = mat(0x4a2a14);
      if (tip === 'heybeli') {
        [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.1), deri); h.position.set(-0.08, yuk - 0.02, s * 0.25); h.rotation.x = s * 0.15; K.ic.add(h); const k = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.11), deriK); k.position.set(-0.08, yuk + 0.08, s * 0.26); K.ic.add(k); });
        const kayis = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.46), deriK); kayis.position.set(-0.08, yuk + 0.18, 0); K.ic.add(kayis);
      } else if (tip === 'fisekci') {
        const boru = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.48, 10), mat(0x8a2a22)); boru.rotation.z = Math.PI / 2 - 0.25; boru.position.set(-0.05, yuk + 0.24, 0.07); K.ic.add(boru);
        const fitil = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 4), mat(0xd8c070)); fitil.position.set(-0.3, yuk + 0.22, 0.07); fitil.rotation.z = 0.8; K.ic.add(fitil);
        const kayis = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.44), deriK); kayis.position.set(-0.05, yuk + 0.17, 0); kayis.rotation.x = 0.1; K.ic.add(kayis);
      } else if (tip === 'golge') {
        const bant = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.26), mat(0x1a1420)); bant.position.set(0.11, 0.045, 0); bas.add(bant);
      } else if (tip === 'kazmaci') {
        const kask = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 8, 0, 6.3, 0, Math.PI / 2), mat(0xc89a20)); kask.position.set(-0.01, 0.04, 0); kask.scale.set(1.2, 0.8, 1); bas.add(kask);
        const lamba = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 8), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })); lamba.rotation.z = Math.PI / 2; lamba.position.set(0.16, 0.1, 0); bas.add(lamba);
        const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6), deriK); sap.rotation.z = 1.2; sap.position.set(-0.12, yuk + 0.22, -0.08); K.ic.add(sap);
        const kazma = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.035, 0.035), M.metal); kazma.rotation.z = 1.2 - Math.PI / 2; kazma.position.set(-0.3, yuk + 0.3, -0.08); K.ic.add(kazma);
      } else if (tip === 'simsek') {
        const atki = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.09), m(renk)); atki.position.set(0.3, yuk + 0.14, -0.1); atki.rotation.y = 0.3; K.ic.add(atki); K.atki = atki;
      } else if (tip === 'tombik') {
        const bant = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 6, 14), mat(0x8a2a22)); bant.rotation.y = Math.PI / 2; bant.position.set(0, 0.05, 0); bas.add(bant);
      }
      K.sansar = true; K.yuk = yuk;
      K.boy = tip === 'tombik' ? 1.15 : 1.0;
      // taşınan yumurta(lar)
      K.yumurtalar = [0, 1].map(i => { const y = new THREE.Mesh(yumGeo, yumMat); y.position.set(-0.05 - i * 0.34, yuk + 0.27 * sis, 0); y.scale.setScalar(0.8); y.visible = false; K.ic.add(y); return y; });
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
    K.ic.rotation.set(0, 0, 0);
    if (K.sansar) {
      // sansar: sekerek koşar (ön ve arka bacak çiftleri birlikte), gövde kavislenir
      const hava = s.hava;
      K.bacaklar.forEach((b, i) => { b.rotation.z = hava ? (i < 2 ? -0.9 : 0.9) : sal * 0.75 * (i < 2 ? 1 : -1); });
      K.ic.position.y = hiz > 0.3 && !hava ? Math.max(0, sal) * 0.09 : 0;
      K.govde.rotation.z = hiz > 0.3 ? sal * 0.07 : 0;
      K.bas.rotation.z = hiz > 0.3 ? -sal * 0.08 : Math.sin(saat * 1.3 + K.faz) * 0.05;
      K.bas.rotation.y = hiz > 0.3 ? 0 : Math.sin(saat * 0.7) * 0.25;
      K.kuyrukP.forEach((p, i) => { p.rotation.y = Math.sin(saat * 3.2 - i * 0.7 + (K.faz || 0) * 0.3) * (0.1 + i * 0.03); if (i > 0) p.rotation.z = 0.1 + (hiz > 0.3 ? Math.sin(K.faz - i * 0.6) * 0.12 : 0); });
    } else {
      K.bacaklar.forEach((b, i) => { b.rotation.z = sal * 0.6 * (i % 2 ? 1 : -1); });
      K.ic.position.y = hiz > 0.3 ? Math.abs(sal) * 0.06 : 0;
    }
    if (s.durum === 1 || s.durum === 2) { K.ic.rotation.x = Math.PI / 2 * 0.95; K.ic.position.y = K.sansar ? 0.2 : 0.25; }
    if (s.durum === 3) {
      // çiftçinin kucağında: sırtüstü, bacaklar havada çırpınır
      K.ic.rotation.x = Math.PI + Math.sin(saat * 16) * 0.25 * (0.3 + (s.kacis || 0));
      K.ic.position.y = (K.yuk || 0.44) + 0.1;
      K.bacaklar.forEach((b, i) => { b.rotation.z = Math.sin(saat * 22 + i * 1.7) * (0.4 + (s.kacis || 0) * 0.6); });
    }
    if (s.ucus) K.ic.rotation.z = Math.sin(saat * 10) * 0.4 + 0.8;
    if (K.kollar.length) {
      // çiftçi: taşırken iki kolu önde kucak yapar, tüfek sırtta
      const [k1, k2] = K.kollar;
      if (s.tasiyor) { k1.rotation.set(-0.35, 0, 1.45); k2.rotation.set(0.35, 0, 1.45); }
      else { k1.rotation.set(-0.4, 0, 1.3); k2.rotation.set(0.5, 0, 1.1); }
    }
    if (K.atki) K.atki.rotation.y = 0.3 + Math.sin(saat * 12) * 0.25;
    K.yildiz.visible = s.durum === 1 || s.ciftciSersem;
    if (K.yildiz.visible) K.yildiz.rotation.y = saat * 4;
    if (K.yumurtalar) K.yumurtalar.forEach((y, i) => { y.visible = (s.yum || 0) > i; });
    if (K.tufek) {
      // taşırken tüfek sırtta; değilse nişan yönüne (yukarı/aşağı) bakar
      if (s.tasiyor) { K.tufek.position.set(-0.34, 1.45, 0.1); K.tufek.rotation.set(0.2, 0, 1.15); }
      else { K.tufek.position.set(0.45, 1.3, 0); K.tufek.rotation.set(0, 0, (s.nisan || 0) + (s.atesT && saat - s.atesT < 0.15 ? 0.35 : 0)); }
    }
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
  function atesIzi(x, y, z, yaw, l, pitch = 0) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch), cx = Math.cos(yaw) * cp, cz = Math.sin(yaw) * cp;
    // tuz saçması: noktalar (yukarı/aşağı nişan dahil)
    const n = 40, p = [];
    for (let i = 0; i < n; i++) { const t = Math.random() * l, yan = (Math.random() - 0.5) * (0.1 + t * 0.05); p.push(x + cx * t - Math.sin(yaw) * yan, y + sp * t + (Math.random() - 0.5) * 0.3, z + cz * t + Math.cos(yaw) * yan); }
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
    let cy = P.y + Math.max(sp, -0.35) * kamD;   // yukarı bakarken kamera yere gömülmez
    const md = D.merdivenTespit(x, z, kat);
    if (kat < 2 && (D.evIcinde(x, z) || md && md.m.tur === 'ic')) cy = Math.min(cy, D.KAT_Y[kat] + (md ? 4.5 : 2.9));
    camera.position.set(P.x + ux * kamD, Math.max(0.3, cy), P.z + uz * kamD);
    // pitch < 0: yukarı bak (dama nişan); pitch > 0: hafif aşağı
    camera.lookAt(P.x + fx * 4, pitch < 0 ? P.y + Math.tan(-pitch) * 4 : P.y - sp * 1.6 - Math.max(0, pitch - 0.6) * 6, P.z + fz * 4);   // çok aşağı: ayağının dibine bakar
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
