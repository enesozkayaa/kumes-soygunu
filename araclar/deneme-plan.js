// Ev planını kuşbakışı çizer: await plan('ad')
async function plan(ad) {
  const c = document.createElement('canvas'), S = 24; c.width = 1500; c.height = 1080; const x = c.getContext('2d'); x.fillStyle = '#f4efe4'; x.fillRect(0, 0, 1500, 1080); const D = Dunya;
  const renk = { duvar: '#5b4a3a', kafes: '#777', kafesKapi: '#c93', merd: '#b98', esya: '#7fb069', esyaY: '#3f7d3a', direk: '#a0522d', baca: '#844', parapet: '#999' };
  [0, 1].forEach(kat => { const ox = kat * 745 + 370, oz = 70; x.save(); x.beginPath(); x.rect(kat * 745, 0, 742, 560); x.clip(); const X = v => ox + v * S, Z = v => oz + v * S;
    x.strokeStyle = '#ddd'; for (let i = -16; i <= 16; i += 2) { x.beginPath(); x.moveTo(X(i), Z(-3)); x.lineTo(X(i), Z(22)); x.stroke(); }
    D.KUTULAR[kat].forEach(k => { x.fillStyle = renk[k.tur] || '#bbb'; x.fillRect(X(k.x1), Z(k.z1), (k.x2 - k.x1) * S, (k.z2 - k.z1) * S); if (k.tip) { x.fillStyle = '#000'; x.font = '10px system-ui'; x.fillText(k.tip, X(k.x1) + 1, Z((k.z1 + k.z2) / 2) + 3); } });
    D.DAIRELER[kat].forEach(k => { x.fillStyle = renk[k.tur] || '#bbb'; x.beginPath(); x.arc(X(k.x), Z(k.z), k.r * S, 0, 7); x.fill(); });
    D.ACIKLIKLAR.forEach(a => { if (a.kats.includes(kat)) { x.fillStyle = a.tur === 'kapi' ? '#e33' : a.tur === 'kapak' ? '#a3f' : '#39f'; x.fillRect(X(a.x1), Z(a.z1), (a.x2 - a.x1) * S, (a.z2 - a.z1) * S); } });
    D.SEPET_YERLERI.forEach(([a, b, k], i) => { if (k === kat) { x.fillStyle = '#f5b800'; x.beginPath(); x.arc(X(a), Z(b), 7, 0, 7); x.fill(); x.fillStyle = '#000'; x.fillText(i, X(a) - 5, Z(b) + 3); } });
    x.restore(); });
  { const s = 4.6, ox = 370, oz = 820; x.save(); x.translate(ox, oz); D.KUTULAR[0].forEach(k => { x.fillStyle = renk[k.tur] || '#c98'; x.fillRect(k.x1 * s, k.z1 * s, (k.x2 - k.x1) * s, (k.z2 - k.z1) * s); }); D.DAIRELER[0].forEach(k => { x.fillStyle = k.tur === 'saman' ? '#db5' : k.tur === 'agac' || k.tur === 'ceviz' ? '#2a2' : '#777'; x.beginPath(); x.arc(k.x * s, k.z * s, Math.max(2, k.r * s), 0, 7); x.fill(); }); D.MISIR.forEach(m => { x.fillStyle = '#cc48'; x.fillRect(m.x1 * s, m.z1 * s, (m.x2 - m.x1) * s, (m.z2 - m.z1) * s); }); x.restore(); }
  return kaydet(ad, c, 1500, 0.92);
}
document.title = 'hazir';
