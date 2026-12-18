// =============================================================
// Kümes Soygunu - oyuncu tarafı: menüler, bekleme odası, karakter seçimi, kontroller, kamera, ekran yazıları.
// Herkes kendi karakterini kendi cihazında yürütür, konumunu oda sahibine gönderir.
// Yumurtaları, vuruşları, kafesi, tuzakları ve botları oda sahibindeki motor yönetir (motor.js).
// =============================================================

const Oyun = (() => {
  const SURUM = 3;   // sw.js ONBELLEK numarasıyla aynı tut
  const $ = id => document.getElementById(id);
  const D = Dunya, K = D.KARAKTER;
  const dokun = matchMedia('(pointer: coarse)').matches;
  if (dokun) document.body.classList.add('dokun');
  $('surumYazi').textContent = 'Sürüm ' + SURUM;
  const kacis = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const renkHex = r => hex(Sahne.RENKLER[r % Sahne.RENKLER.length]);
  const CIFTCI_ADLARI = ['Hüsnü Dayı', 'Rıza Emmi', 'Cemal Ağa', 'Şükrü Dayı'];
  const SANSAR_ADLARI = ['Fındık', 'Kestane', 'Duman', 'Pamuk', 'Zıpzıp', 'Tarçın', 'Leblebi', 'Kömür'];
  const TOPLAM = 5;
  const DURUM_EM = ['', '💫', '🪤', '🤲', '🔒', '💀'];

  Sahne.kur($('sahne'));
  let mod = null;   // 'yerel' | 'ev' | 'misafir'
  const ayarVarsayilan = () => ({ sure: 360, hazirlik: 60, hedef: 5, botZorluk: 'orta' });
  let lobi = { ayar: ayarVarsayilan(), secim: {} };
  try { const k = JSON.parse(localStorage.getItem('ks.ayar') || 'null'); if (k) lobi.ayar = { ...lobi.ayar, ...k }; } catch (e) { }
  let benimSecim = null;
  try { benimSecim = localStorage.getItem('ks.secim') || null; } catch (e) { }
  let O = null, adim = '';

  // ---------- Giriş ----------
  try { $('adim').value = localStorage.getItem('ks.ad') || ''; } catch (e) { }
  function adAl() {
    const ad = $('adim').value.trim().slice(0, 14);
    if (!ad) { $('girisDurum').textContent = 'Önce adını yaz.'; $('adim').focus(); return null; }
    try { localStorage.setItem('ks.ad', ad); } catch (e) { }
    Ses.baslat(); adim = ad; return ad;
  }
  $('botlaBtn').onclick = () => {
    if (!adAl()) return;
    Ag.kapat(); mod = 'yerel';
    lobi.secim = { ben: benimSecim };
    ekranGoster('lobi'); lobiCiz(); mikCiz();
  };
  $('odaKurBtn').onclick = () => { const ad = adAl(); if (!ad) return; mod = 'ev'; lobi.secim = {}; $('girisDurum').textContent = 'Oda açılıyor…'; Ag.odaAc(ad); };
  $('katilBtn').onclick = () => {
    const ad = adAl(); if (!ad) return;
    const kod = $('odaKoduGir').value.trim().toUpperCase();
    if (kod.length < 5) { $('girisDurum').textContent = 'Oda kodunu yaz (5 harf).'; return; }
    mod = 'misafir'; $('girisDurum').textContent = 'Bağlanılıyor…'; Ag.katil(kod, ad);
  };
  $('odaKoduGir').addEventListener('keydown', e => { if (e.key === 'Enter') $('katilBtn').click(); });
  function ekranGoster(ad) {
    if (ad !== 'hud' && document.pointerLockElement) document.exitPointerLock();   // menüde fare serbest kalsın
    ['giris', 'lobi', 'sonuc'].forEach(e => $(e).classList.toggle('gizli', e !== ad));
    $('hud').classList.toggle('gizli', !['hud', 'sonuc'].includes(ad));
  }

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
  Ag.on('oda', ({ kod, ev }) => { $('lobiKod').textContent = kod; ekranGoster('lobi'); if (ev) { lobi.secim = { [Ag.benimId]: benimSecim }; lobiYay(); } else eve({ tip: 'sec', k: benimSecim }); lobiCiz(); mikCiz(); });
  Ag.on('hata', m => { $('girisDurum').textContent = m; $('lobiDurum').textContent = m; });
  Ag.on('oyuncular', () => { if (mod === 'ev') { secimTemizle(); lobiYay(); } lobiCiz(); });
  Ag.on('mesaj', m => mesaj(m));
  Ag.on('evMesaj', (m, id) => {
    if (m.tip === 'sec') { if (!O || O.bitti) secimYap(id, m.k); return; }
    if (O && !O.bitti) Motor.girdi(id, m);
  });
  Ag.on('koptu', o => { if (mod === 'ev' && O && !O.bitti) Motor.cikis(o.id); });
  Ag.on('evKoptu', () => menuyeDon('Oda sahibiyle bağlantı koptu.'));

  // ---------- Bekleme odası ----------
  const SECIMLER = [['secSure', 'sure', Number], ['secHazirlik', 'hazirlik', Number], ['secHedef', 'hedef', Number], ['secZorluk', 'botZorluk', String]];
  function secimTemizle() { const idler = new Set(insanlar().map(o => o.id)); Object.keys(lobi.secim).forEach(id => { if (!idler.has(id)) delete lobi.secim[id]; }); }
  // ev: bir oyuncunun seçimi (aynı karakteri iki kişi alamaz)
  function secimYap(id, k) {
    if (k !== null && k !== 'ciftci' && !D.SANSARLAR.includes(k)) return;
    if (k && Object.entries(lobi.secim).some(([i, v]) => i !== id && v === k)) return;
    lobi.secim[id] = k;
    lobiDegisti();
  }
  function lobiYay() { if (mod === 'ev') Ag.yayinla({ tip: 'lobi', lobi, surum: SURUM }); }
  function lobiDegisti() { try { localStorage.setItem('ks.ayar', JSON.stringify(lobi.ayar)); } catch (e) { } if (mod === 'ev') lobiYay(); lobiCiz(); }
  function kartlarCiz() {
    const benId = benimId();
    const sahip = k => Object.entries(lobi.secim).find(([, v]) => v === k)?.[0];
    const ad = id => insanlar().find(o => o.id === id)?.ad || '';
    const kart = (k, em, baslik, alt) => {
      const s = sahip(k), benim = s === benId;
      return `<button class="kKart ${benim ? 'secili' : ''} ${s && !benim ? 'dolu' : ''}" data-k="${k}"><span class="kEm">${em}</span><b>${baslik}</b><small>${alt}</small>${s ? `<i>${benim ? '⭐ Sen' : kacis(ad(s))}</i>` : ''}</button>`;
    };
    $('karakterler').innerHTML = kart('ciftci', '👨‍🌾', 'Çiftçi', 'Tüfek, tahta, tuzak') + D.SANSARLAR.map(k => kart(k, K[k].em, K[k].ad, K[k].yet)).join('');
    $('karakterler').querySelectorAll('.kKart').forEach(b => {
      b.onclick = () => {
        const k = b.dataset.k, yeni = lobi.secim[benId] === k ? null : k;
        benimSecim = yeni; try { localStorage.setItem('ks.secim', yeni || ''); } catch (e) { }
        Ses.tik();
        if (yonetici()) secimYap(benId, yeni); else eve({ tip: 'sec', k: yeni });
      };
    });
    const sec = lobi.secim[benId];
    $('karakterAcik').innerHTML = sec ? (sec === 'ciftci' ? '👨‍🌾 <b>Çiftçi</b>: hazırlıkta evi tahtalar, kapan ve yağ tuzağı kurar. Tuz tüfeğiyle sansarları sersemletir, kucaklayıp kafese atar.' : `${K[sec].em} <b>${K[sec].ad}</b> — ${kacis(K[sec].acik)}`) : 'Bir karakter seç (seçmezsen rastgele bir sansar olursun).';
  }
  function lobiCiz() {
    const L = insanlar(), botSay = Math.max(0, TOPLAM - L.length);
    $('lobiBaslik').textContent = mod === 'yerel' ? '🤖 Botlarla oyun' : 'Bekleme odası';
    $('odaBilgi').classList.toggle('gizli', mod === 'yerel');
    $('lobiMikBtn').classList.toggle('gizli', mod === 'yerel');
    const satir = (p, i) => { const s = lobi.secim[p.id]; return `<li style="--r:${renkHex(i)}"><span>${p.id === benimId() ? '⭐ ' : ''}${kacis(p.ad)}${p.ses ? ' 🎤' : ''}</span><span>${s ? (s === 'ciftci' ? '👨‍🌾 Çiftçi' : K[s].em + ' ' + K[s].ad) : '❔'}</span></li>`; };
    $('lobiListe').innerHTML = L.map(satir).join('') + (botSay ? `<li class="botSatir"><span>🤖 ${botSay} bot boş yerleri doldurur</span><span></span></li>` : '');
    kartlarCiz();
    SECIMLER.forEach(([el, k]) => $(el).querySelectorAll('button').forEach(b => { b.classList.toggle('secili', b.dataset.v === String(lobi.ayar[k])); b.disabled = !yonetici(); }));
    $('satirZorluk').classList.toggle('gizli', !botSay);
    const a = lobi.ayar;
    $('ayarOzet').textContent = `1 çiftçi + 4 sansar · ${a.sure / 60} dk · hazırlık ${a.hazirlik} sn · ${a.hedef} yumurta kaçırılınca sansarlar kazanır`;
    $('baslaBtn').classList.toggle('gizli', !yonetici());
    if (yonetici()) $('lobiDurum').textContent = mod === 'ev' && L.length < 2 ? 'Oda kodunu arkadaşlarına gönder. Boş yerlere botlar girer; istersen hemen başlat.' : 'Hazır olunca oyunu başlat.';
    else if (!/Sürümün/.test($('lobiDurum').textContent)) $('lobiDurum').textContent = 'Oda sahibi oyunu başlatacak…';
  }
  SECIMLER.forEach(([el, k, f]) => $(el).querySelectorAll('button').forEach(b => { b.onclick = () => { if (!yonetici()) return; lobi.ayar[k] = f(b.dataset.v); Ses.tik(); lobiDegisti(); }; }));
  $('kodKopyalaBtn').onclick = () => { navigator.clipboard?.writeText(Ag.kod).then(() => { $('lobiDurum').textContent = 'Kod kopyalandı.'; }).catch(() => {}); };
  $('lobiCikBtn').onclick = () => menuyeDon('');
  $('lobiMikBtn').onclick = mikDegistir;
  $('baslaBtn').onclick = baslat;
  function rolleriBelirle() {
    const L = insanlar().slice(0, TOPLAM);
    const secim = { ...lobi.secim };
    let ciftciId = L.find(p => secim[p.id] === 'ciftci')?.id;
    if (!ciftciId && L.length >= TOPLAM) ciftciId = L[Math.floor(Math.random() * L.length)].id;
    const kullanilan = new Set(L.map(p => secim[p.id]).filter(k => k && k !== 'ciftci'));
    const bos = () => { const l = D.SANSARLAR.filter(k => !kullanilan.has(k)); const k = l[Math.floor(Math.random() * l.length)]; kullanilan.add(k); return k; };
    const liste = [];
    L.forEach(p => {
      if (p.id === ciftciId) liste.push({ id: p.id, ad: p.ad, bot: false, rol: 'ciftci', tip: 'ciftci' });
      else { const k = secim[p.id] && secim[p.id] !== 'ciftci' ? secim[p.id] : bos(); liste.push({ id: p.id, ad: p.ad, bot: false, rol: 'sansar', tip: k }); }
    });
    const adlar = [...SANSAR_ADLARI].sort(() => Math.random() - 0.5);
    if (!ciftciId) liste.unshift({ id: 'bot-c', ad: CIFTCI_ADLARI[Math.floor(Math.random() * CIFTCI_ADLARI.length)], bot: true, rol: 'ciftci', tip: 'ciftci' });
    while (liste.length < TOPLAM) { const k = bos(); liste.push({ id: 'bot-' + liste.length, ad: adlar.pop(), bot: true, rol: 'sansar', tip: k }); }
    // çiftçi en başta, renkler sırayla
    liste.sort((a, b) => (a.rol === 'ciftci' ? -1 : 0) - (b.rol === 'ciftci' ? -1 : 0));
    return liste.map((p, i) => ({ ...p, renk: i }));
  }
  function baslat() {
    if (!yonetici()) return;
    Ses.baslat();
    Motor.baslat(rolleriBelirle(), { ...lobi.ayar }, motorCikis);
  }
  function menuyeDon(neden) {
    Motor.durdur(); Ag.kapat(); oyunTemizle(); mod = null;
    ekranGoster('giris'); $('girisDurum').textContent = neden || ''; mikCiz();
  }
  $('lobiyeBtn').onclick = () => {
    if (mod === 'ev') { Motor.durdur(); Ag.yayinla({ tip: 'lobiyeDon' }); }
    else { if (mod === 'yerel') Motor.durdur(); oyunTemizle(); ekranGoster('lobi'); lobiCiz(); }
  };
  $('tekrarBtn').onclick = () => { if (yonetici()) baslat(); };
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
    const a = Ag.sesAcik;
    $('lobiMikBtn').textContent = a ? '🎤 Mikrofon açık' : '🎤 Mikrofon kapalı';
    $('mikBtn').classList.toggle('acik', a); $('mikBtn').classList.toggle('kapali', !a);
    $('mikBtn').classList.toggle('gizli', mod === 'yerel');
  }

  // ---------- Küçük yardımcılar ----------
  function akis(yazi, tur) {
    const d = document.createElement('div'); d.textContent = yazi; if (tur) d.className = tur;
    $('akis').prepend(d);
    while ($('akis').children.length > 5) $('akis').lastChild.remove();
    setTimeout(() => d.remove(), 6000);
  }
  let buyukZaman = null;
  function buyuk(yazi, alt, sure = 1800) {
    $('buyukYazi').innerHTML = kacis(yazi) + (alt ? `<small>${kacis(alt)}</small>` : '');
    $('buyukYazi').classList.add('goster');
    clearTimeout(buyukZaman); buyukZaman = setTimeout(() => $('buyukYazi').classList.remove('goster'), sure);
  }
  const ad = no => O?.oyuncular[no]?.ad || '?';
  const em = no => { const p = O?.oyuncular[no]; return p ? (p.rol === 'ciftci' ? '👨‍🌾' : K[p.tip].em) : ''; };
  function sesGucu(x, z) { const c = kameraHedef(); const d = Math.hypot(c.x - x, c.z - z); return Math.max(0.08, Math.min(1, 1.2 - d / 30)); }
  const sureYaz = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  // ---------- Oyun kurulumu ----------
  function oyunTemizle() {
    if (O) {
      O.kar.forEach(c => { Sahne.karakterSil(c.K); Sahne.scene.remove(c.et); });
      O.yumurtalar.forEach(y => { Sahne.scene.remove(y.m); Sahne.scene.remove(y.sepet); });
      O.tahtalar.forEach(t => t.parent && t.parent.remove(t));
      O.tuzaklar.forEach(t => t.parent && t.parent.remove(t));
      O.tuneller.forEach(t => Sahne.scene.remove(t));
      O.fuzeler.forEach(t => Sahne.scene.remove(t));
    }
    O = null;
    kontrolGoster(null);
    Ag.seviyeleriSifirla?.();
    $('akis').innerHTML = ''; $('ipucu').textContent = '';
    ['cirpinPanel', 'hapisPanel', 'kurtarPanel', 'izlePanel', 'rolYazi'].forEach(e => $(e).classList.add('gizli'));
  }
  function oyunKur(m) {
    oyunTemizle();
    const benNo = m.oyuncular.findIndex(p => p.id === benimId() && !p.bot);
    O = {
      oyuncular: m.oyuncular, ayar: m.ayar, benNo, ciftci: m.ciftci, t: -m.ayar.hazirlik, faz: 'hazirlik', bitti: false,
      kar: new Map(), yumurtalar: [], tahtalar: [], tuzaklar: new Map(), tuneller: [], fuzeler: [], d: null, ben: null, sonGonder: 0, izle: null, sonGeri: null,
      benimRol: benNo >= 0 ? m.oyuncular[benNo].rol : null, benimTip: benNo >= 0 ? m.oyuncular[benNo].tip : null, yetBekle: 0, kirmaSes: 0,
    };
    m.oyuncular.forEach(p => {
      const Kr = Sahne.karakterYap(p.tip, p.renk);
      const et = Sahne.etiketYap((p.rol === 'ciftci' ? '👨‍🌾 ' : K[p.tip].em + ' ') + p.ad, renkHex(p.renk));
      const s = { x: 0, z: -90, y: 0, kat: 0, yaw: 0, hiz: 0, durum: 0, yum: 0 };
      O.kar.set(p.no, { K: Kr, et, s, h: null });
    });
    for (let i = 0; i < 6; i++) { const y = Sahne.yumurtaYap(), sp = Sahne.sepetYap(); Sahne.scene.add(sp); O.yumurtalar.push({ m: y, sepet: sp }); }
    O.tahtalar = D.ACIKLIKLAR.map(a => { const t = Sahne.tahtaYap(a); t.visible = false; t.userData.asil = t.position.clone(); return t; });
    O.tuneller = [Sahne.tunelYap(), Sahne.tunelYap()]; O.tuneller.forEach(t => { t.visible = false; });
    if (benNo >= 0) {
      const p = m.oyuncular[benNo];
      const [x, z] = p.rol === 'ciftci' ? D.CIFTCI_DOGUS : [0, D.YUVA.z + 3];
      O.ben = D.yeniGovde(x, z, 0, p.rol === 'ciftci' ? -Math.PI / 2 : Math.PI / 2, p.tip);
    }
    ekranGoster('hud');
    kontrolGoster(O.benimRol);
    const benC = O.benimRol === 'ciftci';
    $('rolYazi').classList.remove('gizli');
    $('rolYazi').innerHTML = benC ? '👨‍🌾 <b>Çiftçisin</b>: evi tahtala, tuzak kur, sansarları kafese at!' : O.benimTip ? `${K[O.benimTip].em} <b>${K[O.benimTip].ad}</b>: altın yumurtaları yuvaya kaçır!` : '👀 İzliyorsun';
    buyuk(benC ? '👨‍🌾 ÇİFTÇİSİN!' : O.benimTip ? `${K[O.benimTip].em} ${K[O.benimTip].ad.toUpperCase()}` : '👀 İZLE', benC ? `${m.ayar.hazirlik} saniyen var: pencerelere tahta çak (E), kapan (1) ve yağ (2) kur!` : `Çiftçi ${m.ayar.hazirlik} saniye evi hazırlıyor. Ormanda bekle!`, 4200);
    Ses.horoz();
    clearTimeout(rolZaman); rolZaman = setTimeout(() => $('rolYazi').classList.add('gizli'), 12000);
    ilkKonum = true;
  }
  let ilkKonum = false, rolZaman = null;

  // ---------- Mesajlar ----------
  function mesaj(m) {
    switch (m.tip) {
      case 'lobi':
        if (mod === 'ev' || mod === 'yerel') return;
        lobi = m.lobi;
        if (m.surum !== SURUM) $('lobiDurum').textContent = `⚠️ Sürümün farklı (sen ${SURUM}, oda ${m.surum}). Sayfayı yenile.`;
        lobiCiz(); return;
      case 'lobiyeDon': oyunTemizle(); ekranGoster('lobi'); lobiCiz(); return;
      case 'basla': oyunKur(m); return;
    }
    if (!O) return;
    switch (m.tip) {
      case 'd': durumGeldi(m); break;
      case 'isin': if (m.no === O.benNo && O.ben) { O.ben.x = m.x; O.ben.z = m.z; O.ben.kat = m.kat; O.ben.y = D.yukseklik(m.x, m.z, m.kat); O.ben.dash = 0; O.ben.ucus = null; } { const c = O.kar.get(m.no); if (c) { c.s.x = m.x; c.s.z = m.z; c.s.kat = m.kat; } } break;
      case 'ates': {
        const c = O.kar.get(m.no); if (c) c.s.atesT = performance.now() / 1000;
        Sahne.atesIzi(m.x, D.KAT_Y[m.kat] + 1.3, m.z, m.yaw, m.l, m.p || 0);
        Ses.ates(sesGucu(m.x, m.z));
        if (m.no === O.benNo) O.mermiTahmin = Math.max(0, (O.mermiTahmin ?? 2) - 1);
        break;
      }
      case 'son': sonGoster(m); break;
      case 'botOldu': O.oyuncular[m.no].ad = m.ad; O.oyuncular[m.no].bot = true; akis(`🚪 ${m.ad.replace(' 🤖', '')} çıktı, yerine bot geçti.`); break;
      case 'o': olayGeldi(m); break;
    }
  }
  function olayGeldi(m) {
    const c = m.no !== undefined ? O.kar.get(m.no) : null, k = c ? sesGucu(c.s.x, c.s.z) : 1;
    const ben = m.no === O.benNo, benC = O.benimRol === 'ciftci';
    switch (m.tur) {
      case 'basladi': Ses.basla(); buyuk('🥚 SOYGUN BAŞLADI!', benC ? 'Sansarlar geliyor! Tüfeğin hazır.' : 'Evdeki altın yumurtaları yuvaya taşı!', 2600); break;
      case 'tahta': Ses.tahta(benC ? 1 : 0.4); break;
      case 'kapi': { const a = D.ACIKLIKLAR[m.id]; Ses.tik(); Ses.kirma(sesGucu(a.cx, a.cz) * 0.5); if (!benC && m.acik && sesGucu(a.cx, a.cz) > 0.5) akis('🚪 ' + a.ad + ' açıldı!', 'iyi'); break; }
      case 'vur': if (!ben) { const a = D.ACIKLIKLAR[m.id]; O.tahtalar[m.id].userData.vurT = O.t; Ses.kirma(sesGucu(a.cx, a.cz)); } break;
      case 'tahtaDustu': { const a = D.ACIKLIKLAR[m.id]; Ses.tahtaKir(sesGucu(a.cx, a.cz) * 0.7); Sahne.toz(a.cx, D.KAT_Y[a.icKat] + 1, a.cz, 0x8a6a3a, 10); if (ben) akis('🪓 Bir tahta düştü! ' + m.kalan + ' tahta kaldı.', 'iyi'); else if (benC) akis('🪓 ' + a.ad + ': bir tahta söküldü (' + m.kalan + ' kaldı)', 'kotu'); break; }
      case 'tuzak': Ses.tik(); if (benC) akis(m.tt === 'kapan' ? '🪤 Kapan kuruldu.' : '🛢️ Yağ döküldü.', 'iyi'); break;
      case 'tahtaKirildi': { const a = D.ACIKLIKLAR[m.id]; Ses.tahtaKir(sesGucu(a.cx, a.cz)); Sahne.toz(a.cx, D.KAT_Y[a.icKat], a.cz, 0x8a6a3a, 20); akis(`🪓 ${a.ad} tahtası söküldü!`, benC ? 'kotu' : 'iyi'); break; }
      case 'sersem': Ses.vuruldu(k); akis(`💫 ${em(m.no)} ${ad(m.no)} sersemledi!`, ben ? 'kotu' : benC ? 'iyi' : ''); if (ben) buyuk('💫 VURULDUN!', 'Arkadaşların çiftçiyi oyalasın… 5 saniye', 2000); break;
      case 'sarsik': Ses.vuruldu(k * 0.6); akis(`💪 ${ad(m.no)} tuzu yedi ama yıkılmadı!`); break;
      case 'kapan': Ses.kapan(k); akis(`🪤 ${ad(m.no)} kapana kısıldı!`, ben ? 'kotu' : benC ? 'iyi' : ''); if (ben) buyuk('🪤 KAPANA KISILDIN!', '3 saniye kıpırdayamazsın'); break;
      case 'kucakladi': Ses.kucak(k); akis(`🤲 Çiftçi ${ad(m.no)}'ı kucakladı!`, ben ? 'kotu' : ''); if (ben) buyuk('🤲 YAKALANDIN!', dokun ? 'ÇIRPIN düğmesine hızlı hızlı bas!' : "Kaçmak için SPACE'e hızlı hızlı bas!", 2500); break;
      case 'kacti': Ses.kacti(k); akis(`💨 ${ad(m.no)} çiftçinin elinden kaçtı!`, benC ? 'kotu' : 'iyi'); if (ben) buyuk('💨 KURTULDUN!', 'Çiftçi sersemledi, kaç!'); break;
      case 'ciftciSersem': Ses.sersemCiftci(); akis(`💫 Çiftçi sersemledi! (${{ atak: '💥 göbek atağı', fisek: '🎆 havai fişek', kacis: '💨 elinden kaçan sansar' }[m.neden] || ''})`, benC ? 'kotu' : 'iyi'); if (benC) buyuk('💫 SERSEMLEDİN!', ''); break;
      case 'ciftciAyildi': break;
      case 'hapis': Ses.hapis(); akis(`🔒 ${ad(m.no)} kafese atıldı! ${m.sure} saniye içinde kurtarılmalı.`, ben ? 'kotu' : benC ? 'iyi' : ''); if (ben) buyuk('🔒 KAFESTESİN!', `Arkadaşların ${m.sure} saniye içinde kafes kapısında durup seni kurtarmalı.`, 3000); break;
      case 'kurtarildi': Ses.kurtarildi(); akis(`🔓 ${ad(m.kurtaran)} kafesi açtı! ${m.nolar.map(ad).join(', ')} kurtuldu.`, benC ? 'kotu' : 'iyi'); if (m.nolar.includes(O.benNo)) buyuk('🔓 KURTULDUN!', 'Haydi yumurtalara!'); break;
      case 'elendi': Ses.elendi(); akis(`💀 ${ad(m.no)} kafeste çok kaldı, elendi.`, benC ? 'iyi' : 'kotu'); if (ben) { buyuk('💀 ELENDİN', 'Kalan arkadaşlarını izleyebilirsin.', 3000); } break;
      case 'ayildi': if (ben) akis('Ayıldın! Kısa bir süre dokunulmazsın.', 'iyi'); break;
      case 'aldi': Ses.aldi(k); if (ben) akis('🥚 Altın yumurtayı kaptın! Yuvaya götür!', 'iyi'); else if (benC) akis(`🥚 ${ad(m.no)} bir yumurta çaldı!`, 'kotu'); break;
      case 'teslim': Ses.teslim(); akis(`🏁 ${m.no >= 0 ? ad(m.no) : 'Heybeden fırlayan yumurta'} yuvaya ulaştı! (${m.n}/${m.hedef})`, benC ? 'kotu' : 'iyi'); if (!benC) buyuk(`🥚 ${m.n}/${m.hedef}`, m.n >= m.hedef ? '' : 'Bir yumurta daha!', 1300); break;
      case 'geriKoydu': if (benC) akis('🥚 Yumurtayı geri koydun (evde rastgele bir yere).', 'iyi'); break;
      case 'dustu': break;
      case 'tunel': Ses.tunel(k); break;
      case 'tunelKapandi': Ses.tunel(); akis('⛏️ Çiftçi bir tünel ağzını kapattı.', benC ? 'iyi' : 'kotu'); break;
      case 'patlama': Ses.patlama(sesGucu(m.x, m.z)); Sahne.patlama(m.x, D.KAT_Y[m.kat] + 1, m.z); break;
      case 'yet': {
        const yt = m.yt;
        if (yt === 'tombik') Ses.atak(k); else if (yt === 'simsek') Ses.sicra(k); else if (yt === 'fisekci') Ses.fisek(k); else if (yt === 'golge') Ses.golge(k); else if (yt === 'kazmaci') { Ses.tunel(k); if (c) Sahne.toz(c.s.x, 0, c.s.z, 0x6a4a2a); } else if (yt === 'heybeli') Ses.firlat(k);
        if (ben) O.yetBekle = 0;
        break;
      }
    }
  }

  // ---------- Sunucudan durum ----------
  function durumGeldi(m) {
    const ilk = !O.d;
    O.d = m; O.t = m.t;
    if (O.faz !== m.faz) { O.faz = m.faz; }
    m.o.forEach(r => {
      const [no, x, z, kat, yaw, anim, y, durum, yum, bay, hz, ek] = r;
      const c = O.kar.get(no); if (!c) return;
      c.h = { x, z, kat, yaw, anim, y, durum, yum, bay, hz, ek };
      if (ilk || Math.hypot(c.s.x - x, c.s.z - z) > 6 || c.s.durum === 5) { c.s.x = x; c.s.z = z; c.s.y = y; c.s.yaw = yaw; }
    });
    // benim durumum
    const benR = O.benNo >= 0 ? O.kar.get(O.benNo).h : null;
    if (benR && O.ben && benR.durum !== 0 && !(benR.durum === 4 && O.benOnceki === 4)) { O.ben.x = benR.x; O.ben.z = benR.z; O.ben.kat = benR.kat; O.ben.y = benR.y; O.ben.dash = 0; O.ben.ucus = null; O.ben.zy = 0; O.ben.zv = 0; }
    if (ilkKonum && benR && O.ben) { O.ben.x = benR.x; O.ben.z = benR.z; O.ben.kat = benR.kat; ilkKonum = false; kam.yaw = O.benimRol === 'ciftci' ? -Math.PI / 2 : Math.PI / 2; kam.pitch = 0.5; Sahne.kameraAyarla(O.ben.x, O.ben.y, O.ben.z, 1, true, kam.yaw, kam.pitch, O.ben.kat, O.kar.get(O.benNo).K.boy); }
    if (benR) O.benOnceki = benR.durum;
    // tahtalar (her açıklıkta 0-3 tahta)
    m.th.forEach((v, i) => { const t = O.tahtalar[i]; t.userData.adet = v; if (t.userData.kapi) { t.userData.acik = !v; return; } t.visible = v > 0; t.userData.parcalar.forEach((p, j) => { p.visible = j < v; }); t.userData.kr = m.kr[i]; });
    // tuzaklar
    const varolan = new Set();
    m.tz.forEach(([id, tur, x, z, kat]) => {
      varolan.add(id);
      if (!O.tuzaklar.has(id)) { const t = Sahne.tuzakYap(tur === 0 ? 'kapan' : 'yag', kat); t.position.set(x, D.KAT_Y[kat], z); t.userData = { tur, kat, x, z }; O.tuzaklar.set(id, t); }
    });
    O.tuzaklar.forEach((t, id) => { if (!varolan.has(id)) { t.parent && t.parent.remove(t); O.tuzaklar.delete(id); } });
    // tüneller
    O.tuneller.forEach((t, i) => { const v = m.tn[i]; t.visible = !!v; if (v) t.position.set(v[0], 0, v[1]); });
    // fişekler
    while (O.fuzeler.length < m.f.length) O.fuzeler.push(Sahne.fuzeYap());
    O.fuzeler.forEach((f, i) => { const v = m.f[i]; f.visible = !!v; if (v) { f.position.set(v[0], D.KAT_Y[v[2]] + 1, v[1]); f.rotation.y = -v[3]; } });
    Sahne.yuvaSayisi(m.ts);
    if (O.benimRol === 'ciftci') O.mermiTahmin = m.c[1];
  }

  // ---------- Kontroller ----------
  const tus = {};
  let fare = { x: innerWidth / 2, y: innerHeight / 2, var: false };
  const joy = { x: 0, z: 0, aktif: false };
  function kontrolGoster(rol) {
    document.body.classList.toggle('ciftciyim', rol === 'ciftci');
    document.body.classList.toggle('sansarim', rol === 'sansar');
    $('kontroller').classList.toggle('gizli', !rol);
    $('altPanel').classList.toggle('gizli', !rol);
  }
  addEventListener('keydown', e => {
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
    if (e.repeat && k !== ' ') { tus[k] = true; return; }
    tus[k] = true;
    if (!O || O.bitti) return;
    if (k === ' ') { if (benimDurum() === 3) cirpinBas(); else if (!e.repeat) { if (O.benimRol === 'sansar') ziplaBas(); else anaEylem(); } }
    else if (k === 'e') eylemBas();
    else if (k === 'q') yetenekBas();
    else if (k === '1') kurBas('kapan');
    else if (k === '2') kurBas('yag');
    else if (k === 'm') mikDegistir();
  });
  addEventListener('keyup', e => { tus[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { Object.keys(tus).forEach(k => { tus[k] = false; }); });
  const cv = $('sahne');
  // Kamera: omuz üstü, fareyle (masaüstü, imleç kilitli) ya da ekranı sürükleyerek (telefon) döner
  const kam = { yaw: Math.PI / 2, pitch: 0.42 };
  const kilitli = () => document.pointerLockElement === cv;
  // pitch < 0: kamera aşağıdan yukarı bakar (dama nişan almak için)
  const kamDondur = (dx, dy, hiz) => { kam.yaw += dx * hiz; kam.pitch = Math.max(-1.35, Math.min(1.45, kam.pitch + dy * hiz)); };
  addEventListener('mousemove', e => { if (kilitli()) kamDondur(e.movementX, e.movementY, 0.0028); });
  cv.addEventListener('mousedown', e => {
    if (dokun || !O || O.bitti || e.button !== 0) return;
    if (!kilitli()) { cv.requestPointerLock?.(); return; }   // ilk tık: fareyi oyuna kilitler
    if (benimDurum() === 3) cirpinBas(); else anaEylem();
  });
  document.addEventListener('pointerlockchange', () => document.body.classList.toggle('kilitli', kilitli()));
  // telefon: boş ekranı sürükleyince kamera döner
  let kamDok = null;
  cv.addEventListener('pointerdown', e => { if (!dokun || kamDok) return; kamDok = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => { if (!kamDok || e.pointerId !== kamDok.id) return; kamDondur(e.clientX - kamDok.x, e.clientY - kamDok.y, 0.006); kamDok.x = e.clientX; kamDok.y = e.clientY; });
  const kamBirak = e => { if (kamDok && e.pointerId === kamDok.id) kamDok = null; };
  addEventListener('pointerup', kamBirak); addEventListener('pointercancel', kamBirak);
  cv.addEventListener('wheel', e => { Sahne.kamUzak = Math.max(0.6, Math.min(1.8, Sahne.kamUzak + Math.sign(e.deltaY) * 0.08)); }, { passive: true });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  // joystick
  const joyEl = $('joystick'), joyTop = $('joyTop');
  let joyId = null, joyM = null;
  joyEl.addEventListener('pointerdown', e => { joyId = e.pointerId; const r = joyEl.getBoundingClientRect(); joyM = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; joyEl.setPointerCapture(e.pointerId); joyHareket(e); });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyHareket(e); });
  const joyBirak = e => { if (e.pointerId !== joyId) return; joyId = null; joy.x = joy.z = 0; joy.aktif = false; joyTop.style.transform = ''; };
  joyEl.addEventListener('pointerup', joyBirak); joyEl.addEventListener('pointercancel', joyBirak);
  function joyHareket(e) {
    let dx = e.clientX - joyM.x, dy = e.clientY - joyM.y; const l = Math.hypot(dx, dy), m = joyM.r * 0.8;
    if (l > m) { dx *= m / l; dy *= m / l; }
    joy.x = dx / m; joy.z = dy / m; joy.aktif = true;
    joyTop.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  const dokunTus = (id, fn) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('basili'); fn(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, () => b.classList.remove('basili'))); };
  dokunTus('anaBtn', () => anaEylem());
  dokunTus('eylemBtn', () => eylemBas());
  dokunTus('cirpinBtn', () => cirpinBas());
  dokunTus('ziplaBtn', () => ziplaBas());
  $('kapanBtn').onclick = () => kurBas('kapan');
  $('yagBtn').onclick = () => kurBas('yag');
  $('yetBtn').onclick = () => yetenekBas();
  $('izleOnceBtn').onclick = () => izleDegistir(-1);
  $('izleSonraBtn').onclick = () => izleDegistir(1);

  const benimDurum = () => (O && O.benNo >= 0 && O.kar.get(O.benNo).h ? O.kar.get(O.benNo).h.durum : 0);
  // Nişan: yaw (yatay yön) + pitch (yukarı +, aşağı -). Masaüstünde artı işaretinin gösterdiği yer.
  const _v = new THREE.Vector3();
  function nisan() {
    const g = O.ben, gy = g.y + 1.5;
    if (!dokun) {
      // artı işaretinin gösterdiği noktayı bul (kameradan ışın), tüfeği tam oraya çevir
      const C = Sahne.camera, P = C.position; C.getWorldDirection(_v);
      let tHit = 30;
      if (O.benimRol === 'ciftci') O.kar.forEach((c, no) => {
        if (no === O.benNo || !c.h || c.h.durum !== 0 || !c.gorunur) return;
        const vx = c.s.x - P.x, vy = c.s.y + 0.35 - P.y, vz = c.s.z - P.z, t = vx * _v.x + vy * _v.y + vz * _v.z;
        if (t < 0.5 || t > tHit) return;
        if (Math.hypot(vx - _v.x * t, vy - _v.y * t, vz - _v.z * t) < 0.55) tHit = t;
      });
      const hl = Math.hypot(_v.x, _v.z);
      if (hl > 0.05) { const f = D.isinKes(P.x, P.z, P.x + _v.x * tHit, P.z + _v.z * tHit, { kat: g.kat, mermi: true, tahta: O.d ? O.d.th : [] }); tHit = Math.max(1, f * tHit); }
      if (_v.y < -0.05) tHit = Math.min(tHit, (D.KAT_Y[g.kat] + 0.3 - P.y) / _v.y);   // yere bakıyorsa yerdeki nokta
      const tx = P.x + _v.x * tHit, ty = P.y + _v.y * tHit, tz = P.z + _v.z * tHit, yat = Math.hypot(tx - g.x, tz - g.z);
      if (yat < 1.2) return { yaw: kam.yaw, pitch: Math.atan2(ty - gy, Math.max(0.3, yat)) };
      return { yaw: Math.atan2(tz - g.z, tx - g.x), pitch: Math.atan2(ty - gy, yat) };
    }
    if (O.benimRol === 'ciftci') {   // dokunmatik: yöne bakan en yakın sansara yardım (damdakiler dahil)
      let en = null, ed = 1e9;
      O.kar.forEach((c, no) => {
        if (no === O.benNo || !c.h || c.h.durum !== 0 || !c.gorunur) return;
        const dx = c.s.x - g.x, dz = c.s.z - g.z, d = Math.hypot(dx, dz); if (d > 18) return;
        let fark = ((Math.atan2(dz, dx) - kam.yaw) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (fark > Math.PI) fark = 2 * Math.PI - fark;
        if (fark < 0.7 && d + fark * 10 < ed) { ed = d + fark * 10; en = { yaw: Math.atan2(dz, dx), pitch: c.h.kat === g.kat ? 0 : Math.atan2(c.s.y + 0.4 - gy, d) }; }
      });
      if (en) return en;
      return { yaw: kam.yaw, pitch: -kam.pitch * 0.6 };
    }
    return { yaw: g.yaw, pitch: 0 };
  }
  const nisanYaw = () => nisan().yaw;
  // Sansar: en yakın tahtalı açıklık (vurma menzilinde)
  function yakinTahta() {
    const g = O.ben, th = O.d?.th; if (!g || !th) return null;
    let en = null, ed = 1e9;
    for (const a of D.ACIKLIKLAR) { if (a.tur === 'kapi' || !th[a.id] || !a.kats.includes(g.kat)) continue; const d = Math.hypot(g.x - a.cx, g.z - a.cz); if (d < a.kirR + 0.5 && d < ed) { ed = d; en = a; } }
    return en;
  }
  let sonVur = 0;
  function vurBas() {
    const a = yakinTahta(); if (!a) return false;
    if (performance.now() - sonVur < 330) return true;
    sonVur = performance.now();
    eve({ tip: 'vur' });
    const t = O.tahtalar[a.id]; t.userData.vurT = O.t;
    Ses.kirma(0.9);
    return true;
  }
  function ziplaBas() {
    if (!O?.ben || O.bitti || O.benimRol !== 'sansar') return;
    const d = benimDurum(); if (d !== 0 && d !== 4) return;
    if (D.zipla(O.ben)) Ses.adim(0.8);
  }
  function anaEylem() {
    if (!O?.ben || O.bitti) return;
    if (O.benimRol === 'ciftci') {
      if (O.faz !== 'oyun') { akis('⏳ Hazırlıkta ateş edilmez. Tahta çak (E), tuzak kur (1/2)!'); return; }
      const c = O.d?.c; if (!c) return;
      if (c[0] >= 0) { akis('🤲 Kucağında sansar var: kafese götür!'); return; }
      if (c[3] > 0) return;
      if (c[1] <= 0) { Ses.bos(); return; }
      const n = nisan(); O.ben.yaw = n.yaw; O.sonNisan = performance.now();
      eve({ tip: 'ates', yaw: n.yaw, p: Math.round(n.pitch * 100) / 100 });
    } else if (O.faz === 'oyun' && benimDurum() === 0 && vurBas()) { /* tahtaya vurdu */ }
    else yetenekBas();
  }
  function yetenekBas() {
    if (!O?.ben || O.bitti || O.benimRol !== 'sansar') return;
    if (O.faz !== 'oyun') { akis('⏳ Hazırlık bitmeden yetenek kullanılmaz.'); return; }
    const h = O.kar.get(O.benNo).h; if (!h || h.durum !== 0) return;
    if (h.hz > 0 || performance.now() < O.yetBekle) { akis(`⏳ ${K[O.benimTip].yet} ${Math.ceil(h.hz)} sn sonra hazır.`); return; }
    if (O.benimTip === 'heybeli' && !h.yum) { akis('🎒 Fırlatmak için önce yumurta kap!'); return; }
    if (O.benimTip === 'kazmaci' && (O.ben.kat !== 0 || D.merdivenTespit(O.ben.x, O.ben.z, 0))) { akis('⛏️ Tüneli sadece zemin katta, düz yerde kazabilirsin.'); return; }
    const yaw = nisanYaw();
    O.yetBekle = performance.now() + 600;
    if (O.benimTip === 'tombik') D.atil(O.ben, yaw, 5, 0.4, false);
    if (O.benimTip === 'simsek') D.atil(O.ben, yaw, 6.5, 0.32, true);
    eve({ tip: 'yet', yaw });
  }
  function eylemBas() { if (O?.ben && !O.bitti) eve({ tip: 'e' }); }
  function kurBas(tur) {
    if (!O?.ben || O.benimRol !== 'ciftci' || O.bitti) return;
    const c = O.d?.c; if (!c) return;
    const kalan = tur === 'kapan' ? c[5] : c[6];
    if (kalan <= 0) { akis(tur === 'kapan' ? '🪤 Kapanın kalmadı.' : '🛢️ Yağın kalmadı.'); return; }
    if (O.ben.kat === 0 && D.ACIKLIKLAR.some(a => a.tur === 'kapi' && Math.hypot(O.ben.x - a.cx, O.ben.z - a.cz) < 2.4)) { akis('🚪 Kapının önüne tuzak kurulmaz.'); return; }
    if (O.tuzaklar.size && [...O.tuzaklar.values()].some(t => t.userData.kat === O.ben.kat && Math.hypot(t.userData.x - O.ben.x, t.userData.z - O.ben.z) < 1.4)) { akis('Buraya çok yakın başka tuzak var.'); return; }
    eve({ tip: 'kur', tur });
  }
  let sonCirpin = 0;
  function cirpinBas() {
    eve({ tip: 'cirpin' });
    if (performance.now() - sonCirpin > 60) { Ses.cirpin(); sonCirpin = performance.now(); }
    $('cirpinPanel').classList.add('vur'); setTimeout(() => $('cirpinPanel').classList.remove('vur'), 80);
  }

  // ---------- İzleme (elendiysen ya da oyuncu değilsen) ----------
  function izleDegistir(y) {
    const l = [...O.kar.keys()].filter(no => O.kar.get(no).h && O.kar.get(no).h.durum !== 5);
    if (!l.length) return;
    const i = l.indexOf(O.izle); O.izle = l[(i + y + l.length) % l.length];
    $('izleAd').textContent = `${em(O.izle)} ${ad(O.izle)}`;
  }
  function kameraHedef() {
    if (!O) return { x: 0, y: 0, z: 0, kat: 0 };
    const benH = O.benNo >= 0 ? O.kar.get(O.benNo).h : null;
    if (O.ben && benH && benH.durum !== 5) return { x: O.ben.x, y: O.ben.y, z: O.ben.z, kat: O.ben.kat, boy: O.kar.get(O.benNo).K.boy };
    if (O.izle === null || !O.kar.get(O.izle)?.h || O.kar.get(O.izle).h.durum === 5) izleDegistir(1);
    const c = O.kar.get(O.izle); if (!c) return { x: 0, y: 0, z: 0, kat: 0 };
    return { x: c.s.x, y: c.s.y, z: c.s.z, kat: c.s.kat, boy: c.K.boy };
  }

  // ---------- Görünürlük ----------
  // izleyici içerideyse sadece kendi katını görür; dışarıdaysa evin içi damla örtülüdür
  function gorunurMu(x, z, kat, izl) {
    const icerde = D.evIcinde(x, z) && kat < 2;
    const izlIc = D.evIcinde(izl.x, izl.z) && izl.kat < 2;
    if (kat === 2) return !izlIc;
    if (icerde) return izlIc && izl.kat === kat;
    if (kat === 1) return false;
    return true;
  }

  // ---------- Döngü ----------
  let son = performance.now(), adimSesT = 0, sesSeviyeT = 0;
  function dongu() {
    requestAnimationFrame(dongu);
    const simdi = performance.now(), dt = Math.min(0.05, (simdi - son) / 1000); son = simdi;
    if (O) kare(dt);
    Sahne.ciz(dt);
  }
  function kare(dt) {
    const benC = O.benimRol === 'ciftci';
    O.t += dt;
    const benH = O.benNo >= 0 ? O.kar.get(O.benNo).h : null;
    // --- kendi hareketim ---
    if (O.ben && benH && !O.bitti) {
      const hapiste = !benC && benH.durum === 4;
      const serbest = (benH.durum === 0 || hapiste) && !(benC && O.d && O.d.c[3] > 0);
      if (serbest) {
        let gx = (tus.d || tus.arrowright ? 1 : 0) - (tus.a || tus.arrowleft ? 1 : 0), gz = (tus.s || tus.arrowdown ? 1 : 0) - (tus.w || tus.arrowup ? 1 : 0);
        if (joy.aktif) { gx = joy.x; gz = joy.z; }
        { const fx = Math.cos(kam.yaw), fz = Math.sin(kam.yaw), sx = gx, sz = gz; gx = -fz * sx - fx * sz; gz = fx * sx - fz * sz; }   // ileri = kameranın baktığı yön
        let carpan = 1;
        if (benC) carpan = O.d && O.d.c[0] >= 0 ? D.TASIRKEN_YAVAS : 1;
        else {
          carpan = Math.pow(D.YUMURTA_YAVAS, benH.yum || 0);
          if ([...O.tuzaklar.values()].some(t => t.userData.tur === 1 && t.userData.kat === O.ben.kat && Math.hypot(t.userData.x - O.ben.x, t.userData.z - O.ben.z) < 1.5)) { carpan *= D.YAG_YAVAS; if (Math.random() < dt * 2) Ses.yag(0.5); }
          if (benH.bay & 4) carpan *= 0.7;
        }
        const ucuyordu = !!O.ben.ucus;
        D.adim(O.ben, gx, gz, dt, carpan, { rol: benC ? 'ciftci' : 'sansar', tahta: O.d ? O.d.th : [], hazirlik: O.faz === 'hazirlik', engel: benC ? [...O.tuzaklar.values()].filter(t => t.userData.tur === 0).map(t => ({ x: t.userData.x, z: t.userData.z, r: 0.35, kat: t.userData.kat })) : null });
        if (!ucuyordu && O.ben.ucus) Ses.zipla();
        if (hapiste) { const I = D.KAFES.ic; O.ben.x = Math.max(I.x1, Math.min(I.x2, O.ben.x)); O.ben.z = Math.max(I.z1, Math.min(I.z2, O.ben.z)); O.ben.kat = 0; }
        // çiftçi masaüstünde fareye bakar
        if (benC && !O.ben.ucus) { const n = nisan(); O.ben.yaw = n.yaw; O.nisanP = n.pitch; }   // çiftçi hep nişan aldığı yöne bakar
        if (O.ben.hiz > 1 && !O.ben.ucus) { adimSesT -= dt; if (adimSesT <= 0) { Ses.adim(0.6); adimSesT = benC ? 0.34 : 0.26; } }
      }
      // konumu gönder
      if (simdiSn() - O.sonGonder > 1 / 15) {
        O.sonGonder = simdiSn();
        const g = O.ben;
        const anim = (g.hiz > 0.5 ? 2 : 0) | (g.ucus ? 4 : 0) | (g.dash > 0 ? 8 : 0) | ((g.zy || 0) > 0.05 ? 16 : 0);
        eve({ tip: 'ben', d: [Math.round(g.x * 100) / 100, Math.round(g.z * 100) / 100, g.kat, Math.round(g.yaw * 100) / 100, anim, Math.round(g.y * 100) / 100] });
      }
    }
    // --- karakterler ---
    const izl = kameraHedef();
    O.kar.forEach((c, no) => {
      const h = c.h; if (!h) { c.K.g.visible = false; c.et.visible = false; return; }
      const s = c.s, benim = no === O.benNo;
      if (benim && O.ben && (h.durum === 0 || h.durum === 4)) { s.x = O.ben.x; s.z = O.ben.z; s.y = O.ben.y; s.kat = O.ben.kat; s.yaw = O.ben.yaw; s.hiz = O.ben.hiz; s.ucus = !!O.ben.ucus; s.hava = (O.ben.zy || 0) > 0.05; s.nisan = benC ? O.nisanP || 0 : 0; }
      else {
        const k = Math.min(1, dt * 12);
        if (s.kat !== h.kat && !(h.anim & 4)) { s.x = h.x; s.z = h.z; }
        s.x += (h.x - s.x) * k; s.z += (h.z - s.z) * k; s.y += (h.y - s.y) * Math.min(1, dt * 14);
        let dy = h.yaw - s.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; s.yaw += dy * k;
        s.kat = h.kat; s.hiz = h.anim & 2 ? 4 : 0; s.ucus = !!(h.anim & 4); s.hava = !!(h.anim & 16);
      }
      s.durum = h.durum; s.yum = h.yum; s.dok = !!(h.bay & 2); s.kacis = h.durum === 3 ? h.ek : 0;
      const ciftci = no === O.ciftci;
      s.tasiyor = ciftci && O.d && O.d.c[0] >= 0; s.ciftciSersem = ciftci && O.d && O.d.c[3] > 0;
      // görünürlük
      let gor = h.durum !== 5 && gorunurMu(s.x, s.z, s.kat, izl);
      if (ciftci && O.faz === 'hazirlik' && O.benimRol === 'sansar') gor = false;   // hazırlıkta sansarlar çiftçinin ne yaptığını göremez
      const ayni = !ciftci && O.benimRol === 'sansar';
      s.saydam = 0;
      if (gor && !ciftci && !benim) {
        const d = Math.hypot(s.x - izl.x, s.z - izl.z);
        if (h.bay & 1) { if (benC || !O.benimRol) { if (d > 3) gor = false; else s.saydam = 0.5; } else s.saydam = 0.6; }
        else if (D.misirda(s.x, s.z) && (benC) && d > 5) gor = false;
      }
      if (benim && (h.bay & 1)) s.saydam = 0.55;
      if (benim && (Sahne.kamYakin || kam.pitch > 1.15)) s.saydam = Math.max(s.saydam, 0.6);   // kamera sıkışınca ya da aşağı bakınca kendi karakterin saydamlaşır   // kamera duvara sıkışınca kendi karakterin saydamlaşır
      if (ayni && (h.bay & 1)) gor = gor || true;
      c.gorunur = gor;
      c.K.g.visible = gor;
      if (gor) Sahne.karakterCiz(c.K, s, dt);
      c.et.visible = gor && h.durum !== 4 && !benim;
      c.et.position.set(s.x, s.y + c.K.boy + (h.durum === 3 ? 1 : 0.55), s.z);
    });
    // --- yumurtalar ---
    if (O.d) O.d.y.forEach(([id, yer, x, z, kat], i) => {
      const Y = O.yumurtalar[i]; if (!Y) return;
      const gor = gorunurMu(x, z, kat, izl);
      Y.m.visible = gor && (yer === 0 || yer === 1 || yer === 4);
      Y.sepet.visible = gor && yer === 0;
      const by = D.KAT_Y[kat];
      if (yer === 0) { Y.sepet.position.set(x, by, z); Y.m.position.set(x, by + 0.12 + Math.sin(O.t * 2 + i) * 0.04, z); }
      else if (yer === 1) { Y.m.position.set(x, by, z); }
      else if (yer === 4) { Y.m.position.x += (x - Y.m.position.x) * Math.min(1, dt * 15); Y.m.position.z += (z - Y.m.position.z) * Math.min(1, dt * 15); Y.m.position.y = by + 1.4; }
      Y.m.userData.y.rotation.y += dt;
    });
    // --- tahtaların titremesi (sökülürken) ---
    O.tahtalar.forEach((t, i) => {
      const kr = t.userData.kr || 0;
      t.position.copy(t.userData.asil);
      if (t.userData.kapi) { const m = t.userData.mentese, h = t.userData.acik ? t.userData.acikAci : 0; m.rotation.y += (h - m.rotation.y) * Math.min(1, dt * 6); t.visible = true; return; }
      const sars = Math.max(0, 1 - (O.t - (t.userData.vurT ?? -9)) / 0.18);   // vurunca kısa sarsıntı
      if (t.visible && (sars > 0 || kr > 0.02)) { const s = sars + kr * 0.25; t.position.x += Math.sin(O.t * 60 + i) * 0.05 * s; t.rotation.x = Math.sin(O.t * 47) * 0.06 * s; }
      else t.rotation.x = 0;
      const a = D.ACIKLIKLAR[i];
      if (t.visible) t.visible = gorunurMu(a.ic[0] * 0.5 + a.dis[0] * 0.5, a.ic[1] * 0.5 + a.dis[1] * 0.5, a.icKat, izl) || a.tur !== 'kapak' && !(D.evIcinde(izl.x, izl.z) && izl.kat === 1);
    });
    // --- tuzaklar (sansarlar yakına gelince görür) ---
    O.tuzaklar.forEach(t => {
      const u = t.userData, d = Math.hypot(u.x - izl.x, u.z - izl.z);
      t.visible = (benC || u.tur === 1 ? true : d < 4) && (u.kat === izl.kat || !D.evIcinde(u.x, u.z));
      if (!benC && u.tur === 0) t.children.forEach(ch => { ch.material.transparent = true; ch.material.opacity = Math.max(0.25, 1 - d / 5); });
    });
    // --- kesit ve kamera ---
    Sahne.kesit(izl.kat, D.evIcinde(izl.x, izl.z));
    Sahne.kameraAyarla(izl.x, izl.y, izl.z, dt, false, kam.yaw, kam.pitch, izl.kat, izl.boy);
    hudCiz(benH);
    // --- sesli sohbet: çiftçi ile sansarlar birbirini sadece yakındayken duyar ---
    if (mod !== 'yerel' && Ag.sesAcik && simdiSn() > sesSeviyeT) {
      sesSeviyeT = simdiSn() + 0.3;
      const benimKar = O.kar.get(O.benNo);
      O.oyuncular.forEach(p => {
        if (p.bot || p.no === O.benNo) return;
        const c = O.kar.get(p.no); let v = 1;
        if (benimKar && (p.rol !== O.benimRol)) { const d = Math.hypot(c.s.x - benimKar.s.x, c.s.z - benimKar.s.z); v = Math.max(0, Math.min(1, (22 - d) / 14)); }
        Ag.seviyeAyarla(p.id, v);
      });
    }
  }
  const simdiSn = () => performance.now() / 1000;

  // ---------- HUD ----------
  function hudCiz(benH) {
    if (!O.d) return;
    const d = O.d, benC = O.benimRol === 'ciftci';
    // üst orta: süre + yumurta
    const hazirlik = O.faz === 'hazirlik';
    $('fazYazi').textContent = hazirlik ? `🔨 Hazırlık ${sureYaz(-O.t)}` : `⏱ ${sureYaz(O.ayar.sure - O.t)}`;
    $('fazYazi').classList.toggle('az', !hazirlik && O.ayar.sure - O.t < 30);
    if (hazirlik && -O.t <= 5) { const s = Math.ceil(-O.t); if (s !== O.sonGeri && s > 0) { O.sonGeri = s; Ses.geriSayim(); } }
    $('yumurtaSay').innerHTML = Array.from({ length: O.ayar.hedef }, (_, i) => `<span class="${i < d.ts ? 'dolu' : ''}">🥚</span>`).join('');
    // oyuncu listesi
    $('oyuncuTablo').innerHTML = O.oyuncular.map(p => {
      const c = O.kar.get(p.no), h = c.h || {};
      const ek = h.durum === 4 ? ` <small>🔒${Math.ceil(h.ek)}</small>` : '';
      const yum = h.yum ? ' ' + '🥚'.repeat(h.yum) : '';
      return `<li class="${p.no === O.benNo ? 'ben' : ''} ${h.durum === 5 ? 'olu' : ''}" style="--r:${renkHex(p.renk)}"><span><i></i>${p.rol === 'ciftci' ? '👨‍🌾' : K[p.tip].em} ${p.bot ? '🤖' : ''}${kacis(p.ad)}</span><b>${DURUM_EM[h.durum] || ''}${yum}${ek}</b></li>`;
    }).join('');
    // kurtarma çubuğu
    const hapisVar = O.oyuncular.some(p => O.kar.get(p.no).h?.durum === 4);
    $('kurtarPanel').classList.toggle('gizli', !hapisVar);
    if (hapisVar) {
      $('kurtarCubuk').style.width = (d.kur * 100).toFixed(0) + '%';
      const enAz = Math.min(...O.oyuncular.filter(p => O.kar.get(p.no).h?.durum === 4).map(p => O.kar.get(p.no).h.ek));
      $('kurtarYazi').textContent = d.kur > 0 ? '🔓 Kafes açılıyor…' : `🔒 Kafeste sansar var! (${Math.ceil(enAz)} sn)`;
    }
    // çırpınma
    const tasiniyor = benH && benH.durum === 3;
    $('cirpinPanel').classList.toggle('gizli', !tasiniyor);
    if (tasiniyor) $('cirpinCubuk').style.width = (benH.ek * 100).toFixed(0) + '%';
    $('cirpinBtn').classList.toggle('gizli2', !tasiniyor);
    // hapis
    const hapiste = benH && benH.durum === 4;
    $('hapisPanel').classList.toggle('gizli', !hapiste);
    if (hapiste) $('hapisYazi').textContent = `🔒 Kafestesin! ${Math.ceil(benH.ek)} saniye içinde kurtarılmazsan elenirsin.`;
    // izleme paneli
    const izliyor = !O.ben || (benH && benH.durum === 5);
    $('izlePanel').classList.toggle('gizli', !izliyor);
    if (izliyor && O.izle !== null) $('izleAd').textContent = `${em(O.izle)} ${ad(O.izle)}`;
    // çiftçi paneli
    if (benC) {
      const c = d.c;
      $('mermi').innerHTML = c[2] > 0 ? `🔄 ${c[2].toFixed(1)}` : Array.from({ length: D.SILAH.sarjor }, (_, i) => `<span class="${i < c[1] ? '' : 'bos'}">🧂</span>`).join('');
      $('tahtaSay').textContent = c[4]; $('kapanSay').textContent = c[5]; $('yagSay').textContent = c[6];
      $('kapanBtn').classList.toggle('bitti', c[5] <= 0); $('yagBtn').classList.toggle('bitti', c[6] <= 0);
      $('anaBtn').textContent = c[0] >= 0 ? '🤲' : '🔫';
    } else if (O.benimTip) {
      const k = K[O.benimTip], hz = benH ? benH.hz : 0;
      $('yetBtn').innerHTML = `<span>${k.yetEm}</span><small>${k.yet}</small>${hz > 0 ? `<b>${Math.ceil(hz)}</b>` : ''}`;
      $('yetBtn').classList.toggle('hazir', hz <= 0 && O.faz === 'oyun');
      $('yetBtn').style.setProperty('--dol', hz > 0 ? (hz / k.cd * 100).toFixed(0) + '%' : '0%');
      const tY = O.faz === 'oyun' && benH && benH.durum === 0 && !!yakinTahta();
      $('anaBtn').innerHTML = tY ? '🪓' : k.yetEm;
      $('anaBtn').classList.toggle('bekle', hz > 0 && !tY);
    }
    // ipucu (E ile ne yapılır)
    $('ipucu').textContent = ipucu(benH);
    $('eylemBtn').classList.toggle('parla', !!O.eylemVar);
  }
  function ipucu(benH) {
    O.eylemVar = false;
    if (!O.ben || !benH || benH.durum !== 0) return '';
    const g = O.ben, d = O.d, benC = O.benimRol === 'ciftci';
    if (benC) {
      if (d.c[0] >= 0) return '🤲 Sansarı kafese götür (kafesin yanına gelince içine atarsın)';
      if (O.faz === 'oyun') for (const [no, c] of O.kar) if (no !== O.benNo && c.h && (c.h.durum === 1 || c.h.durum === 2) && c.h.kat === g.kat && Math.hypot(c.s.x - g.x, c.s.z - g.z) < 2) { O.eylemVar = true; return `E: ${ad(no)}'ı kucakla`; }
      for (const a of D.ACIKLIKLAR) if (a.tur === 'kapi' && g.kat === 0 && Math.hypot(g.x - a.cx, g.z - a.cz) < 2.3) { O.eylemVar = true; return d.th[a.id] ? `E: ${a.ad} — aç` : `E: ${a.ad} — kapat (açık kalırsa sansarlar girer!)`; }
      if (d.c[4] > 0) for (const a of D.ACIKLIKLAR) if (a.tur !== 'kapi' && d.th[a.id] < D.TAHTA_KAT && a.kats.includes(g.kat) && Math.hypot(g.x - a.cx, g.z - a.cz) < a.kirR + 0.5) { O.eylemVar = true; return `E: ${a.ad} — tahta çak (${d.c[4]} tahta kaldı)`; }
      for (const t of d.tn) if (g.kat === 0 && Math.hypot(g.x - t[0], g.z - t[1]) < 1.8) { O.eylemVar = true; return 'E: Tünel ağzını kapat'; }
      return O.faz === 'hazirlik' ? '🔨 Pencere/kapı/dam kapağının yanında E: tahta · 1: kapan · 2: yağ' : (dokun ? '' : 'Artıyı sansara çevir, tıkla: ateş · E: eylem · 1/2: tuzak');
    }
    if (O.faz === 'hazirlik') return '🌲 Çiftçi evi hazırlıyor… Soygun birazdan başlıyor!';
    if (d.tn.length === 2 && g.kat === 0) for (const t of d.tn) if (Math.hypot(g.x - t[0], g.z - t[1]) < 1.5) { O.eylemVar = true; return 'E: Tünelden geç'; }
    for (const a of D.ACIKLIKLAR) if (a.tur === 'kapi' && d.th[a.id] && g.kat === 0 && Math.hypot(g.x - a.cx, g.z - a.cz) < 2.3) return '🚪 Kapı kapalı: sadece çiftçi açabilir. Pencereden ya da damdan gir!';
    { const a = yakinTahta(); if (a) { O.eylemVar = false; O.tahtaYakin = true; return `🪓 ${dokun ? '🪓 düğmesine' : 'Fareyle'} art arda vur! ${a.ad}: ${d.th[a.id]} tahta · bu tahta %${Math.round(d.kr[a.id] * 100)}`; } }
    if (Math.hypot(g.x - D.KAFES.kapiX, g.z - D.KAFES.kapiZ) < 3 && d.kur > 0) return '🔓 Kafes kapısında dur: arkadaşlarını kurtarıyorsun!';
    if (benH.yum) return '🥚 Yumurtayı kuzeydeki YUVA\'ya götür!';
    return dokun ? '' : `WASD: yürü · fare: bak · Space: zıpla · Q/tık: ${K[O.benimTip].yet} · E: eylem`;
  }

  // ---------- Oyun sonu ----------
  function sonGoster(m) {
    O.bitti = true;
    const benC = O.benimRol === 'ciftci', kazandim = O.benimRol ? (m.kazanan === 'ciftci') === benC : null;
    $('sonucBaslik').textContent = kazandim === null ? (m.kazanan === 'ciftci' ? '👨‍🌾 ÇİFTÇİ KAZANDI' : '🦡 SANSARLAR KAZANDI') : kazandim ? '🏆 KAZANDINIZ!' : '😵 KAYBETTİNİZ';
    $('sonucAlt').textContent = m.kazanan === 'ciftci' ? (m.neden === 'sure' ? `⏱ Süre bitti, sansarlar ${m.teslim}/${m.hedef} yumurtada kaldı.` : '🔒 Bütün sansarlar kafeste ya da elendi!') : `🥚 ${m.hedef} altın yumurta yuvaya taşındı!`;
    const i = m.istat;
    $('sonucIstat').innerHTML = `<li>🧂 Sersemleyen sansar: <b>${i.vurus}</b></li><li>🔒 Kafese atılma: <b>${i.hapis}</b></li><li>💨 Çiftçinin elinden kaçış: <b>${i.kacis}</b></li><li>🔓 Kafes kurtarma: <b>${i.kurtarma}</b></li><li>🪓 Sökülen tahta: <b>${i.tahtaKir}</b></li><li>⏱ Süre: <b>${sureYaz(m.sure)}</b></li>`;
    if (kazandim) Ses.kazandi(); else Ses.kaybetti();
    $('tekrarBtn').classList.toggle('gizli', !yonetici());
    $('lobiyeBtn').classList.toggle('gizli', !yonetici());
    $('sonucBekle').classList.toggle('gizli', yonetici());
    ekranGoster('sonuc');
  }

  requestAnimationFrame(dongu);
  return { get O() { return O; }, get mod() { return mod; } };
})();
