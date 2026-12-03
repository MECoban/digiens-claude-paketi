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

/* ================= SÜRÜM 07 — ÇİFT ŞERİT =================
   .ud-cift bölümünde iki fotoğraf şeridi zıt yönde kayar, ortadaki metin sabit durur.
   Üç hâl var; hangisinin kurulacağına boyut() ölçerek karar verir:
     sabit   : geniş ekran, şerit başına en az 2 fotoğraf, ortadaki metin ekrana sığıyor. Sahne ekran boyunda sabitlenir.
     pencere : telefon, şerit başına en az 2 fotoğraf. Şeritler iki dar pencerenin içinde zıt yönde kayar, sabitleme yok.
     düz     : geri kalan her durum. Hiçbir sınıf verilmez; metin üstte, fotoğraflar iki sütunlu ızgara.
   Her karede yalnız CSS değişkeni yazılır (--y, --p); adım sınıfı yalnız adım değişince değişir. */
UD.ekle({
  kur: function () {
    this.liste = Array.prototype.map.call(document.querySelectorAll('.ud-cift'), function (el) {
      var ray = el.querySelectorAll('.ud-cift__ray');
      return { el: el, sahne: el.querySelector('.ud-cift__sahne'), orta: el.querySelector('.ud-cift__orta'), adimlar: Array.prototype.slice.call(el.querySelectorAll('.ud-cift__adim')), sol: ray[0], sag: ray[1], mod: '', yolSol: 0, yolSag: 0, acik: -1, ySol: '', ySag: '' };
    });
    this.boyut();
  },
  boyut: function () {
    this.liste.forEach(function (s) {
      var el = s.el, vh = UD.vh();
      /* Şeridin boyu aşağı yuvarlanır: yarım pikselden doğan ince boşluk kalmaz */
      var boy = function (ray) { return Math.floor(ray.getBoundingClientRect().height); };
      var duz = function () {
        s.mod = ''; s.acik = -1; s.ySol = s.ySag = '';
        el.classList.remove('ud-cift--sabit', 'ud-cift--pencere');
        el.style.removeProperty('--cift-boy'); el.style.removeProperty('--cift-en'); el.style.removeProperty('--cift-pencere');
        if (s.sahne) s.sahne.style.removeProperty('--p');
        if (s.sol) s.sol.style.removeProperty('--y');
        if (s.sag) s.sag.style.removeProperty('--y');
        s.adimlar.forEach(function (a) { a.classList.remove('ud-cift__adim--acik'); });
      };
      duz();
      if (!s.sahne || !s.orta || !s.sol || !s.sag || s.sol.children.length < 2 || s.sag.children.length < 2) return;

      if (UD.genis()) {
        el.classList.add('ud-cift--sabit');
        /* Az fotoğraf ya da uzun ekran: şerit ekrandan kısa kalmasın diye sütunlar genişler (ortadaki metne en az 340 px kalır) */
        var kisa = Math.min(s.sol.offsetHeight, s.sag.offsetHeight), en = s.sol.offsetWidth;
        if (kisa < vh * 1.3 && kisa > 0) {
          var yeni = Math.min(en * vh * 1.3 / kisa, en + (s.orta.offsetWidth - 340) / 2);
          if (yeni > en + 1) el.style.setProperty('--cift-en', Math.floor(yeni) + 'px');
        }
        s.yolSol = boy(s.sol) - vh; s.yolSag = boy(s.sag) - vh;
        /* Şerit ekrandan uzun değilse boşluk görünür; metin sığmıyorsa üst üste biner: ikisinde de düz yerleşime dön */
        if (s.yolSol < 80 || s.yolSag < 80 || !UD.sigiyorMu(s.orta, 190)) { duz(); return; }
        var kaydirma = Math.max(Math.max(s.yolSol, s.yolSag) * 1.5, s.adimlar.length * vh * 0.55, vh * 1.2);
        el.style.setProperty('--cift-boy', Math.round(vh + kaydirma) + 'px');
        s.mod = 'sabit';
      } else {
        el.classList.add('ud-cift--pencere');
        /* Pencere boyu: ekranın 0,6'sı. Şerit çok uzunsa (tablet) pencere büyür ki şerit kaydırmadan hızlı akmasın; şerit kısaysa küçülür ki yol kalsın. */
        var uzunRay = Math.max(boy(s.sol), boy(s.sag)), kisaRay = Math.min(boy(s.sol), boy(s.sag));
        var pencere = Math.round(Math.min(Math.min(Math.max(vh * 0.6, (uzunRay - vh * 0.4) / 1.4), vh * 0.8), kisaRay * 0.72));
        el.style.setProperty('--cift-pencere', pencere + 'px');
        s.yolSol = boy(s.sol) - pencere; s.yolSag = boy(s.sag) - pencere;
        if (s.yolSol < 40 || s.yolSag < 40) { duz(); return; }
        s.mod = 'pencere';
      }
    });
  },
  guncelle: function (y, vh) {
    this.liste.forEach(function (s) {
      if (!s.mod) return;
      var q;
      if (s.mod === 'sabit') {
        var r = s.el.getBoundingClientRect();
        if (r.top > vh * 1.5 || r.bottom < -vh * 0.5) return;
        /* t: bölümün üstü ekranın altına değdiğinden beri geçen yol. Şeritler yaklaşırken ve çıkarken de hafifçe kayar. */
        var t = vh - r.top, uzun = Math.max(1, r.height - vh), p = UD.sinirla((t - vh) / uzun);
        q = 0.1 * UD.sinirla(t / vh) + 0.8 * p + 0.1 * UD.sinirla((t - vh - uzun) / vh);
        var n = s.adimlar.length, i = Math.min(n - 1, Math.floor(p * n));
        if (i !== s.acik) {
          if (s.adimlar[s.acik]) s.adimlar[s.acik].classList.remove('ud-cift__adim--acik');
          if (s.adimlar[i]) s.adimlar[i].classList.add('ud-cift__adim--acik');
          s.acik = i;
        }
        s.sahne.style.setProperty('--p', p.toFixed(4));
      } else {
        q = UD.gecis(s.sol.parentNode);
      }
      /* Sol şerit baştan sona yukarı, sağ şerit sondan başa aşağı: ikisi de kendi boyu kadar yol alır, boşluk görünmez */
      var a = (-q * s.yolSol).toFixed(1) + 'px', b = (-(1 - q) * s.yolSag).toFixed(1) + 'px';
      if (a !== s.ySol) { s.sol.style.setProperty('--y', a); s.ySol = a; }
      if (b !== s.ySag) { s.sag.style.setProperty('--y', b); s.ySag = b; }
    });
  }
});
