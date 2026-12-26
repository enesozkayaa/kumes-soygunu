// =============================================================
// Deneme aracı: oyunun o anki ekranını (3D görüntü + üstündeki yazılar) tam boy resim olarak çeker.
// Kullanım (tarayıcı konsolunda): await ekranCek('ad')  ·  yalnız 3D: await ekranCek('ad', { yazi: false })
// Resmi yerel alıcıya yollar (http://127.0.0.1:8873). Oyunun kendisi bu dosyayı yüklemez.
// =============================================================
window.ekranCek = async (ad, { yazi = true, olcek = 1, kal = 0.86, en } = {}) => {
  const W = innerWidth, H = innerHeight, gl = document.getElementById('sahne'), K = document.createElement('canvas'); K.width = Math.round((en || W) * olcek); K.height = Math.round(K.width * H / W); const x = K.getContext('2d'); let im = null;
  const veri = async u => { const b = await (await fetch(u)).blob(); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); };
  if (yazi) {
    if (!window.__yaziCss) { let c = await (await fetch('https://fonts.googleapis.com/css2?family=Rakkas&family=Nunito:wght@600;700;800;900&display=swap')).text(); c = c.split('/* ').filter(p => /^(latin|latin-ext) \*\//.test(p)).map(p => '/* ' + p).join(''); for (const u of new Set([...c.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]))) c = c.split(u).join(await veri(u)); window.__yaziCss = c; }
    let stil = await (await fetch('style.css', { cache: 'reload' })).text(); stil = stil.replace(':root {', '.govde {').replace('html, body {', '.govde {').replace(/body\.dokun\.sansarim/g, '.govde.dokun.sansarim').replace(/body(?=[.:])/g, '.govde').replace('url(ikonlar/kapak.jpg)', 'none');
    const g = document.createElement('div'); g.className = 'govde ' + document.body.className; g.style.cssText = `width:${W}px;height:${H}px;position:relative;overflow:hidden;background:none`;
    for (const e of document.body.children) { if (/SCRIPT|CANVAS/.test(e.tagName) || e.classList.contains('gizli')) continue; const k = e.cloneNode(true); const a = e.querySelectorAll('input,select'), b = k.querySelectorAll('input,select'); a.forEach((p, i) => { b[i].setAttribute('value', p.value); if (p.tagName === 'SELECT') [...b[i].options].forEach(o => { if (o.value === p.value) o.setAttribute('selected', ''); }); }); k.style.animation = 'none'; if (e.scrollTop) k.firstElementChild.style.marginTop = -e.scrollTop + 'px'; g.append(k); }
    const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}"><style xmlns="http://www.w3.org/1999/xhtml"><![CDATA[${window.__yaziCss}${stil} .govde * { animation: none !important; transition: none !important; }]]></style>${new XMLSerializer().serializeToString(g)}</foreignObject></svg>`;
    im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await im.decode(); await new Promise(r => setTimeout(r, 120));
  }
  if (gl && Sahne.hazir) { Oyun.kare(0.0001); x.drawImage(gl, 0, 0, K.width, K.height); } if (im) x.drawImage(im, 0, 0, K.width, K.height); if (!ad) return K;
  const b = await new Promise(r => K.toBlob(r, 'image/jpeg', kal)); await fetch('http://127.0.0.1:8873/' + ad + '.jpg', { method: 'POST', body: b, mode: 'no-cors' }); return ad + ' ' + K.width + 'x' + K.height + ' ' + (b.size / 1024 | 0) + ' KB';
};
// Kamerayı istediğin yere koyup yalnız 3D görüntüyü çeker: await bakCek('ad', [x,y,z], [bakılan x,y,z], 50)
window.bakCek = async (ad, p, h, fov = 50, kare = 5) => { const k = Sahne.camera, K = document.createElement('canvas'); K.width = innerWidth; K.height = innerHeight; k.clearViewOffset?.(); k.position.set(...p); k.lookAt(...h); k.fov = fov; k.updateProjectionMatrix(); k.updateMatrixWorld(); Sahne.gozYenile(); Gorsel.odakla(null, 1, 0); for (let i = 0; i < kare; i++) Gorsel.ciz(Sahne.scene, k, 0.016); K.getContext('2d').drawImage(document.getElementById('sahne'), 0, 0, K.width, K.height); const b = await new Promise(r => K.toBlob(r, 'image/jpeg', 0.88)); await fetch('http://127.0.0.1:8873/' + ad + '.jpg', { method: 'POST', body: b, mode: 'no-cors' }); return ad; };
// Oyuncunun gözünden birkaç yer yan yana: await yerlerCek('ad', { hol: [x, z, kat, yaw, pitch], … }, { sutun: 3, en: 800 })
window.yerlerCek = async (ad, L, { sutun = 3, en = 800, kare = 30, once } = {}) => {
  const A = Object.keys(L), W = en, H = Math.round(en * innerHeight / innerWidth), K = document.createElement('canvas'); K.width = W * Math.min(sutun, A.length); K.height = H * Math.ceil(A.length / sutun); const x = K.getContext('2d'); x.font = 'bold 20px sans-serif';
  for (let i = 0; i < A.length; i++) { git(...L[A[i]].slice(0, 5), kare); if (once) once(A[i]); Oyun.kare(0.0001); const a = (i % sutun) * W, b = Math.floor(i / sutun) * H; x.drawImage(document.getElementById('sahne'), a, b, W, H); x.fillStyle = '#000a'; x.fillRect(a, b, 150, 28); x.fillStyle = '#fff'; x.fillText(A[i], a + 8, b + 20); await new Promise(r => setTimeout(r, 0)); }
  const b = await new Promise(r => K.toBlob(r, 'image/jpeg', 0.88)); await fetch('http://127.0.0.1:8873/' + ad + '.jpg', { method: 'POST', body: b, mode: 'no-cors' }); return ad + ' ' + K.width + 'x' + K.height;
};
