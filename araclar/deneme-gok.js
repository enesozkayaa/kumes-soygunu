// Gökyüzü denemesi: deneme-ev ile birlikte (ev=0&bahce=0). await gokFoto('ad', ['ikindi','aksam'], fov)
async function gokFoto(ad, saatler, o = {}) {
  const L = []; for (const s of saatler) for (const b of o.yon || [[-10, 5, -5], [8, 4, 8]]) L.push({ p: [0, 1.6, 0], b, fov: o.fov || 62, once: () => { if (Gok.secili !== s) saat(s); } });
  return foto(ad, L, o.sut || (o.yon || [0, 0]).length, { W: o.W || 2000, H: o.H || 600 * saatler.length });
}
