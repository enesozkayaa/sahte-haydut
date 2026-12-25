// =============================================================
// Sahte Haydut - oyun kuralları (sadece odayı açan "ev"de çalışır)
// Kasabalıları yürütür, görevleri/atışları/kılık değiştirmeyi işler, kazananı bulur.
// Herkes kasabada bir "varlık"tır; varlık numaraları karışıktır, kimin oyuncu olduğu numaradan anlaşılmaz.
// =============================================================

const Motor = (() => {
  const YURU = 1.6, KOS = 4.6, DURUS = {};
  const ATES_ARA = 1650, ATES_MENZIL = 45;   // istemci 1900 ms bekler; ağ gecikmesi payı
  const SES_YAKIN = 5, SES_UZAK = 22;
  const BEKLEME = 15;          // şerifler başta kaç saniye odada kilitli
  const SERIF_TIP = 10;        // şerif kıyafeti (karakter.js'teki 11. tip)
  const TANIK_MENZIL = 9, ARAMA_MENZIL = 3.5;   // diğer süre ve sayılar lobide seçilir (o.ed)
  // Lobide seçilebilen değerler (izin verilenler) ve varsayılanlar
  const ED_SECENEK = { kanSure: [7, 10, 13], cesetSure: [4, 6, 8], aramaHak: [1, 2, 3], aramaSure: [2, 3, 4], aramaCeza: [3, 5, 7], kopekHak: [1, 2, 3], kopekMenzil: [7, 10, 13], tanikSure: [5, 7, 10], postaOran: [25, 50, 75] };
  const ED_VARS = { kanSure: 10, cesetSure: 6, aramaHak: 2, aramaSure: 3, aramaCeza: 5, kopekHak: 2, kopekMenzil: 10, tanikSure: 7, postaOran: 50 };
  const edOku = ed => Object.fromEntries(Object.keys(ED_VARS).map(k => [k, ED_SECENEK[k].includes(+ed?.[k]) ? +ed[k] : ED_VARS[k]]));
  const DONUS = 2.6;           // kasabalıların dönüş hızı (radyan/sn civarı) — oyuncu gibi yumuşak dönsünler
  let o = null;
  let cb = { kisiye() {}, herkese() {} };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sec = l => l[Math.floor(Math.random() * l.length)];
  const karistir = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  function rastgeleYer() {
    for (let i = 0; i < 30; i++) {
      const u = sec(Kasaba.ugraklar.filter(a => !a.kat && !a.bina)), x = u.x + rnd(-3, 3), z = u.z + rnd(-3, 3);
      if (!Kasaba.icerde(x, z, 0.6)) return { x, z };
    }
    return { x: rnd(-60, 60), z: rnd(-4, 4) };
  }
  function npcYap(no, yer) {
    const p = yer || rastgeleYer();
    return { no, oyuncuId: null, tip: Math.floor(Math.random() * 10), x: p.x, z: p.z, y: 0, yaw: rnd(-3, 3), h: 0, durum: 0,
      yol: null, bekle: rnd(0, 4), bakis: null, hizK: rnd(0.93, 1.07), kacis: 0, kacisYon: 0, ilerleme: { t: 0, x: p.x, z: p.z }, olumZaman: 0 };
  }

  // ayar: { haydut, hak, sure (dk), hedef (görev), kasabali, kilik }
  function baslat(oyuncular, ayar, geriCagir) {
    cb = geriCagir;
    const n = oyuncular.length;
    // Roller: "secim" modunda herkes bekleme odasında kendi seçti; değilse rastgele dağıt
    const secim = ayar.rolMod !== 'rastgele' && oyuncular.some(p => p.rol === 'haydut') && oyuncular.some(p => p.rol === 'serif');
    const hayN = secim ? oyuncular.filter(p => p.rol === 'haydut').length : Math.max(1, Math.min(n - 1, ayar.haydut | 0));
    const sirali = secim ? [...oyuncular.filter(p => p.rol === 'haydut'), ...oyuncular.filter(p => p.rol !== 'haydut')].map(p => p.id) : karistir(oyuncular.map(p => p.id));
    const toplam = ayar.kasabali + n;
    const nolar = karistir([...Array(toplam).keys()]);
    o = {
      ayar: { ...ayar, haydut: hayN, hedef: Math.min(Kasaba.gorevler.length, ayar.hedef) },
      asama: 'oyun', bitis: Date.now() + ayar.sure * 60000,
      varliklar: new Map(), oyuncular: [], yapilan: new Set(), gorevSayi: 0, bekleyen: [],
      sonrakiNo: toplam, sonSes: 0, yeniKasabali: [],
      serifCikis: Date.now() + BEKLEME * 1000, kapiAcildi: false,
      tamamlanan: [], postaOkunan: 0, postaSayi: -1, postaSeviye: -1, sonPosta: 0, aranma: 0,   // aranma: haydutların aranma seviyesi 0..6   // posta kutuları için: [{ gid, t }]
      aktif: new Set(karistir(Kasaba.gorevler.map(g => g.id)).slice(0, Math.min(Kasaba.gorevler.length, ayar.hedef))),   // bu oyunun görevleri
      kilikYerleri: new Set(karistir(Kasaba.kiliklar.map(k => k.id)).slice(0, Kasaba.KILIK_SAYISI)),   // her oyunda farklı; sadece haydutlara söylenir
      oldurGerek: [0, 3, 5, 10].includes(+ayar.oldur) ? +ayar.oldur : 0, oldurulen: 0, hedefBotlar: new Set(),   // haydutların bıçaklaması gereken kasabalılar
      ek: { ...(ayar.ek || {}) }, ed: edOku(ayar.ed),   // açılışta seçilen şerif yardımcıları: kan, ceset, toz, arama, durbun, kopek, tanik, posta
    };
    const SAATLER = ['sabah', 'ogle', 'ikindi', 'aksam']; o.saat = [...SAATLER, 'gece'].includes(ayar.saat) ? ayar.saat : SAATLER[Math.floor(Math.random() * SAATLER.length)];   // sadece görünüş: herkeste aynı gökyüzü
    Kasaba.odaKapisi(true);
    oyuncular.forEach((p, i) => {
      const no = nolar[i];
      const rol = sirali.indexOf(p.id) < hayN ? 'haydut' : 'serif';
      const v = npcYap(no, rol === 'serif' ? Kasaba.odadaYer() : null); v.oyuncuId = p.id;
      if (rol === 'serif') { v.tip = SERIF_TIP; v.yaw = Math.PI / 2; }   // şerif kıyafeti, kapıya (doğuya) bakar
      o.varliklar.set(no, v);
      o.oyuncular.push({ id: p.id, ad: p.ad, no, rol, durum: 0,
        hak: ayar.hak, kilik: ayar.kilik, muhbir: 1, muhbirAktif: false, kanal: 'genel', sonAtes: 0, is: null, kopek: o.ek.kopek ? o.ed.kopekHak : 0, donma: 0, arama: o.ek.arama ? o.ed.aramaHak : 0 });
    });
    for (let i = n; i < toplam; i++) o.varliklar.set(nolar[i], npcYap(nolar[i]));
    // Paketteki sıra numaraya göre olsun (ekleme sırası oyuncuları ele vermesin)
    o.varliklar = new Map([...o.varliklar.entries()].sort((a, b) => a[0] - b[0]));
    const serifNolar = o.oyuncular.filter(p => p.rol === 'serif').map(p => p.no);
    const haydutNolar = o.oyuncular.filter(p => p.rol === 'haydut').map(p => p.no);
    const adlar = rol => o.oyuncular.filter(p => p.rol === rol).map(p => p.ad);
    o.oyuncular.forEach(p => {
      const v = o.varliklar.get(p.no);
      cb.kisiye(p.id, {
        tip: 'basla', saat: o.saat, benimNo: p.no, rol: p.rol, x: v.x, z: v.z, tipNo: v.tip,
        takim: p.rol === 'haydut' ? haydutNolar : serifNolar, serifler: serifNolar,
        takimAdlar: adlar(p.rol), serifAdlar: adlar('serif'),
        ayar: o.ayar, haydutSayisi: hayN, serifSayisi: n - hayN, sure: ayar.sure * 60, bekleme: BEKLEME, gorevler: [...o.aktif], kiliklar: p.rol === 'haydut' ? [...o.kilikYerleri] : [],
      });
    });
    hedefleriTamamla(); hedefYay();
    serifYay();
    sesTablosu();   // ilk andan itibaren doğru ses seviyeleri (telsiz sızmasın)
  }
  // Şeriflerin adı ve kalan hakkı herkese (üst ortadaki panel)
  function serifYay() {
    cb.herkese({ tip: 'serifler', liste: o.oyuncular.filter(p => p.rol === 'serif').map(p => ({ ad: p.ad, hak: Math.max(0, p.hak), durum: p.durum })) });
  }

  // Bıçaklanacak kasabalılar: kalan öldürme sayısı kadar hedef olsun (sadece haydutlar bilir)
  function hedefleriTamamla() {
    const kalan = o.oldurGerek - o.oldurulen;
    const adaylar = karistir([...o.varliklar.values()].filter(v => !v.oyuncuId && v.durum === 0 && !o.hedefBotlar.has(v.no)));
    while (o.hedefBotlar.size < kalan && adaylar.length) o.hedefBotlar.add(adaylar.pop().no);
  }
  function hedefYay() {
    o.oyuncular.forEach(p => cb.kisiye(p.id, { tip: 'hedefler', nolar: p.rol === 'haydut' && o.kapiAcildi ? [...o.hedefBotlar] : [], bekle: !o.kapiAcildi, oldurulen: o.oldurulen, gerek: o.oldurGerek }));   // hedefler şerifler odadan çıkınca belli olur
  }
  const oyuncu = id => o?.oyuncular.find(p => p.id === id);
  const canlimi = p => p && p.durum === 0;

  // ---------- Oyunculardan gelenler ----------
  function girdi(id, m) {
    if (!o || o.asama !== 'oyun') return;
    const p = oyuncu(id); if (!p) return;
    const v = o.varliklar.get(p.no);
    switch (m.tip) {
      case 'konum':
        if (!canlimi(p) || !v) return;
        v.x = +m.x || 0; v.z = +m.z || 0; v.y = Math.max(0, Math.min(Kasaba.KAT_Y, +m.y || 0)); v.yaw = +m.yaw || 0; v.h = Math.max(0, Math.min(10 + Kasaba.ANIMLER.length - 1, m.h | 0));
        { const g = performance.now(), t = Number.isFinite(m.t) ? m.t : g; v.saat ||= Akis.saat(); v.iz ||= []; Akis.geldi(v.saat, t, g); Akis.ekle(v.iz, t, v.x, v.z, v.y, v.yaw, v.h, null); }   // herkese düzgün akan hareketi göndermek için
        v.nisan = p.rol === 'serif' && typeof m.n === 'number' ? Math.max(-1.3, Math.min(1.2, m.n)) : null;   // şerifin lazerli nişanı (bakış açısı)
        if (p.is && p.is.tur !== 'ara' && Math.hypot(v.x - p.is.x, v.z - p.is.z) > (p.is.r || 0.9)) isIptal(p);   // arama yürürken de sürer
        break;
      case 'gorev': {
        if (!canlimi(p) || p.rol !== 'haydut' || p.is) return;
        const g = Kasaba.gorevler.find(x => x.id === m.gid);
        if (!g || !o.aktif.has(g.id) || Math.hypot(v.x - g.x, v.z - g.z) > 2.8 || Math.abs((v.y || 0) - g.y) > 1.5 || Kasaba.icBina(v.x, v.z) !== Kasaba.icBina(g.x, g.z)) return;   // duvar arkasından görev yok
        if (o.yapilan.has(g.id)) { cb.kisiye(id, { tip: 'is', iptal: true, yapilmis: g.id }); return; }
        p.is = { tur: 'gorev', gid: g.id, bitis: Date.now() + g.sure * 1000, x: g.x, z: g.z, r: 3.2 };   // oyuncu görev yerine yerleşir (yürürse iptal)
        cb.kisiye(id, { tip: 'is', ad: g.ad, sure: g.sure });
        break;
      }
      case 'kilik': {
        if (!canlimi(p) || p.rol !== 'haydut' || p.is || p.kilik <= 0) return;
        const k = o.kilikYerleri.has(m.kid) && Kasaba.kiliklar.find(x => x.id === m.kid);
        if (!k || Math.hypot(v.x - k.x, v.z - k.z) > 2.8 || Kasaba.icBina(v.x, v.z) !== Kasaba.icBina(k.x, k.z)) return;
        p.is = { tur: 'kilik', kid: k.id, bitis: Date.now() + 3000, x: k.x, z: k.z, r: 3.2 };
        cb.kisiye(id, { tip: 'is', ad: 'Kılık değiştiriliyor', sure: 3 });
        break;
      }
      case 'oldur': {   // haydut hedef kasabalıyı bıçaklar: yere yığılır, şeriflere hemen haber gider
        if (!canlimi(p) || p.rol !== 'haydut' || p.is || !v) return;
        const h = o.varliklar.get(m.no), simdi = Date.now();
        if (!o.kapiAcildi || !h || !o.hedefBotlar.has(m.no) || h.durum !== 0 || h.oyuncuId || simdi - (p.sonBicak || 0) < 1500) return;
        if (Math.hypot(h.x - v.x, h.z - v.z) > 2.6 || Math.abs((h.y || 0) - (v.y || 0)) > 1.2 || Kasaba.icBina(v.x, v.z) !== Kasaba.icBina(h.x, h.z)) return;
        if (Kasaba.icBina(h.x, h.z)?.id === 'kilise' || Kasaba.icBina(v.x, v.z)?.id === 'kilise') return;   // camide bıçaklama yok
        p.sonBicak = simdi;
        h.durum = 3; h.h = 0; h.olumZaman = simdi; h.yol = null; h.yaw = Math.atan2(h.x - v.x, h.z - v.z);   // ceset oyun boyunca yerde kalır
        o.hedefBotlar.delete(m.no); o.oldurulen++;
        o.yeniKasabali.push(simdi + 15000);   // kalabalık azalmasın
        o.oyuncular.forEach(q => cb.kisiye(q.id, { tip: 'cinayet', oldurulen: o.oldurulen, gerek: o.oldurGerek, kim: q.rol === 'haydut' ? p.ad : null, ...(o.ek.ceset && q.rol === 'serif' ? { x: h.x, z: h.z, sure: o.ed.cesetSure } : {}) }));
        if (o.ek.kan) cb.herkese({ tip: 'kan', no: p.no, sure: o.ed.kanSure });   // bıçaklayanın eli kanlanır
        if (o.ek.tanik) {   // yakındaki kasabalılar katili parmakla gösterir
          const b = Kasaba.icBina(v.x, v.z);
          o.varliklar.forEach(w => { if (!w.oyuncuId && w.durum === 0 && w !== h && Math.hypot(w.x - v.x, w.z - v.z) < TANIK_MENZIL && Math.abs((w.y || 0) - (v.y || 0)) < 1.5 && Kasaba.icBina(w.x, w.z) === b) w.tanik = { no: p.no, bitis: simdi + o.ed.tanikSure * 1000 }; });
        }
        hedefYay();
        kontrol();
        break;
      }
      case 'iptal': if (p.is) isIptal(p); break;
      case 'ara': {   // şerif birinin üstünü arar (3 sn)
        const simdi = Date.now(), h = o.varliklar.get(m.no);
        if (!o.ek.arama || p.arama <= 0 || !canlimi(p) || p.rol !== 'serif' || p.is || !v || !o.kapiAcildi || simdi < p.donma) return;
        if (!h || h === v || h.durum !== 0) return;
        const hp = h.oyuncuId ? oyuncu(h.oyuncuId) : null;
        if (hp && hp.rol === 'serif') return;
        if (Math.hypot(h.x - v.x, h.z - v.z) > 2.4 || Math.abs((h.y || 0) - (v.y || 0)) > 1.2 || Kasaba.icBina(v.x, v.z) !== Kasaba.icBina(h.x, h.z)) return;
        p.is = { tur: 'ara', no: m.no, bitis: simdi + o.ed.aramaSure * 1000, x: v.x, z: v.z, r: 1.2 };
        cb.kisiye(id, { tip: 'is', ad: '🔎 Üstü aranıyor', sure: o.ed.aramaSure });
        if (hp) cb.kisiye(hp.id, { tip: 'araniyor', kim: p.ad, sure: o.ed.aramaSure });   // sadece haber; görevi bozulmaz, el kaldırmaz
        break;
      }
      case 'kopek': {   // köpek 10 m içinde haydut koklar
        if (!o.ek.kopek || !canlimi(p) || p.rol !== 'serif' || !v || p.kopek <= 0 || !o.kapiAcildi) return;
        p.kopek--;
        const buldu = o.oyuncular.some(q => { if (q.rol !== 'haydut' || q.durum !== 0) return false; const w = o.varliklar.get(q.no); return w && Math.hypot(w.x - v.x, w.z - v.z) < o.ed.kopekMenzil && Math.abs((w.y || 0) - (v.y || 0)) < 2; });
        cb.kisiye(id, { tip: 'kopek', buldu, kalan: p.kopek });
        cb.herkese({ tip: 'havla', no: p.no, x: v.x, z: v.z, y: v.y || 0, buldu, menzil: o.ed.kopekMenzil });
        break;
      }
      case 'posta': {   // şerif posta kutusuna baktı: en az 10 sn önce yapılmış görevleri öğrenir
        if (!canlimi(p) || p.rol !== 'serif' || !v) return;
        if (Kasaba.icBina(v.x, v.z) || !Kasaba.postaKutulari.some(k => Math.hypot(k.x - v.x, k.z - v.z) < 3)) return;
        const ids = postaBilgisi(), simdi = Date.now(), gecen = postaKayitlari().map(k => Math.round((simdi - k.t) / 1000)); o.postaOkunan = ids.length; o.postaSayi = -1;   // kutudaki sayı 0'lanır (okunmamış haber kalmadı)
        o.oyuncular.forEach(q => { if (q.rol === 'serif') cb.kisiye(q.id, { tip: 'postaListe', ids, gecen, kim: q.id === id ? null : p.ad }); });   // bütün şerifler öğrenir
        break;
      }
      case 'ates': ates(p, v, m.hedef); break;
      case 'muhbir':
        if (!canlimi(p) || p.rol !== 'serif' || p.muhbir <= 0) return;
        p.muhbir = 0; p.muhbirAktif = true;
        cb.kisiye(id, { tip: 'muhbir', aktif: true });
        break;
      case 'kanal': p.kanal = m.takim ? 'takim' : 'genel'; break;
    }
  }
  function isIptal(p) { p.is = null; cb.kisiye(p.id, { tip: 'is', iptal: true }); }

  function bilgi(metin, tur = 'bilgi') { cb.herkese({ tip: 'bilgi', metin, tur }); }

  function ates(p, v, hedefNo) {
    if (!canlimi(p) || p.rol !== 'serif' || !v) return;
    const simdi = Date.now();
    if (simdi - p.sonAtes < ATES_ARA || simdi < o.serifCikis || simdi < p.donma) return;   // odadayken / masum aradıktan sonra ateş yok
    p.sonAtes = simdi;
    const h = o.varliklar.get(hedefNo);
    const gecerli = h && h.durum === 0 && Math.hypot(h.x - v.x, h.z - v.z) < ATES_MENZIL;
    const hp = gecerli && h.oyuncuId ? oyuncu(h.oyuncuId) : null;
    const vurdu = gecerli && !(hp && hp.rol === 'serif');
    cb.herkese({ tip: 'ates', no: p.no, hedef: vurdu ? hedefNo : -1 });
    // Kasabalılar ateşten korkup kaçmaz (kaçsalardı ıskalanınca kaçmayan oyuncu ele verirdi)
    if (!vurdu) return;
    h.durum = 1; h.olumZaman = simdi; h.h = 0;
    if (o.hedefBotlar.delete(hedefNo)) { hedefleriTamamla(); hedefYay(); }   // şerif bir hedefi vurduysa haydutlara yeni hedef
    if (hp) {   // haydut vuruldu
      hp.durum = 1; hp.is = null;
      bilgi(`🎯 ${p.ad} bir haydudu vurdu: ${hp.ad}`, 'iyi');
      cb.kisiye(hp.id, { tip: 'elendin', neden: 'vuruldu', kim: p.ad });
    } else {    // masum kasabalı
      p.hak--;
      if (p.hak > 0) {
        bilgi(`❌ ${p.ad} masum bir kasabalıyı vurdu (${p.hak} hakkı kaldı)`, 'kotu');
        cb.kisiye(p.id, { tip: 'hak', hak: p.hak });
        serifYay();
      } else {
        p.durum = 2; p.is = null;
        o.varliklar.get(p.no).durum = 2;
        cb.kisiye(p.id, { tip: 'hak', hak: 0 });
        bilgi(`⛓️ ${p.ad} masum birini vurdu ve hapse girdi!`, 'kotu');
        serifYay();
        cb.kisiye(p.id, { tip: 'elendin', neden: 'hapis' });
      }
    }
    kontrol();
  }

  // ---------- Kasabalılar ----------
  function npcAdim(v, dt) {
    if (v.durum) return;
    const simdi = Date.now();
    if (v.tanik) {   // tanık: katile döner, parmağıyla gösterir
      const k = o.varliklar.get(v.tanik.no);
      if (simdi < v.tanik.bitis && k && k.durum === 0) {
        v.yaw = donus(v.yaw, Math.atan2(k.x - v.x, k.z - v.z), dt * 5, dt * 4);
        v.h = Kasaba.animKodu('goster'); return;
      }
      v.tanik = null; v.h = 0; v.bekle = rnd(0.5, 1.5); v.calisiyor = false;
    }
    if (v.kacis > 0) {
      v.kacis -= dt; v.h = 2;
      const nx = v.x + Math.sin(v.kacisYon) * KOS * dt, nz = v.z + Math.cos(v.kacisYon) * KOS * dt;
      const p = Kasaba.it(nx, nz, 0.35, Kasaba.katOf(v.y));
      if (Math.hypot(p.x - nx, p.z - nz) > 0.05) v.kacisYon += rnd(0.8, 1.6);   // duvara çarptı, yön değiştir
      v.x = p.x; v.z = p.z; v.y = Kasaba.zeminY(v.x, v.z, v.y); v.yaw = donus(v.yaw, v.kacisYon, dt * 5, dt * 4);
      if (v.kacis <= 0) { v.bekle = rnd(0.5, 2); v.h = 0; v.calisiyor = false; }
      return;
    }
    if (v.bekle > 0) {
      v.bekle -= dt; v.h = v.calisiyor ? Kasaba.animKodu(v.calismaAnim) : 0;   // görev yerinde o göreve özel hareketi yapar
      if (v.bakis !== null) v.yaw = donus(v.yaw, v.bakis, dt * 2.2, dt * 2);
      return;
    }
    if (!v.yol || !v.yol.length) {
      const r = Math.random();
      // Bir görev yerinde en fazla 2 kasabalı (yer sayısı kadar): dolu yerlere gitmez
      const dolu = new Map();
      o.varliklar.forEach(x => { if (x !== v && !x.oyuncuId && !x.durum && x.hedef?.gorev) dolu.set(x.hedef, (dolu.get(x.hedef) || new Set()).add(x.yerNo)); });
      const onceki = v.hedef;   // az önce bıraktığı yeri hemen tekrar seçmesin
      const bos = a => a !== onceki && (!a.gorev || (dolu.get(a)?.size || 0) < a.yerler.length);
      const aktifYerler = Kasaba.ugraklar.filter(a => a.gid && o.aktif.has(a.gid) && bos(a));
      const digerGorev = Kasaba.ugraklar.filter(a => a.gorev && !(a.gid && o.aktif.has(a.gid)) && bos(a));
      // %65 bu oyunun görevleri, %15 diğer görev/kılık yerleri, %20 gezinme (cadde, evler, bina içleri)
      // Görev seçerken çoğunlukla yakındakilere gider (uzun yürüyüş yerine daha çok görev yapsın)
      const yakindan = l => { const sirali = l.map(a => [a, (a.x - v.x) ** 2 + (a.z - v.z) ** 2]).sort((p, q) => p[1] - q[1]); return Math.random() < 0.85 ? sec(sirali.slice(0, 3))[0] : sec(l); };
      // %88 bir görev yerine (bu oyunun görevleri iki kat sık seçilir), %12 gezinme
      const gorevYerleri = [...aktifYerler, ...aktifYerler, ...digerGorev], gezinti = Kasaba.ugraklar.filter(a => !a.gorev && bos(a));
      const u = r < 0.75 && gorevYerleri.length ? yakindan(gorevYerleri) : yakindan(gezinti.length ? gezinti : Kasaba.ugraklar.filter(a => !a.gorev));
      v.hedef = u;
      let hx = u.x, hz = u.z;
      if (u.gorev) {   // boş yerlerden birini al (biri tam noktada, diğeri yanında)
        const alinan = dolu.get(u) || new Set();
        v.yerNo = u.yerler.findIndex((_, i) => !alinan.has(i)); if (v.yerNo < 0) v.yerNo = 0;
        hx = u.yerler[v.yerNo].x; hz = u.yerler[v.yerNo].z;
      } else { v.yerNo = -1; const oyna = u.bina ? 0.3 : 0.8; hx += rnd(-oyna, oyna); hz += rnd(-oyna, oyna); }
      v.yol = Kasaba.yol(v.x, v.z, hx, hz, v.y, u.kat, u.bina);
      v.ilerleme = { t: 0, x: v.x, z: v.z };
      return;
    }
    const n = v.yol[0], dx = n.x - v.x, dz = n.z - v.z, d = Math.hypot(dx, dz);
    const sonNokta = v.yol.length === 1;
    // Köşeleri keskin dönmesin: ara noktaya yaklaşınca bir sonrakine yönelir (köşeyi yuvarlar)
    if (d < (sonNokta || n.tam ? 0.3 : 1.4)) {
      v.yol.shift();
      if (!v.yol.length) { const b = v.hedef?.bekle || [1, 4]; v.bekle = rnd(b[0], b[1]); v.bakis = v.hedef?.yon ?? null; v.calisiyor = (!!v.hedef?.gorev && Math.random() < 0.95) || (!!v.hedef?.ufakIs && Math.random() < 0.7); v.calismaAnim = v.hedef?.anim || 'calis'; }
      return;
    }
    // Ara sıra caddede durup etrafa bakar
    const merdivende = v.y > 0.1 && v.y < Kasaba.KAT_Y - 0.1;
    if (!merdivende && !n.tam && Math.random() < dt * 0.025) { v.bekle = rnd(1, 3); v.bakis = v.yaw + rnd(-1.5, 1.5); v.calisiyor = false; return; }
    // Yön yavaş yavaş döner (oyuncunun karakteri gibi); çok ters yöndeyse yavaşlayıp döner
    const hedefYon = Math.atan2(dx, dz);
    v.yaw = donus(v.yaw, hedefYon, dt * DONUS * 1.6, dt * DONUS);
    const fark = Math.abs(acıFark(v.yaw, hedefYon));
    const yavas = fark > 1.4 ? 0.25 : fark > 0.7 ? 0.6 : 1;
    const adim = Math.min(d, YURU * v.hizK * yavas * dt);
    // Varış noktasına çok yakınken doğrudan git (etrafında dönüp durmasın)
    const dogrudan = (sonNokta && d < 1.2) || (n.tam && fark < 0.9);   // merdivende dar yolda doğrudan yürü
    const gx = dogrudan ? dx / d : Math.sin(v.yaw), gz = dogrudan ? dz / d : Math.cos(v.yaw);
    const p = Kasaba.it(v.x + gx * adim, v.z + gz * adim, 0.35, Kasaba.katOf(v.y));
    v.x = p.x; v.z = p.z; v.y = Kasaba.zeminY(v.x, v.z, v.y); v.h = 1;
    // Takıldıysa yeni yol
    v.ilerleme.t += dt;
    if (v.ilerleme.t > 4) {
      if (Math.hypot(v.x - v.ilerleme.x, v.z - v.ilerleme.z) < 1.5) v.yol = null;
      v.ilerleme = { t: 0, x: v.x, z: v.z };
    }
  }
  function acıFark(a, b) { return ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; }
  // k: yumuşaklık, enFazla: bir adımda en çok ne kadar dönebilir (radyan)
  function donus(a, b, k, enFazla = Infinity) { const f = acıFark(a, b) * Math.min(1, k); return a + Math.max(-enFazla, Math.min(enFazla, f)); }

  // ---------- Her 100 ms ----------
  function adim(dt) {
    if (!o || o.asama !== 'oyun') return;
    const simdi = Date.now();
    if (!o.kapiAcildi && simdi >= o.serifCikis) {   // şerif odasının kapısı açılır
      o.kapiAcildi = true; Kasaba.odaKapisi(false);
      cb.herkese({ tip: 'kapi', acik: true });
      if (o.oldurGerek) hedefYay();
    }
    o.varliklar.forEach(v => { if (!v.oyuncuId) npcAdim(v, dt); });
    // İşler (görev / kılık) bitti mi?
    o.oyuncular.forEach(p => {
      if (p.is && p.is.tur === 'ara') {   // aranan kişi uzaklaştı mı?
        const h = o.varliklar.get(p.is.no), sv = o.varliklar.get(p.no);
        if (!h || !sv || h.durum !== 0 || Math.hypot(h.x - sv.x, h.z - sv.z) > ARAMA_MENZIL) { aramaBitti(p, false); return; }   // şerif peşinden yürümeli
      }
      if (!p.is || simdi < p.is.bitis) return;
      const is = p.is;
      if (is.tur === 'ara') { aramaBitti(p, true); return; }
      p.is = null;
      if (is.tur === 'gorev') gorevBitti(p, is.gid, simdi);
      else kilikBitti(p, is.kid, simdi);
    });
    // Gecikmeli bildirimler
    o.bekleyen = o.bekleyen.filter(b => {
      if (simdi < b.zaman) return true;
      if (oyuncu(b.id)) cb.kisiye(b.id, { ...b.mesaj, gecen: (simdi - b.mesaj.olayZamani) / 1000 });
      return false;
    });
    // Ölüleri kaldır, yerine yeni kasabalı getir
    o.varliklar.forEach((v, no) => {
      if (v.durum === 1 && simdi - v.olumZaman > 12000) { o.varliklar.delete(no); if (!v.oyuncuId) o.yeniKasabali.push(simdi + 15000); }
      else if (v.durum === 2) o.varliklar.delete(no);
    });
    o.yeniKasabali = o.yeniKasabali.filter(t => {
      if (simdi < t) return true;
      const no = o.sonrakiNo++;
      o.varliklar.set(no, npcYap(no, kenardanYer()));
      return false;
    });
    // Konum paketi
    // Oyuncuların konumu ev sahibine düzensiz aralıklarla gelir; kasabalılar kadar düzgün yürüsünler diye izlerinden okunur (kurallar hep son gerçek konuma bakar)
    const v = [], ps = performance.now(), pg = Math.min(1000, ps - (o.sonPaylas || ps)); o.sonPaylas = ps;
    o.varliklar.forEach(x => { const q = x.oyuncuId && x.iz && !x.durum && Akis.bak(x.iz, Akis.an(x.saat, ps, pg), DURUS) ? DURUS : x; v.push(x.no, Math.round(q.x * 100), Math.round(q.z * 100), Math.round(q.yaw * 100), q.h, x.tip, x.durum, Math.round((q.y || 0) * 100), x.nisan == null || x.durum ? 0 : Math.round((x.nisan + 3) * 100)); });
    cb.herkese({ tip: 'd', t: Math.round(ps), k: Math.max(0, Math.round((o.bitis - simdi) / 1000)), v });
    if (simdi - o.sonSes > 300) { o.sonSes = simdi; sesTablosu(); }
    // Posta kutularındaki sayı: 10 sn önceye kadar yapılmış görevler
    if (simdi - o.sonPosta > 1000) {
      o.sonPosta = simdi;
      const gorunen = postaKayitlari(), n = Math.max(0, gorunen.length - o.postaOkunan);   // kutuda: henüz bakılmamış haberler
      // Şerifler aranma seviyesini de posta kutusundan (gecikmeli) öğrenir
      const sonKayit = gorunen.reduce((a, k) => (!a || k.t > a.t ? k : a), null), seviye = sonKayit ? sonKayit.seviye : 0;
      if (n !== o.postaSayi || seviye !== o.postaSeviye) {
        const yeni = n > o.postaSayi && o.postaSayi >= 0 ? gorunen.filter(k => k.gorunur > simdi - 1500).map(k => k.gid) : [];
        o.postaSayi = n; o.postaSeviye = seviye;
        // Aranma 5+ iken yeni düşen görevin yeri şeriflere haritada gösterilir
        cb.herkese({ tip: 'posta', n, toplam: gorunen.length, seviye, yerler: seviye >= 5 ? yeni : [] });
      }
    }
    kontrol();
  }
  function kenardanYer() {
    const yerler = Kasaba.ugraklar.filter(u => Math.abs(u.x) > 60 || Math.abs(u.z) > 50);
    const u = sec(yerler.length ? yerler : Kasaba.ugraklar);
    return { x: u.x, z: u.z };
  }

  function gorevBitti(p, gid, simdi) {
    if (o.yapilan.has(gid)) { cb.kisiye(p.id, { tip: 'is', iptal: true, yapilmis: gid }); return; }
    const g = Kasaba.gorevler.find(x => x.id === gid);
    o.yapilan.add(gid); o.gorevSayi++;
    // Ağır suç aranmayı artırır, normal iş azaltır. Aranma yükseldikçe bilgi posta kutusuna daha çabuk düşer.
    o.aranma = Math.max(0, Math.min(6, o.aranma + (g.agir ? 1 : -1)));
    // Şerifler ipucu seviyesini (aranma) 5-10 sn gecikmeyle öğrenir; sıra no ile eski haber yenisini ezmez
    o.ipucuSira = (o.ipucuSira || 0) + 1;
    o.oyuncular.forEach(q => { if (q.rol === 'serif') o.bekleyen.push({ zaman: simdi + rnd(5000, 10000), id: q.id, mesaj: { tip: 'ipucu', seviye: o.aranma, sira: o.ipucuSira, olayZamani: simdi } }); });
    const gecikme = Kasaba.POSTA_GECIKME[o.aranma] * (o.ek.posta ? o.ed.postaOran / 100 : 1);
    o.tamamlanan.push({ gid, t: simdi, gorunur: simdi + gecikme, seviye: o.aranma });
    cb.kisiye(p.id, { tip: 'is', bitti: true });
    const metin = `${g.emoji} ${g.olay}`;
    o.oyuncular.forEach(q => {
      if (q.rol === 'haydut') { cb.kisiye(q.id, { tip: 'bildirim', metin: `✅ ${g.olay}`, gid, sayi: o.gorevSayi, gecen: 0, olayZamani: simdi, kim: p.ad, posta: gecikme / 1000 }); cb.kisiye(q.id, { tip: 'aranma', seviye: o.aranma, agir: g.agir }); }
      else if (q.muhbirAktif) {   // muhbir: bu görevi şerife hemen fısıldar (adı ve yeri)
        q.muhbirAktif = false; cb.kisiye(q.id, { tip: 'muhbir', aktif: false });
        o.bekleyen.push({ zaman: simdi + 1500, id: q.id, mesaj: { tip: 'bildirim', metin: `📡 Muhbir: ${metin}`, gid, olayZamani: simdi, muhbir: true } });
      }
    });
  }
  // Arama bitti: tamam = 3 sn boyunca yanında durdu
  function aramaBitti(p, tamam) {
    const is = p.is; p.is = null;
    const h = o.varliklar.get(is.no), hp = h?.oyuncuId ? oyuncu(h.oyuncuId) : null, simdi = Date.now();
    if (!tamam) {   // aranan kişiden uzak kaldı: hak gitmez
      cb.kisiye(p.id, { tip: 'is', iptal: true, sessiz: true });
      cb.kisiye(p.id, { tip: 'arama', sonuc: 'kacti' });
      if (hp) cb.kisiye(hp.id, { tip: 'araniyor', bitti: true, kacti: true });
      return;
    }
    cb.kisiye(p.id, { tip: 'is', bitti: true, sessiz: true });
    p.arama--;
    cb.kisiye(p.id, { tip: 'aramaHak', kalan: p.arama });
    if (hp && hp.rol === 'haydut' && canlimi(hp)) {   // haydut yakalandı
      hp.durum = 1; hp.is = null; h.durum = 2;
      bilgi(`🔗 ${p.ad} üstünü aradı ve bir haydudu yakaladı: ${hp.ad}`, 'iyi');
      cb.kisiye(hp.id, { tip: 'elendin', neden: 'yakalandi', kim: p.ad });
      cb.kisiye(p.id, { tip: 'arama', sonuc: 'haydut', ad: hp.ad });
      kontrol();
    } else {   // masum çıktı: şerif 5 sn bekler (ateş edemez)
      p.donma = simdi + o.ed.aramaCeza * 1000;
      cb.kisiye(p.id, { tip: 'arama', sonuc: 'masum', sure: o.ed.aramaCeza });
      if (hp) cb.kisiye(hp.id, { tip: 'araniyor', bitti: true });
    }
  }
  function kilikBitti(p, kid, simdi) {
    const v = o.varliklar.get(p.no); if (!v) return;
    let yeni; do { yeni = Math.floor(Math.random() * 10); } while (yeni === v.tip);
    v.tip = yeni; p.kilik--;
    cb.kisiye(p.id, { tip: 'is', bitti: true, kilik: p.kilik, tipNo: yeni });
    const k = Kasaba.kiliklar.find(x => x.id === kid);
    o.oyuncular.forEach(q => {
      if (q.rol !== 'serif') return;
      o.bekleyen.push({ zaman: simdi + rnd(10000, 14000), id: q.id, mesaj: { tip: 'bildirim', metin: '👔 Kasabada biri kılık değiştirdi', gid: 'kilik', olayZamani: simdi } });
    });
  }

  function postaKayitlari() { const simdi = Date.now(); return o.tamamlanan.filter(k => k.gorunur <= simdi); }
  function postaBilgisi() { return postaKayitlari().map(k => k.gid); }

  // Kim kimi ne kadar duyar? (0..1)
  function sesTablosu() {
    const bitti = o.asama !== 'oyun';
    o.oyuncular.forEach(L => {
      const tablo = {}, lv = o.varliklar.get(L.no);
      o.oyuncular.forEach(S => {
        if (S === L) return;
        let s;
        if (bitti) s = 1;
        else if (S.durum !== 0) s = L.durum !== 0 ? 1 : 0;        // ölüler sadece ölüleri duyar
        else if (L.durum !== 0) s = 1;                             // ölü herkesi duyar
        else if (S.rol === L.rol) s = 1;                           // takım arkadaşı her zaman
        else if (S.kanal === 'takim') s = 0;                       // telsizdeyken diğer takım duymaz
        else {
          const sv = o.varliklar.get(S.no);
          const d = sv && lv ? Math.hypot(sv.x - lv.x, sv.z - lv.z) : 99;
          s = Math.max(0, Math.min(1, 1 - (d - SES_YAKIN) / (SES_UZAK - SES_YAKIN)));
        }
        tablo[S.id] = Math.round(s * 100) / 100;
      });
      cb.kisiye(L.id, { tip: 'sesler', v: tablo });
    });
  }

  function kontrol() {
    if (!o || o.asama !== 'oyun') return;
    const canliHaydut = o.oyuncular.filter(p => p.rol === 'haydut' && p.durum === 0).length;
    const canliSerif = o.oyuncular.filter(p => p.rol === 'serif' && p.durum === 0).length;
    if (canliHaydut === 0) return bitir('serif', 'Bütün haydutlar yakalandı!');
    if (o.gorevSayi >= o.ayar.hedef && o.oldurulen >= o.oldurGerek) return bitir('haydut', o.oldurGerek ? `Haydutlar ${o.ayar.hedef} görevi yaptı ve ${o.oldurGerek} kişiyi bıçakladı!` : `Haydutlar ${o.ayar.hedef} görevi tamamladı!`);
    if (canliSerif === 0) return bitir('haydut', 'Bütün şerifler hapse girdi!');
    if (Date.now() >= o.bitis) return bitir('haydut', 'Süre doldu, haydutlar kasabadan kaçtı!');
  }
  function bitir(kazanan, neden) {
    o.asama = 'bitti';
    cb.herkese({ tip: 'bitti', kazanan, neden, gorev: o.gorevSayi, roller: o.oyuncular.map(p => ({ ad: p.ad, rol: p.rol, durum: p.durum, no: p.no })) });
    sesTablosu();
  }

  // Oyuncu ayrıldı: karakteri kasabalı olur, kendisi elenmiş sayılır
  function koptu(id) {
    const p = oyuncu(id); if (!p || !o) return;
    const v = o.varliklar.get(p.no);
    if (v && p.rol === 'serif') o.varliklar.delete(p.no);   // ayrılan şerif kasabadan çıkar (yıldızlı bir kasabalı kalmasın)
    else if (v && v.durum === 0) { v.oyuncuId = null; v.yol = null; v.bekle = 1; v.nisan = null; v.h = 0; }
    if (o.asama === 'oyun' && p.durum === 0) { p.durum = 4; p.is = null; bilgi(`🚪 ${p.ad} oyundan ayrıldı`); if (p.rol === 'serif') serifYay(); kontrol(); }
  }

  return { baslat, girdi, adim, koptu, get aktif() { return !!o && o.asama === 'oyun'; }, durdur() { o = null; } };
})();
if (typeof module !== 'undefined') module.exports = Motor;
