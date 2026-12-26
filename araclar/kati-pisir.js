// =============================================================
// KATI HARİTASI PİŞİRİCİ (oyun bunu yüklemez): sahnede çizilen her sabit parçayı yukarıdan bakılan bir plana döker.
// Her karede (evde 5 cm, bahçede 10 cm) iki sayı kalır: eşyanın tepesi ve (masa gibi altı boşsa) altındaki boşluğun yüksekliği.
// dunya.js bu haritaya bakarak "buraya sığar mı, üstüne basar mı, altından geçer mi" der: görünen her şey katıdır.
// Kullanım: oyun sayfasında  await katiPisir()  → scratchpad/ekran/kati-veri.txt (projeye kati-veri.js diye kopyalanır)   (resmi: await katiResim('ad', haritaNo, [x1,z1,x2,z2]))
// Eşyaların yeri ya da biçimi değişince yeniden pişirilir.
// =============================================================
(() => {
  const ADIM = 0.25, TAVAN = 1.30;      // buraya kadar alçak olana yürürken basılır · bundan yukarısı gövdeye değmez
  // yumuşak ya da ince şeyler: yaprak, ot, kumaş perde, cam, su, ışık
  const YUMUSAK = /^(yaprak|ot|cim|cimen|cicek|misir|toprakY|yer|zemin|su|gok|isik|cam|pencam|icam|icamsi|golge|iz|camur|bitki|kabukC|biber|perde|camasir)/;
  const adlar = () => { const A = new Map(); for (const [k, v] of Object.entries(Alet.M)) A.set(v, k); return A; };
  // yalnız yerinden oynamayan, elle yapılmış şeyler ve ağaç gövdeleri (oyuncular, yumurtalar, kapanlar, kapı kanatları, oynak eşyalar katılmaz)
  const kokler = () => { const L = [Ev.G.dis, Ev.G.ic0, Ev.G.ic1]; for (const c of Sahne.scene.children) if (c.name === 'bahce' || /^agac-(?!cali|uzak).*-gk$/.test(c.name)) L.push(c); return L; };
  window.katiTopla = (o = {}) => {
    const D = Dunya, KY = D.KAT_Y, T = THREE, AD = adlar(), kok = o.kok || kokler(), say = {};
    const BOL = [[-15.4, -1.6, 616, 440, 0.05, 0], [-15.4, -1.6, 616, 440, 0.05, 1], [-15.4, -1.6, 616, 440, 0.05, 2], [-52, -52, 1040, 1040, 0.1, 0]].map(([x, z, nx, nz, h, kat], i) => ({ i, x, z, nx, nz, h, kat, y: KY[kat], bahce: i === 3, alcak: new Float32Array(nx * nz), alt: new Float32Array(nx * nz).fill(99), ust: new Float32Array(nx * nz) }));
    const E = D.EV, evde = (x, z) => x > E.x1 - 0.35 && x < E.x2 + 0.35 && z > -1.55 && z < E.z2 + 0.35, nokta = (B, x, y, z) => { const q = y - B.y; if (q < 0.045) return; if (B.bahce && evde(x, z)) return; const i = Math.floor((x - B.x) / B.h), j = Math.floor((z - B.z) / B.h); if (i < 0 || j < 0 || i >= B.nx || j >= B.nz) return; const k = j * B.nx + i; if (q <= ADIM) { if (q > B.alcak[k]) B.alcak[k] = q; } else { if (q < B.alt[k]) B.alt[k] = q; if (q > B.ust[k]) B.ust[k] = q; } };
    const p = [new T.Vector3(), new T.Vector3(), new T.Vector3()], ucgen = ad => {
      const [a, b, c] = p, mn = Math.min(a.y, b.y, c.y), mx = Math.max(a.y, b.y, c.y), x1 = Math.min(a.x, b.x, c.x), x2 = Math.max(a.x, b.x, c.x), z1 = Math.min(a.z, b.z, c.z), z2 = Math.max(a.z, b.z, c.z);
      for (const B of BOL) {
        if (mx < B.y + 0.045 || mn > B.y + TAVAN || x2 < B.x || x1 > B.x + B.nx * B.h || z2 < B.z || z1 > B.z + B.nz * B.h) continue; if (B.bahce && x1 > E.x1 - 0.3 && x2 < E.x2 + 0.3 && z1 > -1.5 && z2 < E.z2 + 0.3) continue; say[ad] = (say[ad] || 0) + 1;
        const L = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)), n = Math.min(900, Math.max(1, Math.ceil(L / (B.h * 0.55)))); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v, y = a.y * w + b.y * u + c.y * v; if (y - B.y > TAVAN) continue; nokta(B, a.x * w + b.x * u + c.x * v, y, a.z * w + b.z * u + c.z * v); }
      }
    };
    const mesh = (m, ad) => { const g = m.geometry, P = g.attributes.position, I = g.index; if (!P) return; const n = I ? I.count : P.count, don = M => { for (let i = 0; i < n; i += 3) { for (let k = 0; k < 3; k++) p[k].fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(M); ucgen(ad); } }; if (m.isInstancedMesh) { const M = new T.Matrix4(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); M.premultiply(m.matrixWorld); don(M); } } else don(m.matrixWorld); };
    const atlanan = {}, gez = (m, ust) => { const u = m.userData || {}; if (m.isMesh && !m.isSkinnedMesh) { const ad = m.name || AD.get(m.material) || m.material?.name || (m.material?.type || '?'); if (YUMUSAK.test(ad) || o.atla?.test(ad)) atlanan[ad] = (atlanan[ad] || 0) + 1; else if (!(ust?.U?.includes(m))) mesh(m, ad); } for (const c of m.children) gez(c, u); };
    Sahne.scene.updateMatrixWorld(true); kok.forEach(k => gez(k, null)); return { BOL, say, atlanan };
  };
  // hücre: tepe (cm, 127: gövdeden yüksek) | altındaki boşluk (5 cm'lik adım) << 7
  const hucre = (B, k) => { const u = B.ust[k], al = B.alcak[k]; if (!u) return Math.min(25, Math.round(al * 100)); const t = u > TAVAN - 0.06 ? 127 : Math.min(126, Math.round(u * 100)), a = al > 0.10 ? 0 : B.alt[k] >= 0.50 ? Math.floor(B.alt[k] / 0.05) : 0; return t | a << 7; };

  // ---- Elle düzeltmeler: kuralları ayrı olan yerler (merdiven, çit, lastik), yumuşak yığınlar, çalılar ----
  function duzelt(B, V) {
    const D = Dunya, h = B.h, gez = (x1, z1, x2, z2, f) => { const i1 = Math.max(0, Math.floor((x1 - B.x) / h)), i2 = Math.min(B.nx - 1, Math.floor((x2 - B.x) / h)), j1 = Math.max(0, Math.floor((z1 - B.z) / h)), j2 = Math.min(B.nz - 1, Math.floor((z2 - B.z) / h)); for (let j = j1; j <= j2; j++) for (let i = i1; i <= i2; i++) { const k = j * B.nx + i; V[k] = f(V[k], B.x + (i + 0.5) * h, B.z + (j + 0.5) * h); } }, sil = (x1, z1, x2, z2) => gez(x1, z1, x2, z2, () => 0);
    D.MERDIVENLER.forEach(m => { if (m.katAlt === B.kat || m.katUst === B.kat) sil(m.x1 - 0.02, m.z1 - 0.02, m.x2 + 0.02, m.z2 + 0.02); });
    // yüksekliği olmayan kutular (duvar, ahır…) zaten bütünüyle katı: içleri boş bırakılır, dosya küçülür
    D.KUTULAR[B.kat].forEach(q => { if (q.h !== undefined || q.tur === 'delik') return; if (q.tur === 'cit') { sil(q.x1 - 0.12, q.z1 - 0.12, q.x2 + 0.12, q.z2 + 0.12); return; } sil(q.x1 + h, q.z1 + h, q.x2 - h, q.z2 - h); });
    if (B.kat === 0) {
      const L = D.LASTIK; gez(L.x - 1.4, L.z - 1.4, L.x + 1.4, L.z + 1.4, (v, x, z) => (Math.hypot(x - L.x, z - L.z) < L.r + 0.14 ? 0 : v));
      // pencere boşluğu: altta 45 cm'lik eşik, üstü açık (kalkık kanadı dunya.js bilir)
      D.ACIKLIKLAR.forEach(a => { if (a.tur !== 'pencere') return; const yat = a.x2 - a.x1 > a.z2 - a.z1, p = yat ? 0 : 0.44 - 0.2, q = yat ? 0.44 - 0.2 : 0; gez(a.x1 - p, a.z1 - q, a.x2 + p, a.z2 + q, v => ((v & 127) > 45 || v >> 7 ? 45 : v)); });
      if (B.bahce) {      // üstünden yürünen tümsekler: yuvanın samanı (dallarının arası doldurulup yumuşatılır) ve cevizin kökü
        for (const q of D.TUMSEKLER) yumusat(B, V, q.x1, q.z1, q.x2, q.z2, q.r ? 36 : 126, q.r ? 2 : 1, !!q.r, q.r ? (x, z) => Math.hypot(x - (q.x1 + q.x2) / 2, z - (q.z1 + q.z2) / 2) < q.r : () => true);
        for (const [x, z, r, t] of Bahce.GOBEKLER) gez(x - r - h, z - r - h, x + r + h, z + r + h, (v, a, b) => (Math.hypot(a - x, b - z) < Math.max(r, h * 0.75) ? Math.max(v & 127, t) : v));
      }
      for (const [x, z, r] of Bahce.CALILAR) gez(x - r, z - r, x + r, z + r, (v, a, b) => (Math.hypot(a - x, b - z) < r ? 127 : v));
    }
    if (B.kat === 2) gez(10.5, 18.2, 11.9, 19.6, v => v & 127);      // çanak antenin eğik çanağının altından geçilmez
    // kapalı şeylerin içine (balya, fıçı, dolap) dışarıdan ulaşılamaz: altları boş sayılmaz
    { const nx = B.nx, N = nx * B.nz, gor = new Uint8Array(N), S = []; for (let k = 0; k < N; k++) if ((V[k] & 127) <= 25) { gor[k] = 1; S.push(k); } while (S.length) { const k = S.pop(), i = k % nx; for (const q of [i ? k - 1 : -1, i < nx - 1 ? k + 1 : -1, k - nx, k + nx]) if (q >= 0 && q < N && !gor[q] && V[q] >> 7 >= 10) { gor[q] = 1; S.push(q); } } for (let k = 0; k < N; k++) if (!gor[k]) V[k] &= 127; }
    return V;
  }
  function yumusat(B, V, x1, z1, x2, z2, enc, yr, doldur, icinde) {
    const h = B.h, i1 = Math.floor((x1 - B.x) / h), i2 = Math.floor((x2 - B.x) / h), j1 = Math.floor((z1 - B.z) / h), j2 = Math.floor((z2 - B.z) / h), n = i2 - i1 + 1, m = j2 - j1 + 1; let A = new Float32Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = (j + j1) * B.nx + i + i1; A[j * n + i] = Math.min(enc, Math.round((B.ust[k] || B.alcak[k]) * 100)); }
    const suz = (F, r, f) => { const C = new Float32Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let s = 0, k = 0, en = 0; for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) { if (p * p + q * q > r * r + 0.5) continue; const a = i + p, b = j + q, v = a < 0 || b < 0 || a >= n || b >= m ? 0 : F[b * n + a]; s += v; k++; if (v > en) en = v; } C[j * n + i] = f(s / k, en); } return C; };
    if (doldur) A = suz(A, 1, (o, en) => en * 0.6 + o * 0.4); A = suz(A, yr, o => o); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = x1 + (i + 0.5) * h, z = z1 + (j + 0.5) * h; if (icinde(x, z)) V[(j + j1) * B.nx + i + i1] = Math.min(enc, Math.round(A[j * n + i])); }
  }

  window.katiPisir = async (o = {}) => {
    const R = katiTopla(o), cik = []; for (const B of R.BOL) { const N = B.nx * B.nz, V = new Uint16Array(N); for (let k = 0; k < N; k++) V[k] = hucre(B, k); if (!o.ham) duzelt(B, V); B.V = V; const S = []; let i = 0; while (i < N) { let j = i + 1; while (j < N && V[j] === V[i]) j++; let n = j - i; while (n >= 128) { S.push(n & 127 | 128); n >>= 7; } S.push(n); S.push(V[i] & 255, V[i] >> 8); i = j; } let m = ''; for (let k = 0; k < S.length; k += 8000) m += String.fromCharCode(...S.slice(k, k + 8000)); cik.push({ x: B.x, z: B.z, nx: B.nx, nz: B.nz, h: B.h, kat: B.kat, v: btoa(m) }); }
    const js = '// Katı eşya haritası: araclar/kati-pisir.js üretir, elle değiştirilmez. dunya.js okur.\nconst KatiVeri = ' + JSON.stringify(cik) + ';\nif (typeof module !== \'undefined\') module.exports = KatiVeri;\n'; await fetch('http://127.0.0.1:8873/' + (o.ad || 'kati-veri.txt'), { method: 'POST', body: js, mode: 'no-cors' }); window.__kati = R; return { boy: js.length, say: R.say, atlanan: R.atlanan };
  };
  // haritanın resmi: gri = alçak (basılır), sarı = üstüne çıkılır, kırmızı = yüksek, mavi = altından geçilir
  window.katiResim = async (ad, no, [x1, z1, x2, z2], olcek = 3) => { const B = __kati.BOL[no], i1 = Math.max(0, Math.floor((x1 - B.x) / B.h)), j1 = Math.max(0, Math.floor((z1 - B.z) / B.h)), i2 = Math.min(B.nx, Math.ceil((x2 - B.x) / B.h)), j2 = Math.min(B.nz, Math.ceil((z2 - B.z) / B.h)), K = document.createElement('canvas'), w = i2 - i1, h = j2 - j1; K.width = w; K.height = h; const c = K.getContext('2d'), I = c.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = B.V[(j + j1) * B.nx + i + i1], t = v & 127, a = v >> 7, k = (j * w + i) * 4; let r = 18, g = 20, b = 24; if (a) { r = 40; g = 90 + t; b = 235; } else if (t === 127) { r = 215; g = 60; b = 50; } else if (t > 25) { r = 250; g = 215 - t; b = 60; } else if (t) { r = g = b = 90 + t * 5; } I.data[k] = r; I.data[k + 1] = g; I.data[k + 2] = b; I.data[k + 3] = 255; } c.putImageData(I, 0, 0); const Q = document.createElement('canvas'); Q.width = w * olcek; Q.height = h * olcek; const q = Q.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(K, 0, 0, Q.width, Q.height); q.font = '11px sans-serif'; q.fillStyle = 'rgba(160,255,190,.9)'; const px = x => ((x - B.x) / B.h - i1) * olcek, pz = z => ((z - B.z) / B.h - j1) * olcek, bir = (x2 - x1) > 24 ? 5 : (x2 - x1) > 8 ? 2 : 1; for (let x = Math.ceil(x1 / bir) * bir; x <= x2; x += bir) { q.fillText(x, px(x) + 2, 10); q.fillRect(px(x), 0, 1, 6); } for (let z = Math.ceil(z1 / bir) * bir; z <= z2; z += bir) { q.fillText(z, 2, pz(z) + 4); q.fillRect(0, pz(z), 6, 1); } const bl = await new Promise(r => Q.toBlob(r, 'image/png')); await fetch('http://127.0.0.1:8873/' + ad + '.png', { method: 'POST', body: bl, mode: 'no-cors' }); return [w, h]; };
})();
