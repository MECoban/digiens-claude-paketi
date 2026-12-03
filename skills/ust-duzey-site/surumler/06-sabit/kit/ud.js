/* ÇEKİRDEK — her sürümde aynen bulunur. Sürüm kendi kodunu bu dosyanın EN ALTINA, UD.ekle({...}) ile ekler.
   Çekirdek şunları yapar:
   - Hareket kapısı: "hareketi azalt" açıksa ya da kurulumda hata olursa hareket tümüyle kapanır, sayfa düz kalır.
   - Ekran yüksekliğini bir kez ölçer (--ud-vh): telefonda adres çubuğu açılıp kapanınca sahneler zıplamaz.
   - Yumuşak kaydırma (Lenis yüklendiyse).
   - [data-ud-sahne] öğelerine kaydırma ilerlemesini --p (0..1) olarak yazar.
   - [data-ud="satir"|"belir"|"perde"] görünce çalışır.
   - Üst çubuk: aşağı kaydırırken gizlenir, yukarı kaydırırken gelir; altında [data-ud-koyu] bir öğe varsa saydam kalır. */
(function () {
  'use strict';
  var kok = document.documentElement;
  var bos = function () {};
  var UD = window.UD = { acik: false, ekle: bos, sinirla: function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; } };
  if (!kok.classList.contains('ud-js')) { window.__udHazir = true; return; }
  UD.acik = true;

  var ekranBoyu = window.innerHeight, ekranEni = window.innerWidth;
  kok.style.setProperty('--ud-vh', ekranBoyu + 'px');
  UD.vh = function () { return ekranBoyu; };
  UD.genis = function () { return window.innerWidth > 860; };

  /* Sabitlenen uzun bir kapsayıcının ilerlemesi: üstü ekranın üstüne değince 0, altı ekranın altına değince 1 */
  UD.ilerleme = function (el) { var r = el.getBoundingClientRect(); return UD.sinirla(-r.top / Math.max(1, r.height - ekranBoyu)); };
  /* Ekrandan geçen bir bölümün ilerlemesi: alttan girerken 0, üstten çıkarken 1 */
  UD.gecis = function (el) { var r = el.getBoundingClientRect(); return UD.sinirla((ekranBoyu - r.top) / (ekranBoyu + r.height)); };
  /* Sabit sahneye içerik sığıyor mu? Sığmıyorsa sürüm o sahneyi düz yerleşime çevirmelidir (uzun metin, küçük ekran). */
  UD.sigiyorMu = function (icerik, pay) { return icerik.scrollHeight <= ekranBoyu - (pay || 0) - (!UD.genis() && document.querySelector('.ud-cubuk') ? 60 : 0); };

  var moduller = [];
  UD.ekle = function (m) { moduller.push(m); };

  /* Hareketi tümüyle kapat: kurulumda ya da sonradan (kaydırma, yeniden boyutlanma, yazı tipi gelince) hata olursa sayfa düz ve okunur hâle döner.
     Sürüm, satır içi stil yazdıysa (yükseklik, kaydırma) bunları kendi kapat() işlevinde geri alır. */
  var kapandi = false;
  function kapat() {
    if (kapandi) return; kapandi = true;
    kok.classList.remove('ud-js'); kok.classList.remove('ud-hazir');
    try { if (lenis && lenis.destroy) lenis.destroy(); } catch (e) {}
    moduller.forEach(function (m) { try { if (m.kapat) m.kapat(); } catch (e) {} });
    /* Satırlara bölünmüş başlıkları düz metne geri çevir: bölünmüş hâli stilsiz kalınca kelimeler bitişir */
    try { document.querySelectorAll('[data-ud="satir"].ud-bolundu').forEach(function (el) { var m = el.getAttribute('aria-label'); if (m) el.textContent = m; el.classList.remove('ud-bolundu'); }); } catch (e) {}
  }
  UD.kapat = kapat;
  function korumali(f) { return function () { if (kapandi) return; try { return f.apply(this, arguments); } catch (e) { kapat(); } }; }

  var lenis = null;
  if (window.Lenis) { try { lenis = new window.Lenis({ autoRaf: true, anchors: true, lerp: 0.09 }); } catch (e) { lenis = null; } }
  UD.lenis = lenis;

  /* Başlığı satırlara böl (ekran okuyucu için metin aria-label'da kalır) */
  function satirlaraBol(el) {
    if (el.classList.contains('ud-bolundu')) return;
    /* İçinde başka öğe olan başlık bölünmez: bölmek o öğeyi siler (bağlantı, betiğin aradığı id). Onun yerine bütün hâlde belirir. */
    if (el.children.length) { el.setAttribute('data-ud', 'belir'); return; }
    var metin = el.textContent.replace(/\s+/g, ' ').trim(); if (!metin) return;
    el.setAttribute('aria-label', metin);
    var kelimeler = metin.split(' ');
    el.textContent = '';
    var olcu = kelimeler.map(function (k) { var s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = k; el.appendChild(s); el.appendChild(document.createTextNode(' ')); return s; });
    var satirlar = [], son = null;
    olcu.forEach(function (s, i) { var ust = s.offsetTop; if (son === null || Math.abs(ust - son) > 4) { satirlar.push([]); son = ust; } satirlar[satirlar.length - 1].push(kelimeler[i]); });
    el.textContent = '';
    satirlar.forEach(function (satir, i) { var dis = document.createElement('span'); dis.className = 'ud-s'; dis.setAttribute('aria-hidden', 'true'); var ic = document.createElement('span'); ic.style.setProperty('--i', i); ic.textContent = satir.join(' '); dis.appendChild(ic); el.appendChild(dis); });
    el.classList.add('ud-bolundu');
  }
  UD.satirlaraBol = satirlaraBol;

  var gozcu = null, sahneler = [], koyular = [], ust = null, sonY = 0, isaret = 0, bekliyor = false;

  function guncelle() {
    var y = window.scrollY || window.pageYOffset, vh = ekranBoyu;
    sahneler.forEach(function (el) { var r = el.getBoundingClientRect(); el.style.setProperty('--p', (r.height > vh * 1.3 ? UD.ilerleme(el) : UD.gecis(el)).toFixed(4)); });
    moduller.forEach(function (m) { if (m.guncelle) m.guncelle(y, vh); });
    if (ust) {
      var koyu = false;
      koyular.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top <= 40 && r.bottom >= 40 && el.getAttribute('data-ud-koyu') !== 'hayir') koyu = true; });
      ust.classList.toggle('ud-ust--zemin', !koyu);
      ust.classList.toggle('ud-ust--koyuda', koyu);
      ust.classList.toggle('ud-ust--koyuzemin', koyu && y > vh * 0.6);
      /* Yön, kare başına farkla değil biriken yolla ölçülür: çok yavaş kaydırmada da çubuk gizlenir */
      if (y < vh * 0.5) { ust.classList.remove('ud-ust--gizli'); isaret = y; }
      else if (y > isaret + 14) { ust.classList.add('ud-ust--gizli'); isaret = y; }
      else if (y < isaret - 14) { ust.classList.remove('ud-ust--gizli'); isaret = y; }
    }
    sonY = y;
  }
  function iste() {
    if (bekliyor || kapandi) return;
    bekliyor = true;
    try { requestAnimationFrame(korumali(function () { bekliyor = false; guncelle(); })); } catch (e) { bekliyor = false; }
  }
  UD.iste = iste;

  function baslat() {
    gozcu = new IntersectionObserver(function (kayitlar) { kayitlar.forEach(function (k) { if (k.isIntersecting) { k.target.classList.add('ud-gor'); gozcu.unobserve(k.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    document.querySelectorAll('[data-ud="satir"]').forEach(function (el) { satirlaraBol(el); if (el.hasAttribute('data-ud-acilis')) return; gozcu.observe(el); });
    document.querySelectorAll('[data-ud="belir"], [data-ud="perde"]').forEach(function (el) { gozcu.observe(el); });
    document.querySelectorAll('[data-ud-sira]').forEach(function (kap) { Array.prototype.forEach.call(kap.children, function (c, i) { c.style.setProperty('--i', i); }); });
    ust = document.querySelector('.ud-ust');
    moduller.forEach(function (m) { if (m.kur) m.kur(); });
    sahneler = Array.prototype.slice.call(document.querySelectorAll('[data-ud-sahne]'));
    koyular = Array.prototype.slice.call(document.querySelectorAll('[data-ud-koyu]'));
    guncelle();
    if (lenis) lenis.on('scroll', iste);
    window.addEventListener('scroll', iste, { passive: true });
    window.addEventListener('resize', korumali(function () {
      /* Telefonda yalnız genişlik değişince yeniden ölç (adres çubuğu boyu oynatır); geniş ekranda boy değişimi de sayılır */
      if (window.innerWidth !== ekranEni || (window.innerWidth > 860 && window.innerHeight !== ekranBoyu)) { ekranEni = window.innerWidth; ekranBoyu = window.innerHeight; kok.style.setProperty('--ud-vh', ekranBoyu + 'px'); }
      moduller.forEach(function (m) { if (m.boyut) m.boyut(); }); iste();
    }));
    var ac = function () { kok.classList.add('ud-hazir'); document.querySelectorAll('[data-ud-acilis]').forEach(function (el) { el.classList.add('ud-gor'); }); };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(korumali(function () {
        /* Yazı tipi gelince satırları yeniden ölç, sürümlere de haber ver */
        document.querySelectorAll('[data-ud="satir"]').forEach(function (el) { var m = el.getAttribute('aria-label'); if (!m || el.classList.contains('ud-gor')) return; el.classList.remove('ud-bolundu'); el.textContent = m; satirlaraBol(el); });
        moduller.forEach(function (m) { if (m.boyut) m.boyut(); }); iste(); requestAnimationFrame(ac);
      }));
      setTimeout(ac, 1800);
    } else ac();
  }

  /* Kurulum yarıda kalırsa hareket tümüyle kapanır; sayfa düz ve okunur hâliyle kalır */
  function guvenliBaslat() {
    try { baslat(); window.__udHazir = true; }
    catch (e) { kapat(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', guvenliBaslat);
  else setTimeout(guvenliBaslat, 0);
})();

/* ================= SÜRÜMÜN KENDİ KODU BU SATIRIN ALTINA =================
   Örnek:
   UD.ekle({
     kur: function () { ...öğeleri bul, bir kez hazırla... },
     guncelle: function (y, vh) { ...her karede: yalnız transform, opacity ve CSS değişkeni yaz... },
     boyut: function () { ...genişlik değişince ya da yazı tipi gelince yeniden ölç... }
   });
   UD.acik false ise (hareket kapalı) UD.ekle hiçbir şey yapmaz; ayrıca kontrol gerekmez. */

/* ================= SÜRÜM 06 — SABİT =================
   Sol sütun (.ud-sol) sabit durur, sağ sütun akar. Bu dosya üç şey yapar:
   1. Sol sütuna içerik sığıyor mu diye ölçer. Sığmıyorsa önce fotoğraf çerçevesinden, sonra sabitlemeden vazgeçer.
   2. Yön bağlantılarından, o an ekranda olan bölümünkini işaretler; işaret çizgisini ona kaydırır.
   3. Okuma çizgisinden (ekranın ortasının biraz üstü) geçen satırı (.ud-sira) etkin yapar; fotoğrafını sol alttaki çerçevede gösterir.
   Sınıflar yalnız durum değişince yazılır; kare başına yalnız konum okunur. */
UD.ekle({
  CIZGI: 0.38,   /* okuma çizgisi: ekran boyunun bu oranı. surum.css içindeki scroll-margin-top aynı sayıyı kullanır. */
  kur: function () {
    var kap = document.querySelector('.ud-iki'), sol = kap && kap.querySelector('.ud-sol');
    if (!sol) return;
    this.kap = kap; this.sol = sol;
    var yon = this.yon = kap.querySelector('.ud-yon'), baglar = this.baglar = [];
    if (yon) {
      Array.prototype.forEach.call(yon.querySelectorAll('a[href^="#"]'), function (a) {
        var hedef = document.getElementById(a.getAttribute('href').slice(1));
        if (hedef) baglar.push({ a: a, hedef: hedef, ust: 0 });
      });
      var isaret = document.createElement('span'); isaret.className = 'ud-yon__isaret'; isaret.setAttribute('aria-hidden', 'true'); yon.appendChild(isaret);
    }
    /* Fotoğraf taşıyabilen öğeler, sayfadaki sırasıyla: açılış ve satırlar. Fotoğrafların kopyası çerçeveye girer. */
    var ogeler = this.ogeler = [], gorseller = this.gorseller = [], cerceve = null;
    Array.prototype.forEach.call(kap.querySelectorAll('.ud-acilis, .ud-sira'), function (el) {
      var asil = el.querySelector('figure img'), g = -1;
      if (asil && asil.getAttribute('src')) {
        if (!cerceve) { cerceve = document.createElement('div'); cerceve.className = 'ud-cerceve'; cerceve.setAttribute('aria-hidden', 'true'); }
        var kopya = document.createElement('img'); kopya.alt = ''; kopya.decoding = 'async';
        kopya.setAttribute('data-src', asil.getAttribute('src'));
        cerceve.appendChild(kopya); g = gorseller.push(kopya) - 1;
      }
      ogeler.push({ el: el, sira: el.classList.contains('ud-sira'), g: g });
    });
    if (cerceve) sol.appendChild(cerceve);
    this.etkinBag = -1; this.etkinSira = null; this.etkinGorsel = -1; this.sabit = false; this.cerceveAcik = false;
    this.boyut();
  },
  /* Çerçevedeki kopya, sırası gelince yüklenir */
  yukle: function (i) { var k = this.gorseller[i]; if (k && !k.getAttribute('src')) k.src = k.getAttribute('data-src'); },
  birak: function () {
    if (this.etkinBag >= 0) this.baglar[this.etkinBag].a.classList.remove('ud-etkin');
    if (this.etkinSira) this.etkinSira.classList.remove('ud-etkin');
    if (this.yon) this.yon.classList.remove('ud-yon--var');
    this.etkinBag = -1; this.etkinSira = null;
  },
  boyut: function () {
    var kap = this.kap; if (!kap) return;
    var sol = this.sol, s = kap.classList, sabit = false, cerceve = false;
    /* Çekirdek ekran boyunu yalnız genişlik değişince yeniler; pencere yalnız kısaltıldıysa gerçek boyla da karşılaştır */
    var sigar = function () { return sol.scrollHeight <= Math.min(sol.clientHeight, window.innerHeight) + 1; };
    s.remove('ud-iki--sabit'); s.remove('ud-iki--cerceve'); s.remove('ud-iki--duz');
    if (UD.genis()) {
      s.add('ud-iki--sabit'); sabit = true;
      if (this.gorseller.length) { s.add('ud-iki--cerceve'); cerceve = true; if (!sigar()) { s.remove('ud-iki--cerceve'); cerceve = false; } }   /* çerçeve sığmıyor: fotoğraflar satırlarda kalır */
      if (!sigar()) { s.remove('ud-iki--sabit'); s.add('ud-iki--duz'); sabit = false; }                                                         /* kimlik de sığmıyor: sol sütun sabitlenmez */
    }
    this.sabit = sabit; this.cerceveAcik = cerceve;
    if (!sabit) this.birak();
    this.baglar.forEach(function (b) { b.ust = b.a.offsetTop; });
    if (this.etkinBag >= 0) this.yon.style.setProperty('--ud-yon-y', this.baglar[this.etkinBag].ust + 'px');
  },
  guncelle: function (y, vh) {
    if (!this.kap || !this.sabit) return;
    var i, r, o, ust, cizgi = vh * this.CIZGI, b = -1, enYakin = -Infinity, enAlt = -Infinity, sonBag = -1, sira = null, g = -1;
    /* Etkin bölüm: üstü okuma çizgisini geçmiş bölümlerden en alttaki */
    for (i = 0; i < this.baglar.length; i++) {
      ust = this.baglar[i].hedef.getBoundingClientRect().top;
      if (ust <= cizgi && ust > enYakin) { enYakin = ust; b = i; }
      if (ust > enAlt) { enAlt = ust; sonBag = i; }
    }
    if (sonBag >= 0 && y + window.innerHeight >= document.documentElement.scrollHeight - 2) b = sonBag;   /* sayfanın dibinde son bölüm */
    /* Etkin satır: okuma çizgisinin üstünde durduğu satır. Çerçevedeki fotoğraf: çizgiyi geçmiş son fotoğraflı öğeninki; hiç boş kalmaz. */
    for (i = 0; i < this.ogeler.length; i++) {
      o = this.ogeler[i]; r = o.el.getBoundingClientRect();
      if (r.top > cizgi) break;
      if (o.g >= 0) g = o.g;
      if (o.sira && r.bottom > cizgi) sira = o.el;
    }
    if (g < 0 && this.gorseller.length) g = 0;

    if (b !== this.etkinBag) {
      if (this.etkinBag >= 0) this.baglar[this.etkinBag].a.classList.remove('ud-etkin');
      if (b >= 0) { this.baglar[b].a.classList.add('ud-etkin'); this.yon.style.setProperty('--ud-yon-y', this.baglar[b].ust + 'px'); }
      this.yon.classList.toggle('ud-yon--var', b >= 0);
      this.etkinBag = b;
    }
    if (sira !== this.etkinSira) {
      if (this.etkinSira) this.etkinSira.classList.remove('ud-etkin');
      if (sira) sira.classList.add('ud-etkin');
      this.etkinSira = sira;
    }
    if (this.cerceveAcik && g !== this.etkinGorsel) {
      if (this.etkinGorsel >= 0) this.gorseller[this.etkinGorsel].classList.remove('ud-etkin');
      this.yukle(g); this.yukle(g + 1); this.yukle(g - 1);
      this.gorseller[g].classList.add('ud-etkin');
      this.etkinGorsel = g;
    }
  }
});
