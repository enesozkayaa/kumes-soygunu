// =============================================================
// Kümes Soygunu - FİZİK
// Yuvarlanan kabak, devrilen kova, kırılan saksı, pencereden sökülüp savrulan tahta: gerçek katı cisim hesabı
// (yerçekimi 9,81 m/s², sekme, sürtünme, dönme, uyuma). Evin duvarları, döşemeleri, merdiven basamakları ve eşyaları katıdır;
// sansarlar, çiftçi ve köpek geçerken eşyaları iter, tüfek ve havai fişek savurur.
// Saçmanın nereye, hangi malzemeye çarptığını da burası söyler: Fizik.isin(...).
// Yalnız GÖRÜNTÜ içindir: oyunun kuralları dunya.js ve motor.js'tedir (her oyuncu eşyaları kendi ekranında oynatır).
// =============================================================

const Fizik = (() => {
  const D = Dunya, KY = D.KAT_Y, E = D.EV, G = 9.81, H = 1 / 150, EN_COK = 220, kis = (v, a, b) => (v < a ? a : v > b ? b : v);
  let kuruldu = false, tahta = [], kafesAcik = false;
  const mer = t => D.MERDIVENLER.find(m => m.tur === t), MI = mer('ic'), MK = mer('kapak'), MD = mer('dis'), KAPAK = D.ACIKLIKLAR.find(a => a.tur === 'kapak')?.id ?? -1, BAS = { ic: 18, kapak: 15, dis: 22, agac: 16 };

  // ================= 1) Dünyanın katı şekilleri =================
  // k 0: kutu x1..x2, y1..y2, z1..z2 · k 1: dik silindir x, z, r, y1..y2 · k 2: küre (yalnız ışın: yapraklar)
  // tur: yüzeyin cinsi · isin: yalnız saçmaya katı · cisim: yalnız eşyalara katı · ac: bu açıklık kapalıyken katı
  const S = [], HUC = 4, YARI = 56, N = 28, izgara = [];
  function sekil(s) {
    s.ince = s.k === 1 ? s.r < 0.26 : s.k === 0 && s.tip !== undefined && Math.min(s.x2 - s.x1, s.z2 - s.z1) < 0.32; if (s.k === 0) { s.x = (s.x1 + s.x2) / 2; s.z = (s.z1 + s.z2) / 2; } else { s.x1 = s.x - s.r; s.x2 = s.x + s.r; s.z1 = s.z - s.r; s.z2 = s.z + s.r; } S.push(s);
    if (!s.isin) { const P = 0.7, h = v => kis(Math.floor((v + YARI) / HUC), 0, N - 1); for (let j = h(s.z1 - P); j <= h(s.z2 + P); j++) for (let i = h(s.x1 - P); i <= h(s.x2 + P); i++) izgara[j * N + i].push(s); }
    return s;
  }
  const kutu = (x1, z1, x2, z2, y1, y2, tur, ek) => sekil({ k: 0, x1, z1, x2, z2, y1, y2, tur, ...ek }), sil = (x, z, r, y1, y2, tur, ek) => sekil({ k: 1, x, z, r, y1, y2, tur, ...ek });
  const CINS = { kanepe: 'kumas', koltuk: 'kumas', sedir: 'kumas', yatak: 'kumas', yatakT: 'kumas', puf: 'kumas', cuval: 'kumas', yukluk: 'kumas', paravan: 'kumas', kuzine: 'metal', soba: 'metal', buzdolabi: 'metal', camasirMak: 'metal', varil: 'metal', bisiklet: 'metal', gunesIsi: 'metal', firin: 'metal', somine: 'tas', saksi: 'kil', kup: 'kil', balya: 'saman', sepetC: 'saman', yunSepet: 'saman', odunSepet: 'saman', oyuncakS: 'saman' };
  // delikli döşeme: çevresinden dört parça
  function doseme(y1, y2, d, tur) { kutu(E.x1, E.z1, E.x2, d.z1, y1, y2, tur); kutu(E.x1, d.z2, E.x2, E.z2, y1, y2, tur); kutu(E.x1, d.z1, d.x1, d.z2, y1, y2, tur); kutu(d.x2, d.z1, E.x2, d.z2, y1, y2, tur); }
  function kur() {
    if (kuruldu) return; kuruldu = true; for (let i = 0; i < N * N; i++) izgara.push([]); const O = D.OLCU;
    doseme(KY[1] - 0.14, KY[1] - 0.002, MI, 'tahta'); doseme(KY[2] - 0.2, KY[2] - 0.002, MK, 'tas'); kutu(D.CUMBA.x1, D.CUMBA.z, D.CUMBA.x2, 0, KY[1] - 0.16, KY[1] - 0.002, 'tahta');
    D.KUTULAR.forEach((L, kat) => L.forEach(q => {
      const y0 = KY[kat], u = (a, b, tur, ek) => kutu(q.x1, q.z1, q.x2, q.z2, y0 + a, y0 + b, tur, ek), dis = q.x2 < E.x1 + 0.3 || q.x1 > E.x2 - 0.3 || q.z2 < E.z1 + 0.3 || q.z1 > E.z2 - 0.3;
      switch (q.tur) {
        case 'duvar': u(0, 3.2, kat === 0 ? (dis ? 'tas' : 'siva') : q.z1 < -0.25 ? 'tahta' : 'siva', { dis, kat }); break;
        case 'esya': case 'esyaY': u(0, q.h, CINS[q.tip] || 'tahta', { tip: q.tip }); break;
        case 'merd': u(0, 1.0, 'tahta', { cisim: 1 }); break;
        case 'kafes': u(0, 2.4, 'metal', { cisim: 1 }); break; case 'kafesKapi': u(0, 2.3, 'metal', { cisim: 1, kafes: 1 }); break;
        case 'parapet': u(0, 0.5, 'siva'); break; case 'ahir': u(0, 4.6, 'tahta'); break; case 'traktor': u(0, 1.7, 'metal'); break; case 'kutuk': u(0, 1.7, 'agac'); break;
        case 'cit': u(0, 1.18, 'tahta'); break; case 'tas': u(0, D.TAS_DUVAR.boy, 'tas'); break; case 'delik': u(D.TAS_DUVAR.delikBoy, D.TAS_DUVAR.boy, 'tas'); break; case 'sinir': u(0, 3, 'yaprak', { cisim: 1 }); break;
        default: u(0, q.h || 1, q.tur === 'kovan' || q.tur === 'odun' || q.tur === 'kulube' || q.tur === 'bank' || q.tur === 'kagni' ? 'tahta' : 'tas');
      }
    }));
    D.DAIRELER.forEach((L, kat) => L.forEach(q => {
      const y0 = KY[kat], u = (r, a, b, tur, ek) => sil(q.x, q.z, r, y0 + a, y0 + b, tur, ek);
      switch (q.tur) {
        case 'direk': u(q.r, 0, kat === 2 ? 2 : 3.2, 'tahta'); break; case 'baca': u(q.r, 0, q.h || 1.8, 'siva'); break; case 'kuyu': u(q.r, 0, 0.92, 'tas'); break; case 'saman': u(q.r, 0, q.h || 0.95, 'saman'); break;
        case 'agac': case 'ceviz': u(q.r * 0.9, 0, 3.4, 'agac'); sekil({ k: 2, x: q.x, z: q.z, r: 2.6, y: 5.6, y1: 3, y2: 8.2, tur: 'yaprak', isin: 1 }); break;
        default: u(q.r, 0, q.h || 0.9, CINS[q.tip] || 'tahta', { tip: q.tip });
      }
    }));
    // pencere altı, pencere ve kapı üstü; tahtayla kapatılmışken aradaki boşluk da katıdır
    D.ACIKLIKLAR.forEach(a => { if (a.tur === 'kapak') { kutu(a.x1, a.z1, a.x2, a.z2, KY[2] - 0.06, KY[2], 'tahta', { ac: a.id }); return; } const p = a.tur === 'pencere', alt = p ? O.pen.y1 : 0, ust = p ? O.pen.y2 : O.kapi; if (p) kutu(a.x1, a.z1, a.x2, a.z2, 0, alt, 'tas'); kutu(a.x1, a.z1, a.x2, a.z2, ust, 3.2, 'tas'); kutu(a.x1, a.z1, a.x2, a.z2, alt, ust, 'tahta', { ac: a.id }); });
    D.GECIT.forEach(([ek, s, a, b, kat]) => { const y = KY[kat]; ek === 'x' ? kutu(s - 0.15, a, s + 0.15, b, y + 2.45, y + 3.2, 'siva') : kutu(a, s - 0.15, b, s + 0.15, y + 2.45, y + 3.2, 'siva'); });
    sil(D.LASTIK.x, D.LASTIK.z, D.LASTIK.r, 0, 0.9, 'lastik'); [-2.6, 2.6].forEach(x => sil(x, -1.75, 0.09, 0, 3.1, 'tahta', { cisim: 1 }));
  }

  // ================= 2) Zemin: cinsi ve yüksekliği =================
  const icinde = (m, x, z) => x > m.x1 && x < m.x2 && z > m.z1 && z < m.z2, evde = (x, z) => x > E.x1 && x < E.x2 && z > E.z1 && z < E.z2;
  // merdivenin o noktasındaki basamağın üstü (eşyalar basamaklardan zıplaya zıplaya düşer)
  function basamakY(m, x, z) { const n = BAS[m.tur], t = kis(((m.eks === 'z' ? z : x) - m.alt) / (m.ust - m.alt), 0, 1), a = KY[m.katAlt], b = KY[m.katUst]; return t <= 0 ? a : a + Math.min(n, Math.floor(t * n) + 1) * (b - a) / n; }
  // (x, z) noktasında, y yüksekliğindeki bir şeyin altındaki yer
  function yerY(x, z, y) {
    if (evde(x, z)) {
      if (y > KY[2] - 0.10) return icinde(MK, x, z) && !tahta[KAPAK] ? basamakY(MK, x, z) : KY[2];
      if (y > KY[1] - 0.10) { if (icinde(MI, x, z)) return basamakY(MI, x, z); if (icinde(MK, x, z)) { const h = basamakY(MK, x, z); if (y > h - 0.4) return h; } return KY[1] + 0.008; }
      if (icinde(MI, x, z)) { const h = basamakY(MI, x, z); if (y > h - 0.45) return h; } return 0.008;
    }
    if (icinde(MD, x, z)) { const h = basamakY(MD, x, z); if (y > h - 0.45) return h; }
    if (z > D.CUMBA.z && z <= 0 && x > D.CUMBA.x1 && x < D.CUMBA.x2 && y > KY[1] - 0.10) return KY[1] + 0.008; return D.tumsek(x, z);
  }
  // 'cim' | 'toprak' | 'tahta' | 'tas' | 'saman'  (ayak sesi, toz ve iz bunu kullanır)
  function zeminTur(x, z, y = 0) {
    if (evde(x, z)) { if (y > KY[2] - 0.3) return 'tas'; if (y > KY[1] - 0.3) return 'tahta'; return Math.abs(x) < 4 ? 'tas' : x > 4 ? (z < 10 ? 'tas' : 'saman') : 'tahta'; }
    if (icinde(MD, x, z) && y > 0.1) return 'tas'; if (Math.abs(x) < 3.2 && z < 0 && z > -2.4) return 'tas'; const h = typeof Bahce !== 'undefined' && Bahce.yolUz ? Bahce.yolUz(x, z) : 9; return h < 0.4 ? 'toprak' : 'cim';
  }

  // ================= 3) Işın: neye, nerede çarptı? =================
  // (o noktası, birim yön d, en uzak) → tek, paylaşılan nesne { t, x,y,z, nx,ny,nz, tur, sekil } · kam: omuz kamerası için (direk, dal, sehpa ayağı gibi incelere ve yapraklara takılmaz)
  const V = { t: 0, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, tur: '', sekil: null };
  const DOLU = [{ m: MI, s: { tur: 'tahta', kat: 0 } }, { m: MD, s: { tur: 'tas', kat: 0 } }];
  // L: yalnız bu şekillere bak (kamera her karede onlarca ışın atar: önce Fizik.yakin ile çevresindekiler seçilir)
  function isin(ox, oy, oz, dx, dy, dz, en = 60, kam = false, L = S) {
    kur(); let t0 = en, s0 = null, nx = 0, ny = 1, nz = 0;
    for (let i = 0; i < L.length; i++) {
      const s = L[i]; if (s.cisim || s.ac !== undefined && !tahta[s.ac] || kam && (s.ince || s.isin)) continue;
      if (s.k === 0) {
        let a = 0, b = t0, ek = -1, yn = 0;
        if (Math.abs(dx) < 1e-9) { if (ox < s.x1 || ox > s.x2) continue; } else { const i1 = 1 / dx, m = ((dx > 0 ? s.x1 : s.x2) - ox) * i1, n = ((dx > 0 ? s.x2 : s.x1) - ox) * i1; if (m > a) { a = m; ek = 0; yn = dx > 0 ? -1 : 1; } if (n < b) b = n; if (a > b) continue; }
        if (Math.abs(dy) < 1e-9) { if (oy < s.y1 || oy > s.y2) continue; } else { const i1 = 1 / dy, m = ((dy > 0 ? s.y1 : s.y2) - oy) * i1, n = ((dy > 0 ? s.y2 : s.y1) - oy) * i1; if (m > a) { a = m; ek = 1; yn = dy > 0 ? -1 : 1; } if (n < b) b = n; if (a > b) continue; }
        if (Math.abs(dz) < 1e-9) { if (oz < s.z1 || oz > s.z2) continue; } else { const i1 = 1 / dz, m = ((dz > 0 ? s.z1 : s.z2) - oz) * i1, n = ((dz > 0 ? s.z2 : s.z1) - oz) * i1; if (m > a) { a = m; ek = 2; yn = dz > 0 ? -1 : 1; } if (n < b) b = n; if (a > b) continue; }
        if (ek < 0 || a >= t0) continue; t0 = a; s0 = s; nx = ek === 0 ? yn : 0; ny = ek === 1 ? yn : 0; nz = ek === 2 ? yn : 0;
      } else if (s.k === 1) {
        const px = ox - s.x, pz = oz - s.z, A = dx * dx + dz * dz, B = px * dx + pz * dz, C = px * px + pz * pz - s.r * s.r;
        if (A > 1e-9) { const q = B * B - A * C; if (q < 0) continue; const t = (-B - Math.sqrt(q)) / A, y = oy + dy * t; if (t > 0 && t < t0 && y >= s.y1 && y <= s.y2) { t0 = t; s0 = s; nx = (px + dx * t) / s.r; nz = (pz + dz * t) / s.r; ny = 0; continue; } }
        if (dy < -1e-6) { const t = (s.y2 - oy) / dy, hx = px + dx * t, hz = pz + dz * t; if (t > 0 && t < t0 && hx * hx + hz * hz < s.r * s.r) { t0 = t; s0 = s; nx = nz = 0; ny = 1; } }
      } else { const px = ox - s.x, py = oy - s.y, pz = oz - s.z, B = px * dx + py * dy + pz * dz, C = px * px + py * py + pz * pz - s.r * s.r, q = B * B - C; if (q < 0 || C < 0) continue; const t = -B - Math.sqrt(q); if (t > 0 && t < t0) { t0 = t; s0 = s; nx = (px + dx * t) / s.r; ny = (py + dy * t) / s.r; nz = (pz + dz * t) / s.r; } }
    }
    // içi dolu merdivenler (omuz kamerası basamakların içine girmesin, saçma basamakta kalsın)
    for (const M of DOLU) { const m = M.m; let a = 0, b = t0, ek = 1; if (Math.abs(dx) < 1e-9) { if (ox < m.x1 || ox > m.x2) continue; } else { const p = ((dx > 0 ? m.x1 : m.x2) - ox) / dx, q = ((dx > 0 ? m.x2 : m.x1) - ox) / dx; if (p > a) { a = p; ek = 0; } if (q < b) b = q; } if (Math.abs(dz) < 1e-9) { if (oz < m.z1 || oz > m.z2) continue; } else { const p = ((dz > 0 ? m.z1 : m.z2) - oz) / dz, q = ((dz > 0 ? m.z2 : m.z1) - oz) / dz; if (p > a) { a = p; ek = 2; } if (q < b) b = q; } if (a >= b) continue;
      const alt = KY[m.katAlt], ic = t => { const y = oy + dy * t; return y > alt - 0.05 && y < basamakY(m, ox + dx * t, oz + dz * t) - 0.02; }; if (ic(a + 0.001)) { if (a > 0) { t0 = a; s0 = M.s; nx = ek === 0 ? -Math.sign(dx) : 0; nz = ek === 2 ? -Math.sign(dz) : 0; ny = 0; } continue; } for (let t = a + 0.08; t < b; t += 0.08) if (ic(t)) { t0 = t - 0.04; s0 = M.s; nx = nz = 0; ny = 1; break; } }
    let yer = false; if (dy < -1e-5) { const t = oy / -dy; if (t > 0 && t < t0) { t0 = t; yer = true; } } if (!s0 && !yer) return null;
    V.t = t0; V.x = ox + dx * t0; V.y = oy + dy * t0; V.z = oz + dz * t0; V.sekil = yer ? null : s0; if (yer) { V.nx = V.nz = 0; V.ny = 1; V.y = yerY(V.x, V.z, 0.1); V.tur = zeminTur(V.x, V.z); return V; }
    V.nx = nx; V.ny = ny; V.nz = nz; V.tur = s0.tur;
    if (s0.dis && s0.kat === 1 && !ny && V.y > D.OLCU.up.y1 && V.y < D.OLCU.up.y2) { const U = D.OLCU.ust, L = nx ? (V.x > 0 ? U.dogu : U.bati) : (V.z > 10 ? U.arka : U.on), q = nx ? V.z : V.x; if (L.some(([a, b]) => q > a && q < b)) V.tur = 'cam'; } return V;
  }

  const yakinL = []; function yakin(x, z, r) { kur(); yakinL.length = 0; for (let i = 0; i < S.length; i++) { const s = S[i]; if (s.x1 <= x + r && s.x2 >= x - r && s.z1 <= z + r && s.z2 >= z - r && !s.cisim && !s.ince && !s.isin) yakinL.push(s); } return yakinL; }

  // ================= 4) Serbest cisimler =================
  // birak({ x,y,z ağırlık merkezi, q:[x,y,z,w], v, w, nok: köşeler (merkeze göre), kure: yarıçap, yari:[a,b,c], kutle, sekme, surtunme, hava, uyku, omur,
  //         yaz(B): yeni yeri çiz, carpinca(hız,x,y,z,B), durunca(B), bitince(B) })
  const canli = [], aday = []; let sonNo = 0;
  function birak(o) {
    kur(); if (canli.length >= EN_COK) { const e = canli.findIndex(c => c.uyku && c.omur < 1e6); if (e >= 0) bitir(canli.splice(e, 1)[0]); else return null; }
    const r = o.kure || 0, h = o.yari || [r, r, r], nok = r ? [[0, 0, 0]] : o.nok, I = r ? [0.4 * r * r, 0.4 * r * r, 0.4 * r * r] : [(h[1] ** 2 + h[2] ** 2) / 3, (h[0] ** 2 + h[2] ** 2) / 3, (h[0] ** 2 + h[1] ** 2) / 3], v = o.v || [0, 0, 0], w = o.w || [0, 0, 0], q = o.q || [0, 0, 0, 1];
    const B = { no: ++sonNo, o, px: o.x, py: o.y, pz: o.z, qx: q[0], qy: q[1], qz: q[2], qw: q[3], vx: v[0], vy: v[1], vz: v[2], wx: w[0], wy: w[1], wz: w[2], ix: 1 / Math.max(1e-6, I[0]), iy: 1 / Math.max(1e-6, I[1]), iz: 1 / Math.max(1e-6, I[2]), nok, yar: r || (o.yar ?? 0.006), kure: r, cap: r ? r + 0.01 : Math.hypot(...h) + 0.02, orta: r || Math.min(...h) * 0.55 + Math.max(...h) * 0.35, ince: r || Math.min(...h),
      kt: o.kutle ?? 1, se: o.sekme ?? 0.3, sf: o.surtunme ?? 0.55, hava: o.hava ?? 0.10, yuv: o.yuvar ?? 0.9, omur: o.omur ?? 1e9, t: 0, artik: 0, dur: 0, uyku: !!o.uyku, carp: -1, itT: 0, R: new Float32Array(9) };
    matris(B); canli.push(B); return B;
  }
  const uyandir = B => { B.uyku = false; B.dur = 0; B.t0 = B.t; };
  function sil1(B) { const i = canli.indexOf(B); if (i >= 0) canli.splice(i, 1); }
  function bitir(B) { B.o.bitince?.(B); }
  function matris(B) { const { qx: x, qy: y, qz: z, qw: w, R } = B; R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - z * w); R[2] = 2 * (x * z + y * w); R[3] = 2 * (x * y + z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - x * w); R[6] = 2 * (x * z - y * w); R[7] = 2 * (y * z + x * w); R[8] = 1 - 2 * (x * x + y * y); }
  // dünya ekseninde ters eylemsizlik: j = R·I⁻¹·Rᵀ·a
  let jx = 0, jy = 0, jz = 0, carpHiz = 0, cx = 0, cy = 0, cz = 0, YX = 0, YY = 0, YZ = 0;      // YX..: değilen yüzeyin kendi hızı (yürüyen hayvan)
  function tersI(B, x, y, z) { const R = B.R, a = (R[0] * x + R[3] * y + R[6] * z) * B.ix, b = (R[1] * x + R[4] * y + R[7] * z) * B.iy, c = (R[2] * x + R[5] * y + R[8] * z) * B.iz; jx = R[0] * a + R[1] * b + R[2] * c; jy = R[3] * a + R[4] * b + R[5] * c; jz = R[6] * a + R[7] * b + R[8] * c; }
  // Değme noktasında itme: sekme + sürtünme. r: ağırlık merkezinden değme noktasına, n: yüzeyin dışa bakan yönü
  function itme(B, rx, ry, rz, nx, ny, nz, derin, sek = 1) {
    let ux = B.vx + B.wy * rz - B.wz * ry - YX, uy = B.vy + B.wz * rx - B.wx * rz - YY, uz = B.vz + B.wx * ry - B.wy * rx - YZ; const vn = ux * nx + uy * ny + uz * nz;
    B.px += nx * derin * 0.45; B.py += ny * derin * 0.45; B.pz += nz * derin * 0.45; if (vn >= 0) return;
    let ax = ry * nz - rz * ny, ay = rz * nx - rx * nz, az = rx * ny - ry * nx; tersI(B, ax, ay, az); let tx = jx, ty = jy, tz = jz; const Kn = 1 + (ty * rz - tz * ry) * nx + (tz * rx - tx * rz) * ny + (tx * ry - ty * rx) * nz, j = -(1 + (vn < -0.55 ? B.se * sek : 0)) * vn / Kn;
    B.vx += nx * j; B.vy += ny * j; B.vz += nz * j; B.wx += tx * j; B.wy += ty * j; B.wz += tz * j; if (-vn > carpHiz) { carpHiz = -vn; cx = B.px + rx; cy = B.py + ry; cz = B.pz + rz; }
    ux = B.vx + B.wy * rz - B.wz * ry - YX; uy = B.vy + B.wz * rx - B.wx * rz - YY; uz = B.vz + B.wx * ry - B.wy * rx - YZ; const q = ux * nx + uy * ny + uz * nz; ux -= q * nx; uy -= q * ny; uz -= q * nz; const vt = Math.sqrt(ux * ux + uy * uy + uz * uz); if (vt < 1e-5) return;
    ux /= vt; uy /= vt; uz /= vt; ax = ry * uz - rz * uy; ay = rz * ux - rx * uz; az = rx * uy - ry * ux; tersI(B, ax, ay, az); tx = jx; ty = jy; tz = jz; const Kt = 1 + (ty * rz - tz * ry) * ux + (tz * rx - tx * rz) * uy + (tx * ry - ty * rx) * uz, f = Math.min(vt / Kt, B.sf * j); B.vx -= ux * f; B.vy -= uy * f; B.vz -= uz * f; B.wx -= tx * f; B.wy -= ty * f; B.wz -= tz * f;
  }
  function adim(B, h) {
    B.vy -= G * h; matris(B); const R = B.R, sv = 1 - B.hava * h, sw = 1 - (B.hava + 0.08) * h; B.vx *= sv; B.vy *= sv; B.vz *= sv; B.wx *= sw; B.wy *= sw; B.wz *= sw; let hz = Math.sqrt(B.vx * B.vx + B.vy * B.vy + B.vz * B.vz); if (hz > 22) { hz = 22 / hz; B.vx *= hz; B.vy *= hz; B.vz *= hz; }
    B.px += B.vx * h; B.py += B.vy * h; B.pz += B.vz * h; let wl = Math.sqrt(B.wx * B.wx + B.wy * B.wy + B.wz * B.wz); if (wl > 45) { const k = 45 / wl; B.wx *= k; B.wy *= k; B.wz *= k; wl = 45; }
    if (wl > 1e-5) { const a = wl * h * 0.5, s = Math.sin(a) / wl, x = B.wx * s, y = B.wy * s, z = B.wz * s, w = Math.cos(a), qx = B.qx, qy = B.qy, qz = B.qz, qw = B.qw, nx = w * qx + x * qw + y * qz - z * qy, ny = w * qy - x * qz + y * qw + z * qx, nz = w * qz + x * qy - y * qx + z * qw, nw = w * qw - x * qx - y * qy - z * qz, l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz + nw * nw); B.qx = nx * l; B.qy = ny * l; B.qz = nz * l; B.qw = nw * l; matris(B); }
    const ci = Math.floor((B.px + YARI) / HUC), cj = Math.floor((B.pz + YARI) / HUC); let na = 0; if (ci >= 0 && cj >= 0 && ci < N && cj < N) { const L = izgara[cj * N + ci], c = B.cap; for (let i = 0; i < L.length; i++) { const s = L[i]; if (B.px + c < s.x1 || B.px - c > s.x2 || B.pz + c < s.z1 || B.pz - c > s.z2 || B.py + c < s.y1 || B.py - c > s.y2 || s.ac !== undefined && !tahta[s.ac] || s.kafes && kafesAcik) continue; aday[na++] = s; } }
    const nok = B.nok, r = B.yar; let deg = 0; carpHiz = 0; YX = YY = YZ = 0;
    for (let it = 0; it < 2; it++) for (let i = 0; i < nok.length; i++) {
      const k = nok[i], rx = R[0] * k[0] + R[1] * k[1] + R[2] * k[2], ry = R[3] * k[0] + R[4] * k[1] + R[5] * k[2], rz = R[6] * k[0] + R[7] * k[1] + R[8] * k[2], x = B.px + rx, y = B.py + ry, z = B.pz + rz, y0 = yerY(x, z, B.py);
      if (y - r < y0) { if (!it) deg++; itme(B, rx, ry - r, rz, 0, 1, 0, Math.min(0.12, y0 - y + r)); }
      for (let q = 0; q < na; q++) {
        const s = aday[q]; if (y + r < s.y1 || y - r > s.y2) continue; const sek = s.tur === 'lastik' ? 2.4 : s.tur === 'kumas' || s.tur === 'saman' ? 0.35 : 1;
        if (s.k) { const qx = x - s.x, qz = z - s.z, l2 = qx * qx + qz * qz, t = s.r + r; if (l2 > t * t) continue; const l = Math.sqrt(l2) || 1e-4, yan = t - l, ust = s.y2 + r - y; if (ust < yan) { if (!it) deg++; itme(B, rx, ry - r, rz, 0, 1, 0, ust, sek); } else itme(B, rx - qx / l * r, ry, rz - qz / l * r, qx / l, 0, qz / l, yan, sek); continue; }
        const sol = x - s.x1 + r, sag = s.x2 - x + r, on = z - s.z1 + r, ar = s.z2 - z + r, alt = y - s.y1 + r, ust = s.y2 - y + r; if (sol <= 0 || sag <= 0 || on <= 0 || ar <= 0 || alt <= 0 || ust <= 0) continue; const m = Math.min(sol, sag, on, ar, alt, ust);
        if (m === ust) { if (!it) deg++; itme(B, rx, ry - r, rz, 0, 1, 0, m, sek); } else if (m === alt) itme(B, rx, ry + r, rz, 0, -1, 0, m, sek); else if (m === sol) itme(B, rx + r, ry, rz, -1, 0, 0, m, sek); else if (m === sag) itme(B, rx - r, ry, rz, 1, 0, 0, m, sek); else if (m === on) itme(B, rx, ry, rz + r, 0, 0, -1, m, sek); else itme(B, rx, ry, rz - r, 0, 0, 1, m, sek);
      }
    }
    if (carpHiz > 0.5 && B.t - B.carp > 0.07) { B.carp = B.t; B.o.carpinca?.(carpHiz, cx, cy, cz, B); if (B.bitti) return; }
    if (deg) { const k = 1 - (B.kure ? B.yuv : 2.2) * h; B.wx *= k; B.wy *= k; B.wz *= k; if (B.kure) { const e = 1 - B.yuv * 0.35 * h; B.vx *= e; B.vz *= e; } }
    if (deg && B.vx * B.vx + B.vy * B.vy + B.vz * B.vz < 0.006 && B.wx * B.wx + B.wy * B.wy + B.wz * B.wz < 0.10) { B.dur += h; if (B.dur > 0.25) { B.uyku = true; B.vx = B.vy = B.vz = B.wx = B.wy = B.wz = 0; } } else B.dur = 0;
  }
  // ---------- Eşya eşyaya, hayvan eşyaya ----------
  // İki eşya birbirine değince: küre gibi hesaplanır, kütleleri oranında ayrılırlar
  function ikili(A, B) {
    const dx = B.px - A.px, dy = B.py - A.py, dz = B.pz - A.pz, t = A.orta + B.orta, l2 = dx * dx + dy * dy + dz * dz; if (l2 > t * t || l2 < 1e-8) return; const l = Math.sqrt(l2), nx = dx / l, ny = dy / l, nz = dz / l, de = t - l, vn = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny + (B.vz - A.vz) * nz, ma = B.kt / (A.kt + B.kt), mb = 1 - ma;
    if (B.uyku) { if (vn > -0.25) return; uyandir(B); } A.px -= nx * de * 0.4 * ma; A.py -= ny * de * 0.4 * ma; A.pz -= nz * de * 0.4 * ma; B.px += nx * de * 0.4 * mb; B.py += ny * de * 0.4 * mb; B.pz += nz * de * 0.4 * mb; if (vn >= 0) return;
    const j = -(1 + 0.25) * vn; A.vx -= nx * j * ma; A.vy -= ny * j * ma; A.vz -= nz * j * ma; B.vx += nx * j * mb; B.vy += ny * j * mb; B.vz += nz * j * mb; B.wx += (nz * j) * mb * 1.5; B.wz -= (nx * j) * mb * 1.5; if (-vn > 0.9 && B.t - B.carp > 0.1) { B.carp = B.t; B.o.carpinca?.(-vn, B.px, B.py, B.pz, B); }
  }
  // Yürüyen, koşan herkes: { x, y, z, yon (0 = +z), vx, vz, tur: 'sansar' | 'ciftci' | 'kopek', ol }
  const KUR = { sansar: [[0.30, 0.20, 0.16], [0.02, 0.21, 0.17], [-0.26, 0.20, 0.16], [0.52, 0.27, 0.10]], kopek: [[0.36, 0.42, 0.20], [-0.05, 0.42, 0.20], [-0.40, 0.40, 0.19], [0.30, 0.12, 0.12], [-0.36, 0.12, 0.12]], ciftci: [[0.05, 0.14, 0.17], [0, 0.55, 0.20], [0, 1.0, 0.24], [0, 1.4, 0.22]] };
  function carpanlar(L, dt) {
    for (const k of L) {
      const hz = Math.hypot(k.vx, k.vz), s = Math.sin(k.yon), c = Math.cos(k.yon), o = k.ol || 1, K = KUR[k.tur];
      for (let i = 0; i < canli.length; i++) {
        const B = canli[i], ux = B.px - k.x, uz = B.pz - k.z; if (ux * ux + uz * uz > (0.85 + B.cap) ** 2 || B.py - k.y > 1.9 || B.py - k.y < -0.6) continue; if (B.uyku && hz < 0.05) continue;
        for (const [ile, yk, ry] of K) {
          const mx = k.x + s * ile * o, my = k.y + yk * o, mz = k.z + c * ile * o, R2 = ry * o, R = B.R; let en = 0, ex = 0, ey = 0, ez = 0, enx = 0, eny = 0, enz = 0; const bak = (rx, ry2, rz, r) => { const dx = B.px + rx - mx, dy = B.py + ry2 - my, dz = B.pz + rz - mz, l = Math.hypot(dx, dy, dz), d = R2 + r - l; if (d > en && l > 1e-4) { en = d; enx = dx / l; eny = dy / l; enz = dz / l; ex = rx - enx * r; ey = ry2 - eny * r; ez = rz - enz * r; } };
          bak(0, 0, 0, B.kure || B.ince); if (!B.kure) for (const q of B.nok) bak(R[0] * q[0] + R[1] * q[1] + R[2] * q[2], R[3] * q[0] + R[4] * q[1] + R[5] * q[2], R[6] * q[0] + R[7] * q[1] + R[8] * q[2], 0.01); if (en <= 0) continue;
          if (B.uyku) uyandir(B); YX = k.vx * 1.05; YY = 0; YZ = k.vz * 1.05; carpHiz = 0; if (eny < 0.2) { eny = Math.max(eny, 0) + 0.12; const l = Math.hypot(enx, eny, enz); enx /= l; eny /= l; enz /= l; } itme(B, ex, ey, ez, enx, eny, enz, Math.min(en, 0.06)); YX = YY = YZ = 0; if (carpHiz > 0.8 && B.t - B.itT > 0.25) { B.itT = B.t; B.o.itince?.(carpHiz, B, k); }
        }
      }
    }
  }
  // Patlama: yakındaki her şeyi dışarı ve yukarı savurur
  function patlat(x, y, z, R = 3.2, guc = 7) { for (const B of canli.slice()) { const dx = B.px - x, dy = B.py - y + 0.35, dz = B.pz - z, l = Math.hypot(dx, dy, dz); if (l > R) continue; uyandir(B); const k = guc * (1 - l / R) / Math.pow(Math.max(0.2, B.kt), 0.35), q = 1 / Math.max(0.2, l); B.vx += dx * q * k; B.vy += (dy * q * 0.6 + 0.55) * k; B.vz += dz * q * k; B.wx += (Math.random() - 0.5) * k * 5; B.wy += (Math.random() - 0.5) * k * 5; B.wz += (Math.random() - 0.5) * k * 5; B.o.patlayinca?.(k, B); } }
  // Saçma bir eşyaya değdi mi? → { B, t } (itmez; isteyen 'vur' ile iter)
  function isinCisim(ox, oy, oz, dx, dy, dz, en) { let e = null, t0 = en; for (const B of canli) { const px = ox - B.px, py = oy - B.py, pz = oz - B.pz, r = Math.max(0.05, B.orta), b = px * dx + py * dy + pz * dz, c = px * px + py * py + pz * pz - r * r, q = b * b - c; if (q < 0) continue; const t = -b - Math.sqrt(q); if (t > 0 && t < t0) { t0 = t; e = B; } } return e ? { B: e, t: t0 } : null; }
  function vur(B, x, y, z, dx, dy, dz, guc) { uyandir(B); const k = guc / Math.max(0.15, B.kt), rx = x - B.px, ry = y - B.py, rz = z - B.pz; B.vx += dx * k; B.vy += dy * k + k * 0.18; B.vz += dz * k; tersI(B, ry * dz - rz * dy, rz * dx - rx * dz, rx * dy - ry * dx); B.wx += jx * k * 0.6; B.wy += jy * k * 0.6; B.wz += jz * k * 0.6; }

  let ms = 0;
  function guncelle(dt, kisiler) {
    if (!canli.length) return; const t0 = performance.now(); dt = Math.min(dt, 0.05); if (kisiler?.length) carpanlar(kisiler, dt);
    for (let i = 0; i < canli.length; i++) { const A = canli[i]; if (A.uyku) continue; for (let j = 0; j < canli.length; j++) if (j !== i && (canli[j].uyku || j > i)) ikili(A, canli[j]); }
    for (let i = canli.length - 1; i >= 0; i--) {
      const B = canli[i]; if (!B) continue; B.t += dt;
      if (!B.uyku) { B.artik += dt; let n = 0; while (B.artik >= H && n++ < 9 && !B.uyku && !B.bitti) { B.artik -= H; adim(B, H); } if (B.bitti) continue; if (B.artik > H) B.artik = 0; if (B.t - (B.t0 || 0) > 16) B.uyku = true; B.o.yaz?.(B); if (B.uyku) B.o.durunca?.(B); if (B.py < -4 || Math.abs(B.px) > 54 || Math.abs(B.pz) > 54) { B.vx = B.vz = 0; B.px = kis(B.px, -53, 53); B.pz = kis(B.pz, -53, 53); if (B.py < -4) { canli.splice(i, 1); bitir(B); continue; } } }
      if (B.t > B.omur) { B.sonme = 1 - (B.t - B.omur) / 0.5; if (B.sonme <= 0) { canli.splice(i, 1); bitir(B); } else B.o.yaz?.(B); }
    }
    ms += (performance.now() - t0 - ms) * 0.05;
  }
  function temizle() { canli.splice(0).forEach(bitir); }

  return { kur, guncelle, birak, uyandir, sil: sil1, temizle, isin, yakin, isinCisim, vur, patlat, zeminTur, yerY, basamakY, evde, BAS, set tahta(t) { tahta = t || []; }, get tahta() { return tahta; }, set kafesAcik(v) { kafesAcik = !!v; }, get canli() { return canli; }, get sekiller() { return S; }, get ms() { return ms; } };
})();
if (typeof module !== 'undefined') module.exports = Fizik;
