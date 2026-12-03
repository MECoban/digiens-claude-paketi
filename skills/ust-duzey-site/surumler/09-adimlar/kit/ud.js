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

/* ================= SÜRÜM 09 — ADIMLAR =================
   Bölüm (.ud-adimlar) uzar, içindeki sahne ekrana sabitlenir. Bu dosya üç şey yapar:
   1. Sayacı (rakam şeridi + toplam), ilerleme çizgisini ve düz dizilişteki numaraları bir kez üretir.
   2. Sahnenin sabitlenip sabitlenmeyeceğine karar verir: telefon, kısa ekran ya da (rakam küçültüldüğü hâlde) sahneye sığmayan metin varsa adımlar düz dizilir.
   3. Kaydırmaya göre etkin adımı bulur. Sınıflar yalnız adım değişince yazılır (geçişi CSS yumuşatır);
      her karede yalnız adım içi ilerleme (--ad-k) yazılır. Bütün durum tek sayıdan (etkin adım) türer: geri kaydırma ve atlama tutarlı kalır. */
UD.ekle({
  ADIM: 1,      /* adım başına kaydırma yolu (ekran boyu) */
  ILK: 0.6,     /* ilk adımın sabit kaldığı yol: sahne ekrana girerken zaten görülmüştür */
  SON: 0.9,     /* son adımın sabit kaldığı yol */
  kur: function () {
    var yap = function (etiket, sinif, metin) { var e = document.createElement(etiket); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; };
    this.liste = [];
    Array.prototype.forEach.call(document.querySelectorAll('.ud-adimlar'), function (el) {
      var sahne = el.querySelector('.ud-adimlar__sahne'), ol = el.querySelector('.ud-adimlar__liste');
      if (!sahne || !ol) return;
      var ogeler = Array.prototype.filter.call(ol.children, function (c) { return c.classList.contains('ud-adim'); }), n = ogeler.length;
      if (!n) return;
      var sayac = yap('div', 'ud-sayac'), pencere = yap('div', 'ud-sayac__pencere'), serit = yap('div', 'ud-sayac__serit'), ray = yap('div', 'ud-ray'), fotoVar = false;
      sayac.setAttribute('aria-hidden', 'true'); ray.setAttribute('aria-hidden', 'true');
      var adimlar = ogeler.map(function (li, i) {
        var gorsel = li.querySelector('.ud-adim__gorsel'), foto = !!(gorsel && gorsel.querySelector('img'));
        if (foto) fotoVar = true; else li.classList.add('ud-adim--bos');
        /* Düz dizilişteki numara: rakam + toplam. CSS sayacının yerini alır. */
        var no = yap('div', 'ud-adim__no'), rakam = yap('span', 'ud-adim__rakam'); no.setAttribute('aria-hidden', 'true');
        rakam.appendChild(yap('span', '', i + 1)); no.appendChild(rakam); no.appendChild(yap('span', 'ud-adim__kac', '/ ' + n));
        li.insertBefore(no, li.firstChild);
        serit.appendChild(yap('span', '', i + 1));
        var dilim = ray.appendChild(yap('span'));
        return { el: li, yazi: li.querySelector('.ud-adim__yazi'), dilim: dilim, k: '', gor: false };
      });
      pencere.appendChild(serit); sayac.appendChild(pencere); sayac.appendChild(yap('span', 'ud-sayac__toplam', '/ ' + n));
      sahne.appendChild(sayac); sahne.appendChild(ray);
      if (!fotoVar) el.classList.add('ud-adimlar--yazi');
      el.classList.add('ud-adimlar--hazir');
      this.liste.push({ el: el, sahne: sahne, sayac: sayac, adimlar: adimlar, n: n, sabit: false, esik: [], etkin: -2, basla: -1, hepsiGor: false });
    }, this);
    this.boyut();
  },
  boyut: function () {
    var vh = UD.vh(), ADIM = this.ADIM, ILK = this.ILK, SON = this.SON;
    (this.liste || []).forEach(function (s) {
      var n = s.n, sinif = s.el.classList, i;
      sinif.remove('ud-adimlar--sabit'); sinif.remove('ud-adimlar--sikisik'); sinif.add('ud-adimlar--akis');
      s.sabit = false; s.etkin = -2; s.basla = -1;
      s.adimlar.forEach(function (a) { a.k = ''; a.el.classList.remove('ud-adim--etkin'); a.el.classList.remove('ud-adim--gecti'); a.el.classList.remove('ud-adim--acik'); });
      if (!UD.genis() || n < 2 || n > 6 || vh < 540) return;      /* telefon, tek adım, çok adım, çok kısa ekran: düz diziliş */
      sinif.add('ud-adimlar--sabit'); sinif.remove('ud-adimlar--akis');
      /* Sığma: her adımın yazısı kendi alanına, sayaç da sütununa sığmalı.
         Sığmıyorsa önce rakam biraz küçülür (ud-adimlar--sikisik); yine sığmıyorsa düz dizilişe dönülür. */
      var olc = function () {
        if (!s.adimlar.every(function (a) { return !a.yazi || a.yazi.scrollHeight <= a.yazi.clientHeight + 1; })) return false;
        var sr = s.sayac.getBoundingClientRect(), kr = s.sahne.getBoundingClientRect();
        return sr.right <= kr.right + 1 && sr.top >= kr.top + 60;
      };
      var sigar = olc();
      if (!sigar) { sinif.add('ud-adimlar--sikisik'); sigar = olc(); }
      if (!sigar) { sinif.remove('ud-adimlar--sabit'); sinif.remove('ud-adimlar--sikisik'); sinif.add('ud-adimlar--akis'); return; }
      /* Adım eşikleri (piksel): i. adım, sahne sabitlendikten sonra esik[i] kadar kaydırılınca etkin olur */
      s.esik = [0];
      for (i = 1; i < n; i++) s.esik.push(Math.round((ILK + (i - 1) * ADIM) * vh));
      s.esik.push(Math.round((ILK + (n - 2) * ADIM + SON) * vh));
      s.el.style.setProperty('--ad-boy', (vh + s.esik[n]) + 'px');
      s.sabit = true;
    });
  },
  guncelle: function (y, vh) {
    (this.liste || []).forEach(function (s) {
      var n = s.n, i, a;
      if (!s.sabit) {
        /* Düz diziliş: adım ekrana girince bir kez işaretlenir (rakam döner, fotoğraf açılır) */
        if (s.hepsiGor) return;
        var kalan = 0;
        for (i = 0; i < n; i++) { a = s.adimlar[i]; if (a.gor) continue; if (a.el.getBoundingClientRect().top < vh * 0.86) { a.gor = true; a.el.classList.add('ud-adim--gor'); } else kalan++; }
        if (!kalan) s.hepsiGor = true;
        return;
      }
      var ust = s.el.getBoundingClientRect().top, px = -ust, etkin = 0;
      for (i = 1; i < n; i++) if (px >= s.esik[i]) etkin = i;
      /* Sahne ekrana girerken: önce ilk fotoğraf açılır (alan boş kalmasın), sayaç ekranda görünecek kadar yükselince rakam döner */
      var basla = ust < vh * 0.8 ? (ust < vh * 0.42 ? 2 : 1) : 0;
      if (etkin !== s.etkin || basla !== s.basla) {
        s.etkin = etkin; s.basla = basla;
        for (i = 0; i < n; i++) {
          a = s.adimlar[i].el.classList;
          a.toggle('ud-adim--etkin', i === etkin); a.toggle('ud-adim--gecti', i < etkin); a.toggle('ud-adim--acik', i <= etkin && (i > 0 || basla > 0));
        }
        s.sahne.style.setProperty('--ad-e', basla === 2 ? etkin : -1);
      }
      for (i = 0; i < n; i++) {
        a = s.adimlar[i];
        var k = UD.sinirla((px - s.esik[i]) / (s.esik[i + 1] - s.esik[i])).toFixed(3);
        if (k !== a.k) { a.k = k; a.el.style.setProperty('--ad-k', k); a.dilim.style.setProperty('--ad-k', k); }
      }
    });
  }
});
