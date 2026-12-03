/* Üst Düzey Site kiti — hareket dosyası.
   Bu dosya düzenlenmez. Sayfadaki işaretlere (sınıf ve data-ud özellikleri) bakarak çalışır:
   - [data-ud-sahne]      : kaydırma ilerlemesini --p olarak alır (0 ile 1 arası)
   - .ud-buyu             : küçük görsel tam ekrana büyür, sonra paneller sırayla gelir
   - .ud-ikili            : sabit görsel, yanında değişen metin
   - [data-ud="satir"]    : başlık satır satır açılır
   - [data-ud="belir"]    : görünce belirir
   - [data-ud="perde"]    : görsel perde gibi açılır
   "Hareketi azalt" açıksa hiçbir şey yapmaz; sayfa düz hâliyle kalır. */
(function () {
  'use strict';
  var kok = document.documentElement;
  if (!kok.classList.contains('ud-js')) { window.__udHazir = true; return; }

  var sinirla = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  /* Ekran yüksekliği bir kez ölçülür; telefonda adres çubuğu açılıp kapanınca sahneler zıplamaz */
  var ekranBoyu = window.innerHeight, ekranEni = window.innerWidth;
  kok.style.setProperty('--ud-vh', ekranBoyu + 'px');
  var genis = function () { return window.innerWidth > 860; };

  /* Yumuşak kaydırma: Lenis yüklendiyse kullan, yüklenmediyse tarayıcının kendi kaydırması */
  var lenis = null;
  if (window.Lenis) {
    try { lenis = new window.Lenis({ autoRaf: true, anchors: true, lerp: 0.09 }); } catch (e) { lenis = null; }
  }

  /* Başlığı satırlara böl */
  function satirlaraBol(el) {
    if (el.classList.contains('ud-bolundu')) return;
    /* İçinde eğik yazı dışında öğe olan başlık bölünmez: bölmek o öğeyi siler (bağlantı, betiğin aradığı id). Onun yerine bütün hâlde belirir. */
    if (el.querySelector('*:not(em):not(i)')) { el.setAttribute('data-ud', 'belir'); return; }
    var metin = el.textContent.replace(/\s+/g, ' ').trim();
    if (!metin) return;
    el.setAttribute('aria-label', metin);
    var kelimeler = [];
    var yuru = function (dugum, egik) {
      dugum.childNodes.forEach(function (c) {
        if (c.nodeType === 3) {
          c.textContent.split(/\s+/).forEach(function (k) { if (k) kelimeler.push({ k: k, egik: egik }); });
        } else if (c.nodeType === 1) {
          yuru(c, egik || c.tagName === 'EM' || c.tagName === 'I');
        }
      });
    };
    yuru(el, false);
    el.textContent = '';
    var olcu = kelimeler.map(function (w) {
      var s = document.createElement('span');
      s.style.display = 'inline-block';
      s.textContent = w.k;
      if (w.egik) s.style.fontStyle = 'italic';
      el.appendChild(s); el.appendChild(document.createTextNode(' '));
      return s;
    });
    var satirlar = [], son = null;
    olcu.forEach(function (s, i) {
      var ust = s.offsetTop;
      if (son === null || Math.abs(ust - son) > 4) { satirlar.push([]); son = ust; }
      satirlar[satirlar.length - 1].push(kelimeler[i]);
    });
    el.textContent = '';
    satirlar.forEach(function (satir, i) {
      var dis = document.createElement('span'); dis.className = 'ud-s'; dis.setAttribute('aria-hidden', 'true');
      var ic = document.createElement('span'); ic.style.setProperty('--i', i);
      satir.forEach(function (w, j) {
        if (j) ic.appendChild(document.createTextNode(' '));
        if (w.egik) { var e = document.createElement('em'); e.textContent = w.k; ic.appendChild(e); }
        else ic.appendChild(document.createTextNode(w.k));
      });
      dis.appendChild(ic); el.appendChild(dis);
    });
    el.classList.add('ud-bolundu');
  }

  /* Görünce çalışanlar */
  var gozcu = null;
  function gozcuKur() {
    gozcu = new IntersectionObserver(function (kayitlar) {
      kayitlar.forEach(function (k) {
        if (k.isIntersecting) { k.target.classList.add('ud-gor'); gozcu.unobserve(k.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  }

  function hazirla() {
    gozcuKur();
    document.querySelectorAll('[data-ud="satir"]').forEach(function (el) {
      satirlaraBol(el);
      if (el.closest('.ud-acilis')) return; // açılış başlığı sayfa hazır olunca oynar
      gozcu.observe(el);
    });
    document.querySelectorAll('[data-ud="belir"], [data-ud="perde"]').forEach(function (el) { gozcu.observe(el); });
    /* Sıralı gecikme: aynı kapsayıcıdaki belirenler birbirini izlesin */
    document.querySelectorAll('[data-ud-sira]').forEach(function (kap) {
      Array.prototype.forEach.call(kap.children, function (c, i) { c.style.setProperty('--i', i); });
    });
  }

  /* Büyüyen görsel sahneleri */
  var buyuler = [];
  function buyuKur() {
    buyuler = Array.prototype.map.call(document.querySelectorAll('.ud-buyu'), function (el) {
      var paneller = Array.prototype.slice.call(el.querySelectorAll('.ud-buyu__panel'));
      el.style.setProperty('--adim', paneller.length || 1);
      var serit = el.querySelector('.ud-serit');
      if (!serit) {
        serit = document.createElement('div'); serit.className = 'ud-serit'; serit.setAttribute('aria-hidden', 'true');
        paneller.forEach(function (p) {
          var b = p.querySelector('h3'); var s = document.createElement('span');
          s.textContent = b ? b.textContent : ''; serit.appendChild(s);
        });
        var icerik = el.querySelector('.ud-buyu__icerik');
        if (icerik) icerik.insertBefore(serit, icerik.firstChild);
      }
      return { el: el, paneller: paneller, serit: serit, basliklar: Array.prototype.slice.call(serit.children), aktif: -1 };
    });
    buyuSigdir();
  }

  /* Panel metni sabit sahneye sığmıyorsa (uzun metin, küçük ekran, büyütülmüş yazı) o bölüm düz yerleşime döner */
  function buyuSigdir() {
    buyuler.forEach(function (s) {
      s.el.classList.remove('ud-buyu--duz');
      var kap = s.el.querySelector('.ud-buyu__paneller'), sahne = s.el.querySelector('.ud-buyu__sahne');
      if (!kap || !sahne) return;
      var ust = kap.getBoundingClientRect().top - sahne.getBoundingClientRect().top;
      var enUzun = 0; s.paneller.forEach(function (p) { enUzun = Math.max(enUzun, p.offsetHeight); });
      var alt = document.querySelector('.ud-cubuk') && !genis() ? 80 : 28;
      s.duz = ust + enUzun > ekranBoyu - alt;
      s.el.classList.toggle('ud-buyu--duz', s.duz);
    });
  }

  /* İkili: sabit görsel + değişen metin */
  var ikililer = [];
  function ikiliKur() {
    ikililer = Array.prototype.map.call(document.querySelectorAll('.ud-ikili'), function (el) {
      var adimlar = Array.prototype.slice.call(el.querySelectorAll('.ud-ikili__adim'));
      el.style.setProperty('--adim', adimlar.length || 1);
      return {
        el: el,
        yazilar: adimlar.map(function (a) { return a.querySelector('.ud-ikili__yazi'); }),
        gorseller: adimlar.map(function (a) { return a.querySelector('.ud-ikili__gorsel'); }),
        aktif: -1
      };
    });
  }

  var sahneler = [], koyular = [];
  var ust = document.querySelector('.ud-ust');
  var acilis = document.querySelector('.ud-acilis');
  var sonY = 0;

  function guncelle() {
    var y = window.scrollY || window.pageYOffset, vh = ekranBoyu;

    sahneler.forEach(function (el) {
      var r = el.getBoundingClientRect(), p;
      if (r.height > vh * 1.3) p = sinirla(-r.top / (r.height - vh));   // sabitlenen uzun sahne
      else p = sinirla((vh - r.top) / (vh + r.height));                 // ekrandan geçen bölüm
      if (el.classList.contains('ud-acilis')) p = sinirla(-r.top / r.height);
      el.style.setProperty('--p', p.toFixed(4));
    });

    buyuler.forEach(function (s) {
      if (s.duz) return;
      var r = s.el.getBoundingClientRect(), gecen = -r.top, n = s.paneller.length || 1;
      var b = sinirla(gecen / (vh * 0.9));              // büyüme: ilk 0,9 ekran
      var k = sinirla((gecen - vh * 0.8) / (vh * 0.4)); // içerik: büyüme bitince gelir
      s.el.style.setProperty('--b', (1 - Math.pow(1 - b, 2.2)).toFixed(4));
      s.el.style.setProperty('--k', k.toFixed(4));
      var kalan = r.height - vh - vh * 1.1;
      var i = Math.max(0, Math.min(n - 1, Math.floor((gecen - vh * 1.1) / (kalan / n))));
      if (i !== s.aktif) {
        s.aktif = i;
        s.paneller.forEach(function (p, j) { p.classList.toggle('ud-aktif', j === i); });
        s.basliklar.forEach(function (h, j) { h.classList.toggle('ud-aktif', j === i); });
        var hedef = s.basliklar[i];
        if (hedef) s.serit.style.setProperty('--x', (-(hedef.offsetLeft - s.basliklar[0].offsetLeft)) + 'px');
      }
    });

    if (genis()) ikililer.forEach(function (s) {
      var orta = vh * 0.5, en = 0, uzak = Infinity;
      s.yazilar.forEach(function (yz, i) {
        if (!yz) return;
        var r = yz.getBoundingClientRect(), m = Math.abs(r.top + r.height / 2 - orta);
        if (m < uzak) { uzak = m; en = i; }
      });
      if (en !== s.aktif) {
        s.aktif = en;
        s.gorseller.forEach(function (g, i) { if (g) g.classList.toggle('ud-aktif', i === en); });
      }
    });

    if (ust) {
      /* Çubuğun altında koyu bir sahne varsa saydam ve açık renk, yoksa dolu zemin */
      var koyu = false;
      koyular.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top > 40 || r.bottom < 40) return;
        if (el.classList.contains('ud-buyu') && (el.classList.contains('ud-buyu--duz') || -r.top < vh * 0.8)) return; // görsel tam ekran değil
        koyu = true;
      });
      ust.classList.toggle('ud-ust--zemin', !koyu);
      /* Aşağı kaydırırken gizle, yukarı kaydırırken göster; arada dokunma */
      if (y > sonY + 2 && y > vh * 0.5) ust.classList.add('ud-ust--gizli');
      else if (y < sonY - 2 || y < vh * 0.5) ust.classList.remove('ud-ust--gizli');
    }
    sonY = y;
  }

  var bekliyor = false;
  function iste() { if (!bekliyor) { bekliyor = true; requestAnimationFrame(function () { bekliyor = false; guncelle(); }); } }

  function baslat() {
    hazirla(); buyuKur(); ikiliKur();
    /* Akış: en az 3 fotoğraf varsa sabit sahneye dönüşür, yoksa düz cümle olarak kalır */
    document.querySelectorAll('.ud-akis').forEach(function (el) {
      if (el.querySelectorAll('.ud-akis__g').length >= 3) { el.classList.add('ud-akis--akar'); el.setAttribute('data-ud-sahne', ''); }
    });
    sahneler = Array.prototype.slice.call(document.querySelectorAll('[data-ud-sahne]'));
    koyular = Array.prototype.slice.call(document.querySelectorAll('.ud-acilis:not(.ud-acilis--yazi), .ud-buyu, .ud-kapanis'));
    if (document.querySelector('.ud-cubuk')) document.body.classList.add('ud-cubuklu');
    guncelle();
    if (lenis) lenis.on('scroll', iste);
    window.addEventListener('scroll', iste, { passive: true });
    window.addEventListener('resize', function () {
      if (window.innerWidth !== ekranEni) { // yalnız genişlik değişince (telefonu çevirmek, pencereyi daraltmak)
        ekranEni = window.innerWidth; ekranBoyu = window.innerHeight;
        kok.style.setProperty('--ud-vh', ekranBoyu + 'px');
      }
      buyuSigdir(); buyuler.forEach(function (s) { s.aktif = -1; }); iste();
    });
    var ac = function () {
      kok.classList.add('ud-hazir');
      document.querySelectorAll('.ud-acilis [data-ud="satir"]').forEach(function (el) { el.classList.add('ud-gor'); });
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        /* Yazı tipi gelince satırları yeniden ölç */
        document.querySelectorAll('[data-ud="satir"]').forEach(function (el) {
          var m = el.getAttribute('aria-label'); if (!m || el.classList.contains('ud-gor')) return;
          el.classList.remove('ud-bolundu');
          el.innerHTML = el.dataset.udHam || el.innerHTML; satirlaraBol(el);
        });
        buyuSigdir(); iste();
        requestAnimationFrame(ac);
      });
      setTimeout(ac, 1800);
    } else ac();
  }

  /* Ham başlığı sakla ki yazı tipi gelince yeniden bölünebilsin */
  document.querySelectorAll('[data-ud="satir"]').forEach(function (el) { el.dataset.udHam = el.innerHTML; });

  /* Kurulum yarıda kalırsa hareket tümüyle kapanır; sayfa düz ve okunur hâliyle kalır */
  function guvenliBaslat() {
    try { baslat(); window.__udHazir = true; }
    catch (e) { kok.classList.remove('ud-js'); kok.classList.remove('ud-hazir'); if (lenis && lenis.destroy) lenis.destroy(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', guvenliBaslat);
  else guvenliBaslat();
})();
