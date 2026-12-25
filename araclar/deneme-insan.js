// İnsanları deneme sayfası: deneme.html?js=insan-veri.js,model.js,hareket.js,karakter.js&d=deneme-insan&saat=ikindi&grafik=yuksek&fov=40
// Konsoldan: sira() 11 tip yan yana · tek(no,h) · pano(poz(...)) · kalabalik(70) · olc(120)
(async () => {
  await new Promise(r => { const s = document.createElement('script'); s.src = 'deneme-genel.js?v=' + Date.now(); s.onload = r; document.head.append(s); }); document.title = 'hazırlanıyor';
  const G = window, K = Karakter, bilgi = { uzaklik: 0, gorunur: true }; let L = [];
  const t0 = performance.now(), adimlar = []; let son = t0; await K.hazirla(); G.hazirSure = Math.round(performance.now() - t0);
  heKare.push(dt => { for (const q of L) { if (q.yur) { q.g.position.x += Math.sin(q.g.rotation.y) * q.yur * dt; q.g.position.z += Math.cos(q.g.rotation.y) * q.yur * dt; } bilgi.uzaklik = q.uz ?? q.g.position.distanceTo(cam.position); K.canlandir(q.g, q.h, dt, bilgi); } });
  G.L = () => L; G.sil = () => { L.forEach(q => { scene.remove(q.g); K.yokEt(q.g); }); L = []; };
  G.koy = (no, x = 0, z = 0, yaw = 0, h = 0, ek = {}) => { const g = K.yap(no, no === 10); g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g); const q = { g, no, h, ...ek }; L.push(q); return q; };
  // çizmeden zaman ilerlet
  G.gec = (sn, dt = 1 / 60) => { for (let i = 0; i < sn / dt; i++) heKare[0](dt); };
  G.sira = (ara = 0.95, h = 0) => { sil(); for (let i = 0; i < 11; i++) koy(i, (i - 5) * ara, 0, 0, h); gec(1.2); };
  // tek kişi, tek iş, belirli an
  G.tek = (no, h, sn = 1, ek = {}) => { sil(); const q = koy(no, 0, 0, 0, 0, ek); gec(0.3); q.h = typeof h === 'string' ? K.animKodu(h) : h; if (q.h === 1) q.yur = 1.6; if (q.h === 2) q.yur = 4.6; gec(sn); return q; };
  G.izle = (q, o) => { o.x = q.g.position.x + (o.dx || 0); o.z = q.g.position.z + (o.dz || 0); return o; };
  G.poz = (liste, uz = 3.4, y = 0.95) => liste.map(([no, h, sn, yaw = 0.7, u = uz, yy = y]) => { const o = { yaw, pitch: 0.06, uz: u, y: yy, x: 0, z: 0 }; o.once = () => { const q = tek(no, h, sn); o.x = q.g.position.x; o.z = q.g.position.z; if (q.yur) { o.x += 0; } }; return o; });
  G.kalabalik = (n = 70) => { sil(); for (let i = 0; i < n; i++) { const a = i * 2.399, r = 1.6 + Math.sqrt(i) * 1.9; koy(i % 11, Math.sin(a) * r, Math.cos(a) * r - 4, a * 1.7, i % 3 === 0 ? 1 : i % 7 === 0 ? 2 : i % 5 === 0 ? 10 + (i % 22) : 0, i % 3 === 0 ? { yur: 0.0 } : {}); } gec(0.5); };
  G.olc = (n = 120) => { const f = heKare[0]; let a = 0; const t = performance.now(); for (let i = 0; i < n; i++) { const s = performance.now(); f(1 / 60); a += performance.now() - s; kareCiz.length; } const c = a / n; let b = performance.now(); const e = heKare.splice(0, heKare.length); don(n); const bos = (performance.now() - b) / n; heKare.push(...e); b = performance.now(); don(n); const dolu = (performance.now() - b) / n; return { canlandirMs: +c.toFixed(3), kareCpuMs: +dolu.toFixed(2), durukKareCpuMs: +bos.toFixed(2), ...Gorsel.olcum }; };
  document.title = 'hazir';
})();
