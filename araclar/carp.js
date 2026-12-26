// =============================================================
// ÇARPIŞMA DENEMESİ (oyun bunu yüklemez): gerçek maçta bir hedefe doğru yürür, en çok ne kadar yaklaştığını ölçer.
// araclar/dene.js ve araclar/film.js ile birlikte kullanılır:
//   digerKoy(no, x, z, kat, yaw)()          → başka bir oyuncuyu yerine dondurur (bot durur)
//   await carpTest([['ad', x, z, kat, hazirla?], …])   → [ad, en yakın uzaklık, en yüksek y, son yerler]
// =============================================================
window.digerKoy = (s, x, z, kat = 0, yaw = 1.2) => {
  const M = Motor.durum, f = () => { delete M.bot[s]; Object.assign(M.govde[s], { x, z, kat, zy: 0, zv: 0, y: Dunya.KAT_Y[kat], yaw, ucus: null, hava: false, anim: 0, hiz: 0, vx: 0, vz: 0 }); if (M.s[s]) M.s[s].durum = 'serbest'; };
  f.kon = () => [M.govde[s].x, M.govde[s].z]; return f;
};
window.carpTest = async L => {
  const M = Motor.durum, D = Dunya, C = [], rol = Oyun.O.benimRol, r = rol === 'sansar' ? 0.45 : 0.5;
  for (const [ad, hx, hz, kat, fn] of L) {
    fn?.(); let a0 = null; for (let i = 0; i < 16 && a0 === null; i++) { const a = i / 16 * 6.283; let ok = true; for (let u = 1.1; u <= 2.0; u += 0.2) if (!D.sigar(hx + Math.cos(a) * u, hz + Math.sin(a) * u, kat, r, rol, M.tahta)) { ok = false; break; } if (ok) a0 = a; }
    if (a0 === null) { C.push([ad, 'yer yok']); continue; }
    koy(hx + Math.cos(a0) * 2, hz + Math.sin(a0) * 2, kat, hx - Math.cos(a0) * 2, hz - Math.sin(a0) * 2, 0.1); await bekle(0.15); tusla('w'); let en = 9, eny = 0; const t0 = performance.now();
    while (performance.now() - t0 < 800) { await new Promise(q => requestAnimationFrame(q)); const q = fn?.kon ? fn.kon() : [hx, hz]; en = Math.min(en, Math.hypot(Oyun.O.ben.x - q[0], Oyun.O.ben.z - q[1])); eny = Math.max(eny, Oyun.O.ben.y || 0); }
    tusla('w', false); const q = fn?.kon ? fn.kon() : [hx, hz]; C.push([ad, +en.toFixed(2), 'y' + eny.toFixed(2), 'son ' + [Oyun.O.ben.x, Oyun.O.ben.z, q[0], q[1]].map(v => +v.toFixed(2)).join(',')]);
  }
  return C;
};
