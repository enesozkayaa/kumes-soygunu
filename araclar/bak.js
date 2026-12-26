// =============================================================
// Deneme aracı: oyun sayfasında kamerayı istenen yerlere koyup kareleri tek resimde yan yana dizer (oyun bunu yüklemez).
// await resimler('ad', [['başlık', [x,y,z], [bakılan x,y,z], fov], …], sütun, { en, boy })
// =============================================================
window.resimler = async (ad, L, sutun = 3, o = {}) => {
  const en = o.en || 640, boy = o.boy || 400, sat = Math.ceil(L.length / sutun), Q = document.createElement('canvas'); Q.width = en * sutun; Q.height = boy * sat; const q = Q.getContext('2d'), gl = document.getElementById('sahne'), k = Sahne.camera, dur = window.__pompaDur; window.__pompaDur = true;
  for (let i = 0; i < L.length; i++) {
    const [ad2, p, b, fov = 60, once] = L[i]; if (once) await once(); k.position.set(...p); k.up.set(0, 1, 0); k.lookAt(...b); k.fov = fov; k.aspect = innerWidth / innerHeight; if (k.view?.enabled) k.clearViewOffset(); k.updateProjectionMatrix(); k.updateMatrixWorld(); Sahne.goz = Dunya.evIcinde(p[0], p[2]) && p[1] < 6.3 ? 1 : 0; Gorsel.kesinti?.();
    for (let n = 0; n < (o.kare || 6); n++) { k.position.set(...p); k.lookAt(...b); k.fov = fov; k.aspect = innerWidth / innerHeight; if (k.view?.enabled) k.clearViewOffset(); k.updateProjectionMatrix(); k.updateMatrixWorld(); Sahne.gozYenile(); if (o.her) o.her(1 / 60); Gorsel.ciz(Sahne.scene, k, 1 / 60); if (n < (o.kare || 6) - 1) await new Promise(r => setTimeout(r, 0)); }
    const W = gl.width, H = gl.height, s = Math.min(W / en, H / boy), w = en * s, h = boy * s, x = (i % sutun) * en, y = Math.floor(i / sutun) * boy; q.drawImage(gl, (W - w) / 2, (H - h) / 2, w, h, x, y, en, boy); q.font = 'bold 15px sans-serif'; q.fillStyle = 'rgba(0,0,0,.6)'; q.fillRect(x, y, q.measureText(ad2).width + 14, 22); q.fillStyle = '#ffe9b0'; q.fillText(ad2, x + 7, y + 16);
  }
  window.__pompaDur = dur; const B = await new Promise(r => Q.toBlob(r, 'image/jpeg', 0.88)); await fetch('http://127.0.0.1:8873/' + ad + '.jpg', { method: 'POST', body: B, mode: 'no-cors' }); return ad + ' ' + Q.width + 'x' + Q.height;
};
