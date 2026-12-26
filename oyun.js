// =============================================================
// Kümes Soygunu - oyuncu tarafı: menüler, bekleme odası, karakter seçimi, kontroller, ekran yazıları.
// Herkes kendi karakterini kendi cihazında yürütür, konumunu oda sahibine gönderir.
// Yumurtaları, vuruşları, kafesi, tuzakları ve botları oda sahibindeki motor yönetir (motor.js). Görüntü: sahne.js · ses: ses.js
// =============================================================

const Oyun = (() => {
  const SURUM = 4;   // sw.js ONBELLEK numarasıyla aynı tut
  const $ = id => document.getElementById(id);
  const D = Dunya, K = D.KARAKTER, KY = D.KAT_Y;
  const dokun = matchMedia('(pointer: coarse)').matches;
  if (dokun) document.body.classList.add('dokun');
  $('surumYazi').textContent = 'Sürüm ' + SURUM;
  const kacis = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const renkHex = r => '#' + Sahne.RENKLER[r % Sahne.RENKLER.length].toString(16).padStart(6, '0');
  const kis = (v, a, b) => Math.max(a, Math.min(b, v)), simdiSn = () => performance.now() / 1000, yuv = v => Math.round(v * 100) / 100;
  const sakla = (ad, v) => { try { localStorage.setItem('ks.' + ad, v); } catch (e) { } }, oku = ad => { try { return localStorage.getItem('ks.' + ad); } catch (e) { return null; } };
  const CIFTCI_ADLARI = ['Hüsnü Dayı', 'Rıza Emmi', 'Cemal Ağa', 'Şükrü Dayı'];
  const SANSAR_ADLARI = ['Fındık', 'Kestane', 'Duman', 'Pamuk', 'Zıpzıp', 'Tarçın', 'Leblebi', 'Kömür'];
  const TOPLAM = 5;
  const DURUM_EM = ['', '💫', '🪤', '🤲', '🔒', '💀'];
  // Ekrandaki yazılar saniyede 60 kez yeniden yazılmasın: yalnız değişince
  const eskiYazi = new Map(), yazH = (id, h) => { if (eskiYazi.get(id) !== h) { eskiYazi.set(id, h); $(id).innerHTML = h; } }, yazT = (id, t) => { if (eskiYazi.get(id) !== t) { eskiYazi.set(id, t); $(id).textContent = t; } }, gizle = (id, g) => { const k = '#' + id; if (eskiYazi.get(k) !== g) { eskiYazi.set(k, g); $(id).classList.toggle('gizli', g); } };

  let mod = null;   // 'yerel' | 'ev' | 'misafir'
  const ayarVarsayilan = () => ({ sure: 360, hazirlik: 60, hedef: 6, botZorluk: 'orta', vakit: 'rastgele' });
  let lobi = { ayar: ayarVarsayilan(), secim: {}, bot: [], vakit: 'ikindi' };
  try { const k = JSON.parse(oku('ayar') || 'null'); if (k) lobi.ayar = { ...lobi.ayar, ...k }; } catch (e) { }
  let benimSecim = oku('secim') || null, O = null, adim = '', fareHizi = kis(+(oku('fare') || 1) || 1, 0.3, 2.5);

  // ---------- Yükleme ekranı ----------
  const IPUCLARI = ['🦡 Dam kapağı, pencereler, tünel, traktör lastiği… Eve girmenin bir sürü yolu var.', '🔨 Çiftçi, tahtayı en çok kullanılacak pencereye çak: üç kat tahta uzun dayanır.', '🔔 Çıngıraklı ipe basan sansarın yerini bütün köy duyar. Sinsi yürürsen (Shift) ses çıkmaz.', '🐕 Karabaş kulübesinde uyur. Yanından sinsi geç, uyandırma!', '🌑 Gölge görünmezken bile yerde pati izi bırakır, otları yatırır.', '🎆 Fişekçi’nin havai fişeği çiftçiyi sersemletir: iki kere atabilirsin.', '🥚 Düşen yumurta düştüğü yerde kalır. Arkadaşın alıp kaçabilir.', '🔒 Kafes açılınca alarm çanı çalar: çiftçi koşarak gelir, acele et!', '🌳 Ceviz ağacının dalından dama yürünür. Kimse yukarı bakmaz… belki.'];
  let ipucuNo = Math.random() * IPUCLARI.length | 0; const ipucuYaz = () => { $('yukIpucu').textContent = IPUCLARI[ipucuNo++ % IPUCLARI.length]; }; ipucuYaz(); const ipucuSayac = setInterval(ipucuYaz, 3200);
  function yuklendi(o, ad) { $('yukCubuk').style.width = Math.round(12 + o * 88) + '%'; $('yukYazi').textContent = ad + '…'; }
  if (window.EKSIK) clearInterval(ipucuSayac);      // inmeyen dosya var: index.html yeniden dener, burası karışmaz
  const hazirla = (window.EKSIK ? new Promise(() => { }) : Sahne.hazirla($('sahne'), yuklendi, 'ikindi')).then(() => { clearInterval(ipucuSayac); $('kuruluyor').classList.add('bitti'); setTimeout(() => $('kuruluyor').remove(), 900); Sahne.kipAyarla(kipBul()); yerlesim(); son = performance.now(); requestAnimationFrame(dongu); })
    .catch(e => { console.error(e); $('yukYazi').textContent = 'Bir sorun çıktı: ' + (e?.message || e); $('yukIpucu').innerHTML = 'Bilgisayarın 3D görüntüyü açamadı. <a href="eski/index.html">Eski görünümle oyna</a>'; clearInterval(ipucuSayac); });

  // ---------- Giriş ----------
  $('adim').value = oku('ad') || '';
  function adAl() {
    const ad = $('adim').value.trim().slice(0, 14);
    if (!ad) { $('girisDurum').textContent = 'Önce adını yaz.'; $('adim').focus(); return null; }
    sakla('ad', ad); Ses.baslat(); adim = ad; return ad;
  }
  addEventListener('pointerdown', () => Ses.baslat(), { once: true });
  $('botlaBtn').onclick = () => { if (!adAl()) return; Ag.kapat(); mod = 'yerel'; lobi.secim = { ben: benimSecim }; lobiHazirla(); ekranGoster('lobi'); lobiCiz(); mikCiz(); };
  $('odaKurBtn').onclick = () => { const ad = adAl(); if (!ad) return; mod = 'ev'; lobi.secim = {}; $('girisDurum').textContent = 'Oda açılıyor…'; Ag.odaAc(ad); };
  $('katilBtn').onclick = () => {
    const ad = adAl(); if (!ad) return; const kod = $('odaKoduGir').value.trim().toUpperCase();
    if (kod.length < 5) { $('girisDurum').textContent = 'Oda kodunu yaz (5 harf).'; return; }
    mod = 'misafir'; $('girisDurum').textContent = 'Bağlanılıyor…'; Ag.katil(kod, ad);
  };
  $('odaKoduGir').addEventListener('keydown', e => { if (e.key === 'Enter') $('katilBtn').click(); });
  // Görüntü kalitesi ve fare hızı
  $('kaliteSec').value = oku('grafik') || 'oto'; $('kaliteSec').onchange = e => { if (Sahne.hazir) Gorsel.kaliteAyarla(e.target.value); else sakla('grafik', e.target.value); };
  $('fareSec').value = fareHizi; $('fareSec').oninput = e => { fareHizi = kis(+e.target.value, 0.3, 2.5); sakla('fare', fareHizi); };

  let ekran = 'giris'; const kipBul = () => (ekran === 'hud' ? 'oyun' : ekran === 'giris' ? 'menu' : ekran);
  function ekranGoster(ad) {
    const eski = ekran; ekran = ad; if (ad !== 'hud' && document.pointerLockElement) document.exitPointerLock();   // menüde fare serbest kalsın
    ['giris', 'lobi', 'sonuc'].forEach(e => $(e).classList.toggle('gizli', e !== ad)); $('hud').classList.toggle('gizli', ad !== 'hud'); document.body.classList.toggle('oyunda', ad === 'hud');
    if (Sahne.hazir && (eski !== ad || ad === 'hud')) Sahne.kipAyarla(kipBul(), ad === 'sonuc' ? O?.son : undefined); yerlesim();
  }
  // Panelin yanında 3D manzara görünsün: geniş ekranda panel solda, telefonda altta
  function yerlesim() { const dar = innerWidth < innerHeight * 1.05, kutu = $(ekran)?.querySelector('.panel')?.getBoundingClientRect(); if (Sahne.hazir) Sahne.kaydir(...(ekran === 'hud' ? [0, 0] : dar ? [0, Math.min(0.40, 0.5 - (kutu?.top || innerHeight * 0.4) / 2 / innerHeight)] : [-Math.min(0.27, ((kutu?.right || 460) + 14) / 2 / innerWidth), 0])); }
  addEventListener('resize', yerlesim);

  // ---------- Ağ ----------
  const benimId = () => (mod === 'yerel' ? 'ben' : Ag.benimId);
  const insanlar = () => (mod === 'yerel' ? [{ id: 'ben', ad: adim }] : Ag.oyuncular);
  const yonetici = () => mod === 'ev' || mod === 'yerel';
  function yay(m) { if (mod === 'yerel') mesaj(m); else Ag.yayinla(m); }
  function eve(m) { if (mod === 'yerel') Motor.girdi('ben', m); else Ag.eveGonder(m); }
  const motorCikis = { herkese: m => yay(m) };
  Ag.kabulKurali(n => {
    if (O && !O.bitti) return 'Oyun başladı; bitince tekrar dene.';
    if (n >= TOPLAM) return `Oda dolu (en fazla ${TOPLAM} kişi).`;
    return true;
  });
  Ag.on('oda', ({ kod, ev }) => { $('lobiKod').textContent = kod; ekranGoster('lobi'); if (ev) { lobi.secim = { [Ag.benimId]: benimSecim }; lobiHazirla(); lobiYay(); } else eve({ tip: 'sec', k: benimSecim }); lobiCiz(); mikCiz(); });
  Ag.on('hata', m => { $('girisDurum').textContent = m; $('lobiDurum').textContent = m; });
  Ag.on('oyuncular', () => { if (mod === 'ev') { secimTemizle(); botDagit(); lobiYay(); } lobiCiz(); });
  Ag.on('mesaj', m => mesaj(m));
  Ag.on('evMesaj', (m, id) => {
    if (m.tip === 'sec') { if (!O || O.bitti) secimYap(id, m.k); return; }
    if (O && !O.bitti) Motor.girdi(id, m);
  });
  Ag.on('koptu', o => { if (mod === 'ev' && O && !O.bitti) Motor.cikis(o.id); });
  Ag.on('evKoptu', () => menuyeDon('Oda sahibiyle bağlantı koptu.'));

  // ---------- Bekleme odası ----------
  const SECIMLER = [['secSure', 'sure', Number], ['secHazirlik', 'hazirlik', Number], ['secHedef', 'hedef', Number], ['secZorluk', 'botZorluk', String], ['secVakit', 'vakit', String]];
  function secimTemizle() { const idler = new Set(insanlar().map(o => o.id)); Object.keys(lobi.secim).forEach(id => { if (!idler.has(id)) delete lobi.secim[id]; }); }
  // ev: bir oyuncunun seçimi (aynı karakteri iki kişi alamaz)
  function secimYap(id, k) {
    if (k !== null && k !== 'ciftci' && !D.SANSARLAR.includes(k)) return;
    if (k && Object.entries(lobi.secim).some(([i, v]) => i !== id && v === k)) return;
    lobi.secim[id] = k; lobiDegisti();
  }
  // Günün saati: "Rastgele"de her oyunda başka bir saat
  function vakitSec(ilk) { const a = lobi.ayar.vakit, L = Object.keys(Sahne.SAATLER); if (a !== 'rastgele' && L.includes(a)) lobi.vakit = a; else if (!ilk) { const b = L.filter(v => v !== lobi.vakit); lobi.vakit = b[Math.random() * b.length | 0]; } }
  function lobiHazirla() { vakitSec(true); lobi.bot = []; botDagit(); }
  // Boş yerlere girecek botlar bekleme odasında belli olur (takım fotoğrafında görünürler)
  function botDagit() {
    if (!yonetici()) return; const L = insanlar().slice(0, TOPLAM), sec = lobi.secim, n = Math.max(0, TOPLAM - L.length), ciftciVar = L.some(p => sec[p.id] === 'ciftci'), dolu = new Set(L.map(p => sec[p.id]).filter(Boolean)), eski = lobi.bot, yeni = [];
    if (!ciftciVar && n > 0) yeni.push(eski.find(b => b.tip === 'ciftci') || { ad: CIFTCI_ADLARI[Math.random() * CIFTCI_ADLARI.length | 0], tip: 'ciftci' });
    const adlar = SANSAR_ADLARI.filter(a => !eski.some(b => b.ad === a)).sort(() => Math.random() - 0.5), bos = D.SANSARLAR.filter(k => !dolu.has(k)).sort(() => Math.random() - 0.5);
    for (const b of eski) if (yeni.length < n && b.tip !== 'ciftci' && !dolu.has(b.tip) && !yeni.includes(b)) { yeni.push(b); dolu.add(b.tip); } while (yeni.length < n) { const k = bos.find(t => !dolu.has(t)); if (!k) break; dolu.add(k); yeni.push({ ad: adlar.pop() || 'Sansar', tip: k }); } lobi.bot = yeni;
  }
  function lobiYay() { if (mod === 'ev') Ag.yayinla({ tip: 'lobi', lobi, surum: SURUM }); }
  function lobiDegisti() { sakla('ayar', JSON.stringify(lobi.ayar)); botDagit(); if (mod === 'ev') lobiYay(); lobiCiz(); }
  function kartlarCiz() {
    const benId = benimId(), sahip = k => Object.entries(lobi.secim).find(([, v]) => v === k)?.[0], ad = id => insanlar().find(o => o.id === id)?.ad || '';
    const kart = (k, em, baslik, alt) => { const s = sahip(k), benim = s === benId; return `<button class="kKart ${benim ? 'secili' : ''} ${s && !benim ? 'dolu' : ''}" data-k="${k}"><span class="kEm">${em}</span><b>${baslik}</b><small>${alt}</small>${s ? `<i>${benim ? '⭐ Sen' : kacis(ad(s))}</i>` : ''}</button>`; };
    $('karakterler').innerHTML = kart('ciftci', '👨‍🌾', 'Çiftçi', 'Tüfek ve tuzak') + D.SANSARLAR.map(k => kart(k, K[k].em, K[k].ad, K[k].yet)).join('') + `<button class="kKart ${lobi.secim[benId] ? '' : 'secili'}" data-k=""><span class="kEm">🎲</span><b>Rastgele</b><small>Sürpriz sansar</small>${lobi.secim[benId] ? '' : '<i>⭐ Sen</i>'}</button>`;
    $('karakterler').querySelectorAll('.kKart').forEach(b => { b.onclick = () => { const k = b.dataset.k || null, yeni = lobi.secim[benId] === k ? null : k; benimSecim = yeni; sakla('secim', yeni || ''); Ses.tik(); if (yonetici()) secimYap(benId, yeni); else eve({ tip: 'sec', k: yeni }); }; });
    const sec = lobi.secim[benId];
    $('karakterAcik').innerHTML = sec ? (sec === 'ciftci' ? '👨‍🌾 <b>Çiftçi</b>: hazırlıkta evi tahtalar; kapan, yağ ve çıngıraklı ip kurar. Tuz tüfeğiyle sansarları sersemletir, kucaklayıp kafese atar.' : `${K[sec].em} <b>${K[sec].ad}</b> — ${kacis(K[sec].acik)}`) : '🎲 <b>Rastgele</b>: oyun başlayınca sana sürpriz bir sansar çıkar. İstersen yukarıdan birini seç.';
  }
  function kadroCiz() {
    if (!Sahne.hazir || ekran !== 'lobi') return; let i = 0; const L = []; insanlar().slice(0, TOPLAM).forEach(p => { const s = lobi.secim[p.id]; L.push({ no: p.id, tip: s || null, renk: i++, ad: p.ad, ben: p.id === benimId() }); }); (lobi.bot || []).forEach((b, j) => L.push({ no: 'bot' + j, tip: b.tip, renk: i++, ad: b.ad + ' 🤖' })); Sahne.kadro(L);
  }
  function lobiCiz() {
    const L = insanlar(), botlar = lobi.bot || [];
    $('lobiBaslik').textContent = mod === 'yerel' ? '🤖 Botlarla oyun' : 'Bekleme odası';
    $('odaBilgi').classList.toggle('gizli', mod === 'yerel'); $('lobiMikBtn').classList.toggle('gizli', mod === 'yerel');
    const kim = s => (s ? (s === 'ciftci' ? '👨‍🌾 Çiftçi' : K[s].em + ' ' + K[s].ad) : '❔');
    $('lobiListe').innerHTML = L.map((p, i) => `<li style="--r:${renkHex(i)}"><span>${p.id === benimId() ? '⭐ ' : ''}${kacis(p.ad)}${p.ses ? ' 🎤' : ''}</span><span>${kim(lobi.secim[p.id])}</span></li>`).join('') + botlar.map((b, i) => `<li class="botSatir" style="--r:${renkHex(L.length + i)}"><span>🤖 ${kacis(b.ad)}</span><span>${kim(b.tip)}</span></li>`).join('');
    kartlarCiz(); SECIMLER.forEach(([el, k]) => $(el).querySelectorAll('button').forEach(b => { b.classList.toggle('secili', b.dataset.v === String(lobi.ayar[k])); b.disabled = !yonetici(); }));
    $('satirZorluk').classList.toggle('gizli', L.length >= TOPLAM);
    $('baslaBtn').classList.toggle('gizli', !yonetici());
    if (yonetici()) $('lobiDurum').textContent = mod === 'ev' && L.length < 2 ? 'Oda kodunu arkadaşlarına gönder. Boş yerlere botlar girer; istersen hemen başlat.' : 'Hazır olunca oyunu başlat.';
    else if (!/Sürümün/.test($('lobiDurum').textContent)) $('lobiDurum').textContent = 'Oda sahibi oyunu başlatacak…';
    kadroCiz(); if (Sahne.hazir) Sahne.saatIste(lobi.vakit);
  }
  SECIMLER.forEach(([el, k, f]) => $(el).querySelectorAll('button').forEach(b => { b.onclick = () => { if (!yonetici()) return; lobi.ayar[k] = f(b.dataset.v); if (k === 'vakit') vakitSec(false); Ses.tik(); lobiDegisti(); }; }));
  $('kodKopyalaBtn').onclick = () => { navigator.clipboard?.writeText(Ag.kod).then(() => { $('lobiDurum').textContent = 'Kod kopyalandı.'; }).catch(() => {}); };
  $('lobiCikBtn').onclick = () => menuyeDon('');
  $('lobiMikBtn').onclick = mikDegistir;
  $('baslaBtn').onclick = baslat;
  function rolleriBelirle() {
    const L = insanlar().slice(0, TOPLAM), secim = { ...lobi.secim }; let ciftciId = L.find(p => secim[p.id] === 'ciftci')?.id; if (!ciftciId && L.length >= TOPLAM) ciftciId = L[Math.floor(Math.random() * L.length)].id;
    botDagit(); const kullanilan = new Set([...L.map(p => secim[p.id]), ...lobi.bot.map(b => b.tip)].filter(k => k && k !== 'ciftci')), bos = () => { const l = D.SANSARLAR.filter(k => !kullanilan.has(k)), k = l[Math.floor(Math.random() * l.length)]; kullanilan.add(k); return k; }, liste = [];
    L.forEach(p => { if (p.id === ciftciId) liste.push({ id: p.id, ad: p.ad, bot: false, rol: 'ciftci', tip: 'ciftci' }); else { const k = secim[p.id] && secim[p.id] !== 'ciftci' ? secim[p.id] : bos(); liste.push({ id: p.id, ad: p.ad, bot: false, rol: 'sansar', tip: k }); } });
    lobi.bot.forEach((b, i) => liste.push({ id: 'bot-' + i, ad: b.ad, bot: true, rol: b.tip === 'ciftci' ? 'ciftci' : 'sansar', tip: b.tip })); const r = new Map(liste.map((p, i) => [p, i]));
    liste.sort((a, b) => (a.rol === 'ciftci' ? -1 : 0) - (b.rol === 'ciftci' ? -1 : 0));   // çiftçi en başta; renkler bekleme odasındaki gibi
    return liste.map(p => ({ ...p, renk: r.get(p) }));
  }
  function baslat() {
    if (!yonetici()) return; if (!Sahne.hazir) { $('lobiDurum').textContent = 'Köy hazırlanıyor, birazdan…'; return; }
    Ses.baslat(); Motor.baslat(rolleriBelirle(), { ...lobi.ayar, vakit: lobi.vakit }, motorCikis);
  }
  function menuyeDon(neden) { Motor.durdur(); Ag.kapat(); oyunTemizle(); mod = null; ekranGoster('giris'); $('girisDurum').textContent = neden || ''; mikCiz(); }
  $('lobiyeBtn').onclick = () => { if (yonetici()) vakitSec(false); if (mod === 'ev') { Motor.durdur(); Ag.yayinla({ tip: 'lobiyeDon' }); lobiYay(); } else { if (mod === 'yerel') Motor.durdur(); oyunTemizle(); ekranGoster('lobi'); lobiCiz(); } };
  $('tekrarBtn').onclick = () => { if (yonetici()) { vakitSec(false); if (!Gok.varMi(lobi.vakit)) lobi.vakit = Sahne.saat; baslat(); } };
  $('cikBtn').onclick = () => { if (confirm('Oyundan çıkılsın mı?')) menuyeDon(''); };
  $('sesBtn').onclick = () => { const a = Ses.degistir(); $('sesBtn').textContent = a ? '🔊' : '🔇'; };
  $('sesBtn').textContent = Ses.acik ? '🔊' : '🔇';
  $('mikBtn').onclick = mikDegistir;
  $('tamEkranBtn').onclick = () => { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  async function mikDegistir() {
    if (mod === 'yerel' || !mod) return;
    if (Ag.sesAcik) Ag.sesKapat(); else if (!(await Ag.sesAc())) { akis('🎤 Mikrofona izin verilmedi.', 'kotu'); $('lobiDurum').textContent = 'Mikrofona izin verilmedi.'; }
    mikCiz();
  }
  function mikCiz() {
    const a = Ag.sesAcik; $('lobiMikBtn').textContent = a ? '🎤 Mikrofon açık' : '🎤 Mikrofon kapalı';
    $('mikBtn').classList.toggle('acik', a); $('mikBtn').classList.toggle('kapali', !a); $('mikBtn').classList.toggle('gizli', mod === 'yerel');
  }

  // ---------- Küçük yardımcılar ----------
  function akis(yazi, tur) { const d = document.createElement('div'); d.textContent = yazi; if (tur) d.className = tur; $('akis').prepend(d); while ($('akis').children.length > 5) $('akis').lastChild.remove(); setTimeout(() => d.remove(), 6000); }
  let buyukZaman = null;
  function buyuk(yazi, alt, sure = 1800) { $('buyukYazi').innerHTML = kacis(yazi) + (alt ? `<small>${kacis(alt)}</small>` : ''); $('buyukYazi').classList.add('goster'); clearTimeout(buyukZaman); buyukZaman = setTimeout(() => $('buyukYazi').classList.remove('goster'), sure); }
  const ad = no => O?.oyuncular[no]?.ad || '?';
  const em = no => { const p = O?.oyuncular[no]; return p ? (p.rol === 'ciftci' ? '👨‍🌾' : K[p.tip].em) : ''; };
  const sureYaz = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const yerSes = (ad2, c, g = 1, h = 0.4) => { if (c) Ses.yer(ad2, c.s.x, c.s.y + h, c.s.z, g); };
  // Birkaç saniyelik yer işareti (çıngırak, havlama, alarm): duvarların üstünden görünür
  function gecici(ad2, emoji, x, y, z, sure) { Sahne.isaret(ad2, emoji, x, y, z); O.gecici.set(ad2, simdiSn() + sure); }

  // ---------- Oyun kurulumu ----------
  function oyunTemizle() {
    if (O) { O.kar.forEach(c => Sahne.karakterSil(c.K)); O.yumurtalar.forEach(y => { Nesne.sil(y.m); Nesne.sil(y.sepet); }); O.tuzaklar.forEach(t => Sahne.tuzakSil(t.g)); }
    O = null; if (Sahne.hazir) { Sahne.temizle(); Sahne.nisan = 0; } kontrolGoster(null); Ag.seviyeleriSifirla?.(); $('akis').innerHTML = ''; yazT('ipucu', '');
    ['cirpinPanel', 'hapisPanel', 'kurtarPanel', 'izlePanel', 'rolYazi'].forEach(e => gizle(e, true));
  }
  function oyunKur(m) {
    if (!Sahne.hazir) { hazirla.then(() => { if (mod) oyunKur(m); }); return; }
    oyunTemizle(); const v = m.ayar.vakit; if (v && v !== Sahne.saat) Sahne.saatAyarla(v); const benNo = m.oyuncular.findIndex(p => p.id === benimId() && !p.bot);
    O = {
      oyuncular: m.oyuncular, ayar: m.ayar, benNo, ciftci: m.ciftci, t: -m.ayar.hazirlik, faz: 'hazirlik', bitti: false, kar: new Map(), yumurtalar: [], tuzaklar: new Map(), gecici: new Map(), fuze: [], d: null, ben: null, sonGonder: 0, izle: null, sonGeri: null, hudT: 0, nisanT: -9, sinsi: false, kurSesT: 0,
      benimRol: benNo >= 0 ? m.oyuncular[benNo].rol : null, benimTip: benNo >= 0 ? m.oyuncular[benNo].tip : null, yetBekle: 0,
    };
    m.oyuncular.forEach(p => { O.kar.set(p.no, { K: Sahne.karakterYap(p.tip, p.renk, p.ad), s: { x: 0, z: -90, y: 0, kat: 0, yaw: 0, durum: 0, yum: 0, gizli: true }, h: null, no: p.no, is: null, isT: 0, fis: 2, yagT: -9, firla: null }); });
    for (let i = 0; i < 6; i++) O.yumurtalar.push({ m: Nesne.yumurtaYap(), sepet: Nesne.sepetYap(), yer: -1, h: 0, vy: 0, yat: 0, t0: 0, parT: Math.random() * 2 });
    if (benNo >= 0) { const p = m.oyuncular[benNo], [x, z] = p.rol === 'ciftci' ? D.CIFTCI_DOGUS : [0, D.YUVA.z + 3]; O.ben = D.yeniGovde(x, z, 0, p.rol === 'ciftci' ? -Math.PI / 2 : Math.PI / 2, p.tip); }
    ekranGoster('hud'); kontrolGoster(O.benimRol); const benC = O.benimRol === 'ciftci'; gizle('rolYazi', false);
    $('rolYazi').innerHTML = benC ? '👨‍🌾 <b>Çiftçisin</b>: evi tahtala, tuzak kur, sansarları kafese at!' : O.benimTip ? `${K[O.benimTip].em} <b>${K[O.benimTip].ad}</b>: altın yumurtaları yuvaya kaçır!` : '👀 İzliyorsun';
    buyuk(benC ? '👨‍🌾 ÇİFTÇİSİN!' : O.benimTip ? `${K[O.benimTip].em} ${K[O.benimTip].ad.toLocaleUpperCase('tr')}` : '👀 İZLE', benC ? `${m.ayar.hazirlik} saniyen var: ${dokun ? 'E ile pencerelere tahta çak; sağdaki düğmelerle kapan, yağ ve çıngıraklı ip kur!' : 'pencerelere tahta çak (E), kapan (1), yağ (2), çıngıraklı ip (3) kur!'}` : `Çiftçi ${m.ayar.hazirlik} saniye evi hazırlıyor. Taş duvarın arkasında bekle!`, 4200);
    Ses.cal('kurtar', 0.4); clearTimeout(rolZaman); rolZaman = setTimeout(() => gizle('rolYazi', true), 12000); ilkKonum = true;
  }
  let ilkKonum = false, rolZaman = null;

  // ---------- Mesajlar ----------
  function mesaj(m) {
    switch (m.tip) {
      case 'lobi': if (mod === 'ev' || mod === 'yerel') return; lobi = m.lobi; if (m.surum !== SURUM) $('lobiDurum').textContent = `⚠️ Sürümün farklı (sen ${SURUM}, oda ${m.surum}). Sayfayı yenile.`; lobiCiz(); return;
      case 'lobiyeDon': oyunTemizle(); ekranGoster('lobi'); lobiCiz(); return;
      case 'basla': oyunKur(m); return;
    }
    if (!O) return;
    switch (m.tip) {
      case 'd': durumGeldi(m); break;
      case 'isin': { if (m.no === O.benNo && O.ben) Object.assign(O.ben, { x: m.x, z: m.z, kat: m.kat, y: D.yukseklik(m.x, m.z, m.kat) + (m.zy || 0), dash: 0, ucus: null, zy: m.zy || 0, zv: 0, hava: false }); const c = O.kar.get(m.no); if (c) { c.s.x = m.x; c.s.z = m.z; c.s.kat = m.kat; c.s.y = D.yukseklik(m.x, m.z, m.kat) + (m.zy || 0); } break; }
      case 'ates': {
        const c = O.kar.get(m.no); if (!c) break; c.atesT = simdiSn(); const V = m.v >= 0 ? O.kar.get(m.v) : null, y = KY[m.kat] + Math.max(0, c.s.y - KY[m.kat]) + 1.5; Sahne.ates(c.K, V?.K, m.x, y, m.z, m.yaw, m.l, m.p || 0, m.no === O.benNo); Ses.yer('tufek', m.x, y, m.z, 1);
        if (m.no === O.benNo) { O.mermiTahmin = Math.max(0, (O.mermiTahmin ?? 2) - 1); kam.tepme = 0.045; } break;
      }
      case 'son': sonGoster(m); break;
      case 'botOldu': O.oyuncular[m.no].ad = m.ad; O.oyuncular[m.no].bot = true; akis(`🚪 ${m.ad.replace(' 🤖', '')} çıktı, yerine bot geçti.`); break;
      case 'o': olayGeldi(m); break;
    }
  }
  const aci = c => c.K.m.hyon ?? 0, acilikYeri = a => [(a.ic[0] + a.dis[0]) / 2, KY[a.icKat] + (a.tur === 'kapak' ? 3 : 1.1), (a.ic[1] + a.dis[1]) / 2];
  function ciftciIs(is, sure) { const c = O.kar.get(O.ciftci); if (c) { c.is = is; c.isT = simdiSn() + sure; } }
  function olayGeldi(m) {
    const c = m.no !== undefined ? O.kar.get(m.no) : null, ben = m.no === O.benNo, benC = O.benimRol === 'ciftci', C = O.kar.get(O.ciftci), KF = D.KAFES, kx = KF.x1, kz = KF.kapiZ;
    switch (m.tur) {
      case 'basladi': Ses.cal('basla', 0.55); buyuk('🥚 SOYGUN BAŞLADI!', benC ? 'Sansarlar geliyor! Tüfeğin hazır.' : 'Evdeki altın yumurtaları yuvaya taşı!', 2600); for (let i = 0; i < 6; i++) Sahne.isaret('y' + i); break;
      case 'tahta': {
        const n = O.d?.th[m.id] || 0, y = Nesne.tahtaYeri(m.id, n) || Nesne.tahtaYeri(m.id, Math.max(0, n - 1)), a = D.ACIKLIKLAR[m.id]; if (C && y) { C.K.cakYer = [y.p[0], y.p[1], y.p[2], -y.n[0], -y.n[1]]; ciftciIs('cak', 1.05); }
        if (!C || C.s.gizli) [0, 300, 610].forEach(b => setTimeout(() => Ses.yer('cekic', a.cx, 1.2, a.cz, 0.8), b)); break;
      }
      case 'kapi': { const a = D.ACIKLIKLAR[m.id], [x, y, z] = acilikYeri(a); Ses.yer(m.acik ? 'kapia' : 'kapik', x, y, z, 1); if (m.no === O.ciftci) ciftciIs('kapi', 0.6); if (!benC && m.acik && O.faz === 'oyun') akis('🚪 ' + a.ad + ' açıldı!', 'iyi'); break; }
      case 'vur': if (!ben) { Nesne.tahtaVur(m.id); const [x, y, z] = acilikYeri(D.ACIKLIKLAR[m.id]); Ses.yer('tahtasok', x, y, z, 0.9); if (c) { c.is = 'vur'; c.isT = simdiSn() + 0.3; } } break;
      case 'tahtaDustu': { const a = D.ACIKLIKLAR[m.id], [x, y, z] = acilikYeri(a); Ses.yer('tahtakir', x, y, z, 1); if (ben) akis('🪓 Bir tahta düştü! ' + m.kalan + ' tahta kaldı.', 'iyi'); else if (benC) akis('🪓 ' + a.ad + ': bir tahta söküldü (' + m.kalan + ' kaldı)', 'kotu'); break; }
      case 'tahtaKirildi': akis(`🪓 ${D.ACIKLIKLAR[m.id].ad} açıldı!`, benC ? 'kotu' : 'iyi'); break;
      case 'tuzak': ciftciIs('cok', 1.0); if (benC) akis({ kapan: '🪤 Kapan kuruldu.', yag: '🛢️ Yağ döküldü.', ip: '🔔 Çıngıraklı ip gerildi.' }[m.tt] || 'Tuzak kuruldu.', 'iyi'); break;
      case 'cingirak': {
        Sahne.cingirak(m.x, m.z, m.kat); Ses.yer('cingirak', m.x, KY[m.kat] + 0.3, m.z, 1.1); if (benC) { gecici('cin' + m.no, '🔔', m.x, KY[m.kat] + 1.5, m.z, 5); akis('🔔 Çıngıraklı ip çaldı! Birisi orada!', 'iyi'); Ses.cal('cingirak', 0.28); } else akis(ben ? '🔔 İpe takıldın! Çiftçi nerede olduğunu duydu.' : `🔔 ${ad(m.no)} çıngıraklı ipe takıldı!`, 'kotu'); break;
      }
      case 'sersem': yerSes('cik', c); if (c) Efekt.tuy(c.s.x, c.s.y + 0.25, c.s.z, 18); if (c && m.dus) c.firla = { t: 0, sure: Math.sqrt(2 * m.dus / D.ZIPLA.yer), h: m.dus, dus: true }; else yerSes('dusus', c, 0.8); akis(m.dus ? `🎯 ${em(m.no)} ${ad(m.no)} havada vuruldu!` : `💫 ${em(m.no)} ${ad(m.no)} sersemledi!`, ben ? 'kotu' : benC ? 'iyi' : ''); if (ben) { Sahne.darbe(1); Sahne.sarsinti(0.9); buyuk('💫 VURULDUN!', 'Arkadaşların çiftçiyi oyalasın… 5 saniye', 2000); } break;
      case 'sarsik': yerSes('cik', c, 0.7); if (ben) { Sahne.darbe(0.6); Sahne.sarsinti(0.6); } akis(`💪 ${ad(m.no)} tuzu yedi ama yıkılmadı!`); break;
      case 'kapan': yerSes('kapan', c); yerSes('cik', c); akis(`🪤 ${ad(m.no)} kapana kısıldı!`, ben ? 'kotu' : benC ? 'iyi' : ''); if (ben) { Sahne.darbe(0.9); Sahne.sarsinti(1); buyuk('🪤 KAPANA KISILDIN!', '3 saniye kıpırdayamazsın'); } if (benC && c) gecici('kap' + m.no, '🪤', c.s.x, c.s.y + 1.3, c.s.z, 4); break;
      case 'kapandi': Ses.yer('kapan', m.x, KY[m.kat] + 0.1, m.z, 0.8); break;
      case 'kucakladi': yerSes('ih', C, 1, 1.5); yerSes('civil', c); akis(`🤲 Çiftçi ${ad(m.no)}'ı kucakladı!`, ben ? 'kotu' : ''); break;
      case 'kacti': yerSes('sevinc', c); yerSes('of', C, 1, 1.4); if (c) { c.firla = { t: 0, sure: 0.5, h: 1.0 }; Efekt.tuy(c.s.x, 1 + KY[c.s.kat], c.s.z, 12); } akis(`💨 ${ad(m.no)} çiftçinin elinden kaçtı!`, benC ? 'kotu' : 'iyi'); if (ben) buyuk('💨 KURTULDUN!', 'Çiftçi sersemledi, kaç!'); break;
      case 'ciftciSersem': yerSes('of', C, 1, 1.4); if (C) C.sersemSure = m.sure; akis(`💫 Çiftçi sersemledi! (${{ atak: '💥 göbek atağı', fisek: '🎆 havai fişek', kacis: '💨 elinden kaçan sansar' }[m.neden] || ''})`, benC ? 'kotu' : 'iyi'); if (benC) { Sahne.darbe(1); Sahne.sarsinti(1.3); buyuk('💫 SERSEMLEDİN!', ''); } break;
      case 'hapis': Sahne.kafesAc(); Ses.yer('kafes', kx, 1.2, kz, 1); yerSes('civil', c); if (c) c.firla = { t: 0, sure: 0.45, h: 1.1 }; akis(`🔒 ${ad(m.no)} kafese atıldı! ${m.sure} saniye içinde kurtarılmalı.`, ben ? 'kotu' : benC ? 'iyi' : ''); if (ben) buyuk('🔒 KAFESTESİN!', `Arkadaşların ${m.sure} saniye içinde kafes kapısında durup seni kurtarmalı.`, 3000); break;
      case 'kurtarildi': Sahne.kafesAc(); Ses.yer('kafes', kx, 1.2, kz, 0.8); Ses.yer('alarm', kx, 2.5, kz, 1); if (!benC) Ses.cal('kurtar', 0.4); else { gecici('alarm', '🚨', (KF.x1 + KF.x2) / 2, 2.9, (KF.z1 + KF.z2) / 2, 6); buyuk('🚨 ALARM!', 'Kafes açıldı!', 1600); } akis(`🔓 ${ad(m.kurtaran)} kafesi açtı! ${m.nolar.map(ad).join(', ')} kurtuldu.`, benC ? 'kotu' : 'iyi'); if (m.nolar.includes(O.benNo)) buyuk('🔓 KURTULDUN!', 'Haydi yumurtalara!'); break;
      case 'elendi': Ses.cal('elendi', 0.45); akis(`💀 ${ad(m.no)} kafeste çok kaldı, elendi.`, benC ? 'iyi' : 'kotu'); if (ben) buyuk('💀 ELENDİN', 'Kalan arkadaşlarını izleyebilirsin.', 3000); break;
      case 'ayildi': if (ben) akis('Ayıldın! Kısa bir süre dokunulmazsın.', 'iyi'); break;
      case 'aldi': yerSes('yumurta', c); if (c) Efekt.parla(c.s.x, c.s.y + 0.35, c.s.z, true); if (ben) akis('🥚 Altın yumurtayı kaptın! Yuvaya götür!', 'iyi'); else if (benC) akis(`🥚 ${ad(m.no)} bir yumurta çaldı!`, 'kotu'); break;
      case 'teslim': Efekt.teslim(D.YUVA.x, 0.25, D.YUVA.z, true); Ses.yer('teslim', D.YUVA.x, 0.5, D.YUVA.z, 1); Ses.cal('teslim', 0.22); akis(`🏁 ${m.no >= 0 ? ad(m.no) : 'Heybeden fırlayan yumurta'} yuvaya ulaştı! (${m.n}/${m.hedef})`, benC ? 'kotu' : 'iyi'); if (!benC) { if (c) yerSes('sevinc', c); buyuk(`🥚 ${m.n}/${m.hedef}`, m.n >= m.hedef ? '' : 'Bir yumurta daha!', 1300); } break;
      case 'geriKoydu': ciftciIs('cok', 0.8); if (benC) akis('🥚 Yumurtayı geri koydun (evde rastgele bir yere).', 'iyi'); break;
      case 'tunel': if (c) Ses.yer('kaz', c.s.x, 0.2, c.s.z, 1); break;
      case 'tunelKapandi': ciftciIs('cok', 0.9); if (C) Ses.yer('toprak', C.s.x, 0.2, C.s.z, 1); akis('⛏️ Çiftçi bir tünel ağzını kapattı.', benC ? 'iyi' : 'kotu'); break;
      case 'patlama': Sahne.patlama(m.x, KY[m.kat] + 1, m.z, m.no ?? 0); break;
      case 'kopekUyandi': Ses.yer('hirla', m.x, 0.6, m.z, 1); akis('🐕 Karabaş uyandı!', benC ? 'iyi' : 'kotu'); break;
      case 'havladi': { const p = O.d?.kp; Ses.yer('havla', p ? p[0] : m.x, 0.7, p ? p[1] : m.z, 1); if (benC) gecici('hav', '🐕', m.x, 1.7, m.z, 3); else if (ben) akis('🐕 Karabaş seni buldu, havlıyor! Kaç!', 'kotu'); break; }
      case 'kopekKorktu': { const p = O.d?.kp; if (p) Ses.yer('inle', p[0], 0.5, p[1], 1); akis('🐕 Karabaş gürültüden korkup kulübesine kaçtı.', benC ? 'kotu' : 'iyi'); break; }
      case 'yet': {
        const yt = m.yt; if (!c) break; const s = c.s, yon = Math.atan2(Math.cos(m.yaw), Math.sin(m.yaw)); if (yt === 'tombik') { Efekt.atilma(s.x, s.y, s.z, yon, 1.4); yerSes('tisla', c, 0.8); yerSes('firt', c, 0.8); } else if (yt === 'simsek') { Efekt.atilma(s.x, s.y, s.z, yon, 1); yerSes('firt', c); } else if (yt === 'fisekci') { c.fis = Math.max(0, c.fis - 1); Efekt.fisekKalk(s.x, s.y + 0.4, s.z); yerSes('fisekat', c); } else if (yt === 'golge') yerSes('golge', c); else if (yt === 'kazmaci') { yerSes('kaz', c); Efekt.kazma(s.x, s.y, s.z, yon, 0.4); } else if (yt === 'heybeli') yerSes('firt', c, 0.7);
        if (ben) O.yetBekle = 0; break;
      }
    }
  }

  // ---------- Sunucudan durum ----------
  function durumGeldi(m) {
    const ilk = !O.d; O.d = m; O.t = m.t; O.dT = simdiSn(); if (O.faz !== m.faz) O.faz = m.faz;
    m.o.forEach(r => {
      const [no, x, z, kat, yaw, anim, y, durum, yum, bay, hz, ek] = r, c = O.kar.get(no); if (!c) return; const e = c.h; c.h = { x, z, kat, yaw, anim, y, durum, yum, bay, hz, ek };
      if (ilk || Math.hypot(c.s.x - x, c.s.z - z) > 6 || durum === 5) Object.assign(c.s, { x, z, y, yaw, kat }); if (e && e.bay & 1 && !(bay & 1)) yerSes('golgec', c); if (e && e.durum === 5 !== (durum === 5) && durum === 5 && c.K.sansar) Efekt.duman(x, y + 0.3, z, { boy: 0.4 }); if (c.K.tip === 'fisekci' && c.fis <= 0 && hz <= 0) c.fis = 2;
    });
    // benim durumum
    const benR = O.benNo >= 0 ? O.kar.get(O.benNo).h : null;
    if (benR && O.ben && benR.durum !== 0 && !(benR.durum === 4 && O.benOnceki === 4)) Object.assign(O.ben, { x: benR.x, z: benR.z, kat: benR.kat, y: benR.y, dash: 0, ucus: null, zy: 0, zv: 0 });
    if (ilkKonum && benR && O.ben) { Object.assign(O.ben, { x: benR.x, z: benR.z, kat: benR.kat, y: benR.y }); ilkKonum = false; kam.yaw = O.benimRol === 'ciftci' ? -Math.PI / 2 : Math.PI / 2; kam.pitch = 0.16; Sahne.kameraAyarla(O.ben.x, O.ben.y, O.ben.z, 1, true, kam.yaw, kam.pitch, O.ben.kat, O.kar.get(O.benNo).K.boy); }
    if (benR) O.benOnceki = benR.durum;
    Sahne.tahtalar(m.th, m.kr, ilk);
    // tuzaklar
    const varolan = new Set(), gz = O.benimRol === 'sansar';
    m.tz.forEach(([id, tur, x, z, kat]) => { varolan.add(id); if (!O.tuzaklar.has(id)) O.tuzaklar.set(id, { g: Sahne.tuzakYap(tur, kat, x, z, gz), tur, kat, x, z }); });
    O.tuzaklar.forEach((t, id) => { if (!varolan.has(id)) { Sahne.tuzakSil(t.g); O.tuzaklar.delete(id); } });
    for (let i = 0; i < 2; i++) { const v = m.tn[i]; Sahne.tunel(i, v ? v[0] : null, v ? v[1] : null); } O.fuze = m.f; Sahne.yuvaSayisi(m.ts); if (O.benimRol === 'ciftci') O.mermiTahmin = m.c[1];
  }

  // ---------- Kontroller ----------
  const tus = {}, joy = { x: 0, z: 0, aktif: false }; let sagTik = false;
  function kontrolGoster(rol) { document.body.classList.toggle('ciftciyim', rol === 'ciftci'); document.body.classList.toggle('sansarim', rol === 'sansar'); $('kontroller').classList.toggle('gizli', !rol); $('altPanel').classList.toggle('gizli', !rol); }
  const SAYI = { Digit1: 'kapan', Numpad1: 'kapan', Digit2: 'yag', Numpad2: 'yag', Digit3: 'ip', Numpad3: 'ip' };
  addEventListener('keydown', e => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const k = e.key.toLowerCase();
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault(); tus[k] = true; if (e.repeat && k !== ' ') return;
    if (!O || O.bitti) return;
    if (k === ' ') { if (benimDurum() === 3) cirpinBas(); else if (!e.repeat) { if (O.benimRol === 'sansar') ziplaBas(); else anaEylem(); } }
    else if (k === 'e') eylemBas(); else if (k === 'q') yetenekBas(); else if (SAYI[e.code]) kurBas(SAYI[e.code]); else if (k === 'm') mikDegistir();
  });
  addEventListener('keyup', e => { tus[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { Object.keys(tus).forEach(k => { tus[k] = false; }); sagTik = false; });
  const cv = $('sahne');
  // Kamera: omuz üstü, fareyle (masaüstü, imleç kilitli) ya da ekranı sürükleyerek (telefon) döner. pitch < 0: yukarı bakar
  const kam = { yaw: Math.PI / 2, pitch: 0.16, tepme: 0 }, kilitli = () => document.pointerLockElement === cv;
  const kamDondur = (dx, dy, hiz) => { const k = hiz * fareHizi * (1 - 0.45 * Sahne.nisan); kam.yaw += dx * k; kam.pitch = kis(kam.pitch + dy * k, -1.35, 1.35); };
  addEventListener('mousemove', e => { if (kilitli()) kamDondur(e.movementX, e.movementY, 0.0024); });
  cv.addEventListener('mousedown', e => {
    if (dokun || !O || O.bitti) return; if (!kilitli()) { cv.requestPointerLock?.(); return; }   // ilk tık: fareyi oyuna kilitler
    if (e.button === 2) { sagTik = true; return; } if (e.button !== 0) return; if (benimDurum() === 3) cirpinBas(); else anaEylem();
  });
  addEventListener('mouseup', e => { if (e.button === 2) sagTik = false; });
  document.addEventListener('pointerlockchange', () => document.body.classList.toggle('kilitli', kilitli()));
  let kamDok = null;      // telefon: boş ekranı sürükleyince kamera döner
  cv.addEventListener('pointerdown', e => { if (!dokun || kamDok) return; kamDok = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => { if (!kamDok || e.pointerId !== kamDok.id) return; kamDondur(e.clientX - kamDok.x, e.clientY - kamDok.y, 0.006); kamDok.x = e.clientX; kamDok.y = e.clientY; });
  const kamBirak = e => { if (kamDok && e.pointerId === kamDok.id) kamDok = null; }; addEventListener('pointerup', kamBirak); addEventListener('pointercancel', kamBirak);
  cv.addEventListener('wheel', e => { Sahne.kamUzak = kis(Sahne.kamUzak + Math.sign(e.deltaY) * 0.08, 0.6, 1.7); }, { passive: true });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  const joyEl = $('joystick'), joyTop = $('joyTop'); let joyId = null, joyM = null;
  joyEl.addEventListener('pointerdown', e => { joyId = e.pointerId; const r = joyEl.getBoundingClientRect(); joyM = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; joyEl.setPointerCapture(e.pointerId); joyHareket(e); });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyHareket(e); });
  const joyBirak = e => { if (e.pointerId !== joyId) return; joyId = null; joy.x = joy.z = 0; joy.aktif = false; joyTop.style.transform = ''; }; joyEl.addEventListener('pointerup', joyBirak); joyEl.addEventListener('pointercancel', joyBirak);
  function joyHareket(e) { let dx = e.clientX - joyM.x, dy = e.clientY - joyM.y; const l = Math.hypot(dx, dy), m = joyM.r * 0.8; if (l > m) { dx *= m / l; dy *= m / l; } joy.x = dx / m; joy.z = dy / m; joy.aktif = true; joyTop.style.transform = `translate(${dx}px, ${dy}px)`; }
  const dokunTus = (id, fn) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('basili'); fn(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, () => b.classList.remove('basili'))); };
  dokunTus('anaBtn', () => anaEylem()); dokunTus('eylemBtn', () => eylemBas()); dokunTus('cirpinBtn', () => cirpinBas()); dokunTus('ziplaBtn', () => ziplaBas()); let sinsiKilit = false; dokunTus('sinsiBtn', () => { sinsiKilit = !sinsiKilit; $('sinsiBtn').classList.toggle('acik', sinsiKilit); });
  $('kapanBtn').onclick = () => kurBas('kapan'); $('yagBtn').onclick = () => kurBas('yag'); $('ipBtn').onclick = () => kurBas('ip'); $('yetBtn').onclick = () => yetenekBas(); $('izleOnceBtn').onclick = () => izleDegistir(-1); $('izleSonraBtn').onclick = () => izleDegistir(1);

  const benimDurum = () => (O && O.benNo >= 0 && O.kar.get(O.benNo).h ? O.kar.get(O.benNo).h.durum : 0);
  // Nişan: yaw (yatay yön) + pitch (yukarı +, aşağı -). Masaüstünde artı işaretinin gösterdiği yer.
  function nisan() {
    const g = O.ben, gy = g.y + 1.5;
    if (!dokun) {
      const N = Sahne.nisanNokta(O.kar.get(O.benNo).K), yat = Math.hypot(N.x - g.x, N.z - g.z); O.hedefte = N.K && yat < D.SILAH.menzil + 0.4; let h = -1; if (O.hedefte) O.kar.forEach((c, no) => { if (c.K === N.K) h = no; }); if (yat < 1.2) return { yaw: kam.yaw, pitch: Math.atan2(N.y - gy, Math.max(0.3, yat)), h };
      return { yaw: Math.atan2(N.z - g.z, N.x - g.x), pitch: Math.atan2(N.y - gy, yat), h };
    }
    if (O.benimRol === 'ciftci') {   // dokunmatik: yöne bakan en yakın sansara yardım (damdakiler dahil)
      let en = null, ed = 1e9; O.kar.forEach((c, no) => {
        if (no === O.benNo || !c.h || c.h.durum !== 0 || !c.gorunur) return; const dx = c.s.x - g.x, dz = c.s.z - g.z, d = Math.hypot(dx, dz); if (d > 18) return;
        let fark = ((Math.atan2(dz, dx) - kam.yaw) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (fark > Math.PI) fark = 2 * Math.PI - fark; if (fark < 0.7 && d + fark * 10 < ed) { ed = d + fark * 10; en = { yaw: Math.atan2(dz, dx), pitch: Math.atan2(c.s.y + 0.28 - gy, Math.max(0.4, d)), h: no }; }
      });
      O.hedefte = !!en; return en || { yaw: kam.yaw, pitch: -kam.pitch * 0.8 };
    }
    return { yaw: g.yaw, pitch: 0 };
  }
  // Sansar: en yakın tahtalı açıklık (vurma menzilinde)
  function yakinTahta() {
    const g = O.ben, th = O.d?.th; if (!g || !th) return null; let en = null, ed = 1e9;
    for (const a of D.ACIKLIKLAR) { if (a.tur === 'kapi' || !th[a.id] || !a.kats.includes(g.kat)) continue; const d = Math.hypot(g.x - a.cx, g.z - a.cz); if (d < a.kirR + 0.5 && d < ed) { ed = d; en = a; } } return en;
  }
  let sonVur = 0;
  function vurBas() {
    const a = yakinTahta(); if (!a) return false; if (performance.now() - sonVur < 330) return true; sonVur = performance.now(); eve({ tip: 'vur' });
    Nesne.tahtaVur(a.id); const [x, y, z] = acilikYeri(a); Ses.yer('tahtasok', x, y, z, 1); O.ben.yaw = Math.atan2(a.cz - O.ben.z, a.cx - O.ben.x); Sahne.sarsinti(0.22); return true;
  }
  function ziplaBas() { if (!O?.ben || O.bitti || O.benimRol !== 'sansar') return; const d = benimDurum(); if (d !== 0 && d !== 4) return; if (D.zipla(O.ben)) Ses.yer('zipla', O.ben.x, O.ben.y, O.ben.z, 1); }
  function anaEylem() {
    if (!O?.ben || O.bitti) return;
    if (O.benimRol === 'ciftci') {
      if (O.faz !== 'oyun') { akis('⏳ Hazırlıkta ateş edilmez. Tahta çak (E), tuzak kur (1/2/3)!'); return; } const c = O.d?.c; if (!c) return;
      if (c[0] >= 0) { akis('🤲 Kucağında sansar var: kafese götür!'); return; } if (c[3] > 0) return; if (c[1] <= 0 || O.mermiTahmin <= 0) { Ses.cal('bosat', 0.35); return; }
      const n = nisan(); O.ben.yaw = n.yaw; O.nisanT = simdiSn(); eve({ tip: 'ates', yaw: n.yaw, p: yuv(n.pitch), h: n.h ?? -1 });
    } else if (O.faz === 'oyun' && benimDurum() === 0 && vurBas()) { /* tahtaya vurdu */ } else yetenekBas();
  }
  function yetenekBas() {
    if (!O?.ben || O.bitti || O.benimRol !== 'sansar') return; if (O.faz !== 'oyun') { akis('⏳ Hazırlık bitmeden yetenek kullanılmaz.'); return; } const h = O.kar.get(O.benNo).h; if (!h || h.durum !== 0) return;
    if (h.hz > 0 || performance.now() < O.yetBekle) { if (h.hz > 0) akis(`⏳ ${K[O.benimTip].yet} ${Math.ceil(h.hz)} sn sonra hazır.`); return; }
    if (O.benimTip === 'heybeli' && !h.yum) { akis('🎒 Fırlatmak için önce yumurta kap!'); return; } if (O.benimTip === 'kazmaci' && (O.ben.kat !== 0 || (O.ben.zy || 0) > 0.2 || D.merdivenTespit(O.ben.x, O.ben.z, 0))) { akis('⛏️ Tüneli sadece zemin katta, düz yerde kazabilirsin.'); return; }
    const yaw = nisan().yaw; O.yetBekle = performance.now() + 600; if (O.benimTip === 'tombik') D.atil(O.ben, yaw, 5, 0.4, false); if (O.benimTip === 'simsek') D.atil(O.ben, yaw, 6.5, 0.32, true); eve({ tip: 'yet', yaw });
  }
  function eylemBas() { if (O?.ben && !O.bitti) eve({ tip: 'e' }); }
  const TUZ_AD = { kapan: ['🪤 Kapanın', 5], yag: ['🛢️ Yağın', 6], ip: ['🔔 Çıngıraklı ipin', 7] };
  function kurBas(tur) {
    if (!O?.ben || O.benimRol !== 'ciftci' || O.bitti) return; const c = O.d?.c; if (!c) return; if (c[TUZ_AD[tur][1]] <= 0) { akis(TUZ_AD[tur][0] + ' kalmadı.'); return; }
    if (O.ben.kat === 0 && D.ACIKLIKLAR.some(a => a.tur === 'kapi' && Math.hypot(O.ben.x - a.cx, O.ben.z - a.cz) < 2.4)) { akis('🚪 Kapının önüne tuzak kurulmaz.'); return; }
    if ([...O.tuzaklar.values()].some(t => t.kat === O.ben.kat && Math.hypot(t.x - O.ben.x, t.z - O.ben.z) < 1.4)) { akis('Buraya çok yakın başka tuzak var.'); return; } eve({ tip: 'kur', tur });
  }
  let sonCirpin = 0; function cirpinBas() { eve({ tip: 'cirpin' }); if (performance.now() - sonCirpin > 120) { const c = O.kar.get(O.benNo); Ses.yer('civil', c.s.x, c.s.y + 1, c.s.z, 0.8); sonCirpin = performance.now(); } Sahne.sarsinti(0.3); $('cirpinPanel').classList.add('vur'); setTimeout(() => $('cirpinPanel').classList.remove('vur'), 80); }

  // ---------- İzleme (elendiysen ya da oyuncu değilsen) ----------
  function izleDegistir(y) { const l = [...O.kar.keys()].filter(no => O.kar.get(no).h && O.kar.get(no).h.durum !== 5 && !O.kar.get(no).s.gizli); if (!l.length) return; const i = l.indexOf(O.izle); O.izle = l[(i + y + l.length) % l.length]; yazT('izleAd', `${em(O.izle)} ${ad(O.izle)}`); }
  function kameraHedef() {
    const benH = O.benNo >= 0 ? O.kar.get(O.benNo).h : null; if (O.ben && benH && benH.durum === 3) { const c = O.kar.get(O.ciftci); return { x: c.s.x, y: c.s.y, z: c.s.z, kat: c.s.kat, boy: 1.78 }; }      // çiftçinin kucağındayım
    if (O.ben && benH && benH.durum !== 5) return { x: O.ben.x, y: O.ben.y, z: O.ben.z, kat: O.ben.kat, boy: O.kar.get(O.benNo).K.boy }; if (O.izle === null || !O.kar.get(O.izle)?.h || O.kar.get(O.izle).h.durum === 5) izleDegistir(1);
    const c = O.kar.get(O.izle); return c ? { x: c.s.x, y: c.s.y, z: c.s.z, kat: c.s.kat, boy: c.K.boy } : { x: 0, y: 0, z: D.YUVA.z, kat: 0, boy: 0.56 };
  }

  // ---------- Döngü ----------
  let son = performance.now(), sesSeviyeT = 0; const gor = { x: 0, z: 0, kat: 0, hizli: false, nokta: new THREE.Vector3() };
  function dongu() {
    requestAnimationFrame(dongu); const simdi = performance.now(), dt = Math.min(0.05, (simdi - son) / 1000); son = simdi; if (dt <= 0) return;
    if (O && !O.bitti && ekran === 'hud') { kare(dt); Sahne.ciz(dt, gor); } else Sahne.ciz(dt, null); const k = Sahne.camera, f = k.getWorldDirection(yonV); Ses.dinle(k.position.x, k.position.y, k.position.z, Math.atan2(f.z, f.x));
  }
  const yonV = new THREE.Vector3(), aciYak = (a, b, k) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
  // Benim çarpacağım, yerinden oynayabilen her şey: diğer oyuncular, Karabaş, sepetler, yumurtalar, kendi kapanım, sıkışıp kalan ağır eşya
  function engeller(g, benC) {
    const L = [], yakin = (x, z, kat, u = 3) => kat === g.kat && Math.abs(x - g.x) < u && Math.abs(z - g.z) < u; if (benC) O.tuzaklar.forEach(t => { if (t.tur === 0) L.push({ x: t.x, z: t.z, r: 0.35, kat: t.kat }); });
    O.kar.forEach((c, no) => { const s = c.s, h = c.h; if (no === O.benNo || !h || h.durum === 3 || h.durum === 5 || s.gizli || h.anim & 4 || !yakin(s.x, s.z, s.kat)) return; L.push(...D.kisiEngeli(s.x, s.z, s.kat, Math.max(0, s.y - D.yukseklik(s.x, s.z, s.kat)), no === O.ciftci, h.durum === 1, s.yaw, D.KARAKTER[c.K?.tip]?.r)); });
    O.yumurtalar.forEach(Y => { const p = Y.sepet.position; if (Y.sepet.visible && yakin(p.x, p.z, Y.skat)) L.push(D.sepetEngeli(p.x, p.z, Y.skat)); if (Y.yer === 1 && yakin(Y.m.position.x, Y.m.position.z, Y.kat)) L.push(D.yumurtaEngeli(Y.m.position.x, Y.m.position.z, Y.kat)); });
    if (g.kat === 0 && Math.abs(g.z - D.YUVA.z) < 2) for (let i = 0; i < (O.d?.ts || 0); i++) { const [x, z] = D.yuvaYumurta(i); L.push(D.yumurtaEngeli(x, z, 0)); }
    if (g.kat === 0 && O.d?.kp && Math.hypot(O.d.kp[0] - g.x, O.d.kp[1] - g.z) < 3) L.push(...D.kopekEngeli(O.d.kp[0], O.d.kp[1], O.d.kp[2]));
    for (const B of Fizik.canli) if (B.orta > 0.11 && yakin(B.px, B.pz, g.kat, 1.2) && B.py + B.orta > g.y + 0.12 && B.py - B.orta < g.y + (benC ? 1.7 : 0.45)) L.push({ x: B.px, z: B.pz, kat: g.kat, r: B.orta * 0.6, dar: 0.5, yan: 0.2 });
    return L;
  }
  function benYuru(dt, benH, benC) {
    const g = O.ben, hapiste = !benC && benH.durum === 4, serbest = (benH.durum === 0 || hapiste) && !(benC && O.d && O.d.c[3] > 0); O.sinsi = false;
    if (serbest) {
      let gx = (tus.d || tus.arrowright ? 1 : 0) - (tus.a || tus.arrowleft ? 1 : 0), gz = (tus.s || tus.arrowdown ? 1 : 0) - (tus.w || tus.arrowup ? 1 : 0); if (joy.aktif) { gx = joy.x; gz = joy.z; }
      { const fx = Math.cos(kam.yaw), fz = Math.sin(kam.yaw), sx = gx, sz = gz; gx = -fz * sx - fx * sz; gz = fx * sx - fz * sz; }   // ileri = kameranın baktığı yön
      let carpan = 1; if (benC) carpan = O.d && O.d.c[0] >= 0 ? D.TASIRKEN_YAVAS : 1 - 0.35 * Sahne.nisan;
      else {
        O.sinsi = !!(tus.shift || sinsiKilit) && !g.ucus; carpan = Math.pow(D.YUMURTA_YAVAS, benH.yum || 0) * (O.sinsi ? D.SINSI : 1); const yagda = (g.zy || 0) < 0.3 && [...O.tuzaklar.values()].some(t => t.tur === 1 && t.kat === g.kat && Math.hypot(t.x - g.x, t.z - g.z) < 1.5);
        if (yagda) { carpan *= D.YAG_YAVAS; if (Math.random() < dt * 2.2) { Ses.yer('vicik', g.x, g.y, g.z, 0.8); Efekt.yagSicra(g.x, g.y, g.z); } } if (benH.bay & 4) carpan *= 0.7;
      }
      const ucuyordu = !!g.ucus; D.adim(g, gx, gz, dt, carpan, { rol: benC ? 'ciftci' : 'sansar', tahta: O.d ? O.d.th : [], hazirlik: O.faz === 'hazirlik', engel: engeller(g, benC) });
      if (hapiste) { const I = D.KAFES.ic; g.x = kis(g.x, I.x1, I.x2); g.z = kis(g.z, I.z1, I.z2); g.kat = 0; }
    }
    if (benC) { const n = nisan(); O.nisanP = n.pitch; if (serbest && !g.ucus) g.yaw = n.yaw; } else O.hedefte = false;      // çiftçi hep nişan aldığı yöne bakar
    if (simdiSn() - O.sonGonder > 1 / 15) { O.sonGonder = simdiSn(); const anim = (g.hiz > 0.5 ? 2 : 0) | (g.ucus ? 4 : 0) | (g.dash > 0 ? 8 : 0) | (g.hava ? 16 : 0) | (O.sinsi ? 32 : 0) | (benC && O.nisanAcik ? 64 : 0); eve({ tip: 'ben', d: [yuv(g.x), yuv(g.z), g.kat, yuv(g.yaw), anim, yuv(g.y), benC ? yuv(O.nisanP || 0) : 0] }); }
  }
  function kare(dt) {
    const benC = O.benimRol === 'ciftci', t = simdiSn(), benH = O.benNo >= 0 ? O.kar.get(O.benNo).h : null; O.t += dt; kam.tepme = Math.max(0, kam.tepme - dt * 0.28);
    // sağ tık: çiftçi nişan alır, görüntü yaklaşır
    const nis = benC && sagTik && benH?.durum === 0 && O.d?.c[0] < 0 && O.d?.c[3] <= 0; Sahne.nisan += ((nis ? 1 : 0) - Sahne.nisan) * (1 - Math.exp(-dt * 11)); if (nis) O.nisanT = t; if (Math.abs(kam.yaw - (O.bakY ?? 9)) + Math.abs(kam.pitch - (O.bakP ?? 9)) > 0.004) { O.bakY = kam.yaw; O.bakP = kam.pitch; O.bakT = t; } O.nisanAcik = O.faz === 'oyun' && (t - O.nisanT < 1.4 || (O.ben?.hiz || 0) < 0.5 && (t - (O.bakT ?? -9) < 3.5 || O.hedefte));      // ayakta etrafa bakarken tüfek omuzda; uzun süre kıpırdamazsa indirir
    if (O.ben && benH) benYuru(dt, benH, benC);
    // --- karakterler ---
    O.kar.forEach((c, no) => {
      const h = c.h, s = c.s, benim = no === O.benNo; if (!h) { s.gizli = true; Sahne.karakterCiz(c.K, s, dt); return; }
      if (benim && O.ben && (h.durum === 0 || h.durum === 4)) { const g = O.ben; s.x = g.x; s.z = g.z; s.y = g.y; s.kat = g.kat; s.yaw = aciYak(s.yaw, g.yaw, 1 - Math.exp(-dt * (benC ? 22 : 14))); s.ucus = !!g.ucus; s.hava = !!g.hava; s.atilma = g.dash > 0; s.sinsi = O.sinsi; }
      else { const k = 1 - Math.exp(-dt * 12); if (s.kat !== h.kat && !(h.anim & 4) && Math.abs(s.y - h.y) > 2) { s.x = h.x; s.z = h.z; s.y = h.y; } s.x += (h.x - s.x) * k; s.z += (h.z - s.z) * k; s.y += (h.y - s.y) * (1 - Math.exp(-dt * 15)); s.yaw = aciYak(s.yaw, h.yaw, k); s.kat = h.kat; s.ucus = !!(h.anim & 4); s.atilma = !!(h.anim & 8); s.hava = !!(h.anim & 16); s.sinsi = !!(h.anim & 32); }
      const sy = s.y; if (c.firla) { const f = c.firla, u = (f.t += dt) / f.sure; if (u >= 1) { c.firla = null; if (f.dus) { Efekt.dusme(s.x, s.y, s.z, 0.9); Efekt.tuy(s.x, s.y + 0.2, s.z, 14); yerSes('dusus', c, 1); if (benim) Sahne.sarsinti(1.1); } } else { s.y += f.dus ? f.h * (1 - u * u) : f.h * (1 - u) + 1.8 * u * (1 - u); s.hava = true; } }
      s.durum = h.durum; s.yum = h.yum; s.dok = !!(h.bay & 2); s.kacis = h.durum === 3 ? h.ek : 0; s.benim = benim; const ciftci = no === O.ciftci, ayni = !ciftci && O.benimRol === 'sansar';
      s.gizli = h.durum === 5 || ciftci && O.faz === 'hazirlik' && O.benimRol === 'sansar';      // hazırlıkta sansarlar çiftçinin ne yaptığını göremez
      if (ciftci) { const q = O.d.c; s.kucak = q[0] >= 0; s.kacis = s.kucak ? O.kar.get(q[0])?.h?.ek || 0 : 0; s.sersem = q[3] > 0; s.sersemSure = c.sersemSure; s.dolum = q[1] <= 0 && q[2] > 0 ? 1 - q[2] / D.SILAH.dolum : 0; s.egim = benim ? O.nisanP || 0 : (q[8] || 0); s.nisan = !s.kucak && !s.dolum && (benim ? O.nisanAcik : !!(h.anim & 64) || t - (c.atesT || -9) < 1.3); s.is = c.isT > t ? c.is : null; }
      else { s.kayip = !!(h.bay & 1); s.pusMod = benim || ayni || !O.benimRol; s.fisek = c.fis; if ([...O.tuzaklar.values()].some(q => q.tur === 1 && q.kat === s.kat && Math.hypot(q.x - s.x, q.z - s.z) < 1.4) && !s.hava) c.yagT = t; s.yagli = t - c.yagT < 5; }
      s.kisiselGizli = benim && Sahne.kamYakin && h.durum !== 3; c.gorunur = !s.gizli && !(s.kayip && benC); s.etiket = h.durum === 4 && !ayni ? 0 : ayni || !O.benimRol || ciftci && O.benimRol !== 'sansar' ? 2 : D.misirda(s.x, s.z) ? 0 : 1; Sahne.karakterCiz(c.K, s, dt); s.y = sy;
    });
    yumurtaCiz(dt, t, benC); Sahne.kopek(O.d?.kp, dt); { const L = O.fuze, g = Math.min(0.12, t - (O.dT || t)); for (let i = 0; i < Math.max(L.length, O.fuzeN || 0); i++) { const v = L[i]; if (v) Sahne.fuze(i, v[0] + Math.cos(v[3]) * 24 * g, KY[v[2]] + 1, v[1] + Math.sin(v[3]) * 24 * g, v[3], dt); else Sahne.fuze(i, null); } O.fuzeN = L.length; }
    // --- işaretler ---
    O.gecici.forEach((b, a) => { if (t > b) { Sahne.isaret(a); O.gecici.delete(a); } }); const hapisVar = O.oyuncular.some(p => O.kar.get(p.no).h?.durum === 4), KF = D.KAFES; if (!O.gecici.has('alarm')) Sahne.isaret('kafes', !benC && hapisVar && benimDurum() !== 4 ? '🔒' : benC && O.d?.c[0] >= 0 ? '🔒' : null, (KF.x1 + KF.x2) / 2, 2.7, (KF.z1 + KF.z2) / 2); Sahne.isaret('yuva', !benC && benH?.yum ? '🏁' : null, D.YUVA.x, 2.2, D.YUVA.z);
    if (O.d?.kur > 0 && t > O.kurSesT) { O.kurSesT = t + 0.42; Ses.yer('metal', KF.x1, 1.1, KF.kapiZ, 0.5); }
    // --- kamera ---
    const izl = kameraHedef(); Sahne.kameraAyarla(izl.x, izl.y, izl.z, dt, false, kam.yaw, kam.pitch - kam.tepme, izl.kat, izl.boy); gor.x = izl.x; gor.z = izl.z; gor.kat = izl.kat; gor.hizli = !!(O.ben && (O.ben.dash > 0 || O.ben.ucus)); gor.nokta.set(izl.x, izl.y, izl.z);
    if (t > O.hudT) { O.hudT = t + 0.09; hudCiz(benH); }
    // --- sesli sohbet: çiftçi ile sansarlar birbirini sadece yakındayken duyar ---
    if (mod !== 'yerel' && Ag.sesAcik && t > sesSeviyeT) {
      sesSeviyeT = t + 0.3; const b = O.kar.get(O.benNo); O.oyuncular.forEach(p => { if (p.bot || p.no === O.benNo) return; const c = O.kar.get(p.no); let v = 1; if (b && p.rol !== O.benimRol) v = kis((22 - Math.hypot(c.s.x - b.s.x, c.s.z - b.s.z)) / 14, 0, 1); Ag.seviyeAyarla(p.id, v); });
    }
  }
  // Yumurtalar: sepette durur, ağızda taşınır, düşünce sekip yan yatar, fırlatılınca havada kavis çizer
  function yumurtaCiz(dt, t, benC) {
    if (!O.d) return; const kp = Sahne.camera.position;
    O.d.y.forEach(([id, yer, x, z, kat, sahip], i) => {
      const Y = O.yumurtalar[i], m = Y?.m; if (!Y) return; const by = Math.max(Fizik.yerY(x, z, KY[kat] + 0.4), D.ustY(x, z, KY[kat] + 0.3)), degisti = Y.yer !== yer; Y.kat = kat;
      if (degisti) { if (yer === 1) { Y.h = Y.yer === 2 ? 0.35 : Y.yer === 4 ? 0.8 : 0; Y.vy = Y.yer === 2 ? 1.2 : 0; Y.yat = 0; } if (yer === 4) { Y.t0 = t; Y.x0 = m.position.x; Y.z0 = m.position.z; } if (yer === 0) { Y.skat = kat; Y.sepet.position.set(x, by, z); Y.sepet.rotation.y = i * 1.7; Y.sepet.visible = true; m.position.set(x, by + 0.075, z); m.rotation.set(0.05, i * 2.1, 0.10); m.scale.setScalar(1); } Y.yer = yer; }
      if (yer === 2) { m.scale.setScalar(1); const c = O.kar.get(sahip); if (c) c.K.yuk.push(m); return; } m.visible = yer !== 3; if (yer === 3) return;
      if (yer === 1) { m.scale.setScalar(1); if (Y.h > 0 || Math.abs(Y.vy) > 0.3) { Y.vy -= 9.8 * dt; Y.h += Y.vy * dt; if (Y.h < 0) { Y.h = 0; if (Y.vy < -0.9) Ses.yer('saksi', x, by, z, 0.7); Y.vy = Y.vy < -0.9 ? -Y.vy * 0.36 : 0; } } Y.yat += (1 - Y.yat) * (1 - Math.exp(-dt * 6)); const k = 1 - Math.exp(-dt * 12); m.position.set(m.position.x + (x - m.position.x) * k, by + Y.h + 0.078 * Y.yat, m.position.z + (z - m.position.z) * k); m.rotation.set(0, i * 2.1 + Y.h * 3, 1.45 * Y.yat); }
      else if (yer === 4) { const q = Math.min(1, (t - Y.t0) / 0.62), k = 1 - Math.exp(-dt * 20); m.scale.setScalar(1); m.position.set(m.position.x + (x - m.position.x) * k, by + 0.4 + 5.2 * q * (1 - q), m.position.z + (z - m.position.z) * k); m.rotation.set(t * 9, 0, t * 7); if (Math.random() < dt * 30) Efekt.parla(m.position.x, m.position.y + 0.1, m.position.z, true); }
      const u = Math.hypot(x - kp.x, by - kp.y, z - kp.z); m.visible = u < 60; Sahne.altinSec(m, yer !== 0); Y.parT -= dt; if (Y.parT < 0) { Y.parT = 0.9 + Math.random() * 1.6; if (u < 15) Efekt.parla(m.position.x + (Math.random() - 0.5) * 0.10, m.position.y + 0.08 + Math.random() * 0.10, m.position.z + (Math.random() - 0.5) * 0.10, true); } if (benC) Sahne.isaret('y' + i, O.faz === 'hazirlik' && yer === 0 ? '🥚' : null, x, by + 0.75, z);
    });
  }

  // ---------- Ekran yazıları ----------
  function hudCiz(benH) {
    if (!O.d) return; const d = O.d, benC = O.benimRol === 'ciftci', hazirlik = O.faz === 'hazirlik';
    yazT('fazYazi', hazirlik ? `🔨 Hazırlık ${sureYaz(-O.t)}` : `⏱ ${sureYaz(O.ayar.sure - O.t)}`); $('fazYazi').classList.toggle('az', !hazirlik && O.ayar.sure - O.t < 30); if (hazirlik && -O.t <= 5) { const s = Math.ceil(-O.t); if (s !== O.sonGeri && s > 0) { O.sonGeri = s; Ses.cal('geri', 0.4); } }
    yazH('yumurtaSay', Array.from({ length: O.ayar.hedef }, (_, i) => `<span class="${i < d.ts ? 'dolu' : ''}">🥚</span>`).join(''));
    yazH('oyuncuTablo', O.oyuncular.map(p => { const h = O.kar.get(p.no).h || {}, ek = h.durum === 4 ? ` <small>🔒${Math.ceil(h.ek)}</small>` : '', yum = h.yum ? ' ' + '🥚'.repeat(h.yum) : ''; return `<li class="${p.no === O.benNo ? 'ben' : ''} ${h.durum === 5 ? 'olu' : ''}" style="--r:${renkHex(p.renk)}"><span><i></i>${p.rol === 'ciftci' ? '👨‍🌾' : K[p.tip].em} ${p.bot ? '🤖' : ''}${kacis(p.ad)}</span><b>${DURUM_EM[h.durum] || ''}${yum}${ek}</b></li>`; }).join(''));
    // kurtarma çubuğu (çiftçi kucağında sansar taşırken: çırpınma çubuğu)
    const hapisVar = O.oyuncular.some(p => O.kar.get(p.no).h?.durum === 4), tas = benC && d.c[0] >= 0, hapiste = benH && benH.durum === 4; gizle('kurtarPanel', !tas && !(hapisVar && (!hapiste || d.kur > 0))); if (tas) { const e = O.kar.get(d.c[0])?.h?.ek || 0; $('kurtarCubuk').style.width = (e * 100).toFixed(0) + '%'; yazT('kurtarYazi', `🤲 ${ad(d.c[0])} çırpınıyor! Kafese koş`); }
    else if (hapisVar) { $('kurtarCubuk').style.width = (d.kur * 100).toFixed(0) + '%'; const enAz = Math.min(...O.oyuncular.filter(p => O.kar.get(p.no).h?.durum === 4).map(p => O.kar.get(p.no).h.ek)); yazT('kurtarYazi', d.kur > 0 ? '🔓 Kafes açılıyor…' : `🔒 Kafeste sansar var! (${Math.ceil(enAz)} sn)`); }
    const tasiniyor = benH && benH.durum === 3; gizle('cirpinPanel', !tasiniyor); if (tasiniyor) $('cirpinCubuk').style.width = (benH.ek * 100).toFixed(0) + '%'; $('cirpinBtn').classList.toggle('gizli2', !tasiniyor);
    gizle('hapisPanel', !hapiste || $('buyukYazi').classList.contains('goster')); $('yetBtn').classList.toggle('yok', !!benH && benH.durum >= 3); if (hapiste) yazT('hapisYazi', `🔒 Kafestesin! ${Math.ceil(benH.ek)} saniye içinde kurtarılmazsan elenirsin.`);
    const izliyor = !O.ben || (benH && benH.durum === 5); gizle('izlePanel', !izliyor); if (izliyor && O.izle !== null) yazT('izleAd', `${em(O.izle)} ${ad(O.izle)}`);
    $('nisangah').classList.toggle('hedef', !!O.hedefte); $('nisangah').classList.toggle('nisanda', Sahne.nisan > 0.5);
    if (benC) {
      const c = d.c; yazH('mermi', c[2] > 0 && c[1] <= 0 ? `🔄 ${c[2].toFixed(1)}` : Array.from({ length: D.SILAH.sarjor }, (_, i) => `<span class="${i < c[1] ? '' : 'bos'}">🧂</span>`).join('')); yazT('tahtaSay', c[4]); yazT('kapanSay', c[5]); yazT('yagSay', c[6]); yazT('ipSay', c[7]);
      $('kapanBtn').classList.toggle('bitti', c[5] <= 0); $('yagBtn').classList.toggle('bitti', c[6] <= 0); $('ipBtn').classList.toggle('bitti', c[7] <= 0); yazT('anaBtn', c[0] >= 0 ? '🤲' : '🔫');
    } else if (O.benimTip) {
      const k = K[O.benimTip], hz = benH ? benH.hz : 0; yazH('yetBtn', `<span>${k.yetEm}</span><small>${k.yet}${O.benimTip === 'fisekci' ? ' ×' + O.kar.get(O.benNo).fis : ''}</small>${hz > 0 ? `<b>${Math.ceil(hz)}</b>` : ''}`); $('yetBtn').classList.toggle('hazir', hz <= 0 && O.faz === 'oyun'); $('yetBtn').style.setProperty('--dol', hz > 0 ? (hz / k.cd * 100).toFixed(0) + '%' : '0%');
      const tY = O.faz === 'oyun' && benH && benH.durum === 0 && !!yakinTahta(); yazH('anaBtn', tY ? '🪓' : k.yetEm); $('anaBtn').classList.toggle('bekle', hz > 0 && !tY); $('sinsiYazi').classList.toggle('acik', !!O.sinsi);
    }
    yazT('ipucu', ipucu(benH)); $('eylemBtn').classList.toggle('parla', !!O.eylemVar);
  }
  function ipucu(benH) {
    O.eylemVar = false; if (!O.ben || !benH || benH.durum !== 0) return ''; const g = O.ben, d = O.d, benC = O.benimRol === 'ciftci';
    if (benC) {
      if (d.c[0] >= 0) return '🤲 Sansarı kafese götür (kafesin yanına gelince içine atarsın)';
      if (O.faz === 'oyun') for (const [no, c] of O.kar) if (no !== O.benNo && c.h && (c.h.durum === 1 || c.h.durum === 2) && c.h.kat === g.kat && Math.hypot(c.s.x - g.x, c.s.z - g.z) < 2) { O.eylemVar = true; return `E: ${ad(no)}'ı kucakla`; }
      for (const a of D.ACIKLIKLAR) if (a.tur === 'kapi' && g.kat === 0 && Math.hypot(g.x - a.cx, g.z - a.cz) < 2.3) { O.eylemVar = true; return d.th[a.id] ? `E: ${a.ad} — aç` : `E: ${a.ad} — kapat (açık kalırsa sansarlar girer!)`; }
      if (d.c[4] > 0) for (const a of D.ACIKLIKLAR) if (a.tur !== 'kapi' && d.th[a.id] < D.TAHTA_KAT && a.kats.includes(g.kat) && Math.hypot(g.x - a.cx, g.z - a.cz) < a.kirR + 0.5) { O.eylemVar = true; return `E: ${a.ad} — tahta çak (${d.c[4]} tahta kaldı)`; }
      for (const t of d.tn) if (g.kat === 0 && Math.hypot(g.x - t[0], g.z - t[1]) < 1.8) { O.eylemVar = true; return 'E: Tünel ağzını kapat'; }
      return O.faz === 'hazirlik' ? (dokun ? '🔨 Pencerenin ya da dam kapağının yanında E: tahta · sağdaki düğmelerden tuzak seç' : '🔨 Pencere/dam kapağının yanında E: tahta · 1: kapan · 2: yağ · 3: çıngıraklı ip') : (dokun ? '' : 'Tıkla: ateş · sağ tık: nişan al · E: eylem · 1/2/3: tuzak');
    }
    if (O.faz === 'hazirlik') return '🌲 Çiftçi evi hazırlıyor… Soygun birazdan başlıyor!'; if (d.tn.length === 2 && g.kat === 0) for (const t of d.tn) if (Math.hypot(g.x - t[0], g.z - t[1]) < 1.5) { O.eylemVar = true; return 'E: Tünelden geç'; }
    for (const a of D.ACIKLIKLAR) if (a.tur === 'kapi' && d.th[a.id] && g.kat === 0 && Math.hypot(g.x - a.cx, g.z - a.cz) < 2.3) return '🚪 Kapı kapalı: sadece çiftçi açabilir. Pencereden ya da damdan gir!';
    if (g.kat === 0) for (const a of D.ACIKLIKLAR) if (a.tur === 'pencere' && !d.th[a.id] && Math.hypot(g.x - a.cx, g.z - a.cz) < 2.3) return `⤴️ ${dokun ? 'Zıpla düğmesine bas' : 'Boşluk: zıpla'}, pencereden ${D.evIcinde(g.x, g.z) ? 'dışarı çık' : 'içeri gir'}!`;
    { const a = yakinTahta(); if (a) return `${dokun ? '🪓 düğmesine' : '🪓 Fareyle'} art arda vur! ${a.ad}: ${d.th[a.id]} tahta · bu tahta %${Math.round(d.kr[a.id] * 100)}`; }
    if (Math.hypot(g.x - D.KAFES.kapiX, g.z - D.KAFES.kapiZ) < 3 && d.kur > 0) return '🔓 Kafes kapısında dur: arkadaşlarını kurtarıyorsun! (açılınca çan çalacak)'; if (d.kp && Math.hypot(g.x - d.kp[0], g.z - d.kp[1]) < 9 && d.kp[3] === 6 && !O.sinsi) return dokun ? '🐕 Karabaş uyuyor: 🤫 ile sinsi yürü!' : '🐕 Karabaş uyuyor: Shift basılı tut, sinsi yürü!';
    if (benH.yum) return '🥚 Yumurtayı kuzeydeki YUVA\'ya götür!'; return dokun ? '' : `WASD: yürü · Shift: sinsi · Space: zıpla · Q/tık: ${K[O.benimTip].yet} · E: eylem`;
  }

  // ---------- Oyun sonu ----------
  function sonGoster(m) {
    O.bitti = true; O.son = { kazanan: m.kazanan }; const benC = O.benimRol === 'ciftci', kazandim = O.benimRol ? (m.kazanan === 'ciftci') === benC : null;
    $('sonucBaslik').textContent = kazandim === null ? (m.kazanan === 'ciftci' ? '👨‍🌾 ÇİFTÇİ KAZANDI' : '🦡 SANSARLAR KAZANDI') : kazandim ? '🏆 KAZANDINIZ!' : '😵 KAYBETTİNİZ';
    $('sonucAlt').textContent = m.kazanan === 'ciftci' ? (m.neden === 'sure' ? `⏱ Süre bitti, sansarlar ${m.teslim}/${m.hedef} yumurtada kaldı.` : '🔒 Bütün sansarlar kafeste ya da elendi!') : `🥚 ${m.hedef} altın yumurta yuvaya taşındı!`; const i = m.istat;
    $('sonucIstat').innerHTML = `<li>🧂 Sersemleyen sansar: <b>${i.vurus}</b></li><li>🔒 Kafese atılma: <b>${i.hapis}</b></li><li>💨 Çiftçinin elinden kaçış: <b>${i.kacis}</b></li><li>🔓 Kafes kurtarma: <b>${i.kurtarma}</b></li><li>🪓 Sökülen tahta: <b>${i.tahtaKir}</b></li><li>⏱ Süre: <b>${sureYaz(m.sure)}</b></li>`;
    Ses.cal(kazandim === false ? 'kaybetti' : 'kazandi', 0.6); gizle('tekrarBtn', !yonetici()); gizle('lobiyeBtn', !yonetici()); gizle('sonucBekle', yonetici());
    // kazananlar ormandaki yuvada kutlar
    O.kar.forEach(c => { c.s.gizli = true; Sahne.karakterCiz(c.K, c.s, 0); }); O.yumurtalar.forEach(y => { y.m.visible = false; }); [...O.gecici.keys(), 'kafes', 'yuva', 'y0', 'y1', 'y2', 'y3', 'y4', 'y5'].forEach(a => Sahne.isaret(a)); kontrolGoster(null); Sahne.nisan = 0; ekranGoster('sonuc'); Sahne.kadro(O.oyuncular.map(p => ({ no: p.no, tip: p.tip, renk: p.renk, ad: p.ad, ben: p.no === O.benNo })));
  }

  return { get O() { return O; }, get mod() { return mod; }, get lobi() { return lobi; }, kam, tus, get ekran() { return ekran; }, kare(dt) { if (O && !O.bitti) kare(dt); Sahne.ciz(dt, O && !O.bitti ? gor : null); } };
})();
