// Hayvan + tren denemesi. ?taban=genel (yakın çekim, varsayılan) | kasaba (kasabanın içinde)
(async () => {
  const kas = Q.get('taban') === 'kasaba'; await new Promise((r, h) => { const s = document.createElement('script'); s.src = (kas ? 'deneme-kasaba' : 'deneme-genel') + '.js?v=' + Date.now(); s.onload = r; s.onerror = h; document.body.append(s); });
  document.title = 'kuruluyor'; window.HATA = []; addEventListener('error', e => HATA.push(String(e.message))); { const e = console.error; console.error = (...a) => { HATA.push(a.map(String).join(' ').slice(0, 1500)); e(...a); }; }
  const sah = scene, km = cam, saat = Q.get('saat') || 'ikindi'; let t0 = performance.now(); if (typeof Hayvan !== 'undefined') { Hayvan.kur(sah); Hayvan.saatAyarla?.(saat); } window.hayvanMs = performance.now() - t0; t0 = performance.now(); if (typeof Tren !== 'undefined') { Tren.kur(sah); Tren.saatAyarla?.(saat); } window.trenMs = performance.now() - t0;
  window.kopekL = []; window.kopekKoy = (x, z, yon = 0, h = 0, v = 0, don = 0) => { const g = Hayvan.kopek(); g.position.set(x, 0, z); g.rotation.y = yon; sah.add(g); const k = { g, h, v, don }; kopekL.push(k); return k; };
  if (!kas) { const yer = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), Doku.mat('kum', {})), u = yer.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 400, u.getY(i) * 400); yer.rotation.x = -Math.PI / 2; yer.position.y = -0.004; yer.receiveShadow = true; sah.add(yer); }
  window.hayvanKare = dt => { kopekL.forEach(k => { k.g.rotation.y += k.don * dt; k.g.position.x += Math.sin(k.g.rotation.y) * k.v * dt; k.g.position.z += Math.cos(k.g.rotation.y) * k.v * dt; k.g.userData.canlandir(dt, { h: k.h }); }); if (typeof Hayvan !== 'undefined') Hayvan.guncelle(dt, km); if (typeof Tren !== 'undefined') Tren.guncelle(dt, km); };
  if (kas) { window.elle = true; window.kareEski = kareCiz; window.kareCiz = kareCiz = (dt = 1 / 60) => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.position.set(goz.x, goz.y, goz.z); cam.rotation.set(goz.pitch, goz.yaw + Math.PI, 0, 'YXZ'); cam.updateMatrixWorld(); window.Ic?.guncelle(cam); hayvanKare(dt); Gorsel.ciz(scene, cam, dt); }; } else heKare.push(hayvanKare);
  // sadece canlandır (çizmeden): ileri(saniye)
  window.ileri = (sn, dt = 1 / 30) => { for (let t = 0; t < sn; t += dt) hayvanKare(dt); };
  // hayvana göre bakış listesi: [yan açı (0 = karşıdan, 90 = solundan), yükseliş, uzaklık, y, ileri, yana] ; aci derece
  window.hayBak = (a, L) => L.map(([yw, p, u, y, il = 0, yan = 0]) => ({ yaw: a.yon + yw * Math.PI / 180, pitch: p, uz: u, x: a.x + Math.sin(a.yon) * il + Math.cos(a.yon) * yan, y: y + a.y, z: a.z + Math.cos(a.yon) * il - Math.sin(a.yon) * yan }));
  window.kopBak = (i, L) => { const g = kopekL[i].g; return hayBak({ x: g.position.x, y: g.position.y, z: g.position.z, yon: g.rotation.y }, L); };
  window.atBak = (i, L) => hayBak(Hayvan.ic.atS.uyeler[i], L);
  document.title = 'hazir';
})();
