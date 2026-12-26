// Oyunun kendi sahnesi (sahne.js) ile deneme. await foto('ad', [{ once(), kare, dt }], sütun) · don(n)
const ADIMLAR = [], T0 = performance.now(); let gor = null, oncesi = null;
Sahne.hazirla(document.getElementById('sahne'), (o, ad) => { if (!ADIMLAR.length || ADIMLAR.at(-1)[0] !== ad) ADIMLAR.push([ad, Math.round(performance.now() - T0)]); document.title = Math.round(o * 100) + '% ' + ad; }, Q.get('saat') || 'ikindi').then(() => { Gorsel.sabit = true; Gorsel.dinamik = 1; window.SURE = Math.round(performance.now() - T0); document.title = 'hazir'; });
function don(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) { oncesi?.(dt); Sahne.ciz(dt, gor); } return Gorsel.olcum; }
async function foto(ad, L, sut = 1, o = {}) {
  const W = o.W || 1500, H = o.H || 900; let c = document.getElementById('pano'); if (!c) { c = document.createElement('canvas'); c.id = 'pano'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;object-fit:contain'; document.body.append(c); }
  const S = document.getElementById('sahne'), sat = Math.ceil(L.length / sut); c.width = W; c.height = H; const x = c.getContext('2d'), w = W / sut, h = H / sat, oran = w / h; let r; const M = [];
  L.forEach((v, i) => { v.once?.(); r = don(v.kare || 2, v.dt || 1 / 60); M.push(r.cagri + '/' + Math.round(r.ucgen / 1e4) / 100); const kw = Math.min(S.width, S.height * oran), kh = kw / oran; x.drawImage(S, (S.width - kw) / 2, (S.height - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 2, h - 2); });
  return (await kaydet(ad, null, W)) + ' ' + JSON.stringify(r) + ' ' + M.join(' ');
}
// gerçek kare süresi (ms): ekran kartının bitirmesi beklenir
function sure(n = 14) { const g = Gorsel.ren.getContext(), b = new Uint8Array(4), oku = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); don(3); oku(); const t = performance.now(); for (let i = 0; i < n; i++) { don(1); oku(); } return +((performance.now() - t) / n).toFixed(1); }
