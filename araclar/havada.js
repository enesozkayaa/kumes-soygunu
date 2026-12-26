// =============================================================
// HAVADA DURAN VAR MI? (oyun bunu yüklemez): her eşyayı tek tek kurar, parçalarının birbirine ya da yere, duvara değip değmediğine bakar.
//   havada()  → ['tezgah#0 (9.5,9.1): icamsi (-1.20,0.97,-0.24) …', …]
//   · HAVADA: hiçbir şeye değmeyen parça öbeği · TAŞMIŞ: üstünde durduğu şeyin dışına merkezinden taşan parça
//   · GENİŞ: eşyanın dünyadaki yerinin (çarpışma kutusunun) dışına 12 cm'den çok taşan parça
// Çalıştırdıktan sonra sayfayı yenile: eşyalar ikinci kez kurulduğu için oynak eşya listesi şişer.
// =============================================================
window.havada = ({ pay = 0.014, tas = 0.12 } = {}) => {
  const D = Dunya, T = THREE, C = [], say = {}, oy0 = Esya.OYNAR.length;
  class Olcu {
    constructor() { this.L = []; this.esik = 1e9; }
    al(ad) { const L = this.L; return { ekle(geo, m) { if (!geo.boundingBox) geo.computeBoundingBox(); const b = geo.boundingBox.clone().applyMatrix4(m); L.push({ ad, b }); }, get P() { const b = new T.Box3(), v = new T.Vector3(); L.push({ ad, b, yuz: 1 }); return { length: 0, push(...q) { for (let i = 0; i + 2 < q.length; i += 3) b.expandByPoint(v.set(q[i], q[i + 1], q[i + 2])); } }; }, N: [], C: [], U: [], I: [] }; }
    uAl() { return { ekle() { }, P: [], N: [], C: [], U: [], I: [] }; }
  }
  for (const e of D.ESYALAR) {
    const daire = e.r !== undefined, no = (say[e.tip] = (say[e.tip] ?? -1) + 1), f = Esya.YAP[e.tip + (daire ? 'D' : '')]; if (!f) { C.push('MODEL YOK ' + e.tip); continue; }
    const o = new Olcu(), k = new Alet.Kalem(o), yat = e.yon === 'g' || e.yon === 'k', w = daire ? e.r * 2 : yat ? e.x2 - e.x1 : e.z2 - e.z1, d = daire ? e.r * 2 : yat ? e.z2 - e.z1 : e.x2 - e.x1;
    try { if (daire) f(k, e.r, e.h, no); else f(k, w, d, e.h, no); } catch (h) { C.push(`HATA ${e.tip}#${no}: ${h.message}`); continue; }
    const L = o.L.filter(q => !q.b.isEmpty()), ad = `${e.tip}#${no} (${((e.x1 ?? e.x)).toFixed(1)},${((e.z1 ?? e.z)).toFixed(1)} k${e.kat ?? 0})`, yaz = q => `${q.ad} [${q.b.min.toArray().map(v => v.toFixed(2)).join(' ')} … ${q.b.max.toArray().map(v => v.toFixed(2)).join(' ')}]`;
    // birbirine değen parçalar aynı öbek; yere (y ≤ 3 cm) ya da arka duvara değen öbek sağlamdır
    const n = L.length, kok = [...Array(n).keys()], bul = i => { while (kok[i] !== i) i = kok[i] = kok[kok[i]]; return i; }, deger = (a, b) => a.min.x <= b.max.x + pay && a.max.x >= b.min.x - pay && a.min.y <= b.max.y + pay && a.max.y >= b.min.y - pay && a.min.z <= b.max.z + pay && a.max.z >= b.min.z - pay;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (deger(L[i].b, L[j].b)) { const a = bul(i), b = bul(j); if (a !== b) kok[a] = b; }
    const saglam = new Set(); L.forEach((q, i) => { if (q.b.min.y <= 0.03 || (!daire && q.b.min.z <= -d / 2 + 0.03)) saglam.add(bul(i)); }); const obek = new Map(); L.forEach((q, i) => { const b = bul(i); if (!saglam.has(b)) { if (!obek.has(b)) obek.set(b, []); obek.get(b).push(q); } });
    for (const O of obek.values()) { const b = new T.Box3(); O.forEach(q => b.union(q.b)); C.push(`HAVADA ${ad}: ${O.length} parça ${yaz({ ad: [...new Set(O.map(q => q.ad))].join('+'), b })}`); }
    // üstünde durduğu şeyin dışına taşan
    for (const q of L) { if (q.b.min.y < 0.12 || q.yuz) continue; const cx = (q.b.min.x + q.b.max.x) / 2, cz = (q.b.min.z + q.b.max.z) / 2, en = Math.max(q.b.max.x - q.b.min.x, q.b.max.z - q.b.min.z); if (en < 0.05) continue; let alt = 0, ic = 0, bag = 0; for (const s of L) { if (s === q || !deger(q.b, s.b)) continue; if (Math.abs(s.b.max.y - q.b.min.y) < 0.022) { alt++; if (cx > s.b.min.x && cx < s.b.max.x && cz > s.b.min.z && cz < s.b.max.z) ic++; } else bag++; } if (alt && !ic && !bag) C.push(`TAŞMIŞ ${ad}: ${yaz(q)}`); }
    // çarpışma kutusunun dışına taşan (duvara asılı üst raflar, alçak süsler sayılmaz)
    for (const q of L) { if (q.b.min.y > 1.3 || q.b.max.y < 0.10) continue; const t = Math.max(-w / 2 - q.b.min.x, q.b.max.x - w / 2, -d / 2 - q.b.min.z, q.b.max.z - d / 2); if (t > tas) C.push(`GENİŞ ${ad} +${t.toFixed(2)}: ${yaz(q)}`); }
  }
  Esya.OYNAR.length = oy0; return C;
};
