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

/* ================= SÜRÜM 10 — TÜNEL =================
   Uzun kapsayıcının içindeki sabit sahnede fotoğraflar sırayla derinlikten öne gelir.
   Her fotoğrafın kendi zaman dilimi var; dilimler üst üste biner (biri çıkarken sıradaki ortada, sonraki derinlikte).
   Ölçek üstel büyür, kayma ölçekle birlikte artar: derinlikten yaklaşma gibi görünür.
   Her karede yalnız CSS değişkeni yazılır (--tx, --ty, --s, --o); dönüşümü ud.css uygular.
   Tünel kurulamıyorsa (5'ten az fotoğraf, cümle sahneye sığmıyor) bölüme ud-tunel--duz eklenir: düz ızgara kalır.
   Uzun cümlede önce ud-tunel--sik denenir: cümle küçülür ve genişler. */
UD.ekle({
  ADIM: 0.4,      /* bir fotoğraftan sonrakine kaydırma payı (ekran boyu cinsinden), geniş ekran */
  ADIM_DAR: 0.34,  /* telefonda */
  OMUR: 3.6,       /* bir fotoğraf kaç adım boyunca ekranda kalır: aynı anda üç dört fotoğraf */
  ITIS: 0.8,       /* çıkışa doğru ek hızlanma: fotoğraf solmadan önce ekranın kenarından dışarı kayar */
  ON: 0.7,         /* sahnenin üstü ekran boyunun bu oranına gelince ilk fotoğraf yola çıkar */
  KUYRUK: 0.1,     /* son fotoğraf çıktıktan sonra cümlenin tek başına kaldığı pay */
  kur: function () {
    this.liste = Array.prototype.map.call(document.querySelectorAll('.ud-tunel'), function (el) {
      var cumle = el.querySelector('.ud-tunel__cumle');
      /* Cümlenin satır şeritleri içteki <span> üstüne çizilir; şablonda unutulduysa burada sarılır */
      if (cumle && !cumle.children.length && cumle.textContent.trim()) { var ic = document.createElement('span'); ic.textContent = cumle.textContent.replace(/\s+/g, ' ').trim(); cumle.textContent = ''; cumle.appendChild(ic); }
      return {
        el: el, sahne: el.querySelector('.ud-tunel__sahne'), cumle: cumle,
        /* Tünele en çok 8 fotoğraf girer; fazlası tünelde gizlenir (ud.css), düz ızgarada görünür */
        f: Array.prototype.slice.call(el.querySelectorAll('.ud-tunel__fotolar > figure'), 0, 8).map(function (o) { return { el: o, x: 0, y: 0, k: 0, gorunur: false }; }),
        elle: el.classList.contains('ud-tunel--duz'), acik: false
      };
    });
    this.boyut();
  },
  boyut: function () {
    var vh = UD.vh(), m = this;
    this.liste.forEach(function (s) {
      var n = s.f.length;
      s.acik = false;
      s.f.forEach(function (o) { o.gorunur = false; o.el.style.removeProperty('--gv'); });
      if (s.elle || !s.sahne) return;                       /* şablonda düz kurulmuş */
      s.el.classList.remove('ud-tunel--duz'); s.el.classList.remove('ud-tunel--sik');
      if (n < 5) { s.el.classList.add('ud-tunel--duz'); return; }
      var st = getComputedStyle(s.sahne), en = s.sahne.clientWidth, boy = s.sahne.clientHeight - (parseFloat(st.paddingBottom) || 0);
      /* Uzun cümle: önce küçük ve geniş dizilir (ud-tunel--sik); yine de sahnenin ortasında rahat durmuyorsa düz yerleşime dönülür */
      if (s.cumle && s.cumle.offsetHeight > boy * 0.4) {
        s.el.classList.add('ud-tunel--sik');
        if (s.cumle.offsetHeight > boy * 0.56) { s.el.classList.remove('ud-tunel--sik'); s.el.classList.add('ud-tunel--duz'); return; }
      }
      s.s0 = parseFloat(st.getPropertyValue('--tn-kucuk')) || 0.09; s.s1 = parseFloat(st.getPropertyValue('--tn-buyuk')) || 1.62;
      /* Her fotoğraf cümlenin hemen dışında, kendi hedefinin yönünde doğar (k: yolun başlangıç payı): küçük ve soluk hâli cümlenin arkasında kalmaz */
      var yariEn = (s.cumle ? s.cumle.offsetWidth / 2 : 0) + 14, yariBoy = (s.cumle ? s.cumle.offsetHeight / 2 : 0) + 14;
      s.f.forEach(function (o) {
        var c = getComputedStyle(o.el);
        o.x = (parseFloat(c.getPropertyValue('--x')) || 0) * en; o.y = (parseFloat(c.getPropertyValue('--y')) || 0) * boy;
        var a = yariEn + o.el.offsetWidth * s.s0 / 2, b = yariBoy + o.el.offsetHeight * s.s0 / 2;
        o.k = Math.min(0.6, o.x ? a / Math.abs(o.x) : 1, o.y ? b / Math.abs(o.y) : 1);
      });
      s.adim = (UD.genis() ? m.ADIM : m.ADIM_DAR) * vh; s.omur = m.OMUR * s.adim; 
      /* Açılış kısa kalırsa (telefon) tünelin üstü zaten ekrandadır: sayfa en üstteyken hiçbir fotoğraf yola çıkmış olmasın */
      s.on = Math.min(m.ON * vh, Math.max(0, s.el.getBoundingClientRect().top + (window.pageYOffset || 0)));
      s.toplam = (n - 1) * s.adim + s.omur;
      s.el.style.setProperty('--tn-boy', Math.round(vh + s.toplam - s.on + m.KUYRUK * vh) + 'px');
      s.acik = true;
    });
  },
  guncelle: function () {
    var itis = this.ITIS;
    this.liste.forEach(function (s) {
      if (!s.acik) return;
      var yol = s.on - s.el.getBoundingClientRect().top, oran = s.s1 / s.s0, fark = s.s1 - s.s0;
      s.f.forEach(function (o, i) {
        var t = (yol - i * s.adim) / s.omur;
        if (t <= 0 || t >= 1) { if (o.gorunur) { o.gorunur = false; o.el.style.setProperty('--gv', 'hidden'); } return; }
        var olcek = s.s0 * Math.pow(oran, t), u = (olcek - s.s0) / fark;
        var opak = Math.min(1, t / 0.22, (1 - t) / 0.12);
        u = o.k + (1 - o.k) * u * (1 + itis * u * u * u);
        o.el.style.setProperty('--tx', (o.x * u).toFixed(1) + 'px');
        o.el.style.setProperty('--ty', (o.y * u).toFixed(1) + 'px');
        o.el.style.setProperty('--s', olcek.toFixed(4));
        o.el.style.setProperty('--o', opak.toFixed(3));
        if (!o.gorunur) { o.gorunur = true; o.el.style.setProperty('--gv', 'visible'); }
      });
    });
  }
});
