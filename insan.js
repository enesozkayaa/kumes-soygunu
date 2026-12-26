// =============================================================
// Kümes Soygunu - ÇİFTÇİ
// insan-veri.js'teki sıkıştırılmış köylüyü açar (yontan: araclar/insan/), kumaş-deri-ten gölgelendiricisini kurar ve iskeletini oynatır:
// yere gerçekten basan adımlar, iki elle tutulan kırma çifte, nişan, geri tepme, fişek doldurma, kucakta sansar taşıma,
// tahta çakma, tuzak kurma, kıç üstü düşme. Kişi +z yönüne bakar; solu +x. Tüfek ellere göre değil, eller tüfeğe göre durur.
// =============================================================
const Insan = (() => {
  const T = THREE, V = InsanVeri, { sin, cos, sqrt, abs, min, max, PI, atan2, hypot, exp, floor, random } = Math, D2 = PI / 180, KN = Object.fromEntries(V.kemik.map((k, i) => [k, i])), NK = V.kemik.length, sis = Hayvan.ic.sis;
  const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, kesir = x => x - floor(x), acf = a => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; };

  // ================= Modeli aç =================
  function ac(k) {
    const s = atob(V.v[k.v]), H = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) H[i] = s.charCodeAt(i); V.v[k.v] = null;
    const D = sis(H, 0, k.ham), n = k.n, isk = !!k.J; let o = 0;
    const fark = f => { let v = 0; const a = o, b = o + n; o += 2 * n; for (let i = 0; i < n; i++) { const z = D[a + i] | (D[b + i] << 8); v += (z >>> 1) ^ -(z & 1); f(i, v); } };
    const P = new Float32Array(n * 3), N = new Int16Array(n * 4), U = new Float32Array(n * 2), R = new Uint8Array(n * 4), M = new Uint8Array(n * 4), X = new Uint8Array(n * 4), K = isk ? new Uint8Array(n * 4) : null, W = isk ? new Uint8Array(n * 4) : null;
    for (let e = 0; e < 3; e++) fark((i, v) => { P[i * 3 + e] = k.lo[e] + v * k.q; });
    const ox = new Int16Array(n); fark((i, v) => { ox[i] = v; });
    fark((i, v) => { let x = ox[i] / 255, y = v / 255; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } const L = 32767 / Math.hypot(x, y, z); N[i * 4] = x * L; N[i * 4 + 1] = y * L; N[i * 4 + 2] = z * L; });
    if (isk) { for (let e = 0; e < 4; e++) { for (let i = 0; i < n; i++) K[i * 4 + e] = D[o + i]; o += n; } for (let i = 0; i < n; i++) W[i * 4] = 255; for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) { const w = Math.round(D[o + i] * 5.1); W[i * 4 + e] = w; W[i * 4] -= w; } o += n; } }
    for (let i = 0; i < n; i++) R[i * 4 + 3] = Math.min(255, D[o + i] * 4 + 3); o += n;
    for (let e = 0; e < 3; e++) { for (let i = 0; i < n; i++) M[i * 4 + e] = Math.min(255, Math.round(D[o + i] * 4.25)); o += n; }
    for (let e = 0; e < 2; e++) fark((i, v) => { U[i * 2 + e] = v / 1500; });
    const t = k.l.reduce((a, b) => a + b, 0) * 3, I = new (n > 65535 ? Uint32Array : Uint16Array)(t); let ust = 0; for (let i = 0; i < t; i++) { const c = D[o + i] | (D[o + t + i] << 8); I[i] = ust - c; if (!c) ust++; }
    let i = 0; for (const [say, mi] of k.b) { const [r, d, s, p, kat] = k.mt[mi]; for (let e = i + say; i < e; i++) { R[i * 4] = r >> 16; R[i * 4 + 1] = (r >> 8) & 255; R[i * 4 + 2] = r & 255; X[i * 4] = d; X[i * 4 + 1] = s; X[i * 4 + 2] = kat; X[i * 4 + 3] = p; } }
    const g = new T.BufferGeometry(), at = (ad, a, b, norm) => g.setAttribute(ad, new T.BufferAttribute(a, b, !!norm)); at('position', P, 3); at('normal', N, 4, true); at('uv', U, 2); at('zR', R, 4, true); at('zM', M, 4, true); at('zX', X, 4); if (isk) { at('skinIndex', K, 4); at('skinWeight', W, 4, true); }
    g.setIndex(new T.BufferAttribute(I, 1)); const b = []; let y = 0; for (const l of k.l) { b.push([y, l * 3]); y += l * 3; } g.userData.aralik = b; g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.95, 0), 1.35); g.boundingBox = new T.Box3(new T.Vector3(-1, -0.2, -1), new T.Vector3(1, 2.1, 1)); return g;
  }
  // Gömleğin koltuk altı: kol öne kalkınca kumaş sivri bir köşe yapıp sarkıyordu. Çevresindeki köşelerin yeri ve kemik ağırlıkları komşularıyla yumuşatılır.
  function koltukAlti(g) {
    const at = g.attributes, Q = at.position.array, N = at.normal.array, S = at.skinIndex.array, W = at.skinWeight.array, X = at.zX.array, I = g.index.array, [b0, say] = g.userData.aralik[1], id = new Map(), kim = new Map(), U = [], L = [];
    const al = i => { let v = kim.get(i); if (v !== undefined) return v; const h = [0, 1, 2].map(e => Math.round(Q[i * 3 + e] * 4000)).join(); v = id.get(h); if (v === undefined) { v = U.length; id.set(h, v); const w = {}; for (let e = 0; e < 4; e++) if (W[i * 4 + e]) w[S[i * 4 + e]] = (w[S[i * 4 + e]] || 0) + W[i * 4 + e] / 255; const p = [Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]]; U.push({ p, w, i: [], k: new Set(), n: [0, 0, 0], f: 1 - yum(0.05, 0.18, hypot(abs(p[0]) - 0.24, p[1] - 1.29, p[2] + 0.035)), o: 1 - yum(0.025, 0.055, hypot(abs(p[0]) - 0.195, p[1] - 1.28, p[2] - 0.045)) }); } kim.set(i, v); U[v].i.push(i); return v; };
    for (let q = b0; q < b0 + say; q += 3) { if (X[I[q] * 4] !== 0 || X[I[q] * 4 + 2] !== 1) continue; const v = [al(I[q]), al(I[q + 1]), al(I[q + 2])]; L.push(v); for (let e = 0; e < 3; e++) U[v[e]].k.add(v[(e + 1) % 3]).add(v[(e + 2) % 3]); }
    const B = U.filter(u => u.f > 0.01);
    for (let q = 0; q < 8; q++) { const Y = B.map(u => { const m = 1 / u.k.size, p = [0, 0, 0], w = {}; for (const j of u.k) { const a = U[j]; for (let e = 0; e < 3; e++) p[e] += a.p[e] * m; for (const b in a.w) w[b] = (w[b] || 0) + a.w[b] * m; } return [p, w]; }); B.forEach((u, i) => { const h = 0.5 * u.f, [p, w] = Y[i], z = {}; if (q < 3) for (let e = 0; e < 3; e++) u.p[e] += (p[e] - u.p[e]) * h; for (const b in u.w) z[b] = u.w[b] * (1 - h); for (const b in w) z[b] = (z[b] || 0) + w[b] * h; u.w = z; }); }
    for (const u of U) if (u.o > 0) { u.p[0] -= Math.sign(u.p[0]) * 0.012 * u.o; if (u.f <= 0.01) B.push(u); u.f = max(u.f, u.o * 0.5); }      // yeleğin üstüne taşan uç içeri
    for (const [a, b, c] of L) { const p = U[a].p, q = U[b].p, r = U[c].p, x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], u = r[0] - p[0], v = r[1] - p[1], w = r[2] - p[2], m = [y * w - z * v, z * u - x * w, x * v - y * u]; for (const j of [a, b, c]) for (let e = 0; e < 3; e++) U[j].n[e] += m[e]; }
    for (const u of B) { const l = 32767 / (hypot(...u.n) || 1), w = Object.entries(u.w).sort((a, b) => b[1] - a[1]).slice(0, 4), to = w.reduce((s, q) => s + q[1], 0); for (const i of u.i) { let k = 255; for (let e = 0; e < 3; e++) { Q[i * 3 + e] = u.p[e]; N[i * 4 + e] = N[i * 4 + e] * (1 - u.f) + u.n[e] * l * u.f; } for (let e = 3; e >= 0; e--) { const v = w[e] ? Math.round(w[e][1] / to * 255) : 0; S[i * 4 + e] = w[e] ? +w[e][0] : 0; W[i * 4 + e] = e ? v : k; if (e) k -= v; } } }
    return g;
  }
  const depo = {}, esyaDepo = {}, geo = () => (depo.tip ??= koltukAlti(ac(V.tip[0]))), esyaG = ad => (esyaDepo[ad] ??= ac(V.esya[ad]));

  // ================= Dokular: bütün kumaşlar tek dizi dokuda =================
  const KATMAN = ['kumas', 'in_yun', 'deri', 'sac', 'ten', 'metal', 'ahsap'], NKT = KATMAN.length;
  const U = { zDokR: { value: null }, zDokN: { value: null }, zOlc: { value: new Float32Array(NKT).fill(0.2) }, zOrt: { value: Array.from({ length: NKT }, () => new T.Vector3(1, 1, 1)) } };
  let bn = 0, RB = null, NB = null;
  function dokuKatman(i) {
    const s = Doku.pisir(KATMAN[i]), n = bn, ren = Gorsel.ren, eski = ren.getRenderTarget(), kop = Gorsel.gecis('varying vec2 vUv; uniform sampler2D t; void main() { gl_FragColor = texture2D( t, vUv ); }', { t: { value: null } }), top = n * n * 4;
    for (const [tx, B, renk] of [[s.map, RB, 1], [s.normalMap, NB, 0]]) { const h = new T.WebGLRenderTarget(n, n, { depthBuffer: false, type: T.UnsignedByteType, colorSpace: renk ? T.SRGBColorSpace : T.NoColorSpace, generateMipmaps: false, minFilter: T.LinearFilter }); kop.uniforms.t.value = tx; Gorsel.gec(kop, h); ren.readRenderTargetPixels(h, 0, 0, n, n, B.subarray(i * top, (i + 1) * top)); h.dispose(); }
    ren.setRenderTarget(eski); kop.dispose(); const o = [0, 0, 0]; let say = 0; for (let q = i * top; q < (i + 1) * top; q += 52) { for (let e = 0; e < 3; e++) o[e] += (RB[q + e] / 255) ** 2.2; say++; } U.zOrt.value[i].set(max(0.03, o[0] / say), max(0.03, o[1] / say), max(0.03, o[2] / say)); U.zOlc.value[i] = s.olcek;
  }
  function dokuBitir() { const an = min(Gorsel.dokun ? 2 : 6, Gorsel.ren.capabilities.getMaxAnisotropy()), yap = (B, renk) => { const t = new T.DataArrayTexture(B, bn, bn, NKT); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.colorSpace = renk ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; return t; }; U.zDokR.value = yap(RB, 1); U.zDokN.value = yap(NB, 0); RB = NB = null; }

  // kolun ekseni (dinlenme duruşu, 1 boyluk kişi): kol çizgileri dikişsiz, kol boyunca iner
  const KE = [6, 7, 8].map(i => { const v = V.tip[0], p = v.J[i]; return `vec3( ${((p[0]) / v.s).toFixed(5)}, ${((p[1] - v.dip) / v.s).toFixed(5)}, ${(p[2] / v.s).toFixed(5)} )`; });
  // ================= Gölgelendirici =================
  const ON_V = /* glsl */`
attribute vec4 zR, zM, zX; varying vec4 vR, vM; varying vec3 vB; varying vec2 vU; flat varying vec4 vX;
#ifdef ZISK
vec4 zKisi( int i ) { return texelFetch( boneTexture, ivec2( i & 15, i >> 4 ), 0 ); }
#endif`;
  const GOV_V = /* glsl */`#include <begin_vertex>
	vR = vec4( pow( zR.rgb, vec3( 2.2 ) ), zR.a ); vM = zM; vX = zX; vU = uv; vB = position;
	#ifdef ZISK
	{ vec4 zo = zKisi( 243 ); vB = vec3( position.x, position.y - zo.y, position.z ) * zo.x; if ( zX.y > 9.5 && zX.y < 11.5 && vB.y > 1.4 ) vB = ( vB - vec3( 0.0, 1.590, -0.004 ) ) / zo.z + vec3( 0.0, 1.590, -0.004 ); }
	#endif`;
  // üst katman derinlikte biraz öne alınır: alttaki kumaş arasından görünmez
  const KAT_V = /* glsl */`#include <project_vertex>
	{ vec4 zkq = projectionMatrix * vec4( mvPosition.xyz * ( 1.0 - zX.z * 0.0011 / max( length( mvPosition.xyz ), 0.2 ) ), 1.0 ); gl_Position.z = zkq.z / zkq.w * gl_Position.w; }`;
  const ON_F = /* glsl */`
precision highp sampler2DArray;
varying vec4 vR, vM; varying vec3 vB; varying vec2 vU; flat varying vec4 vX;
uniform sampler2DArray zDokR, zDokN; uniform float zOlc[ ${NKT} ]; uniform vec3 zOrt[ ${NKT} ]; uniform sampler2D zGurultu; uniform vec3 zToz;
#ifdef ZISK
uniform highp sampler2D boneTexture;
vec4 zKisi( int i ) { return texelFetch( boneTexture, ivec2( i & 15, i >> 4 ), 0 ); }
#else
vec4 zKisi( int i ) { return vec4( 0.0 ); }
#endif
float zCz( float d, float w ) { float a = fwidth( d ) + 1e-5; return ( 1.0 - smoothstep( w - a, w + a, abs( d ) ) ) * min( 1.0, w / a * 1.4 ); }
float zIc( float d ) { float a = fwidth( d ) + 1e-5; return smoothstep( a, - a, d ); }
float zDk( float d, float s ) { float f = fwidth( s ) / 0.0040, k = smoothstep( 0.72, 0.60, abs( fract( s / 0.0040 ) * 2.0 - 1.0 ) ); return zCz( d, 0.00055 ) * mix( k, 0.7, clamp( f * 2.0, 0.0, 1.0 ) ); }
float zKutu( vec2 p, vec2 b ) { vec2 q = abs( p ) - b; return length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ); }
float zRas( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float zO = 1.0;
// koldaki yer: x kolun çevresinde 0–1, y omuzdan uzaklık
vec2 zKolU( vec3 p ) { const vec3 a = ${KE[0]}, b = ${KE[1]}, c = ${KE[2]}; vec3 ax = normalize( c - a ), X = normalize( cross( ax, vec3( 0.0, 0.0, 1.0 ) ) ), Y = cross( ax, X ); float t = dot( p - a, ax ), tb = dot( b - a, ax ), tc = dot( c - a, ax ); vec3 q = p - ( t < tb ? mix( a, b, t / tb ) : mix( b, c, ( t - tb ) / ( tc - tb ) ) ); return vec2( atan( dot( q, Y ), dot( q, X ) ) / 6.28318, t ); }
// düğme: p merkeze göre, r yarıçap → kapsama; e: eğim
float zDug( vec2 p, float r, inout vec2 e ) { float d = length( p ), k = zIc( d - r ); e += k * p / r * smoothstep( 0.55, 1.0, d / r ) * 0.7; return k; }
`;
  // doku katmanları: 0 kumaş 1 yün 2 deri 3 saç 4 ten 5 metal 6 ahşap
  const GOV_F = /* glsl */`
	int zD = int( vX.x + 0.5 ), zS = int( vX.y + 0.5 ); float zPz = vX.w / 100.0; vec2 zq = vU / zOlc[ zD ]; if ( zD == 0 ) zq *= 3.0; if ( zD == 1 ) zq *= 2.2; if ( zD == 2 ) zq *= 2.6;
	vec4 zA = texture( zDokR, vec3( zq, vX.x ) ), zN = texture( zDokN, vec3( zq, vX.x ) );
	vec3 zc = vR.rgb, zd = zA.rgb / zOrt[ zD ]; zd = mix( vec3( dot( zd, vec3( 0.3333 ) ) ), zd, 0.45 ); float zp = zA.a, zm = 0.0, zNg = zD == 0 ? 0.26 : zD == 1 ? 0.42 : 1.0, zToza = 0.55; vec2 ze = vec2( 0.0 );
	zO = mix( zS == 10 ? 0.45 : 0.22, 1.0, vR.a ) * mix( 1.0, zN.b, 0.8 ); float zDD = vM.x * 0.04, zyz = abs( vB.x ); vec4 zGr1 = texture2D( zGurultu, vB.xy * 1.6 + vB.z * vec2( 1.3, 0.9 ) ), zGr2 = texture2D( zGurultu, vB.zy * 6.0 + vB.x * vec2( 5.0, 3.0 ) ); vec4 zk0 = zKisi( 240 );
	if ( zS == 10 || zS == 11 ) {
		// ---------- ten ve göz ----------
		vec4 zk1 = zKisi( 241 ), zk2 = zKisi( 242 ), zk3 = zKisi( 243 ), zk4 = zKisi( 244 ); zToza = 0.25; zd = mix( vec3( 1.0 ), zd, 0.8 ); zp *= 0.98; zNg = 0.75;
		if ( zS == 11 ) {
			vec3 zg = normalize( vec3( zyz, vB.yz ) - vec3( 0.0318, 1.6955, 0.0705 ) ); float zgr = length( zg.xy - vec2( zk0.y * sign( vB.x ), zk0.z ) - vec2( -0.03, -0.02 ) );
			vec3 zak = mix( vec3( 0.70, 0.66, 0.62 ), vec3( 0.60, 0.34, 0.28 ), smoothstep( 0.45, 0.95, abs( zg.x ) ) * 0.55 + zk3.w * 0.12 ); float zcz = texture2D( zGurultu, vec2( atan( zg.y - zk0.z, zg.x ) * 1.9, zgr * 0.35 ) ).b;
			vec3 zir = zk2.rgb * ( 0.45 + 1.25 * zcz ) * ( 0.75 + 0.7 * smoothstep( 0.20, 0.42, zgr ) ); zir = mix( zir, zir * 0.22, smoothstep( 0.38, 0.47, zgr ) ); zir = mix( vec3( 0.004 ), zir, smoothstep( 0.165, 0.195, zgr ) );
			vec3 zgz = mix( zir, zak, smoothstep( 0.45, 0.50, zgr ) ); float zust2 = mix( 0.27 - 0.10 * zk3.w, -0.52, zk0.x ) - 0.30 * zg.x * zg.x + 0.05 * zg.x, zalt2 = -0.46 + 0.16 * zg.x * zg.x;
			zgz *= 1.0 - 0.70 * smoothstep( zust2 - 0.42, zust2, zg.y ); float zkp = max( smoothstep( zust2 - 0.015, zust2 + 0.015, zg.y ), smoothstep( zalt2 + 0.015, zalt2 - 0.015, zg.y ) ), zkr = smoothstep( 0.10 + 0.05 * zk4.y, 0.0, abs( zg.y - zust2 - 0.03 ) );
			zc = mix( zgz, zk4.xzw * vec3( 0.80, 0.62, 0.56 ) * ( 1.0 - 0.86 * zkr ), zkp ); zp = mix( 0.06, 0.62, zkp ); zd = vec3( 1.0 ); zNg = 0.0; zO = 1.0; zToza = 0.0;
		} else {
			float zyas = zk3.w, zkad = zk4.y; zc *= mix( vec3( 1.0 ), vec3( 0.88, 0.76, 0.73 ), smoothstep( 0.35, 0.72, zGr1.g ) * ( 0.40 + 0.35 * zyas ) ); zc = mix( zc, zc * vec3( 1.08, 0.66, 0.60 ), vM.z * ( 0.72 - 0.2 * zkad ) + 0.16 * smoothstep( 0.55, 0.8, zGr2.r ) );
			if ( vB.y > 1.42 && zyz < 0.12 ) {
				float zsac = vM.x, zskl = vM.y * smoothstep( 1.535, 1.555, vB.y );
				// kaş
				float zkx = ( zyz - 0.0300 ) / 0.0200, zky = vB.y - ( 1.7150 + 0.0010 * zkad + ( 0.0034 + 0.0016 * zkad ) * ( 1.0 - ( zkx - 0.35 ) * ( zkx - 0.35 ) * 1.3 ) ), zkw = mix( 0.0050, 0.0030, zkad ) * ( 1.0 - 0.45 * smoothstep( 0.1, 1.0, zkx ) ), ztl = texture2D( zGurultu, vec2( zyz * 22.0 - vB.y * 9.0, vB.y * 40.0 + zyz * 16.0 ) ).b;
				float zkas = smoothstep( 1.05, 0.70, abs( zkx ) ) * smoothstep( zkw, zkw * 0.35, abs( zky ) + ( ztl - 0.5 ) * 0.0036 ) * step( 0.03, vB.z ); zc = mix( zc, zk1.rgb * 0.60, zkas * 0.88 );
				// göz çukuru, kapak çizgisi, kirpik dibi
				vec2 zgk = ( vec2( zyz, vB.y ) - vec2( 0.0318, 1.6950 ) ) / vec2( 0.0155, 0.0072 ); float zgd = length( zgk ); zc *= mix( vec3( 1.0 ), vec3( 0.52, 0.38, 0.35 ), smoothstep( 1.32, 0.85, zgd ) * step( 0.045, vB.z ) * 0.38 );
				zc *= 1.0 - ( 0.16 + 0.20 * zyas ) * exp( - pow( ( vB.y - 1.6830 ) / 0.0045, 2.0 ) - pow( ( zyz - 0.031 ) / 0.013, 2.0 ) ) * step( 0.045, vB.z );
				// dudak
				float zdx = zyz / 0.0322, zust = 1.6438 - 0.0014 * smoothstep( 0.20, 0.0, zdx ) - 0.0102 * zdx * zdx, zalt = 1.6198 + 0.0112 * zdx * zdx, zdd = smoothstep( 0.0, 0.0022, zust - vB.y ) * smoothstep( 0.0, 0.0026, vB.y - zalt ) * smoothstep( 1.0, 0.86, zdx ) * step( 0.055, vB.z );
				zc = mix( zc, zc * mix( vec3( 0.90, 0.64, 0.60 ), vec3( 0.86, 0.34, 0.33 ), zkad * ( 1.0 - zyas ) ), zdd ); zp -= zdd * 0.30; zc *= 1.0 - 0.55 * zdd * smoothstep( 0.0016, 0.0, abs( vB.y - 1.6322 ) );
				// yanak pembesi, yaş lekeleri, kır sakal ve saç dibi
				zc = mix( zc, zc * vec3( 1.06, 0.72, 0.68 ), zkad * 0.55 * exp( - pow( ( zyz - 0.045 ) / 0.018, 2.0 ) - pow( ( vB.y - 1.665 ) / 0.016, 2.0 ) ) ); zc *= 1.0 - 0.30 * zyas * smoothstep( 0.66, 0.80, zGr2.g );
				float zkt = texture2D( zGurultu, vU * 26.0 ).b * 0.5 + texture2D( zGurultu, vU * 61.0 ).b * 0.5; zc = mix( zc, mix( zc, zk1.rgb, 0.80 ), zk2.w * zsac * smoothstep( 0.05, 0.60, zkt + zsac * 0.42 ) );
				zc = mix( zc, mix( zc * vec3( 0.80, 0.84, 0.90 ), zk1.rgb, 0.42 ), zk1.w * zskl * smoothstep( 0.15, 0.80, zkt + zskl * 0.28 ) * ( 1.0 - zdd ) );
				zp -= 0.20 * smoothstep( 0.028, 0.0, zyz ) * step( 1.66, vB.y ) * ( 1.0 - zsac ); zO *= 1.0;
			} else { float zu = 0.0; zc *= 0.97; }
			zp -= 0.12 * smoothstep( 0.45, 0.72, zGr1.r );
		}
	} else if ( zS == 9 ) {
		// ---------- saç, sakal ----------
		float zka = vM.x * 1.30 - ( 1.0 - zN.a ) * 0.95; if ( zka < 0.0 ) discard; zd = pow( zd, vec3( 0.85 ) ); zp = mix( 0.42, 0.62, 1.0 - zN.a ) + 0.05; zNg = 1.25; zToza = 0.10; zO *= mix( 0.55, 1.0, zN.a );
		float zkt = zRas( floor( vU.xx * 900.0 ) ); zc *= 0.82 + 0.36 * zkt;
	} else if ( zS == 12 ) { zm = 1.0; zp = clamp( zA.a * zPz * 0.62, 0.10, 0.9 ); zd = mix( vec3( 1.0 ), zd, 0.55 ); zPz = 1.0; zToza = 0.12; zc *= mix( 1.0, 0.55, smoothstep( 0.55, 0.75, zGr2.g ) * 0.6 ); }
	else {
		// ---------- giysiler ----------
		float zkol = step( 0.215, zyz ) * step( 0.86, vB.y ), zon = step( 0.0, vB.z ) * ( 1.0 - zkol );
		if ( zD == 1 ) { float zk = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ); zc *= 1.0 + zk * zk * zk * 0.9; }
		if ( zS == 29 ) {      // çizgili yakasız mintan
			float sa = atan( vB.x / 0.155, ( vB.z + 0.010 ) / 0.125 ) / 6.28318, su = sa * 57.0, sw = min( fwidth( sa ), fwidth( fract( sa + 0.5 ) ) ) * 57.0 + 0.012; if ( zkol > 0.5 ) { vec2 ku = zKolU( vec3( zyz, vB.yz ) ); su = ku.x * 22.0; sw = min( fwidth( su ), fwidth( fract( ku.x + 0.5 ) * 22.0 ) ) + 0.012; } float uz = clamp( sw * 1.6 - 0.25, 0.0, 1.0 ); float s1 = smoothstep( sw, - sw, abs( fract( su ) - 0.5 ) - 0.10 ), s2 = smoothstep( sw, - sw, abs( fract( su + 0.5 ) - 0.5 ) - 0.028 );
			zc = mix( zc, vec3( 0.050, 0.066, 0.115 ), mix( s1, 0.20, uz ) * 0.70 ); zc = mix( zc, vec3( 0.26, 0.075, 0.050 ), mix( s2, 0.05, uz ) * 0.60 ); zc *= 0.86 + 0.20 * zGr1.g;
			float zpl = zon * step( zyz, 0.05 ); zO *= 1.0 - 0.45 * zpl * zCz( vB.x + 0.0175, 0.0012 ); zc *= 1.0 - 0.35 * zpl * ( zDk( vB.x - 0.0145, vB.y ) + zDk( vB.x + 0.0145, vB.y ) );
			float zby = mod( vB.y - 1.004, 0.082 ) - 0.041, zbd = zpl * zDug( vec2( vB.x, zby ), 0.0056, ze ); zc = mix( zc, vec3( 0.40, 0.34, 0.25 ) * ( 0.75 + 0.35 * smoothstep( 0.002, 0.004, length( vec2( vB.x, zby ) ) ) ), zbd ); zp = mix( zp, 0.35, zbd );
			zO *= 1.0 - 0.45 * zkol * zCz( zDD - 0.036, 0.0014 ); zc *= 1.0 - 0.30 * zDk( zDD - 0.0060, vU.x + vU.y ); zc *= 1.0 - 0.30 * zkol * smoothstep( 0.030, 0.0, zDD ) * zGr2.g;
		} else if ( zS == 4 ) {      // kaytan işlemeli yelek
			float zk = zCz( zDD - 0.0060, 0.0024 ) + zCz( zDD - 0.0125, 0.0011 ); float zil = smoothstep( 0.0035, 0.0, abs( zDD - 0.0200 - 0.0035 * sin( ( vU.x + vU.y ) * 420.0 ) ) - 0.0012 ) * ( 1.0 - clamp( fwidth( vU.x + vU.y ) * 160.0, 0.0, 1.0 ) );
			zc = mix( zc, vec3( 0.020, 0.015, 0.012 ), clamp( zk, 0.0, 1.0 ) * 0.85 ); zc = mix( zc, vec3( 0.23, 0.13, 0.035 ), zil * zon * 0.80 ); zO *= 1.0 - 0.35 * zCz( zDD - 0.0088, 0.0012 );
			vec2 zcp = vec2( zyz - 0.112, vB.y - 1.155 - 0.10 * ( zyz - 0.112 ) ); zO *= 1.0 - 0.6 * zon * zCz( zKutu( zcp, vec2( 0.036, 0.0055 ) ), 0.0013 ); zc *= 0.82 + 0.36 * zGr1.g;
		} else if ( zS == 30 || zS == 36 ) {      // sarılı kuşak: boyuna yollu dokuma; 36: püsküllü ucu
			if ( zS == 36 && vU.y > 0.146 + 0.006 * sin( vU.x * 900.0 ) && ( abs( fract( vU.x / 0.0062 ) - 0.5 ) > mix( 0.30, 0.5, clamp( fwidth( vU.x / 0.0062 ) * 1.5, 0.0, 1.0 ) ) || vU.y > 0.184 + 0.006 * zRas( vec2( floor( vU.x / 0.0062 ), 2.0 ) ) ) ) discard;
			float kv = zS == 36 ? vU.x / 0.062 : fract( vU.y / 0.036 ), kw = fwidth( kv ) + 0.02, y1 = smoothstep( kw, - kw, abs( kv - 0.26 ) - 0.055 ), y2 = smoothstep( kw, - kw, abs( kv - 0.74 ) - 0.055 ), y3 = smoothstep( kw, - kw, abs( kv - 0.50 ) - 0.030 ); float kg = fract( vU.x / 0.011 ) - 0.5, kf = 1.0 - clamp( fwidth( vU.x / 0.011 ) * 1.6, 0.0, 1.0 );
			zc = mix( zc, vec3( 0.36, 0.20, 0.050 ), max( y1, y2 ) * mix( 0.42, step( 0.0, sin( kg * 6.283 ) ), kf ) * 0.85 ); zc = mix( zc, vec3( 0.012, 0.010, 0.012 ), y3 * 0.8 ); zc *= 0.80 + 0.40 * zGr2.g; zNg = 0.6;
		} else if ( zS == 37 ) {      // boynundaki poşu: kareli dokuma
			vec2 pg = vU / 0.0075, pf = fract( pg ), pw = fwidth( pg ) + 0.02; float uz = clamp( max( pw.x, pw.y ) * 1.3 - 0.2, 0.0, 1.0 ), ka = smoothstep( pw.x, - pw.x, abs( pf.x - 0.5 ) - 0.27 ) * smoothstep( pw.y, - pw.y, abs( pf.y - 0.5 ) - 0.27 ); vec2 pb = fract( vU / 0.060 ); float bo = step( pb.x, 0.16 ) + step( pb.y, 0.16 );
			zc = mix( zc, vec3( 0.115, 0.018, 0.016 ), clamp( mix( ka, 0.30, uz ) * 0.85 + 0.35 * clamp( bo, 0.0, 1.0 ), 0.0, 0.9 ) ); zc *= 0.82 + 0.30 * zGr2.g;
		} else if ( zS == 31 ) {      // şalvar: yamalı, dizleri tozlu, ağı aşınmış
			zc *= 0.80 + 0.45 * zGr1.g; float zdz = exp( - pow( ( vB.y - 0.50 ) / 0.10, 2.0 ) ) * step( 0.0, vB.z ); zc = mix( zc, zc * 1.55 + 0.006, zdz * 0.55 * zGr2.g );
			vec2 yp = vec2( vB.x - 0.128, vB.y - 0.515 ); yp += 0.0035 * vec2( sin( yp.y * 90.0 ), sin( yp.x * 70.0 ) ); float yd = zKutu( yp, vec2( 0.040, 0.046 ) ) - 0.004, yk = step( 0.02, vB.z ) * zIc( yd ), yg = step( 0.02, vB.z );
			vec2 kz = fract( vU / 0.014 ); float kr = ( 1.0 - 0.32 * step( 0.5, kz.x ) ) * ( 1.0 - 0.32 * step( 0.5, kz.y ) ); zc = mix( zc, vec3( 0.105, 0.070, 0.042 ) * kr * ( 0.75 + 0.5 * zGr2.r ), yk ); zc = mix( zc, vec3( 0.42, 0.34, 0.22 ), yg * 0.8 * zDk( yd + 0.0045, ( yp.x + yp.y ) * 0.7 ) ); zO *= 1.0 - 0.45 * yg * zCz( yd - 0.0012, 0.0016 );
			zO *= 1.0 - 0.35 * zCz( abs( abs( vU.x ) - ( vB.y > 0.822 ? 0.2435 : 0.1257 ) ), 0.0013 );
		} else if ( zS == 32 ) {      // balıksırtı kasket kumaşı
			vec2 bg = vU / vec2( 0.0090, 0.0030 ); float bk = abs( fract( bg.x ) - 0.5 ) * 2.0, bw = clamp( ( fwidth( bg.y ) + fwidth( bg.x ) ) * 0.9, 0.0, 1.0 ), bl = smoothstep( 0.30, 0.55, abs( fract( bg.y + bk * 1.6 ) - 0.5 ) * 2.0 ); zc *= mix( mix( 0.70, 1.28, bl ), 1.0, bw ); zc *= 0.84 + 0.34 * zGr2.g; zc = mix( zc, zc * 0.60, smoothstep( 0.010, 0.0, zDD ) * 0.55 );
		} else if ( zS == 33 ) {      // siyah lastik çizme
			zd = mix( vec3( 1.0 ), zd, 0.12 ); zNg = 0.10; zp = 0.32 + 0.22 * zGr2.g; zToza = 1.15; zc *= 0.8 + 0.5 * zGr1.g;
		} else if ( zS == 34 ) {      // fişek kovanı: ince oluklu
			zd = vec3( 1.0 ); zNg = 0.0; zp = 0.36; zToza = 0.1; zc *= 0.82 + 0.18 * sin( vU.x * 5200.0 ) * ( 1.0 - clamp( fwidth( vU.x ) * 1700.0, 0.0, 1.0 ) );
		} else if ( zS == 7 ) { float zy2 = smoothstep( 0.35, 0.75, zGr2.g ), zkn = smoothstep( 0.0030, 0.0, zDD ); zc *= 0.80 + 0.45 * zy2; zc = mix( zc, zc * 1.7 + 0.012, zN.a * 0.55 ); zc *= 1.0 - 0.45 * zkn; float zd2 = zDk( zDD - 0.0070, vU.x + vU.y ); zc = mix( zc, vec3( 0.42, 0.30, 0.17 ), zd2 * 0.75 ); zp = zA.a * mix( 0.92, 1.15, zy2 ); zToza = 0.5; }
		else if ( zS == 35 ) {      // cilalı ceviz dipçik
			float dm = texture2D( zGurultu, vec2( vB.z * 1.1 + vB.x * 2.0, vB.y * 9.0 + 1.4 * texture2D( zGurultu, vB.zy * vec2( 1.2, 2.0 ) ).r ) ).g; zc *= 0.55 + 0.95 * smoothstep( 0.25, 0.75, dm ); zd = mix( vec3( 1.0 ), zd, 0.55 ); zp = 0.26 + 0.20 * zGr2.g; zNg = 0.35; zToza = 0.05;
		}
	}
	{ float zl = dot( zc, vec3( 0.2126, 0.7152, 0.0722 ) ); zc = mix( vec3( zl ), zc, zS == 10 ? 0.86 : zS == 11 ? 1.0 : zS == 30 || zS == 34 ? 0.92 : 0.76 ); }
	zc *= zd; if ( zNg > 0.0 || ze != vec2( 0.0 ) ) { vec3 za1 = dFdx( - vViewPosition ), za2 = dFdy( - vViewPosition ); vec2 zu1 = dFdx( vU ), zu2 = dFdy( vU ); vec3 zq1 = cross( za2, normal ), zq0 = cross( normal, za1 ), zTn = zq1 * zu1.x + zq0 * zu2.x, zBn = zq1 * zu1.y + zq0 * zu2.y; float zdt = max( dot( zTn, zTn ), dot( zBn, zBn ) ); if ( zdt > 0.0 ) { float zsk = inversesqrt( zdt ); vec2 zm2 = ( zN.xy * 2.0 - 1.0 ) * zNg * faceDirection; normal = normalize( normal + zTn * zsk * zm2.x + zBn * zsk * zm2.y ); if ( ze != vec2( 0.0 ) ) normal = normalize( normal - normalize( zTn * zsk + 1e-4 ) * ze.x * 0.7 - normalize( zBn * zsk + 1e-4 ) * ze.y * 0.7 ); } }
	// toprak: çizmede ve paçada çok, yukarıda az
	{ float zt = zToza * ( 0.03 + 0.66 * smoothstep( 0.36, 0.0, vB.y ) ) * smoothstep( 0.26, 0.64, zGr1.g * 0.6 + zGr2.g * 0.4 ); zt *= step( 0.5, zKisi( 243 ).x ); zc = mix( zc, zToz * 0.62, clamp( zt, 0.0, 0.62 ) ); zp = mix( zp, 0.94, clamp( zt * 1.3, 0.0, 0.9 ) ); zm *= 1.0 - clamp( zt, 0.0, 0.7 ); }
	// havai fişeğin isi: yüzü, bıyığı, kasketi kararır; ıslanınca kumaş koyulaşır, parlar
	if ( zk0.w > 0.0 ) { float zis = smoothstep( 0.30, 0.62, zGr2.r * 0.55 + zGr1.b * 0.45 + 0.30 * step( 0.0, vB.z ) * smoothstep( 0.9, 1.6, vB.y ) ) * zk0.w; if ( zS != 11 ) { zc = mix( zc, vec3( 0.0085, 0.0080, 0.0078 ), zis * 0.90 ); zp = mix( zp, 0.92, zis * 0.7 ); zm *= 1.0 - zis; } }
	float zIs = zKisi( 245 ).x; if ( zIs > 0.0 && zS != 11 ) { float zq2 = zD == 4 ? 0.12 : zD == 5 || zS == 33 ? 0.05 : 0.46; zc *= 1.0 - zq2 * zIs; zp = mix( zp, zD == 4 || zS == 33 || zD == 5 ? 0.14 : zp * 0.62, zIs * 0.8 ); }
	diffuseColor.rgb = max( zc, vec3( 0.0012 ) ); roughnessFactor = clamp( zp * zPz, 0.05, 1.0 ); metalnessFactor = zm;
`;
  const AO_F = /* glsl */`#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= zO; reflectedLight.indirectSpecular *= zO * zO; reflectedLight.directDiffuse *= mix( 1.0, zO, 0.40 ); reflectedLight.directSpecular *= mix( 1.0, zO, 0.7 );`;
  const maller = {};
  // ad: 'giysi' (iskeletli) | 'ten' (iskeletli, yakında) | 'esya' (iskeletsiz: tüfek, çekiç, fişek)
  function mal(ad) {
    if (maller[ad]) return maller[ad]; const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: ad === 'ten' ? T.FrontSide : T.DoubleSide }); m.name = 'insan-' + ad; m.defines = { ...m.defines }; if (ad !== 'esya') m.defines.ZISK = 1; if (ad === 'ten') m.defines.ZTEN = 1; m.userData.paylasimli = true;
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + ON_V).replace('#include <begin_vertex>', GOV_V).replace('#include <project_vertex>', KAT_V);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + ON_F).replace('#include <lights_physical_fragment>', GOV_F + '\n#include <lights_physical_fragment>\n\tmaterial.specularF90 = zS == 9 ? 0.18 : zS == 10 ? 0.75 : zS == 11 || zS == 12 || zS == 33 || zS == 35 ? 1.0 : zD == 2 ? 0.7 : 0.35;').replace('#include <aomap_fragment>', AO_F);
      // iki taraflı kumaş: yüzün sarımına değil köşe normaline bakılır (kat kenarlarında ışık sızmaz)
      if (ad !== 'ten') sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); float faceDirection = dot( normal, normalize( vViewPosition ) ) < -0.28 ? -1.0 : 1.0; normal *= faceDirection; vec3 nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => 'ciftci-' + ad; return (maller[ad] = m);
  }
  // gölge ağı biraz içeride durur: kumaşın üstünde kendi gölgesinden çizgiler oluşmaz
  let golgeM = null;
  function golgeMal() { if (golgeM) return golgeM; const m = golgeM = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); m.userData.paylasimli = true; m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position - normal * 0.0085;'); }; m.customProgramCacheKey = () => 'ciftci-golge'; return m; }

  // ================= İskelet =================
  const KALCA = 0, BEL = 1, GOGUS = 2, BOYUN = 3, BAS = 4, KOPRU = [5, 9], KOL = [6, 10], ON = [7, 11], EL = [8, 12], UYL = [13, 17], BAL = [14, 18], AYA = [15, 19], PAR = [16, 20], ONT = [21, 22], P1 = [23, 28], SAPKA = 33, KOLT = [53, 54];
  function euler(o, i, yaw, pit, rol) {
    const cy = cos(yaw), sy = sin(yaw), cx = cos(pit), sx = sin(pit), cz = cos(rol), sz = sin(rol), b0 = sy * sx, b2 = cy * sx;
    o[i] = cy * cz + b0 * sz; o[i + 1] = b0 * cz - cy * sz; o[i + 2] = sy * cx;
    o[i + 3] = cx * sz; o[i + 4] = cx * cz; o[i + 5] = -sx;
    o[i + 6] = b2 * sz - sy * cz; o[i + 7] = sy * sz + b2 * cz; o[i + 8] = cy * cx;
  }
  // o = A·B  (o, B ile aynı dizi olabilir ama aynı yer olmamalı)
  function carp(o, i, A, a, B, b) {
    for (let r = 0; r < 3; r++) {
      const x = A[a + r * 3], y = A[a + r * 3 + 1], z = A[a + r * 3 + 2], p = x * B[b] + y * B[b + 3] + z * B[b + 6], q = x * B[b + 1] + y * B[b + 4] + z * B[b + 7], s = x * B[b + 2] + y * B[b + 5] + z * B[b + 8];
      o[i + r * 3] = p; o[i + r * 3 + 1] = q; o[i + r * 3 + 2] = s;
    }
  }
  function eksen(o, i, x, y, z, a) { const c = cos(a), s = sin(a), t = 1 - c; o[i] = t * x * x + c; o[i + 1] = t * x * y - s * z; o[i + 2] = t * x * z + s * y; o[i + 3] = t * x * y + s * z; o[i + 4] = t * y * y + c; o[i + 5] = t * y * z - s * x; o[i + 6] = t * x * z - s * y; o[i + 7] = t * y * z + s * x; o[i + 8] = t * z * z + c; }
  // bağlama çerçevesi: [yön, menteşe, dik]  (menteşe yöne dik hale getirilir)
  function cerceve(dx, dy, dz, hx, hy, hz) {
    let l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const k = dx * hx + dy * hy + dz * hz; hx -= dx * k; hy -= dy * k; hz -= dz * k; l = hypot(hx, hy, hz) || 1; hx /= l; hy /= l; hz /= l;
    return Float64Array.of(dx, dy, dz, hx, hy, hz, dy * hz - dz * hy, dz * hx - dx * hz, dx * hy - dy * hx);
  }
  // R = yeni çerçeve · eski çerçeveᵀ
  function yonla(o, i, C, dx, dy, dz, hx, hy, hz) {
    let l = 1 / (sqrt(dx * dx + dy * dy + dz * dz) || 1e-9); dx *= l; dy *= l; dz *= l; const k = dx * hx + dy * hy + dz * hz; hx -= dx * k; hy -= dy * k; hz -= dz * k; l = hx * hx + hy * hy + hz * hz;
    if (l < 1e-10) { hx = abs(dy) < 0.9 ? 0 : 1; hy = abs(dy) < 0.9 ? 1 : 0; hz = 0; const q = dx * hx + dy * hy; hx -= dx * q; hy -= dy * q; hz -= dz * q; l = hx * hx + hy * hy + hz * hz; }
    l = 1 / sqrt(l); hx *= l; hy *= l; hz *= l; const nx = dy * hz - dz * hy, ny = dz * hx - dx * hz, nz = dx * hy - dy * hx;
    for (let e = 0; e < 3; e++) { const a = C[e], b = C[3 + e], c = C[6 + e]; o[i + e] = dx * a + hx * b + nx * c; o[i + 3 + e] = dy * a + hy * b + ny * c; o[i + 6 + e] = dz * a + hz * b + nz * c; }
  }
  // ---------- Duruş değişkenleri ----------
  // kalça: yer(0-2) dönüş(3-5) · bel(6-8) · göğüs(9-11) · baş(12-14) · sol kol(15..28) · sağ kol(29..42) · 43: eller yerin(1)/göğsün(0) çerçevesinde
  // ayak sol(44..48) sağ(49..53): x z yön kalkma eğim · 54,55: ayak serbest · 56,57: diz açıklığı · 58: etrafa bakınma · 59: nefes
  const NX = 60, KX = 0, KY = 1, KZ = 2, KW = 3, KP = 4, KR = 5, BW = 6, BP = 7, BR = 8, GW = 9, GP = 10, GR = 11, HW = 12, HP = 13, HR = 14, KO = [15, 29], CER = 43, AY = [44, 49], SER = 54, DZ = 56, BK = 58, NF = 59;
  // kol: 0-2 bilek yeri (x dışa doğru +), 3-5 parmak yönü, 6-8 başparmak yönü, 9 dirsek dönüşü, 10 yumruk, 11 işaret parmağı, 12 başparmak, 13 omuz kaldırma
  function kol(X, y, x, yy, z, ax, ay, az, tx, ty, tz, dir = 0, yk = 0.3, is = yk, bp = 0.3, om = 0) {
    const o = KO[y], s = y ? -1 : 1; X[o] = x * s; X[o + 1] = yy; X[o + 2] = z; let l = 1 / hypot(ax, ay, az); X[o + 3] = ax * s * l; X[o + 4] = ay * l; X[o + 5] = az * l;
    l = 1 / hypot(tx, ty, tz); X[o + 6] = tx * s * l; X[o + 7] = ty * l; X[o + 8] = tz * l; X[o + 9] = dir; X[o + 10] = yk; X[o + 11] = is; X[o + 12] = bp; X[o + 13] = om;
  }
  // omuzdan salınan kol: te öne açı, e dirsek kırığı, ab yana açı
  function salla(X, k, y, te, e, ab, yk, ic = 0.12) {
    const t = k.t, ca = cos(ab), s1 = sin(te), c1 = cos(te), s2 = sin(te + e), c2 = cos(te + e), fx = sin(ab) * 0.4 - ic * (0.3 + e * 0.35), l = 1 / hypot(fx, 1);
    kol(X, y, t.omx + t.L1 * sin(ab) + t.L2 * fx * l, t.omy - t.L1 * c1 * ca - t.L2 * c2 * l, t.omz + t.L1 * s1 * ca + t.L2 * s2 * l, fx, -c2, s2, -0.28, s2, c2, 0, yk, yk * 0.85, 0.35);
  }
  function ayak(X, y, x, z, yon, kal = 0, eg = 0, serbest = 0) { const o = AY[y], s = y ? -1 : 1; X[o] = x * s; X[o + 1] = z; X[o + 2] = yon * s; X[o + 3] = kal; X[o + 4] = eg; X[SER + y] = serbest; }
  function sifir(X) { X.fill(0); X[NF] = 1; ayak(X, 0, 0.115, 0.045, 0.22); ayak(X, 1, 0.115, -0.045, 0.30); }
  function govde(X, kp, bp, gp, hp) { X[KP] = kp; X[BP] = bp; X[GP] = gp; X[HP] = hp; }
  function sarkik(X, k, y, t, yk = 0.32) { const w = 0.012 * sin(t * 0.9 + y * 2); kol(X, y, k.t.omx + 0.080, 0.832, 0.035 + w, 0.05, -1, 0.16, -0.22, 0.12, 1, 0, yk, yk * 0.8, 0.3); }

  // ---------- Ayakta beklerken: ağırlık bir bacaktan ötekine geçer ----------
  function dur(X, t, k) {
    sifir(X); const q = kis(sin(t * 0.55) * 2.4, -1, 1) * (1 - k.wN);
    X[KX] = q * 0.030; X[KR] = q * 0.034; X[KW] = -q * 0.05; X[BR] = -q * 0.026; X[GR] = -q * 0.016; X[KY] = 0.002; govde(X, 0.020, 0.010, 0.02, 0.0); X[BK] = 1 - k.wN; sarkik(X, k, 0, t); sarkik(X, k, 1, t);
  }
  // ---------- Yürüyüş ve koşu: leğen bacakla, omuz ve kollar bacağın tersine döner; baş karşıya bakar ----------
  function yuru(X, _, k) {
    sifir(X); const t = k.t, f = k.faz * 2 * PI, c = cos(f - 0.13), s = sin(f - 0.3), r = k.kos, g = k.guc, si = 1 - 0.45 * max(k.wS, k.wK), lg = kar(0.133, 0.150, r) * g, om = kar(0.205, 0.345, r) * g * si;
    X[KW] = -c * lg; X[GW] = c * om; X[HW] = -c * (om - lg) * 0.92; X[KR] = s * 0.050 * g * (1 - 0.3 * r); X[BR] = -s * 0.034 * g; X[GR] = -s * 0.024 * g;
    govde(X, 0.028 + 0.105 * r, 0.016 + 0.05 * r + 0.010 * g * cos(2 * f - 0.5), 0.018 + 0.06 * r, -0.036 - 0.15 * r - 0.010 * g * cos(2 * f - 0.5)); X[BK] = 0.4 * (1 - r) * (1 - k.wN);
    const A = (0.37 + 0.41 * r) * g, of = 0.0 - 0.13 * r, e0 = 0.28 + 1.24 * r;
    for (let y = 0; y < 2; y++) { const w = y ? c : -c; salla(X, k, y, of + A * w, e0 + (0.17 + 0.10 * r) * w * g + 0.04 * (1 - g), 0.09 + 0.05 * r, 0.34 + 0.4 * r, 0.12 + 0.30 * r * (0.5 + 0.5 * w)); }
  }
  // ---------- İşler ----------
  const kol2 = new Float32Array(14);
  const IS = {
    // pencereye tahta çakar: sol el tahtayı tutar, sağ el çekiçle öne vurur
    cak(X, t) { sifir(X); const u = kesir(t / 0.56), kal = yum(0.10, 0.58, u) * (1 - yum(0.62, 0.80, u) ** 1.5), vu = yum(0.74, 0.82, u) * (1 - yum(0.86, 1, u)); govde(X, 0.05 + 0.03 * vu, 0.05 + 0.04 * vu, 0.05 + 0.05 * vu, 0.02 - 0.05 * kal); X[KY] = -0.025 - 0.012 * (1 - kal); X[KZ] = 0.02 * vu; X[GW] = 0.16 - 0.40 * kal; X[HW] = -0.10 + 0.30 * kal; X[CER] = 1; ayak(X, 0, 0.13, 0.17, 0.08); ayak(X, 1, 0.14, -0.13, 0.40);
      kol(X, 1, kar(0.085, 0.250, kal), kar(1.330, 1.600, kal), kar(0.420, 0.100, kal * kal), kar(-0.06, 0.05, kal), kar(0.02, 0.75, kal), kar(1, 0.55, kal), kar(-0.05, 0.15, kal), kar(1, 0.55, kal), kar(0.02, -0.80, kal), 0.05 - 0.2 * kal, 0.92, 0.9, 0.75, 0.10 * kal); kol(X, 0, 0.155, 1.315, 0.415, -0.35, 0.90, 0.32, -0.92, -0.35, 0.10, 0.05, 0.10, 0.07, 0.10); },
    // yere çömelip tuzak kurar / ip gerer / yağ döker
    cok(X, t) { sifir(X); X[KY] = -0.55; X[KZ] = -0.12; govde(X, 0.30, 0.26, 0.18, 0.02); X[CER] = 1; X[GW] = 0.05 * sin(t * 5.2); ayak(X, 0, 0.15, 0.13, 0.18); ayak(X, 1, 0.13, -0.17, 0.12, 0, 0.72); X[DZ] = 0.15; X[DZ + 1] = 0.05; const u = kesir(t / 0.45), v = yum(0, 0.45, u) * (1 - yum(0.45, 1, u));
      kol(X, 1, 0.03 + 0.04 * v, 0.245 + 0.03 * v, 0.40 + 0.08 * v, -0.30, -0.55, 0.8, -0.55, 0.5, 0.5, 0.1, 0.62, 0.45, 0.6); kol(X, 0, 0.10, 0.215, 0.42, -0.35, -0.55, 0.75, -0.6, 0.5, 0.5, 0.1, 0.55, 0.4, 0.5); },
    // kapıyı iter
    kapi(X, t) { sifir(X); const u = yum(0, 0.18, t) * (1 - yum(0.34, 0.60, t)); govde(X, 0.03 + 0.05 * u, 0.03, 0.03 + 0.04 * u, 0); X[GW] = -0.28 * u; X[HW] = 0.20 * u; X[KZ] = 0.05 * u; ayak(X, 0, 0.11, 0.05 + 0.10 * u, 0.1); ayak(X, 1, 0.12, -0.06, 0.25); X[CER] = 1; kol(X, 0, 0.14 + 0.04 * u, 0.92 + 0.24 * u, 0.18 + 0.36 * u, -0.05, 0.55, 0.80, -0.95, 0.15, 0.0, 0.05, 0.08, 0.06, 0.10); kol(X, 1, 0.255, 0.835, 0.03, 0.05, -1, 0.16, -0.22, 0.12, 1, 0, 0.32, 0.26, 0.3); },
    // sansar elinden kurtulup iter: kıç üstü yere düşer, başını sallar, kalkar  (t: saniye, k.dusSure: toplam süre)
    dus(X, t, k) {
      const S = k.dusSure, a = yum(0, 0.30, t), sek = 0.055 * max(0, sin((t - 0.30) * 13)) * exp(-max(0, t - 0.30) * 9) * (t > 0.30 ? 1 : 0), q = yum(S - 0.95, S - 0.12, t), y = a * (1 - q), of = sin(t * 7.5) * exp(-max(0, t - 0.5) * 0.9) * yum(0.4, 0.6, t) * (1 - q); sifir(X); X[CER] = 1; X[BK] = 0;
      X[KY] = -0.835 * y + sek - 0.16 * yum(S - 0.95, S - 0.55, t) * (1 - yum(S - 0.55, S, t)); X[KZ] = -0.40 * y; govde(X, -0.34 * y + 0.42 * yum(S - 1.0, S - 0.62, t) * (1 - yum(S - 0.55, S, t)), 0.12 * y, 0.16 * y, 0.10 * y); X[HW] = 0.55 * of; X[HR] = 0.18 * of; X[HP] += 0.10 * yum(0.02, 0.2, t) * (1 - a);
      ayak(X, 0, kar(0.12, 0.17, y), kar(0.05, 0.40, y), 0.20 + 0.25 * y, 0.10 * a * (1 - yum(0.30, 0.42, t)), -0.75 * y, 1); ayak(X, 1, kar(0.12, 0.20, y), kar(-0.05, 0.34, y), 0.20 + 0.30 * y, 0.16 * a * (1 - yum(0.30, 0.46, t)), -0.62 * y, 1); X[DZ] = X[DZ + 1] = 0.18 * y;
      const el = yum(0.95, 1.20, t) * (1 - yum(S - 1.15, S - 0.95, t)), sv = yum(0, 0.10, t) * (1 - yum(0.22, 0.34, t));
      kol(X, 0, kar(0.26, 0.30, y) + 0.14 * sv, kar(0.83, 0.075, y) + 0.55 * sv, kar(0.03, -0.62, y) + 0.55 * sv, 0.35, -0.75, kar(0.2, -0.45, y), -0.4, 0.1, 1, 0.1, 0.12, 0.08, 0.2);
      if (el < 1) kol(X, 1, kar(0.26, 0.30, y) + 0.12 * sv, kar(0.83, 0.075, y) + 0.60 * sv, kar(0.03, -0.60, y) + 0.60 * sv, 0.35, -0.75, kar(0.2, -0.45, y), -0.4, 0.1, 1, 0.1, 0.12, 0.08, 0.2);
      if (el > 0) { const o = KO[1], B = kol2; B.set(X.subarray(o, o + 14)); kol(X, 1, 0.075 + 0.02 * sin(t * 9), 0.800, -0.330, -0.72, 0.62, 0.10, 0.2, 0.5, -0.8, 0.10, 0.30, 0.24, 0.3); for (let e = 0; e < 14; e++) X[o + e] = kar(B[e], X[o + e], el); }
    },
    // lastikten fırladı: havada kollarını değirmen gibi çevirir, ayaklarıyla pedal basar
    ucus(X, t, k) {
      sifir(X); const f = t * 11.5, s = yum(0, 0.18, t); X[BK] = 0; X[KY] = 0.02 * sin(f); govde(X, -0.16 * s, 0.10 * s, 0.08 * s, 0.16 * s); X[KR] = 0.10 * sin(f * 0.5) * s; X[GW] = 0.24 * sin(f) * s; X[HW] = -0.18 * sin(f) * s;
      for (let y = 0; y < 2; y++) { const a = f + y * PI, b = -a; salla(X, k, y, b, 0.42 + 0.25 * sin(b), 0.62 * s, 0.10, 0.0); ayak(X, y, 0.13, 0.06 + 0.30 * sin(a) * s, 0.18, (0.20 + 0.17 * cos(a)) * s, -0.35 * s + 0.45 * sin(a) * s, 1); X[DZ + y] = 0.12; }
    },
    // kazandı: kollarını havaya kaldırıp zıplar · kaybetti: başı önde, elini alnına götürür
    sevin(X, t) { sifir(X); const s = abs(sin(t * 5.2)); X[KY] = -0.03 + 0.05 * s; govde(X, -0.03, -0.04, -0.06, -0.12); X[GW] = 0.10 * sin(t * 2.6); X[BK] = 0; kol(X, 0, 0.33 + 0.03 * s, 1.72 + 0.06 * s, 0.10, 0.10, 1, 0.10, -0.95, 0.1, 0.2, 0.2, 0.90, 0.88, 0.7, 0.2); kol(X, 1, 0.30, 1.70 + 0.05 * s, 0.10, 0.10, 1, 0.10, -0.95, 0.1, 0.2, 0.2, 0.90, 0.88, 0.7, 0.2); },
    uzgun(X, t, k) { sifir(X); govde(X, 0.04, 0.10, 0.14, 0.42); X[KY] = -0.02; X[HW] = 0.16 * sin(t * 1.9); X[BK] = 0; sarkik(X, k, 0, t); kol(X, 1, 0.055, 1.585, 0.215, -0.55, 0.80, 0.05, 0.35, 0.35, -0.85, -0.1, 0.28, 0.24, 0.3, 0.05); },
  };
  // iki kolda sansar: s 0 yere eğilmiş … 1 kucakta; c: çırpınma
  function kucak(X, t, s, c) {
    const e = 1 - s, w = c * (0.6 * sin(t * 23) + 0.4 * sin(t * 37 + 1)), w2 = c * (0.6 * sin(t * 19 + 2) + 0.4 * sin(t * 41)); X[KP] += 0.34 * e - 0.02 * s; X[BP] += 0.30 * e - 0.045 * s; X[GP] += 0.26 * e - 0.055 * s + 0.03 * w2; X[HP] += 0.16 * s - 0.10 * c * abs(w); X[KY] -= 0.36 * e + 0.012 * c * abs(w2); X[KZ] -= 0.10 * e; X[GW] += 0.13 * w; X[GR] += 0.05 * w2; X[HW] -= 0.10 * w; X[BK] *= 0.3; if (e > 0.01) { X[DZ] = max(X[DZ], 0.3 * e); X[DZ + 1] = max(X[DZ + 1], 0.3 * e); }
    kol(X, 0, 0.165 + 0.02 * w, kar(0.985, 1.125, s) + 0.035 * w2, kar(0.34, 0.345, s) + 0.02 * w, -0.42, kar(-0.75, 0.16, s), 0.88, 0.92, 0.10, kar(0.1, 0.42, s), 0.12, 0.40, 0.34, 0.25, 0.04 * s); kol(X, 1, 0.165 - 0.02 * w, kar(0.985, 1.100, s) - 0.035 * w2, kar(0.34, 0.350, s) - 0.02 * w, -0.42, kar(-0.75, 0.16, s), 0.88, 0.92, 0.10, kar(0.1, 0.42, s), 0.12, 0.40, 0.34, 0.25, 0.04 * s); X[CER] = 0;
  }

  // ================= Adım tablosu =================
  // Gerçek insan eklem ölçülerine oturtulmuş, basan ayağı kaydırmayan adımlar; her satır bir hız (m/sn), boylar 1 birimlik kişi için metre.
  // L adım çifti boyu · be ayağın yerde kaldığı pay · xb ayağın kalçanın ne kadar önüne bastığı · h kalçanın yüksekliği (ortalama + iki dalga) ·
  // tp parmak ucunda kalkış · kd leğen dönüşü · st basan ayağın eğimi (0,1°) · sp, g, y: havadaki ayağın eğimi, yolun ne kadarını aldığı, bilek yüksekliği
  const ADIM = [
    { v: 0.5, L: 0.84, be: 0.64, xb: 0.3097, tp: 22, tg: 1, kd: 0.006, h: [0.9293, -0.0014, 0.0009, 0.0005, -0.0005],
      st: [110,85,55,33,17,5,0,0,0,0,0,0,0,0,0,0,0,-1,-6,-16,-29,-42,-56,-71,-89,-110,-134,-158,-181,-214,-260,-315,-373],
      sp: [-373,-405,-433,-452,-459,-454,-438,-415,-386,-354,-320,-286,-252,-217,-182,-146,-110,-76,-44,-16,4,19,29,36,44,52,62,75,88,100,109,113,110],
      g: [0,128,247,356,455,557,688,873,1116,1406,1730,2078,2450,2848,3275,3738,4249,4817,5437,6102,6801,7502,8156,8717,9164,9501,9734,9875,9949,9978,9986,9988,10000],
      y: [1855,1875,1892,1917,1960,2018,2078,2123,2142,2137,2106,2051,1978,1890,1793,1691,1589,1492,1405,1333,1280,1252,1247,1258,1274,1289,1297,1295,1285,1269,1251,1232,1216] },
    { v: 1, L: 1.18, be: 0.605, xb: 0.3862, tp: 27, tg: 1, kd: 0.01, h: [0.9214, -0.0053, -0.0005, 0.0008, -0.0003],
      st: [169,123,75,42,20,7,1,0,0,0,0,0,0,0,0,0,0,-1,-7,-17,-31,-47,-65,-85,-110,-139,-172,-204,-241,-295,-366,-440,-507],
      sp: [-507,-544,-571,-585,-583,-567,-542,-510,-474,-435,-395,-354,-312,-269,-226,-184,-142,-103,-67,-35,-7,16,37,56,76,98,122,148,172,190,195,188,169],
      g: [0,114,211,295,376,485,657,906,1212,1547,1896,2258,2639,3042,3470,3927,4414,4938,5504,6103,6715,7317,7882,8384,8798,9124,9377,9573,9720,9825,9896,9949,10000],
      y: [1935,1984,2062,2175,2326,2486,2614,2678,2682,2643,2573,2477,2359,2224,2077,1924,1770,1623,1491,1383,1308,1267,1259,1274,1297,1319,1332,1337,1332,1316,1292,1265,1240] },
    { v: 1.6, L: 1.5, be: 0.578, xb: 0.4583, tp: 30, tg: 1, kd: 0.013, h: [0.911, -0.0124, -0.0036, -0.0001, -0.0011],
      st: [206,136,71,33,15,5,1,0,0,0,0,0,0,0,0,0,0,-2,-9,-23,-39,-56,-74,-96,-122,-152,-184,-220,-270,-338,-413,-489,-565],
      sp: [-565,-615,-649,-658,-645,-619,-586,-550,-511,-471,-429,-385,-340,-293,-246,-200,-156,-115,-76,-40,-7,23,49,74,99,126,157,194,232,259,263,244,206],
      g: [0,136,254,351,466,648,915,1234,1573,1913,2256,2606,2969,3356,3773,4221,4692,5181,5685,6200,6716,7222,7704,8151,8550,8893,9179,9409,9587,9723,9829,9917,10000],
      y: [1961,2022,2143,2348,2600,2811,2914,2926,2885,2814,2719,2607,2479,2331,2165,1991,1819,1658,1519,1408,1330,1289,1280,1298,1331,1368,1395,1406,1397,1370,1332,1289,1252] },
    { v: 2.2, L: 1.76, be: 0.552, xb: 0.5113, tp: 32, tg: 1, kd: 0.015, h: [0.9022, -0.0204, -0.0063, -0.0023, -0.0028],
      st: [218,128,50,14,5,2,0,0,0,0,0,0,0,0,-1,0,1,-2,-9,-24,-45,-67,-89,-113,-139,-167,-199,-237,-285,-345,-418,-506,-603],
      sp: [-603,-668,-700,-699,-677,-646,-610,-573,-535,-495,-452,-406,-358,-308,-258,-210,-164,-120,-79,-41,-6,27,56,81,106,134,168,212,263,302,308,276,218],
      g: [0,139,239,341,511,770,1084,1420,1761,2099,2432,2767,3121,3502,3911,4346,4803,5275,5756,6243,6733,7214,7673,8097,8476,8805,9082,9310,9493,9643,9772,9889,10000],
      y: [1935,1987,2182,2499,2811,2996,3061,3045,2981,2893,2799,2692,2559,2399,2221,2036,1855,1693,1557,1455,1390,1365,1373,1404,1446,1484,1506,1503,1474,1425,1367,1307,1256] },
    { v: 2.8, L: 1.98, be: 0.39, xb: 0.3679, tp: 30, tg: 0.8, kd: 0.012, h: [0.895, 0.0131, -0.0107, -0.0056, 0.0056],
      st: [-24,-14,2,14,17,13,7,4,1,-1,-4,-6,-7,-7,-7,-11,-19,-32,-50,-71,-97,-126,-159,-194,-232,-270,-306,-339,-369,-399,-433,-471,-513],
      sp: [-513,-587,-656,-704,-742,-777,-808,-831,-842,-838,-818,-784,-735,-676,-611,-542,-469,-390,-307,-222,-143,-78,-33,-3,20,42,65,81,81,57,19,-13,-24],
      g: [0,142,355,666,965,1159,1304,1467,1684,1963,2288,2645,3021,3411,3810,4217,4630,5055,5499,5976,6495,7031,7549,8016,8418,8774,9086,9341,9550,9740,9893,9978,10000],
      y: [1948,1958,1912,1805,1759,1870,2094,2365,2625,2832,2975,3048,3042,2959,2806,2601,2368,2145,1961,1811,1689,1584,1500,1461,1459,1481,1503,1498,1466,1423,1365,1279,1192] },
    { v: 3.7, L: 2.5, be: 0.335, xb: 0.3942, tp: 32, tg: 0.8, kd: 0.013, h: [0.8876, 0.0119, -0.0169, -0.0021, 0.004],
      st: [77,51,26,6,-3,-4,0,3,3,0,-4,-7,-9,-12,-15,-20,-27,-39,-55,-75,-100,-129,-161,-195,-230,-263,-298,-333,-370,-411,-457,-511,-572],
      sp: [-572,-683,-748,-788,-831,-876,-918,-945,-955,-950,-928,-889,-834,-767,-693,-613,-529,-441,-354,-271,-192,-122,-62,-15,22,49,65,74,84,106,129,119,77],
      g: [0,199,425,627,782,944,1142,1380,1663,1988,2347,2728,3118,3512,3906,4301,4702,5127,5584,6065,6559,7054,7534,7984,8404,8787,9124,9407,9630,9787,9885,9949,10000],
      y: [1954,1955,1969,2053,2241,2480,2738,3008,3268,3485,3641,3719,3709,3614,3446,3216,2934,2611,2285,2006,1796,1660,1594,1585,1623,1687,1746,1770,1735,1628,1471,1316,1202] },
    { v: 4.6, L: 2.95, be: 0.29, xb: 0.4012, tp: 34, tg: 0.8, kd: 0.014, h: [0.8845, 0.0082, -0.0219, -0.0016, 0.0016],
      st: [92,68,44,23,8,1,-1,0,0,-1,-4,-8,-10,-13,-15,-20,-28,-41,-58,-80,-105,-133,-162,-193,-223,-253,-284,-316,-352,-392,-438,-491,-553],
      sp: [-553,-718,-822,-861,-896,-940,-986,-1016,-1028,-1021,-998,-957,-896,-824,-745,-660,-569,-474,-381,-293,-210,-135,-70,-17,25,57,75,82,90,112,142,138,92],
      g: [0,199,375,523,688,890,1132,1405,1715,2064,2441,2832,3224,3615,4002,4384,4771,5182,5622,6087,6566,7048,7521,7969,8385,8767,9104,9392,9626,9793,9888,9950,10000],
      y: [1975,1993,2141,2427,2744,3034,3296,3567,3827,4033,4171,4232,4205,4096,3916,3676,3366,2995,2611,2266,1999,1826,1749,1753,1812,1899,1981,2017,1975,1821,1577,1351,1213] },
  ];
  const AN = 32, GA = { L: 1, be: 0.6, xb: 0.4, tp: 0, tg: 1, kd: 0 }, GAD = Object.keys(GA); let gI = 0, gF = 0;
  function adimSec(v) { let i = 0; while (i < ADIM.length - 2 && v > ADIM[i + 1].v) i++; const a = ADIM[i], b = ADIM[i + 1]; gI = i; gF = kis((v - a.v) / (b.v - a.v), 0, 1); for (const e of GAD) GA[e] = a[e] + (b[e] - a[e]) * gF; }
  const oku = (ad, u) => { const q = kis(u, 0, 1) * AN, j = min(AN - 1, floor(q)), r = q - j, a = ADIM[gI][ad], b = ADIM[gI + 1][ad], x = a[j] + (a[j + 1] - a[j]) * r; return x + (b[j] + (b[j + 1] - b[j]) * r - x) * gF; };
  // Merdivende ayak basamağa basar: zeminY(x, z, y) basılan yerin yüksekliği; basamak(x, z, y) → [basamağın neresinde 0–1] ya da null
  let zeminY = (x, z, y) => y, basamak = null; const BASAMAK = 0.178;
  function zemin(x, z, y) { const h = zeminY(x, z, y); return abs(h - y) > 0.6 ? y : h; }

  // ================= Vücut ölçüleri =================
  let tip_ = null;
  function tipi() {
    if (tip_) return tip_; const v = V.tip[0], J = new Float64Array(NK * 3); v.J.forEach((p, i) => { J[i * 3] = p[0]; J[i * 3 + 1] = p[1]; J[i * 3 + 2] = p[2]; });
    const kb = v.boy, d = (a, b) => [J[b * 3] - J[a * 3], J[b * 3 + 1] - J[a * 3 + 1], J[b * 3 + 2] - J[a * 3 + 2]], uz = a => hypot(...a), t = { J, v, kb, s: v.s, C: { kol: [], on: [], ont: [], el: [], uy: [], ba: [] }, AX: [] };
    for (let y = 0; y < 2; y++) {
      const u = d(KOL[y], ON[y]), f = d(ON[y], EL[y]), h = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]];
      t.C.kol.push(cerceve(...u, ...h)); t.C.on.push(cerceve(...f, ...h)); t.C.ont.push(cerceve(...f, 0, 0, 1)); t.C.el.push(cerceve(...f, 0, 0, 1)); const c = t.C.el[y]; t.AX.push(Float64Array.of(-c[3], -c[4], -c[5]));
      const a = d(UYL[y], BAL[y]), b = d(BAL[y], AYA[y]); t.C.uy.push(cerceve(...a, 1, 0, 0)); t.C.ba.push(cerceve(...b, 1, 0, 0)); if (!y) { t.Lk1 = uz(u); t.Lk2 = uz(f); t.Lb1 = uz(a); t.Lb2 = uz(b); }
    }
    t.L1 = t.Lk1 / kb; t.L2 = t.Lk2 / kb; t.omx = J[18] / kb; t.omy = J[19] / kb; t.omz = J[20] / kb; t.uyY = J[UYL[0] * 3 + 1]; t.uyX = J[UYL[0] * 3]; t.ha = J[AYA[0] * 3 + 1]; t.zb = J[PAR[0] * 3 + 2] - J[AYA[0] * 3 + 2]; t.zh = -0.052 * v.s;
    t.es = uz(d(EL[0], P1[0])) / 0.0930; t.AV = [0, 1].map(y => { const c = t.C.el[y], sg = y ? -1 : 1; return Float64Array.of(...[0, 1, 2].map(e => J[EL[y] * 3 + e] + (c[e] * 0.066 + c[6 + e] * 0.0245 * sg) * t.es)); });      // avuç: sap tutulan yer
    return (tip_ = t);
  }
  let abF = 0, abY = 0;
  function bilekAt(t, eg) { const c = cos(eg), s = sin(eg); if (eg >= 0) { abF = t.ha * s - t.zb * c; abY = t.ha * c + t.zb * s; } else { abF = t.zh - t.zb + t.ha * s - t.zh * c; abY = t.ha * c + t.zh * s; } }
  // Adım evresi alınan YOLLA ilerler (zamanla değil): gövde yavaşlarsa bacak da yavaşlar, ayak geride kalmaz, topallama olmaz.
  // Basan ayak yerinden kımıldamaz; havadaki ayak, gövdenin o an nerede olacağına göre yerini bulur.
  // mx, mz: bu karede alınan yol. Yükseklikler dünyaya göre tutulur (merdiven), en sonda kişinin ayağına göre yazılır.
  let bx_ = 0, by_ = 0, bz_ = 0, bt_ = 0, be_ = 0;
  // basan ayak: topuktan parmak ucuna yuvarlanır; pg gövdenin ayağın üstünden ne kadar geçtiği
  function basan(t, F, pg, yan) {
    const be = GA.be, T = GA.tp * D2 * yum(be - 0.13 * GA.tg, be + 0.01, pg) * (1 - 0.5 * yan); let eg = -oku('st', pg / be) * 0.1 * D2 * (1 - 0.4 * yan); if (eg < 0) eg *= 1 - 0.8 * F.bs; if (F.iner) eg += F.iner * 0.34 * (1 - yum(0, 0.17, pg)); bilekAt(t, eg);
    const ile = abF + 0.062 * t.kb * (1 - cos(T)); bx_ = F.bx + sin(F.yon) * ile; bz_ = F.bz + cos(F.yon) * ile; by_ = F.gy + abY + 0.062 * t.kb * sin(T); be_ = eg; bt_ = eg > 0 ? T : eg;
  }
  // merdivende topukla parmak ucu aynı basamağa sığsın diye basılacak yer yürüyüş yönünde ne kadar kaymalı (önce: az önceki kayma, karar değişmesin)
  function basamakKay(x, z, y, cik, D, kb, once) {
    const bs = basamak ? basamak(x, z, y) : null; if (!bs) return 0; const f = bs[0], lo = (cik ? 0.14 : 0.03) * kb / D, hi = 1 - (cik ? 0.09 : 0.20) * kb / D, g = cik ? 1 : -1; if (f >= lo && f <= hi) return 0;
    const a = f > hi ? f - hi : f + 1 - hi, b = f > hi ? 1 + lo - f : lo - f; return (once * g > 0 ? b : once * g < 0 ? -a : a < b ? -a : b) * D * g;
  }
  function adimlar(k, dt, mx, mz, sesli) {
    const t = k.t, kb = t.kb, X = k.X, cy = cos(k.yaw), sy = sin(k.yaw), v = k.v, r = k.kos = yum(2.3, 3.4, v), hizli = k.is === IS.dus ? false : min(v, 1.5 * k.vh) > (k.yurur ? 0.22 : 0.36); k.guc = yum(0.15, 1.35, v);
    // geri geri giderken adım tersine oynar; yana giderken kısalır
    const vx = v > 0.05 ? k.vx / v : sy, vz = v > 0.05 ? k.vz / v : cy, on = vx * sy + vz * cy, yan = yum(0.5, 0.95, abs(vx * cy - vz * sy)), ters = k.ters = on < (k.ters ? -0.15 : -0.45) ? 1 : 0, dx = ters ? -vx : vx, dz = ters ? -vz : vz, mer = yum(0.08, 0.24, k.egim), D = BASAMAK / max(0.15, k.egim);
    { const f = abs(v - k.vg); k.vg += (v - k.vg) * (1 - exp(-dt / (f > 0.35 * v + 0.2 ? 0.07 : 0.28))); } adimSec(k.vg / sqrt(kb)); { const a = ADIM[gI].h, b = ADIM[gI + 1].h, H = k.H, q = k.yurur ? 1 - exp(-dt / 0.05) : 1; for (let i = 0; i < 5; i++) H[i] += (a[i] + (b[i] - a[i]) * gF - H[i]) * q; }
    const ol = kb * (1 - 0.38 * yan) * (ters ? 0.82 : 1), L0 = GA.L * ol, L = kar(L0, 2 * D * max(1, Math.round(0.35 * L0 / D)), mer), be = GA.be, xb = kar(GA.xb * ol, L * be * 0.5, max(yan, 0.6 * mer)), yer = sesli ? zemin : (x, z, y) => y, F0 = k.F[0], F1 = k.F[1]; let ilk = -1;
    if (hizli && !k.yurur) {      // ilk adım: öndeki ayak basar, ötekisi kalkar
      const o0 = (F0.bx - k.wx) * dx + (F0.bz - k.wz) * dz, o1 = (F1.bx - k.wx) * dx + (F1.bz - k.wz) * dz, i = F0.kip === 2 && F1.kip !== 2 ? 1 : F1.kip === 2 && F0.kip !== 2 ? 0 : (o0 >= o1) !== !!ters ? 0 : 1;
      k.faz = kesir(kis((xb - (i ? o1 : o0)) / L, max(0.02, be - 0.47), min(be - 0.03, 0.46)) - i * 0.5); ilk = 1 - i;
    }
    if (!hizli && k.yurur) for (const F of k.F) if (F.kip === 1) { F.kip = 2; F.u = 0; F.sure = 0.24; F.eg0 = F.eg; }
    k.yurur = hizli; k.yg += ((hizli ? 1 : 0) - k.yg) * (1 - exp(-dt / 0.10)); if (hizli) k.faz = kesir(k.faz + kis((mx * dx + mz * dz) / L, -0.24, 0.24));
    for (let i = 0; i < 2; i++) {
      const F = k.F[i], O2 = k.F[1 - i], sg = i ? -1 : 1, o = AY[i]; let ax, ay, az;
      if (hizli) {
        const ph = kesir(k.faz + i * 0.5), kalk = pg => {
          // tam kalkış anındaki duruş (kare o anı kaçırsa da): bacak bir an bile gerilmez
          const tam = pg !== undefined && (ters ? ph > 0.8 : ph >= be && ph < be + 0.2); F.kip = 1; F.f0 = tam ? (ters ? 1 : be) : ph; F.ox = F.px; F.oy = F.py; F.oz = F.pz; F.eg0 = F.eg; F.t0 = F.tEg;
          if (tam) { basan(t, F, kis(ters ? pg + 1 - ph : pg - ph + be, -0.1, be + 0.05), yan); F.ox = bx_; F.oy = by_; F.oz = bz_; F.eg0 = be_; F.t0 = bt_; } F.u0 = kis((F.f0 - be) / (1 - be), 0, 1); F.yon0 = F.yon; F.gy0 = F.gy; F.gy1 = null; F.ters = ters; F.kay = 0; F.son = ph;
        };
        if (F.kip === 2) { if (ph >= be || i === ilk) kalk(); else F.kip = 0; } else if (i === ilk) kalk();
        if (F.kip === 0) { const pg = (xb - (F.bx - k.wx) * dx - (F.bz - k.wz) * dz) / L; if ((ters ? ph > be + 0.07 : ph >= be && ph < 0.93) || (!ters && pg > be + 0.07 && ph > 0.3 && ph < 0.93 && O2.kip === 0) || (ters && pg < -0.10 && O2.kip === 0) || pg > 1 || pg < -0.6) kalk(pg); } else if (F.ters !== ters) kalk();
        if (F.kip === 1) {
          // havadaki ayak: kalktığı yerden, gövdenin ineceği andaki yerine göre bulunan noktaya
          const bitti = ters ? ph < be || ph > F.f0 + 0.3 : F.son > 0.5 && ph < 0.5, kal = bitti ? 0 : ters ? ph - be : 1 - ph, dn = kis(k.donme * kal * L / max(v, 0.4), -0.8, 0.8), s1 = sin(dn * 0.5), c1 = cos(dn * 0.5), s2 = sin(dn), c2 = cos(dn), git = ters ? -kal * L : kal * L, bas = xb - (bitti ? L * ph : ters ? L * be : 0), yn = (0.060 - 0.026 * r) * kb * sg, fy = k.yaw + dn;
          let bx = k.wx + (dx * c1 + dz * s1) * git + (dx * c2 + dz * s2) * bas + cos(fy) * yn, bz = k.wz + (dz * c1 - dx * s1) * git + (dz * c2 - dx * s2) * bas - sin(fy) * yn; if (mer > 0.3 && sesli) { const q = basamakKay(bx, bz, k.wy, k.cik, D, kb, F.kay); if (abs(q) > 0.02) F.kay = q; bx += dx * q; bz += dz * q; }
          const ly = fy + sg * 0.10 * (1 - 0.6 * r), hg = yer(bx, bz, k.wy);
          F.gy = F.gy1 === null ? hg : F.gy + (hg - F.gy) * (1 - exp(-dt / 0.045)); F.gy1 = hg; F.bx = bx; F.bz = bz;
          if (bitti) { F.kip = 0; F.yon = ly; F.gy = hg; F.bs = yum(0.04, 0.13, abs(F.gy - F.gy0)); F.iner = yum(0.04, 0.13, F.gy0 - F.gy); if (sesli) sesli(bx, bz, ly); }
          else {
            const p = kis(ters ? (F.f0 - ph) / max(0.02, F.f0 - be) : (ph - F.f0) / max(0.02, 1 - F.f0), 0, 1), uc = ters ? F.u0 * (1 - p) : F.u0 + (1 - F.u0) * p, ue = ters ? 0 : 1, g0 = oku('g', F.u0), gs = kis((oku('g', uc) - g0) / (ue * 1e4 - g0 || 1), 0, 1), dy = F.gy - F.gy0, bsn = yum(0.04, 0.13, abs(dy)), inn = yum(0.04, 0.13, -dy), up = dy > 0, dus = 1 - (up ? 0.50 : 0.30) * mer, yl = u => t.ha + (oku('y', u) * 1e-4 * kb - t.ha) * dus; let e1 = -oku(ters ? 'sp' : 'st', 0) * 0.1 * D2; if (e1 < 0) e1 *= 1 - 0.8 * bsn; e1 += inn * 0.34;
            bilekAt(t, e1); const ex = bx + sin(ly) * abF, ez = bz + cos(ly) * abF, dis = (0.018 + 0.016 * r) * kb * sin(PI * p) * sg; ax = F.ox + (ex - F.ox) * gs + cy * dis; az = F.oz + (ez - F.oz) * gs - sy * dis;
            F.eg = -oku('sp', uc) * 0.1 * D2 + (F.eg0 + oku('sp', F.u0) * 0.1 * D2) * (1 - yum(0, 0.5, p)); if (F.eg < 0) F.eg *= 1 - bsn * yum(0.4, 0.9, p) * 0.8; F.eg += inn * 0.34 * yum(0.4, 0.95, p);
            const yr = F.gy0 + dy * (up ? yum(0, 0.66, p) : yum(0.28, 1, p)) + abs(dy) * 0.10 * sin(PI * p), c0 = F.oy - F.gy0 - yl(F.u0), c9 = abY - yl(ue), alt = t.ha * cos(F.eg) + (F.eg > 0 ? t.zb : t.zh) * sin(F.eg);
            ay = yr + max(alt + 0.010 * sin(PI * p), yl(uc) + c0 * (1 - yum(0, 0.55, p)) + c9 * yum(0.4, 1, p)); F.tEg = kar(F.t0, F.eg > 0 ? F.eg * 0.5 : F.eg, yum(0, 0.35, p)); F.yon = F.yon0 + acf(ly - F.yon0) * yum(0.05, 0.95, p); F.u = p;
          }
        }
        if (F.kip === 0) {
          const pg = (xb - (F.bx - k.wx) * dx - (F.bz - k.wz) * dz) / L, da = acf(k.yaw - F.yon); if (abs(da) > 0.65) F.yon += da - (da > 0 ? 0.65 : -0.65);
          basan(t, F, pg, yan); ax = bx_; ay = by_; az = bz_; F.eg = be_; F.tEg = bt_;
        }
        F.son = ph;
      } else {
        // ayakta: ayak yerinde durur; yeri değişince küçük adım atar
        const ex = X[o] * kb, ez = X[o + 1] * kb, hd = k.yaw + X[o + 2], bx = k.wx + cy * ex + sy * ez + sin(hd) * t.zb, bz = k.wz - sy * ex + cy * ez + cos(hd) * t.zb, eg = X[o + 4], hg = F.kip === 0 && hypot(bx - F.bx, bz - F.bz) < 0.075 ? F.gy : yer(bx, bz, k.wy); F.bs = 0;
        if (X[SER + i] > 0.5) { F.kip = 0; F.bx = bx; F.bz = bz; F.yon = hd; F.gy = hg; F.eg += (eg - F.eg) * min(1, dt * 14); ax = bx - sin(hd) * t.zb; az = bz - cos(hd) * t.zb; ay = hg + max(t.ha, t.ha * cos(F.eg) + t.zb * sin(F.eg)) + X[o + 3] * kb; F.tEg = F.eg * 0.6; }
        else {
          if (F.kip === 0) { const hata = hypot(bx - F.bx, bz - F.bz), da = abs(acf(hd - F.yon)); if (hata > 1.6) { F.bx = bx; F.bz = bz; F.yon = hd; F.gy = hg; } else if ((hata > 0.075 || da > 0.36) && !(O2.kip === 2 && O2.u < (hata > 0.42 ? 0.2 : 0.62))) { F.kip = 2; F.u = 0; F.sure = 0.27 + min(0.12, hata * 0.25); F.eg0 = F.eg; } }
          if (F.kip === 2) {
            if (F.u === 0) { F.ox = F.px; F.oz = F.pz; F.oy = F.py; F.yon0 = F.yon; F.t0 = F.tEg; } F.u = min(1, F.u + dt / F.sure); const u = F.u, s = yum(0, 1, u); bilekAt(t, eg); const hx = bx + sin(hd) * abF, hz = bz + cos(hd) * abF, uz = hypot(hx - F.ox, hz - F.oz);
            ax = kar(F.ox, hx, s); az = kar(F.oz, hz, s); F.eg = kar(F.eg0, eg, s) + sin(PI * u) * 0.30 * (1 - u * 0.8); ay = kar(F.oy, hg + abY, s) + sin(PI * u) * (0.035 + min(0.07, uz * 0.22)) * kb; F.yon = F.yon0 + acf(hd - F.yon0) * s; F.tEg = kar(F.t0, F.eg * 0.5, s);
            if (u >= 1) { F.kip = 0; F.bx = bx; F.bz = bz; F.yon = hd; F.gy = hg; if (sesli && uz > 0.08) sesli(bx, bz, hd); }
          } else { F.eg += (eg - F.eg) * min(1, dt * 7); bilekAt(t, F.eg); ax = F.bx + sin(F.yon) * abF; az = F.bz + cos(F.yon) * abF; ay = F.gy + abY; F.tEg += -F.tEg * min(1, dt * 10); }
        }
      }
      // beklenmedik sıçrama olursa ayak ışınlanmaz, kısa sürede yerine akar
      const ex = ax - F.px, ey = ay - F.py, ez = az - F.pz, e = exp(-dt / 0.06); F.rx *= e; F.ry *= e; F.rz *= e; if (hypot(ex, ey, ez) > (3.4 + 3.3 * v) * dt + 0.015) { F.rx -= ex; F.ry -= ey; F.rz -= ez; const q = hypot(F.rx, F.ry, F.rz); if (q > 0.9) { F.rx *= 0.9 / q; F.ry *= 0.9 / q; F.rz *= 0.9 / q; } }
      F.px = ax; F.py = ay; F.pz = az; F.ax = ax + F.rx; F.ay = max(ay + F.ry - k.wy, F.kip ? -9 : ay - k.wy - 0.02); F.az = az + F.rz;
    }
  }

  // ================= Kemik zinciri =================
  const TA = new Float64Array(9);
  function cocuk(k, c, a) { const J = k.t.J, R = k.R, P = k.P, i = a * 9, x = J[c * 3] - J[a * 3], y = J[c * 3 + 1] - J[a * 3 + 1], z = J[c * 3 + 2] - J[a * 3 + 2]; P[c * 3] = P[a * 3] + R[i] * x + R[i + 1] * y + R[i + 2] * z; P[c * 3 + 1] = P[a * 3 + 1] + R[i + 3] * x + R[i + 4] * y + R[i + 5] * z; P[c * 3 + 2] = P[a * 3 + 2] + R[i + 6] * x + R[i + 7] * y + R[i + 8] * z; }
  function kop(k, c, a) { const R = k.R; for (let e = 0; e < 9; e++) R[c * 9 + e] = R[a * 9 + e]; }
  // a kemiğinin (bağlama uzayındaki) bir noktası şimdi nerede?
  function nokta(k, a, x, y, z, o, i = 0) { const J = k.t.J, R = k.R, P = k.P, q = a * 9; x -= J[a * 3]; y -= J[a * 3 + 1]; z -= J[a * 3 + 2]; o[i] = P[a * 3] + R[q] * x + R[q + 1] * y + R[q + 2] * z; o[i + 1] = P[a * 3 + 1] + R[q + 3] * x + R[q + 4] * y + R[q + 5] * z; o[i + 2] = P[a * 3 + 2] + R[q + 6] * x + R[q + 7] * y + R[q + 8] * z; }

  // ---------- Bacak ----------
  function bacak(k, i, ax, ay, az, yon, eg, teg, splay) {
    const t = k.t, P = k.P, R = k.R, u = UYL[i], sg = i ? -1 : 1; cocuk(k, u, KALCA); const hx = P[u * 3], hy = P[u * 3 + 1], hz = P[u * 3 + 2], a = t.Lb1, b = t.Lb2; let nx = ax - hx, ny = ay - hy, nz = az - hz, d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; nx /= d; ny /= d; nz /= d; d = kis(d, abs(a - b) + 0.05, (a + b) * 0.9992);
    // diz ileri bakar: ayak yönü ile kalça yönünün ortası
    const py = atan2(R[2], R[8]), ya = py + acf(yon - py) * 0.6 + sg * splay; let mx = sin(ya), my = ny > -0.35 ? 0.6 : 0, mz = cos(ya), q = mx * nx + my * ny + mz * nz; mx -= nx * q; my -= ny * q; mz -= nz * q; q = 1 / (sqrt(mx * mx + my * my + mz * mz) || 1e-6); mx *= q; my *= q; mz *= q;
    const x = (a * a + d * d - b * b) / (2 * d), h = sqrt(max(0, a * a - x * x)), kx = hx + nx * x + mx * h, ky = hy + ny * x + my * h, kz = hz + nz * x + mz * h, ex = hx + nx * d, ey = hy + ny * d, ez = hz + nz * d, bx = my * nz - mz * ny, by = mz * nx - mx * nz, bz = mx * ny - my * nx, g = BAL[i], f = AYA[i], p = PAR[i];
    yonla(R, u * 9, t.C.uy[i], kx - hx, ky - hy, kz - hz, bx, by, bz); P[g * 3] = kx; P[g * 3 + 1] = ky; P[g * 3 + 2] = kz; yonla(R, g * 9, t.C.ba[i], ex - kx, ey - ky, ez - kz, bx, by, bz);
    P[f * 3] = ex; P[f * 3 + 1] = ey; P[f * 3 + 2] = ez; euler(R, f * 9, yon, eg, 0); cocuk(k, p, f); euler(R, p * 9, yon, teg, 0);
  }
  // ---------- Kol: H = [bilek yeri 0-2, parmak yönü 3-5, başparmak yönü 6-8, dirsek 9, yumruk 10, işaret 11, başparmak 12, omuz 13], kişinin uzayında ----------
  function kolCoz(k, y, H) {
    const t = k.t, P = k.P, R = k.R, sg = y ? -1 : 1, kp = KOPRU[y], kl = KOL[y], on = ON[y], e = EL[y], G = GOGUS * 9; let wx = H[0], wy = H[1], wz = H[2]; cocuk(k, kp, GOGUS); kop(k, kp, GOGUS); cocuk(k, kl, kp);
    // köprücük: kol kalkınca omuz da kalkar, öne uzanınca öne gelir
    let sx = P[kl * 3], sy = P[kl * 3 + 1], sz = P[kl * 3 + 2], nx = wx - sx, ny = wy - sy, nz = wz - sz, d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; const yu = (R[G + 1] * nx + R[G + 4] * ny + R[G + 7] * nz) / d, il = (R[G + 2] * nx + R[G + 5] * ny + R[G + 8] * nz) / d, uz = yum(0.75, 1.0, d / (t.Lk1 + t.Lk2)), kal = yum(-0.35, 1, yu) * 0.38 - yum(0.35, 0.95, -yu) * 0.17 + H[13], one = il * (0.06 + 0.22 * uz);
    euler(TA, 0, -sg * one, 0, sg * kal); carp(R, kp * 9, R, G, TA, 0); cocuk(k, kl, kp); sx = P[kl * 3]; sy = P[kl * 3 + 1]; sz = P[kl * 3 + 2];
    nx = wx - sx; ny = wy - sy; nz = wz - sz; d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; nx /= d; ny /= d; nz /= d; const a = t.Lk1, b = t.Lk2; d = kis(d, abs(a - b) + 0.10, (a + b) * 0.9985);
    // dirsek nereye: arkaya, aşağı, biraz dışa (göğse göre); dirsek dönüşü eklenir
    let lx = sg * 0.42, ly = -0.72, lz = -0.55; if (yu > 0.2) { lx += sg * 0.55 * yu; ly += 0.35 * yu; lz -= 0.2 * yu; } let mx = R[G] * lx + R[G + 1] * ly + R[G + 2] * lz, my = R[G + 3] * lx + R[G + 4] * ly + R[G + 5] * lz, mz = R[G + 6] * lx + R[G + 7] * ly + R[G + 8] * lz, q = mx * nx + my * ny + mz * nz; mx -= nx * q; my -= ny * q; mz -= nz * q; q = 1 / (sqrt(mx * mx + my * my + mz * mz) || 1e-6); mx *= q; my *= q; mz *= q;
    let bx = my * nz - mz * ny, by = mz * nx - mx * nz, bz = mx * ny - my * nx; const dn = H[9] * 1.6 * sg; if (dn) { const c = cos(dn), s = sin(dn); mx = mx * c - bx * s; my = my * c - by * s; mz = mz * c - bz * s; bx = my * nz - mz * ny; by = mz * nx - mx * nz; bz = mx * ny - my * nx; }
    const x = (a * a + d * d - b * b) / (2 * d), h = sqrt(max(0, a * a - x * x)), ux = (nx * x + mx * h) / a, uy = (ny * x + my * h) / a, uz2 = (nz * x + mz * h) / a, ex = sx + ux * a, ey = sy + uy * a, ez = sz + uz2 * a; wx = sx + nx * d; wy = sy + ny * d; wz = sz + nz * d; const fx = (wx - ex) / b, fy = (wy - ey) / b, fz = (wz - ez) / b;
    // omuz başı az burulur, dirsek tam burulur (kol "sarılmış şeker" gibi olmasın)
    const C = t.C.kol[y], u0 = R[G] * C[0] + R[G + 1] * C[1] + R[G + 2] * C[2], u1 = R[G + 3] * C[0] + R[G + 4] * C[1] + R[G + 5] * C[2], u2 = R[G + 6] * C[0] + R[G + 7] * C[1] + R[G + 8] * C[2], h0 = R[G] * C[3] + R[G + 1] * C[4] + R[G + 2] * C[5], h1 = R[G + 3] * C[3] + R[G + 4] * C[4] + R[G + 5] * C[5], h2 = R[G + 6] * C[3] + R[G + 7] * C[4] + R[G + 8] * C[5], c = max(-0.96, u0 * ux + u1 * uy + u2 * uz2), k0 = u1 * uz2 - u2 * uy, k1 = u2 * ux - u0 * uz2, k2 = u0 * uy - u1 * ux, v0 = k1 * h2 - k2 * h1, v1 = k2 * h0 - k0 * h2, v2 = k0 * h1 - k1 * h0, g = 1 / (1 + c), s0 = h0 + v0 + (k1 * v2 - k2 * v1) * g, s1 = h1 + v1 + (k2 * v0 - k0 * v2) * g, s2 = h2 + v2 + (k0 * v1 - k1 * v0) * g;
    yonla(R, kl * 9, C, ux, uy, uz2, s0 * 0.62 + bx * 0.38, s1 * 0.62 + by * 0.38, s2 * 0.62 + bz * 0.38); const q2 = KOLT[y]; yonla(R, q2 * 9, C, ux, uy, uz2, s0 * 0.35 + bx * 0.65, s1 * 0.35 + by * 0.65, s2 * 0.35 + bz * 0.65); P[q2 * 3] = sx; P[q2 * 3 + 1] = sy; P[q2 * 3 + 2] = sz;
    P[on * 3] = ex; P[on * 3 + 1] = ey; P[on * 3 + 2] = ez; yonla(R, on * 9, t.C.on[y], fx, fy, fz, bx, by, bz);
    // el: bilek 70 dereceden çok kırılmaz
    let ax = H[3], ay = H[4], az = H[5]; q = 1 / (sqrt(ax * ax + ay * ay + az * az) || 1e-6); ax *= q; ay *= q; az *= q; const ic = ax * fx + ay * fy + az * fz; if (ic < 0.40) { const w = (0.40 - ic) * 1.05; ax += fx * w; ay += fy * w; az += fz * w; }
    P[e * 3] = wx; P[e * 3 + 1] = wy; P[e * 3 + 2] = wz; const E9 = e * 9, Cl = t.C.el[y], w = ONT[y]; yonla(R, E9, Cl, ax, ay, az, H[6], H[7], H[8]); P[w * 3] = ex; P[w * 3 + 1] = ey; P[w * 3 + 2] = ez;
    yonla(R, w * 9, t.C.ont[y], fx, fy, fz, R[E9] * Cl[3] + R[E9 + 1] * Cl[4] + R[E9 + 2] * Cl[5], R[E9 + 3] * Cl[3] + R[E9 + 4] * Cl[4] + R[E9 + 5] * Cl[5], R[E9 + 6] * Cl[3] + R[E9 + 7] * Cl[4] + R[E9 + 8] * Cl[5]);
  }
  function parmaklar(k, y, yk, is, bp) {
    const e = EL[y], p = P1[y], A = k.t.AX[y], R = k.R, C = k.t.C.el[y], sg = y ? -1 : 1;
    for (let q = 0; q < 2; q++) { const c = q ? yk : is, b1 = p + q * 2, b2 = b1 + 1; cocuk(k, b1, e); eksen(TA, 0, A[0], A[1], A[2], (c * 1.45 - 0.12) * sg); carp(R, b1 * 9, R, e * 9, TA, 0); cocuk(k, b2, b1); eksen(TA, 0, A[0], A[1], A[2], (c * 1.75 - 0.10) * sg); carp(R, b2 * 9, R, b1 * 9, TA, 0); }
    const b = p + 4; cocuk(k, b, e); eksen(TA, 0, C[0] * 0.80 - C[3] * 0.60, C[1] * 0.80 - C[4] * 0.60, C[2] * 0.80 - C[5] * 0.60, sg * (bp * 0.95 - 0.10)); carp(R, b * 9, R, e * 9, TA, 0);
  }

  // ================= Çifte =================
  // Tüfek uzayı: +z namlu, +y yukarı, +x sol; (0,0,0) sağ elin kabzayı tuttuğu yer. Bir tüfek duruşu: [yer 3, namlu yönü 3, yukarı 3]
  const DIP = [0, -0.046, -0.296], MENTESE = [0, 0.014, 0.112], AGIZ = [0.0122, 0.047, 0.816], YATAK = [0.0122, 0.047, 0.116];
  // ellerin tüfekteki yeri: tutulan nokta, parmak yönü a, avuç yönü n
  const TUTUS = [{ p: [0, 0.026, 0.205], a: [-0.70, -0.10, 0.70], n: [-0.22, 0.96, 0] }, { p: [0, 0.002, -0.004], a: [0.40, -0.45, 0.80], n: [0.88, 0.47, 0] }];
  const _g = new Float64Array(9), _h = new Float64Array(9), _n = new Float64Array(3), birim = (o, i) => { const l = 1 / (hypot(o[i], o[i + 1], o[i + 2]) || 1e-9); o[i] *= l; o[i + 1] *= l; o[i + 2] *= l; };
  function dik(o) { birim(o, 3); const k = o[3] * o[6] + o[4] * o[7] + o[5] * o[8]; o[6] -= o[3] * k; o[7] -= o[4] * k; o[8] -= o[5] * k; birim(o, 6); }
  // göğse bağlı duruş → kişinin uzayı
  function gogusten(k, L, o) { const R = k.R, G = GOGUS * 9, kb = k.t.kb; nokta(k, GOGUS, L[0] * kb, L[1] * kb, L[2] * kb, o); for (let q = 3; q < 9; q += 3) for (let e = 0; e < 3; e++) o[q + e] = R[G + e * 3] * L[q] + R[G + e * 3 + 1] * L[q + 1] + R[G + e * 3 + 2] * L[q + 2]; }
  const karG = (a, b, w) => { for (let i = 0; i < 9; i++) a[i] += (b[i] - a[i]) * w; };
  const HAZIR = [-0.125, 1.060, 0.245, 0.52, 0.40, 0.76, -0.25, 0.92, -0.25], KOSU = [-0.150, 1.080, 0.235, 0.66, 0.70, 0.30, -0.55, 0.70, -0.42], DOLDUR = [-0.105, 1.045, 0.255, 0.34, -0.30, 0.90, 0.10, 0.95, 0.28], SIRT = [-0.075, 1.075, -0.205, 0.30, 0.95, 0.04, -0.95, 0.30, 0.02];
  // tüfekteki nokta / yön → kişinin uzayı
  function tufekte(S, x, y, z, o, i = 0) { const dx = S[3], dy = S[4], dz = S[5], ux = S[6], uy = S[7], uz = S[8], lx = uy * dz - uz * dy, ly = uz * dx - ux * dz, lz = ux * dy - uy * dx; o[i] = S[0] + lx * x + ux * y + dx * z; o[i + 1] = S[1] + ly * x + uy * y + dy * z; o[i + 2] = S[2] + lz * x + uz * y + dz * z; }
  function yonT(S, x, y, z, o, i) { const dx = S[3], dy = S[4], dz = S[5], ux = S[6], uy = S[7], uz = S[8], lx = uy * dz - uz * dy, ly = uz * dx - ux * dz, lz = ux * dy - uy * dx; o[i] = lx * x + ux * y + dx * z; o[i + 1] = ly * x + uy * y + dy * z; o[i + 2] = lz * x + uz * y + dz * z; }
  function tufekCoz(k) {
    const S = k.S, d = k.dol, r = k.kos, sa = sin(k.zaman * 1.3) * 0.006; for (let e = 0; e < 9; e++) _h[e] = kar(HAZIR[e], KOSU[e], k.yurur ? kar(0.35, 1, r) : 0); _h[1] += sa; gogusten(k, _h, S);
    if (k.wD > 0) { gogusten(k, DOLDUR, _g); _g[1] -= 0.012 * sin(d * 40) * yum(0.40, 0.45, d) * (1 - yum(0.66, 0.70, d)); karG(S, _g, yum(0, 1, k.wD)); }
    if (k.wN > 0) {      // omuza dayalı: namlu tam nişan yönünde
      const w = yum(0, 1, k.wN), p = k.nisE, tp = k.tepme, pe = p + 0.13 * tp * tp, c = cos(pe), s = sin(pe), kb = k.t.kb; nokta(k, GOGUS, -0.112 * kb, 1.486 * kb, 0.100 * kb, _n); const ge = 0.052 * tp;
      _g[3] = 0; _g[4] = s; _g[5] = c; _g[6] = 0.05; _g[7] = c; _g[8] = -s; for (let e = 0; e < 3; e++) _g[e] = _n[e] - _g[3 + e] * (DIP[2] + ge) - _g[6 + e] * DIP[1]; karG(S, _g, w); S[1] -= 0.025 * sin(PI * w);
    }
    if (k.wB > 0) { const w = yum(0, 1, k.wB); gogusten(k, SIRT, _g); karG(S, _g, w); const y = sin(PI * w), R = k.R, G = GOGUS * 9; for (let e = 0; e < 3; e++) S[e] += (-0.30 * R[G + e * 3] + 0.12 * R[G + e * 3 + 1]) * y; }
    dik(S);
  }
  // elin tüfekteki hedefi
  function elTufekte(k, y, H) {
    const q = TUTUS[y], S = y ? k.S : namluS(k), es = k.t.es, n = q.n, a = q.a, l = 1 / hypot(...a); let ln = 1 / hypot(...n); const kk = (a[0] * n[0] + a[1] * n[1] + a[2] * n[2]) * l * ln, nx = n[0] * ln - a[0] * l * kk, ny = n[1] * ln - a[1] * l * kk, nz = n[2] * ln - a[2] * l * kk; ln = 1 / hypot(nx, ny, nz); const N = [nx * ln, ny * ln, nz * ln], A = [a[0] * l, a[1] * l, a[2] * l];
    // avuç yönü: solda a×t, sağda t×a → başparmak yönü
    const s = y ? -1 : 1, t0 = (N[1] * A[2] - N[2] * A[1]) * s, t1 = (N[2] * A[0] - N[0] * A[2]) * s, t2 = (N[0] * A[1] - N[1] * A[0]) * s;
    tufekte(S, q.p[0] - (A[0] * 0.066 + N[0] * 0.0245) * es, q.p[1] - (A[1] * 0.066 + N[1] * 0.0245) * es, q.p[2] - (A[2] * 0.066 + N[2] * 0.0245) * es, H, 0); yonT(S, A[0], A[1], A[2], H, 3); yonT(S, t0, t1, t2, H, 6);
  }
  const karH = (H, B, w) => { for (let i = 0; i < 14; i++) H[i] += (B[i] - H[i]) * w; };
  const HB = new Float64Array(14), HC = new Float64Array(14), NS = new Float64Array(9);
  // kırılmış (açık) namlunun duruşu ve yatağından z kadar geride bir nokta
  function namluS(k) { const a = k.mentese * 0.66, c = cos(a), s = sin(a), S = k.S, o = NS; for (let e = 0; e < 3; e++) { o[3 + e] = S[3 + e] * c - S[6 + e] * s; o[6 + e] = S[6 + e] * c + S[3 + e] * s; } tufekte(S, MENTESE[0], MENTESE[1], MENTESE[2], o, 0); for (let e = 0; e < 3; e++) o[e] -= o[6 + e] * MENTESE[1] + o[3 + e] * MENTESE[2]; return o; }
  function yatakNokta(k, z, o) { tufekte(namluS(k), 0, YATAK[1], YATAK[2] + z, o); }

  // ================= Kişi =================
  const YK = { dusuk: 5, orta: 7, yuksek: 10, ultra: 12 };
  class Iskelet {
    constructor() { this.boneMatrices = new Float32Array(1024); const t = this.boneTexture = new T.DataTexture(this.boneMatrices, 16, 16, T.RGBAFormat, T.FloatType); t.needsUpdate = true; this.boneTextureSize = 16; this.bones = []; this.boneInverses = []; this.frame = -1; }
    update() { }
    dispose() { this.boneTexture.dispose(); }
  }
  const _c = new T.Color(), _m = new T.Matrix4(), YOK = () => { }; let sahne = null; const uyeler = [];
  function ag(k, m0, ad) { const m = new T.SkinnedMesh(k.geo, m0); m.name = 'insan-' + ad; m.skeleton = k.isk; m.bindMode = 'detached'; m.matrixAutoUpdate = false; m.updateMatrixWorld = T.Object3D.prototype.updateMatrixWorld; m.raycast = YOK; m.boundingSphere = k.kure; m.boundingBox = k.geo.boundingBox; return m; }
  const esya = (ust, ad) => { const m = new T.Mesh(esyaG(ad), mal('esya')); m.name = 'ciftci-' + ad; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; m.raycast = YOK; ust.add(m); return m; };
  // Kasketine takılı eski madenci feneri: pirinç hazne, çukur ayna, cam. Kayışı kasketin çevresinden geçer; gece yanar
  const FEN = [0, 1.7788, 0.1705]; let fenG = null, fenCam = null;
  function fenerTak(g) {
    if (typeof Alet === 'undefined' || !Alet.M?.ometal) return null;
    if (!fenG) {
      const { torna, kure, silindir, yer } = Sekil, t = {}, k = new Alet.Kalem({ al: ad => t[ad] ||= new Sekil.Yapi() }), E = yer(0, 1.7835, 0.1255, Math.PI / 2 + 0.10), P = '#b98f45', K = '#7d6232';
      k.g('ometal', torna([[0, 0], [0.0120, 0], [0.0165, 0.003], [0.0176, 0.007], [0.0176, 0.010], [0.0169, 0.0112], [0.0176, 0.0124], [0.0176, 0.0154], [0.0169, 0.0166], [0.0176, 0.0178], [0.0178, 0.0225], [0.0205, 0.0300], [0.0262, 0.0384], [0.0290, 0.0402], [0.0296, 0.0425], [0.0290, 0.0448], [0.0272, 0.0456], [0.0262, 0.0446]], 30), E, P, { oyna: 0 });
      k.g('ometal', torna([[0.0036, 0.0270], [0.0036, 0.0318], [0.0024, 0.0338], [0.0015, 0.0342], [0.0010, 0.0330], [0, 0.0326]], 12), E, K, { oyna: 0 });      // alev memesi
      k.g('ometal', silindir(0.0034, 0.0040, 0.010, 10), yer(0, 1.7990, 0.1400), K).g('ometal', kure([0.0056, 0.0042, 0.0056], 12, 8), yer(0, 1.8105, 0.1400), P);      // ayar düğmesi
      k.k('ometal', 0, 1.7500, 0.1145, 0.022, 0.034, 0.0030, K, 0.0010); for (const s of [-1, 1]) k.g('ometal', kure([0.0022, 0.0022, 0.0014], 8, 6), yer(s * 0.0074, 1.7560, 0.1162), P);
      k.g('oboya', torna([[0.0920, 0], [0.0946, 0.0008], [0.0954, 0.0040], [0.0946, 0.0084], [0.0920, 0.0092]], 44), yer(0, 1.7515, -0.006, 0, 0, 0, [1, 1, 1.195]), '#3d2716', { oyna: 0 });
      k.g('ometal', silindir(0.0030, 0.0030, 0.018, 8), yer(-0.0955, 1.7470, 0.012), P);      // kayış tokası
      fenG = Object.keys(t).map(ad => [t[ad].bitir(), Alet.M[ad]]); fenCam = new T.MeshStandardMaterial({ color: '#d9d4c6', roughness: 0.16, metalness: 1, emissive: '#ffd08a', emissiveIntensity: 0 });
      const c = torna([[0.0262, 0.0446], [0.0258, 0.0428], [0.0238, 0.0378], [0.0206, 0.0336], [0.0164, 0.0304], [0.0112, 0.0283], [0.0060, 0.0274], [0, 0.0272]], 32); c.applyMatrix4(E); fenG.push([c, fenCam]);      // gümüş çukur ayna
    }
    const f = new T.Group(); f.name = 'ciftci-fener'; f.matrixAutoUpdate = false; for (const [ge, ma] of fenG) { const m = new T.Mesh(ge, ma); m.matrixAutoUpdate = false; m.castShadow = ma !== fenCam; m.receiveShadow = true; m.raycast = YOK; f.add(m); } g.add(f); return f;
  }
  const GORUNUS = { sac: '#5d534a', goz: '#4a3320', kirli: 0.62, dip: 0.90, yas: 0.72 };
  function ciftci() {
    const t = tipi(), g = new T.Group(), G = geo(), A = G.userData.aralik, v = t.v, k = {
      g, t, geo: G, isk: new Iskelet(), kure: new T.Sphere(new T.Vector3(0, 0.95, 0), 1.6), lod: 0, hx: 0, hy: 0, hz: 0, hyon: 0, gizli: false, islak: 0, isli: 0, d: {}, adim: null, haber: null, dolu: true, dusSure: 2.6,
      agizM: [new T.Vector3(), new T.Vector3()], namluYon: new T.Vector3(0, 0, 1), fenM: new T.Vector3(), basYon: new T.Vector3(0, 0, 1), tasiM: new T.Matrix4(), basM: new T.Vector3(),
      R: new Float64Array(NK * 9), P: Float64Array.from(t.J), X: new Float32Array(NX), XS: new Float32Array(NX), XY: new Float32Array(NX), S: new Float64Array(9), H0: [new Float64Array(14), new Float64Array(14)], is: null, isAd: '', t0: random() * 60, gec: 1, gecSure: 0.35, zaman: random() * 9,
      faz: random(), kos: 0, guc: 0, v: 0, vx: 0, vz: 0, yaw: 0, wx: 0, wy: 0, wz: 0, ilk: true, yurur: false, donme: 0, wN: 0, wK: 0, sK: 0, wB: 0, wS: 1, wD: 0, dol: 0, dolE: 0, nisE: 0, cirp: 0, tepme: 0, mentese: 0, tKuc: 0,
      F: [0, 1].map(() => ({ bx: 0, bz: 0, yon: 0, kip: 0, u: 0, ox: 0, oy: 0, oz: 0, eg: 0, eg0: 0, y0: 0, ax: 0, ay: 0, az: 0, lx: 0, lz: 0, sure: 0.3, tEg: 0, gy: 0, gy0: 0, gy1: null, son: 0, f0: 0, u0: 0, t0: 0, yon0: 0, ters: 0, bs: 0, iner: 0, kay: 0, px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0 })), ters: 0, yg: 0, vg: 0, vh: 0, en: 0, egim: 0, cik: 1, H: new Float64Array(6), bakH: 0, bakP: 0, bakX: 0, bakY: 0, bakT: 0, kirp: 0, kirpT: random() * 4, gozX: 0, gozY: 0, vurE: 0,
    }; k.is = dur; g.name = 'ciftci'; for (let i = 0; i < NK; i++) k.R[i * 9] = k.R[i * 9 + 4] = k.R[i * 9 + 8] = 1; dur(k.X, 0, k); k.adimF = (x, z, yon) => k.adim && k.adim(x, k.wy, z, yon, k.v);
    const B = k.isk.boneMatrices, renk = (i, c) => { _c.set(c); B[i] = _c.r; B[i + 1] = _c.g; B[i + 2] = _c.b; }; renk(964, GORUNUS.sac); B[967] = GORUNUS.kirli; renk(968, GORUNUS.goz); B[971] = GORUNUS.dip; B[972] = 1 / v.s; B[973] = v.dip; B[974] = v.bas; B[975] = GORUNUS.yas; const te = v.mt.find(q => q[2] === 10); _c.set(te[0]); B[976] = _c.r; B[977] = 0; B[978] = _c.g; B[979] = _c.b;
    const gv = k.govde = ag(k, mal('giysi'), 'govde'), tn = k.ten = ag(k, mal('ten'), 'ten'); gv.castShadow = gv.receiveShadow = tn.receiveShadow = true; gv.customDepthMaterial = golgeMal(); gv.onBeforeRender = () => { const a = A[k.lod + 1]; G.setDrawRange(a[0], a[1]); }; tn.onBeforeRender = () => { G.setDrawRange(A[0][0], A[0][1]); }; gv.onBeforeShadow = () => { const a = A[k.lod === 0 ? 2 : 3]; G.setDrawRange(a[0], a[1]); };
    g.add(gv, tn); k.tG = esya(g, 'tufek_govde'); k.tN = esya(g, 'tufek_namlu'); k.fen = fenerTak(g); k.cekic = esya(g, 'cekic'); k.cekic.visible = false; k.fis = [esya(g, 'fisek'), esya(g, 'fisek')]; k.fis.forEach(f => { f.visible = false; }); g.matrixAutoUpdate = false; sahne.add(g); uyeler.push(k); return k;
  }
  function birak(k) { const i = uyeler.indexOf(k); if (i >= 0) uyeler.splice(i, 1); k.dolu = false; k.isk.dispose(); k.g.removeFromParent(); }

  // ---------- Durum seç, zamanla ilerlet ----------
  function ilerle(k, dt) {
    const d = k.d, wx = k.hx, wy = k.hy, wz = k.hz, yaw = k.hyon;
    if (k.ilk || hypot(wx - k.wx, wz - k.wz) > 2.5 || abs(wy - k.wy) > 1.6) {
      k.ilk = false; k.wx = wx; k.wz = wz; k.yaw = yaw; k.vx = k.vz = k.v = 0;
      for (let i = 0; i < 2; i++) { const F = k.F[i], o = AY[i], ex = k.X[o] * k.t.kb, ez = k.X[o + 1] * k.t.kb + k.t.zb; F.kip = 0; F.eg = 0; F.yon = yaw + k.X[o + 2]; F.bx = wx + cos(yaw) * ex + sin(yaw) * ez; F.bz = wz - sin(yaw) * ex + cos(yaw) * ez; bilekAt(k.t, 0); F.gy = wy; F.ax = F.px = F.bx + sin(F.yon) * abF; F.az = F.pz = F.bz + cos(F.yon) * abF; F.py = wy + abY; F.ay = abY; F.rx = F.ry = F.rz = 0; }
      k.yg = 0; k.vg = 0; k.vh = 0; k.en = 0; k.egim = 0; k.wy = wy; k.yurur = false;
    }
    const h = max(dt, 1e-4), mx = wx - k.wx, mz = wz - k.wz, gx = mx / h, gz = mz / h, yol = hypot(mx, mz); if (yol / h < 9) k.vh += (yol / h - k.vh) * (1 - exp(-h / 0.02)); const a = 1 - exp(-h / (k.vh < 0.4 * k.v ? 0.045 : 0.11)); if (yol > 1e-4) k.egim += (min(1, abs(wy - k.wy) / yol) - k.egim) * (1 - exp(-yol / 0.22)); if (abs(wy - k.wy) > 1e-4) k.cik = wy > k.wy ? 1 : 0; if (hypot(gx, gz) < 9) { k.vx += (gx - k.vx) * a; k.vz += (gz - k.vz) * a; } k.v = hypot(k.vx, k.vz); const dy = acf(yaw - k.yaw) / h; k.donme += (kis(dy, -6, 6) - k.donme) * (1 - exp(-h / 0.14));
    k.wx = wx; k.wy = wy; k.wz = wz; k.yaw = yaw; k.zaman += dt; k.t0 += dt; k.gec = min(1, k.gec + dt / k.gecSure);
    // hangi iş
    const git = min(k.v, 1.5 * k.vh) > (k.is === yuru ? 0.22 : 0.36), ad = d.dus ? 'dus' : d.ucus ? 'ucus' : git ? 'yuru' : d.is && IS[d.is] ? d.is : 'dur'; if (ad !== k.isAd) { k.XS.set(k.X); k.gec = 0; k.gecSure = ad === 'dus' ? 0.10 : ad === 'ucus' ? 0.16 : ad === 'cok' || k.isAd === 'cok' ? 0.34 : ad === 'yuru' || k.isAd === 'yuru' ? 0.26 : 0.24; k.isAd = ad; k.is = ad === 'dur' ? dur : ad === 'yuru' ? yuru : IS[ad]; if (ad !== 'dur' && ad !== 'yuru') k.t0 = 0; k.vurE = 0; }
    // yumuşayan ağırlıklar
    const y = (e, hd, s) => e + (hd - e) * (1 - exp(-dt / s)), dog = (e, hd, s) => (e < hd ? min(hd, e + dt / s) : max(hd, e - dt / s)), dusu = ad === 'dus', isli = ad === 'cak' || ad === 'cok' || ad === 'kapi' || ad === 'ucus' || ad === 'uzgun' || ad === 'sevin', kc = d.kucak && !dusu ? 1 : 0; if (kc) { k.tKuc += dt; k.sK = yum(0.08, 0.55, k.tKuc); } else k.tKuc = 0; k.wK = dog(k.wK, kc, 0.16); k.wB = dog(k.wB, kc || isli || dusu || d.silahsiz ? 1 : 0, 0.30); k.wS = 1 - k.wB;
    const dl = d.dolum > 0 && d.dolum < 1 ? d.dolum : 0; k.dol = dl; k.wD = dog(k.wD, dl > 0 && dl < 0.90 ? 1 : 0, 0.22); k.wN = dog(k.wN, d.nisan && !dl && !kc && !dusu && !isli ? 1 : 0, 0.13); k.nisE = y(k.nisE, kis(d.egim || 0, -1.25, 1.35), 0.035); k.cirp = y(k.cirp, d.cirpin ? 1 : 0, 0.08); k.tepme = max(0, k.tepme - dt * 5.2);
    // kırma: namlu 0,07–0,17 arasında açılır (kovanlar fırlar), 0,79–0,85 arasında kapanır
    k.mentese = dl ? yum(0.07, 0.17, dl) * (1 - yum(0.79, 0.85, dl)) : 0; if (dl) { const g = (e, ad2) => { if (k.dolE < e && dl >= e && k.haber) k.haber(ad2, k); }; g(0.08, 'kir'); g(0.17, 'kovan'); g(0.50, 'sur'); g(0.64, 'sur'); g(0.85, 'kapat'); } k.dolE = dl;
    if (ad === 'cak') { const e = kesir(k.t0 / 0.56); if (k.vurE < 0.78 && e >= 0.78 && k.haber) k.haber('cekic', k); k.vurE = e; }
    adimlar(k, dt, mx, mz, k.adimF);
    // göz kırpma ve bakışlar
    k.kirpT -= dt; if (k.kirpT < 0) k.kirpT = 1.6 + random() * 4.2; k.kirp = 0.10 + (k.kirpT < 0.16 ? 0.90 * sin(k.kirpT / 0.16 * PI) : 0) + (dusu && k.t0 < 1.1 ? 0.5 : 0); k.bakT -= dt; if (k.bakT < 0) { k.bakT = 1.6 + random() * 3.5; k.bakX = random() < 0.35 ? 0 : (random() - 0.5) * 1.3; k.bakY = (random() - 0.6) * 0.24; }
    const b = k.X[BK], e = 1 - exp(-h / 0.22), g = 1 - exp(-h / 0.05); k.bakH += (k.bakX * b - k.bakH) * e; k.bakP += (k.bakY * b - k.bakP) * e; k.gozX += (kis((k.bakX * b - k.bakH) * 0.5, -0.32, 0.32) - k.gozX) * g; k.gozY += (kis(-(k.bakY * b - k.bakP) * 0.5, -0.12, 0.12) - k.gozY) * g;
  }

  // ---------- Duruşu hesapla ----------
  const TP = new Float64Array(3);
  function coz(k, dt) {
    const t = k.t, X = k.X, Y = k.XY, kb = t.kb, R = k.R, P = k.P, J = t.J, yr = k.yurur, yurIs = k.is === yuru || k.is === dur; k.is(Y, k.t0, k);
    if (k.gec < 1) { const u = yum(0, 1, k.gec), S = k.XS; for (let i = 0; i < NX; i++) X[i] = S[i] + (Y[i] - S[i]) * u; for (let y = 0; y < 2; y++) { const o = AY[y]; X[o] = Y[o]; X[o + 1] = Y[o + 1]; X[o + 2] = Y[o + 2]; X[SER + y] = Y[SER + y]; } } else X.set(Y);
    // kucak: kollar sansarı taşır
    if (k.wK > 0) { Y.set(X); kucak(Y, k.zaman, k.sK, k.cirp); const w = yum(0, 1, k.wK); for (let i = 0; i < NX; i++) if (i < AY[0] || i > SER + 1) X[i] += (Y[i] - X[i]) * w; }
    // nişan: gövde yan döner, baş dipçiğe yatar; fişek sürerken önüne bakar
    const N = yum(0, 1, k.wN), eg = k.nisE; { const tp = k.tepme * k.tepme; X[GW] = kar(X[GW], -0.34 - X[KW] - 0.05 * tp, N); X[BW] = kar(X[BW], -0.16, N); X[GP] += (-eg * 0.34 + 0.07 - 0.10 * tp) * N; X[BP] += (-eg * 0.20 + 0.04 - 0.05 * tp) * N; X[KP] -= eg * 0.06 * N; X[HW] = kar(X[HW], 0.44, N); X[HP] = kar(X[HP], -eg * 0.42 + 0.22 - 0.06 * tp, N); X[HR] = kar(X[HR], -0.27, N); X[KZ] += 0.02 * N - 0.03 * tp * N; X[HP] -= eg * 0.45 * (1 - N) * (yurIs ? 1 : 0); }
    if (k.wD > 0) { const w = yum(0, 1, k.wD); X[HP] = kar(X[HP], 0.46, w); X[HW] = kar(X[HW], -0.06, w); X[GP] += 0.05 * w; }
    // nefes, bakış, dönüşe yatma
    const nf = X[NF] * (1 + 1.6 * k.kos), ns = sin(k.zaman * (1.55 + 1.2 * k.kos)) * nf, dn = kis(k.donme, -3, 3) * (yr ? 1 : 0.5); X[GP] -= 0.010 * ns; X[HP] += 0.007 * ns; X[KO[0] + 13] += 0.012 * ns; X[KO[1] + 13] += 0.012 * ns; X[GW] += dn * 0.055; X[HW] += dn * 0.085 + k.bakH; X[HP] += k.bakP; X[KR] -= dn * k.v * 0.020; X[BR] -= dn * k.v * 0.008;
    // ---- kalça ----
    const f = k.faz, r = k.kos, g = k.yg, cy = cos(k.yaw), sy = sin(k.yaw); let kx = X[KX] * kb, ky = X[KY] * kb, kz = X[KZ] * kb;
    if (g > 0.002) { const H = k.H, q = 4 * PI * f; kx += 0.018 * kb * (1 - 0.5 * r) * g * sin(2 * PI * (f - 0.06)); ky = kar(ky, (H[0] + H[1] * cos(q) + H[2] * sin(q) + H[3] * cos(2 * q) + H[4] * sin(2 * q) - 0.9365 + 0.003 - 0.045 * yum(0.08, 0.24, k.egim)) * kb, g); }
    euler(R, 0, X[KW], X[KP], X[KR]); P[0] = kx; P[1] = J[1] - 0.006 * kb + ky; P[2] = J[2] + kz;
    // bacak yetişsin diye kalça alçalır
    let en = 0; for (let i = 0; i < 2; i++) { const F = k.F[i], wx = F.ax - k.wx, wz = F.az - k.wz, u = UYL[i], lx = cy * wx - sy * wz, lz = sy * wx + cy * wz; F.lx = lx; F.lz = lz; if (F.kip) continue; cocuk(k, u, KALCA); const dx = P[u * 3] - lx, dz = P[u * 3 + 2] - lz, Lm = (t.Lb1 + t.Lb2) * 0.9985, q = Lm * Lm - dx * dx - dz * dz, m = F.ay + sqrt(max(0.04, q)) - P[u * 3 + 1]; if (m < en) en = m; }
    en = max(en, (yurIs ? -0.07 - 0.10 * yum(0.08, 0.24, k.egim) : -0.42) * kb); { const q = (en - k.en) * (1 - exp(-dt / (en < k.en ? 0.05 : 0.10))), m = (yurIs ? 0.55 + 0.25 * r : 2) * dt; en = k.en += kis(q, -m, m); } P[1] += en;
    // ---- omurga ----
    cocuk(k, BEL, KALCA); euler(TA, 0, X[BW], X[BP], X[BR]); carp(R, 9, R, 0, TA, 0); cocuk(k, GOGUS, BEL); euler(TA, 0, X[GW], X[GP], X[GR]); carp(R, 18, R, 9, TA, 0);
    cocuk(k, BOYUN, GOGUS); euler(TA, 0, X[HW] * 0.40, X[HP] * 0.45, X[HR] * 0.45); carp(R, 27, R, 18, TA, 0); cocuk(k, BAS, BOYUN); euler(TA, 0, X[HW] * 0.60, X[HP] * 0.55, X[HR] * 0.55); carp(R, 36, R, 27, TA, 0);
    for (let i = 0; i < 2; i++) { const F = k.F[i]; bacak(k, i, F.lx, F.ay, F.lz, acf(F.yon - k.yaw), F.eg, F.tEg, X[DZ + i] + (yr ? 0 : 0.06)); }
    // ---- tüfek, sonra kollar ----
    tufekCoz(k); const ce = X[CER], G = GOGUS * 9, dl = k.dol;
    for (let y = 0; y < 2; y++) {
      const o = KO[y], H = k.H0[y], a = X[o] * kb, b = X[o + 1] * kb, c = X[o + 2] * kb; nokta(k, GOGUS, a, b, c, TP); H[0] = kar(TP[0], a, ce); H[1] = kar(TP[1], b, ce); H[2] = kar(TP[2], c, ce);
      for (let q = 3; q < 9; q += 3) for (let e = 0; e < 3; e++) H[q + e] = kar(R[G + e * 3] * X[o + q] + R[G + e * 3 + 1] * X[o + q + 1] + R[G + e * 3 + 2] * X[o + q + 2], X[o + q + e], ce); for (let e = 9; e < 14; e++) H[e] = X[o + e];
      // tüfeği tutan el; sırta atarken önce sol, sonra sağ el bırakır
      const w = 1 - yum(y ? 0.40 : 0.05, y ? 0.80 : 0.35, k.wB); if (w > 0) {
        elTufekte(k, y, HB); HB[9] = y ? 0.14 - 0.38 * N : 0.26 - 0.30 * N; HB[10] = y ? 0.84 : 0.70; HB[11] = y ? 0.84 - 0.36 * N : 0.62; HB[12] = y ? 0.62 : 0.30; HB[13] = 0.02;
        if (y && dl) {      // fişekleri göğsündeki fişeklikten alır, yatağa sürer
          const al = yum(0.18, 0.27, dl) * (1 - yum(0.36, 0.46, dl)), su = yum(0.36, 0.46, dl) * (1 - yum(0.70, 0.77, dl)), it = 0.030 * (yum(0.46, 0.50, dl) * (1 - yum(0.53, 0.57, dl)) + yum(0.60, 0.64, dl) * (1 - yum(0.68, 0.72, dl))), Q = HC;
          if (al > 0) { nokta(k, GOGUS, -0.085 * kb, 1.165 * kb, 0.200 * kb, TP); Q[0] = TP[0]; Q[1] = TP[1]; Q[2] = TP[2]; Q[3] = 0.78; Q[4] = 0.20; Q[5] = -0.42; Q[6] = 0.2; Q[7] = 0.9; Q[8] = 0.35; Q[9] = 0.1; Q[10] = 0.55; Q[11] = 0.40; Q[12] = 0.55; Q[13] = 0; karH(HB, Q, al); }
          if (su > 0) { yatakNokta(k, -0.120 + it, TP); Q[0] = TP[0] - 0.050; Q[1] = TP[1] + 0.055; Q[2] = TP[2] - 0.055; Q[3] = 0.45; Q[4] = -0.55; Q[5] = 0.72; Q[6] = 0.30; Q[7] = 0.80; Q[8] = 0.45; Q[9] = 0.25; Q[10] = 0.60; Q[11] = 0.42; Q[12] = 0.55; Q[13] = 0.03; karH(HB, Q, su); }
        }
        karH(H, HB, w);
      }
      kolCoz(k, y, H); parmaklar(k, y, H[10], H[11], H[12]);
    }
    kop(k, SAPKA, BAS); P[SAPKA * 3] = P[12]; P[SAPKA * 3 + 1] = P[13]; P[SAPKA * 3 + 2] = P[14];
    for (let e = SAPKA + 1; e < KOLT[0]; e++) { kop(k, e, KALCA); P[e * 3] = P[0]; P[e * 3 + 1] = P[1]; P[e * 3 + 2] = P[2]; }
  }

  // Eldeki eşyanın dönüşümü: y başparmak yönü, z parmak yönü
  function eldeki(k, y, M) {
    const C = k.t.C.el[y], q = EL[y] * 9, R = k.R, s = k.t.es, d = (e, i) => R[q + e * 3] * C[i] + R[q + e * 3 + 1] * C[i + 1] + R[q + e * 3 + 2] * C[i + 2]; nokta(k, EL[y], k.t.AV[y][0], k.t.AV[y][1], k.t.AV[y][2], TP);
    const zx = d(0, 0), zy = d(1, 0), zz = d(2, 0), yx = d(0, 3), yy = d(1, 3), yz = d(2, 3); M[0] = (yy * zz - yz * zy) * s; M[1] = (yz * zx - yx * zz) * s; M[2] = (yx * zy - yy * zx) * s; M[3] = 0; M[4] = yx * s; M[5] = yy * s; M[6] = yz * s; M[7] = 0; M[8] = zx * s; M[9] = zy * s; M[10] = zz * s; M[11] = 0; M[12] = TP[0]; M[13] = TP[1]; M[14] = TP[2]; M[15] = 1;
  }
  const duruM = (S, M) => { const dx = S[3], dy = S[4], dz = S[5], ux = S[6], uy = S[7], uz = S[8]; M[0] = uy * dz - uz * dy; M[1] = uz * dx - ux * dz; M[2] = ux * dy - uy * dx; M[3] = 0; M[4] = ux; M[5] = uy; M[6] = uz; M[7] = 0; M[8] = dx; M[9] = dy; M[10] = dz; M[11] = 0; M[12] = S[0]; M[13] = S[1]; M[14] = S[2]; M[15] = 1; };
  function dikM(M) { const n = i => { const l = 1 / (hypot(M[i], M[i + 1], M[i + 2]) || 1e-9); M[i] *= l; M[i + 1] *= l; M[i + 2] *= l; }; n(4); const k = M[4] * M[8] + M[5] * M[9] + M[6] * M[10]; M[8] -= M[4] * k; M[9] -= M[5] * k; M[10] -= M[6] * k; n(8); M[0] = M[5] * M[10] - M[6] * M[9]; M[1] = M[6] * M[8] - M[4] * M[10]; M[2] = M[4] * M[9] - M[5] * M[8]; }
  function yaz(k) {
    const { R, P, t } = k, J = t.J, B = k.isk.boneMatrices;
    for (let b = 0, i = 0, r = 0, j = 0; b < NK; b++, i += 16, r += 9, j += 3) { const x = J[j], y = J[j + 1], z = J[j + 2]; B[i] = R[r]; B[i + 1] = R[r + 3]; B[i + 2] = R[r + 6]; B[i + 4] = R[r + 1]; B[i + 5] = R[r + 4]; B[i + 6] = R[r + 7]; B[i + 8] = R[r + 2]; B[i + 9] = R[r + 5]; B[i + 10] = R[r + 8]; B[i + 12] = P[j] - R[r] * x - R[r + 1] * y - R[r + 2] * z; B[i + 13] = P[j + 1] - R[r + 3] * x - R[r + 4] * y - R[r + 5] * z; B[i + 14] = P[j + 2] - R[r + 6] * x - R[r + 7] * y - R[r + 8] * z; B[i + 15] = 1; }
    B[960] = k.kirp; B[961] = k.gozX; B[962] = k.gozY; B[963] = k.isli; B[980] = k.islak; k.isk.boneTexture.needsUpdate = true;
    const g = k.g, c = cos(k.yaw), s = sin(k.yaw), W = g.matrix.elements; W[0] = c; W[1] = 0; W[2] = -s; W[3] = 0; W[4] = 0; W[5] = 1; W[6] = 0; W[7] = 0; W[8] = s; W[9] = 0; W[10] = c; W[11] = 0; W[12] = k.wx; W[13] = k.wy; W[14] = k.wz; W[15] = 1; g.matrixWorldNeedsUpdate = true;
    if (k.fen) { for (let i = 0, M = k.fen.matrix.elements; i < 16; i++) M[i] = B[BAS * 16 + i]; k.fen.matrixWorldNeedsUpdate = true; k.fenM.set(FEN[0], FEN[1], FEN[2]).applyMatrix4(k.fen.matrix).applyMatrix4(g.matrix); } k.basYon.set(R[BAS * 9 + 2], R[BAS * 9 + 5], R[BAS * 9 + 8]).transformDirection(g.matrix);
    const N = namluS(k); duruM(k.S, k.tG.matrix.elements); duruM(N, k.tN.matrix.elements); k.tG.matrixWorldNeedsUpdate = k.tN.matrixWorldNeedsUpdate = true; for (let e = 0; e < 2; e++) k.agizM[e].set(e ? -AGIZ[0] : AGIZ[0], AGIZ[1], AGIZ[2]).applyMatrix4(k.tN.matrix).applyMatrix4(g.matrix); k.namluYon.set(N[3], N[4], N[5]).transformDirection(g.matrix);
    // elindeki iki fişek: fişeklikten alınınca görünür, yatağa sürülünce kaybolur
    const dl = k.dol; k.fis.forEach((f, i) => {
      const gz = dl > 0.27 && dl < (i ? 0.66 : 0.52); f.visible = gz; if (!gz) return; const M = f.matrix.elements, E = _m.elements, yk = yum(0.40, 0.47, dl) * (i ? yum(0.53, 0.62, dl) : 1); eldeki(k, 1, E);
      tufekte(N, (i ? -1 : 1) * AGIZ[0], YATAK[1], YATAK[2] - 0.055 + 0.075 * yum(i ? 0.60 : 0.46, i ? 0.66 : 0.52, dl), TP); for (let e = 0; e < 3; e++) { M[4 + e] = kar(E[4 + e], N[3 + e], yk); M[8 + e] = kar(E[8 + e], N[6 + e], yk); M[12 + e] = kar(E[12 + e] + E[4 + e] * (0.018 + 0.022 * i) + E[8 + e] * 0.035, TP[e], yk); } M[3] = M[7] = M[11] = 0; M[15] = 1; dikM(M); f.matrixWorldNeedsUpdate = true;
    });
    k.cekic.visible = k.isAd === 'cak'; if (k.cekic.visible) { eldeki(k, 1, k.cekic.matrix.elements); k.cekic.matrixWorldNeedsUpdate = true; }
    // sansarın kucaktaki yeri: karnı iki ön kolun üstünde, göğse yaslı; boyu sağdan sola yatar (+z = kişinin solu)
    { const a = k.H0[0], b = k.H0[1], q = GOGUS * 9, M = k.tasiM.elements, lx = R[q], ly = R[q + 3], lz = R[q + 6], ux = R[q + 1], uy = R[q + 4], uz = R[q + 7], fx = R[q + 2], fy = R[q + 5], fz = R[q + 8]; M[0] = -fx; M[1] = -fy; M[2] = -fz; M[3] = 0; M[4] = ux; M[5] = uy; M[6] = uz; M[7] = 0; M[8] = lx; M[9] = ly; M[10] = lz; M[11] = 0; M[12] = (a[0] + b[0]) / 2 - fx * 0.060; M[13] = (a[1] + b[1]) / 2 - fy * 0.060 + 0.030; M[14] = (a[2] + b[2]) / 2 - fz * 0.060; M[15] = 1; k.tasiM.premultiply(g.matrix); }
    k.basM.set(P[12], P[13] + 0.40, P[14]).applyMatrix4(g.matrix);
  }

  let sonMs = 0;
  function guncelle(dt, kam) {
    const b = performance.now(); for (const k of uyeler) {
      const gz = !k.gizli; if (k.g.visible !== gz) k.g.visible = gz; if (!gz) { k.ilk = true; continue; }
      ilerle(k, dt); const uz = kam ? hypot(kam.position.x - k.wx, kam.position.y - k.wy - 1, kam.position.z - k.wz) : 0, yk = YK[Gorsel.kalite] || 10, l = k.lod; k.lod = uz < (l === 0 ? yk + 0.5 : yk - 0.5) ? 0 : uz < (l <= 1 ? 40 : 38) ? 1 : 2; k.ten.visible = k.lod === 0; coz(k, dt); yaz(k);
    } sonMs = performance.now() - b;
  }
  function ates(k) { k.tepme = 1; }

  // ---------- Hazırlık: her adım kısa, sayfa donmaz ----------
  const nefes = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  let soz = null;
  function hazirla(scene) { sahne = scene; return soz ??= (async () => { bn = Gorsel.A.doku >= 1024 ? 512 : 256; RB = new Uint8Array(bn * bn * 4 * NKT); NB = new Uint8Array(bn * bn * 4 * NKT); for (let i = 0; i < NKT; i++) { dokuKatman(i); await nefes(); } dokuBitir(); await nefes(); geo(); for (const a in V.esya) esyaG(a); return true; })(); }
  return { hazirla, ciftci, birak, guncelle, ates, fenerYak(v) { if (fenCam) fenCam.emissiveIntensity = v * 9; }, IS, TUTUS, HAZIR, KOSU, DOLDUR, SIRT, esyaG, mal, set zeminY(f) { zeminY = f; }, set basamak(f) { basamak = f; }, get olcum() { return { ms: +sonMs.toFixed(3) }; } };
})();
