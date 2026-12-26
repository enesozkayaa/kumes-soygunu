// =============================================================
// Kümes Soygunu - SALLANAN KUMAŞ: pencere ve cumba perdeleri, damdaki çamaşırlar.
// Her kumaş tepesinden asılı zincirlerden örülü bir ağdır; asılı zincirin gerçek denklemiyle sallanır
// (her halkayı, altında kalanların ağırlığı gerer: ω² ≈ g / boy). Sansar, çiftçi ya da köpek değince kumaşı önüne katıp iter;
// kumaşın boyu yetmeyince iki yanından sıyrılır, arkasından kapanır ve sönene kadar sallanır.
// Açık (tahtası sökülmüş) pencerenin perdesi esintiyle nefes alır. Uzaktaki ya da durulmuş kumaş hesaplanmaz.
// Kumaşları alet.js (perde) ve bahce.js (çamaşır) Alet.kumaslar listesine yazar.
// =============================================================

const Kumas = (() => {
  const T = THREE, D = Dunya, G = 9.81, { min, max, abs, hypot, sqrt, sin, cos, exp } = Math, kis = (v, a, b) => (v < a ? a : v > b ? b : v);
  // karakterin kumaşa değen yerleri: [ileri, yukarı, yarıçap]
  const BEDEN = {
    sansar: [[0.52, 0.29, 0.13], [0.30, 0.23, 0.19], [0.02, 0.23, 0.20], [-0.26, 0.22, 0.19], [-0.56, 0.24, 0.08]],
    kopek: [[0.62, 0.60, 0.16], [0.34, 0.44, 0.23], [-0.05, 0.44, 0.23], [-0.40, 0.42, 0.22]],
    ciftci: [[0.03, 0.20, 0.22], [0, 0.58, 0.25], [0, 1.0, 0.30], [0, 1.36, 0.29], [0.02, 1.66, 0.18], [0.42, 1.18, 0.12]],
  };
  const L = []; let saat = 0, uyanik = 0, ms = 0;

  function kur() {
    if (L.length || typeof Alet === 'undefined' || !Alet.kumaslar) return; const _v = new T.Vector3();
    for (const k of Alet.kumaslar) {
      const nx = max(3, Math.round(k.w / 0.11)), ny = max(5, Math.round(k.h / 0.15)), n = (nx + 1) * (ny + 1), c = { ...k, nx, ny, n, ters: k.M.clone().invert(), D: new Float32Array(n * 3), V: new Float32Array(n * 3), R: new Float32Array(n * 3), F: new Float32Array(n), parca: [], uyan: 0, sesT: 0, yirt: new Map(), faz: Math.random() * 9, en: 0 };
      // eksenler: X kumaş boyunca, Z kumaşa dik (dünyada yatay)
      const e = k.M.elements; c.ax = e[0]; c.az = e[2]; c.nx9 = e[8]; c.nz9 = e[10]; const bag = v => (k.bag === undefined ? 0 : exp(-(((v - k.bag) / 0.07) ** 2))), dar = v => (k.bag === undefined ? 1 : 1 - 0.56 * exp(-(((v - k.bag) / 0.17) ** 2))), kay = v => (k.bag === undefined ? 0 : (k.yan || 0) * k.w * 0.23 * exp(-(((v - k.bag) / 0.17) ** 2)));
      c.sv = (x, y) => { const v = kis(y / k.h, 0, 1); return [kis((x - kay(v)) / (k.w * dar(v)) + 0.5, 0, 1), v]; };
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const q = j * (nx + 1) + i, v = 1 - j / ny; _v.set((i / nx - 0.5) * k.w * dar(v) + kay(v), v * k.h, 0).applyMatrix4(k.M); c.R[q * 3] = _v.x; c.R[q * 3 + 1] = _v.y; c.R[q * 3 + 2] = _v.z; c.F[q] = bag(v); }
      c.x = e[12] + c.ax * kay(0.5); c.z = e[14] + c.az * kay(0.5); c.y1 = e[13]; c.y2 = e[13] + k.h; c.kat = c.y1 > 6.3 ? 2 : c.y1 > 3.1 ? 1 : 0; c.ac = c.kat || k.bag === undefined ? null : D.ACIKLIKLAR.find(a => a.tur === 'pencere' && hypot(a.cx - c.x, a.cz - c.z) < 1.6) || null; L.push(c);
    }
  }
  // çizilen ağların köşelerini kumaşlara dağıtır (kumaş ağları birleştirilmiş olarak gelir)
  function bagla(agac) {
    const _v = new T.Vector3(), ag = []; agac.forEach(k => k && k.traverse(o => { if (o.isMesh && /^(perde|perdeip|camasir)$/.test(o.name) && !o.userData.kumas) ag.push(o); }));
    for (const m of ag) {
      m.userData.kumas = 1; const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.index, n = P.count, kim = new Int16Array(n).fill(-1), S = new Float32Array(n * 2); m.updateMatrixWorld(true); P.setUsage(T.DynamicDrawUsage); N.setUsage(T.DynamicDrawUsage); g.boundingSphere?.radius && (g.boundingSphere.radius += 0.8);
      for (let i = 0; i < n; i++) { for (let q = 0; q < L.length; q++) { const c = L[q], x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (y < c.y1 - 0.12 || y > c.y2 + 0.12 || abs(x - c.R[0]) > 2.4 || abs(z - c.R[2]) > 2.4) continue; _v.set(x, y, z).applyMatrix4(c.ters); if (abs(_v.z) > 0.13 || abs(_v.x) > c.w * 0.78) continue; const [s, v] = c.sv(_v.x, _v.y); kim[i] = q; S[i * 2] = s; S[i * 2 + 1] = v; break; } }
      const B = new Map(), al = q => { let b = B.get(q); if (!b) { b = { m, v: [], s: [], t: [] }; B.set(q, b); } return b; }; for (let i = 0; i < n; i++) if (kim[i] >= 0) { const b = al(kim[i]); b.v.push(i); b.s.push(S[i * 2], S[i * 2 + 1]); } for (let i = 0; i < I.count; i += 3) { const q = kim[I.getX(i)]; if (q >= 0) al(q).t.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); }
      for (const [q, b] of B) { let i0 = 1e9, i1 = 0; for (const i of b.v) { if (i < i0) i0 = i; if (i > i1) i1 = i; } b.bas = i0 * 3; b.boy = (i1 - i0 + 1) * 3; b.v = Int32Array.from(b.v); b.s = Float32Array.from(b.s); b.t = Int32Array.from(b.t); b.p0 = new Float32Array(b.v.length * 3); b.n0 = new Float32Array(b.v.length * 3); for (let i = 0; i < b.v.length; i++) for (let j = 0; j < 3; j++) { b.p0[i * 3 + j] = P.array[b.v[i] * 3 + j]; b.n0[i * 3 + j] = N.array[b.v[i] * 3 + j]; } L[q].parca.push(b); }
    }
  }

  // ---- bir kumaşın hesabı ----
  function carp(c, K, dt) {      // karakterlerin kumaşı itmesi
    const { nx, ny, D: d, V, R } = c; let deg = 0;
    for (let ki = 0; ki < K.length; ki++) {
      const k = K[ki], ux = k.x - c.x, uz = k.z - c.z, yan = ux * c.ax + uz * c.az, dik = ux * c.nx9 + uz * c.nz9, an = k.no ?? ki; if (abs(yan) > c.w / 2 + 1.1 || abs(dik) > 1.5 || k.y > c.y2 || k.y + 1.9 < c.y1) { c.yirt.delete(an); continue; }
      const o = k.ol || 1, s = sin(k.yon), q = cos(k.yon), BD = BEDEN[k.tur] || BEDEN.sansar; let yr = c.yirt.get(an) || 0; if (yr && abs(dik) > 0.75) { c.yirt.delete(an); yr = 0; }
      for (const [ile, yk, yc] of BD) {
        const mx = k.x + s * ile * o, my = k.y + yk * o, mz = k.z + q * ile * o, r = yc * o + 0.035; if (my - r > c.y2 || my + r < c.y1) continue;
        for (let j = 1; j <= ny; j++) for (let i = 0; i <= nx; i++) {
          const a = (j * (nx + 1) + i) * 3, dy = R[a + 1] + d[a + 1] - my; if (dy > r || dy < -r) continue; const rh2 = r * r - dy * dy, dx = R[a] + d[a] - mx, dz = R[a + 2] + d[a + 2] - mz, h2 = dx * dx + dz * dz; if (h2 >= rh2) continue; const rh = sqrt(rh2); deg = max(deg, 0.2 + hypot(k.vx, k.vz));
          let px, pz; if (yr) { const t = dx * c.ax + dz * c.az, u = dx * c.nx9 + dz * c.nz9, it = (t < 0 ? -1 : 1) * sqrt(max(0, rh2 - u * u)) - t; px = c.ax * it; pz = c.az * it; } else if (h2 > 1e-6) { const h = sqrt(h2), it = (rh - h) / h; px = dx * it; pz = dz * it; } else { const y = dik < 0 ? 1 : -1; px = c.nx9 * y * rh; pz = c.nz9 * y * rh; }
          d[a] += px; d[a + 2] += pz; const l = hypot(px, pz); if (l > 1e-5) { const ex = px / l, ez = pz / l, vn = V[a] * ex + V[a + 2] * ez, hd = yr ? 1.2 : max(0, k.vx * ex + k.vz * ez); if (vn < hd) { V[a] += ex * (hd - vn); V[a + 2] += ez * (hd - vn); } }
          if (!yr) { const u = d[a] * c.nx9 + d[a + 2] * c.nz9, asi = j / ny * c.h; if (abs(u) > min(0.62, asi * 0.62) || c.arka !== undefined && u < -c.arka - 0.05) { yr = 1; c.yirt.set(an, 1); } }
        }
      }
      // yanından hızla geçenin rüzgârı
      const hz = hypot(k.vx, k.vz); if (hz > 1.5 && abs(dik) < 0.9) { const e = 0.9 * hz * dt * exp(-dik * dik * 3.2) * (abs(yan) < c.w ? 1 : 0.3); for (let j = 2; j <= ny; j++) { if (abs(R[(j * (nx + 1)) * 3 + 1] - k.y - 0.5) > 0.9) continue; for (let i = 0; i <= nx; i++) { const a = (j * (nx + 1) + i) * 3; V[a] += k.vx / hz * e; V[a + 2] += k.vz / hz * e; } } deg = max(deg, 0.01); }
    } return deg;
  }
  function adim(c, h, ruz) {
    const { nx, ny, D: d, V, F } = c, w = nx + 1, dl = c.h / ny, k = G / dl, kx = 95, sn = exp(-2.1 * h); let en = 0;
    for (let j = 1; j <= ny; j++) { const alt = ny - j, ka = k * (alt + 1), kb = k * alt, rz = ruz * (j / ny);
      for (let i = 0; i <= nx; i++) { const a = (j * w + i) * 3, u = a - w * 3, b = a + w * 3, sol = i ? a - 3 : -1, sag = i < nx ? a + 3 : -1, bg = 260 * F[j * w + i];
        for (let e = 0; e < 3; e += 2) { const p = d[a + e]; let g = ka * (d[u + e] - p) - bg * p; if (alt) g += kb * (d[b + e] - p); if (sol >= 0) g += kx * (d[sol + e] - p); if (sag >= 0) g += kx * (d[sag + e] - p); if (rz) g += rz * (e ? c.nz9 : c.nx9) * (0.75 + 0.5 * sin(i * 1.1 + c.faz)); V[a + e] = (V[a + e] + g * h) * sn; } } }
    for (let j = 1; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const a = (j * w + i) * 3, u = a - w * 3; d[a] += V[a] * h; d[a + 2] += V[a + 2] * h;
      if (c.arka !== undefined) { const t = d[a] * c.nx9 + d[a + 2] * c.nz9; if (t < -c.arka) { const it = -c.arka - t; d[a] += c.nx9 * it; d[a + 2] += c.nz9 * it; const vn = V[a] * c.nx9 + V[a + 2] * c.nz9; if (vn < 0) { V[a] -= c.nx9 * vn * 1.2; V[a + 2] -= c.nz9 * vn * 1.2; } } }
      // kumaş uzamaz: yana açılan parça yukarı çekilir
      let ex = d[a] - d[u], ez = d[a + 2] - d[u + 2]; const l = hypot(ex, ez), enc = dl * 0.94; if (l > enc) { const f = enc / l; d[a] = d[u] + ex * f; d[a + 2] = d[u + 2] + ez * f; V[a] *= 0.6; V[a + 2] *= 0.6; } const y = min(l, enc); d[a + 1] = d[u + 1] + dl - sqrt(dl * dl - y * y); en = max(en, abs(d[a]) + abs(d[a + 2]), (abs(V[a]) + abs(V[a + 2])) * 0.12);
    } return en;
  }
  // ekran kartına bütün ağ değil, yalnız bu kumaşın köşeleri gönderilir
  const yolla = (b, A) => { if (A.addUpdateRange && !A.updateRanges.some(r => r.start === b.bas)) A.addUpdateRange(b.bas, b.boy); A.needsUpdate = true; };
  function yaz(c) {
    const { nx, ny, D: d } = c, w = nx + 1;
    for (const b of c.parca) {
      const P = b.m.geometry.attributes.position, N = b.m.geometry.attributes.normal, p = P.array, q = N.array, n = b.v.length;
      for (let i = 0; i < n; i++) { const s = b.s[i * 2] * nx, t = (1 - b.s[i * 2 + 1]) * ny, i0 = min(nx - 1, s | 0), j0 = min(ny - 1, t | 0), fs = s - i0, ft = t - j0, a = (j0 * w + i0) * 3, e = a + w * 3, v = b.v[i] * 3; for (let j = 0; j < 3; j++) p[v + j] = b.p0[i * 3 + j] + (d[a + j] * (1 - fs) + d[a + 3 + j] * fs) * (1 - ft) + (d[e + j] * (1 - fs) + d[e + 3 + j] * fs) * ft; q[v] = q[v + 1] = q[v + 2] = 0; }
      const t = b.t; for (let i = 0; i < t.length; i += 3) { const A = t[i] * 3, B = t[i + 1] * 3, C = t[i + 2] * 3, x1 = p[B] - p[A], y1 = p[B + 1] - p[A + 1], z1 = p[B + 2] - p[A + 2], x2 = p[C] - p[A], y2 = p[C + 1] - p[A + 1], z2 = p[C + 2] - p[A + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; q[A] += x; q[A + 1] += y; q[A + 2] += z; q[B] += x; q[B + 1] += y; q[B + 2] += z; q[C] += x; q[C + 1] += y; q[C + 2] += z; }
      for (let i = 0; i < n; i++) { const v = b.v[i] * 3, l = hypot(q[v], q[v + 1], q[v + 2]) || 1; q[v] /= l; q[v + 1] /= l; q[v + 2] /= l; } yolla(b, P); yolla(b, N);
    }
  }
  function durul(c) { c.D.fill(0); c.V.fill(0); c.uyan = 0; for (const b of c.parca) { const g = b.m.geometry, p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < b.v.length; i++) for (let j = 0; j < 3; j++) { p.array[b.v[i] * 3 + j] = b.p0[i * 3 + j]; q.array[b.v[i] * 3 + j] = b.n0[i * 3 + j]; } yolla(b, p); yolla(b, q); } }

  // kisiler: fizik ile aynı liste · kp: kameranın yeri · tahta: açıklıkların tahtaları · oda(c): bu kumaşın odası yakından mı çiziliyor
  function guncelle(dt, kisiler, kp, tahta) {
    if (!L.length) return; const t0 = performance.now(); dt = min(dt, 0.05); saat += dt; uyanik = 0;
    for (const c of L) {
      if (!c.parca.length) continue; const uz = hypot(kp.x - c.x, kp.z - c.z) + abs(kp.y - (c.y1 + c.y2) / 2) * 0.5; if (uz > 26) { if (c.uyan) durul(c); continue; }
      let yakin = false; for (const k of kisiler) if (abs(k.x - c.x) < 2.2 && abs(k.z - c.z) < 2.2 && k.y < c.y2 && k.y + 1.9 > c.y1) { yakin = true; break; }
      const esen = c.ac && uz < 9 && !(tahta && tahta[c.ac.id]), ruz = esen ? 0.42 * (0.55 + 0.45 * sin(saat * 0.9 + c.faz)) * (0.7 + 0.5 * sin(saat * 2.3 + c.faz * 2)) : 0; if (!yakin && !c.uyan && !esen) continue;
      const n = dt > 0.022 ? 3 : 2, h = dt / n; let en = 0, deg = 0; for (let i = 0; i < n; i++) { if (yakin) deg = max(deg, carp(c, kisiler, h)); en = adim(c, h, ruz); } if (deg > 0.15 && saat - c.sesT > 0.55) { c.sesT = saat; if (typeof Ses !== 'undefined' && Ses.yer) Ses.yer('kumas', c.x, c.y1 + 0.5, c.z, min(0.6, 0.12 + deg * 0.07)); }
      if (en < 0.0025 && !esen && !deg) { if (c.uyan) durul(c); continue; } c.uyan = 1; uyanik++; yaz(c);
    } ms += (performance.now() - t0 - ms) * 0.05;
  }
  function temizle() { for (const c of L) if (c.uyan) durul(c); }
  return { kur, bagla, guncelle, temizle, get liste() { return L; }, get olcum() { return { uyanik, ms: +ms.toFixed(3), sayi: L.length }; } };
})();
if (typeof module !== 'undefined') module.exports = Kumas;
