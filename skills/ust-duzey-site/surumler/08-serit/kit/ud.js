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

/* ================= SÜRÜM 08 — ŞERİT =================
   Her .ud-serit sahnesindeki satırların (.ud-serit__satir) metni yan yana çoğaltılır; kopyalar aria-hidden alır.
   Sahne ekrandan geçerken tek satırlar sola, çift satırlar sağa kayar; aradaki fotoğraf sayfadan biraz hızlı yukarı çıkar.
   Sabitleme yok. Her karede yalnız transform yazılır; hız yalnız kaydırmaya bağlıdır. */
UD.ekle({
  YOL: 0.42,                    /* sahne ekrandan geçerken satırın kaydığı yol: (ekran boyu + sahne boyu) x bu oran */
  HIZ: [1, 0.8, 1.18],          /* satır sırasına göre hız çarpanı: satırlar aynı hızda kaymasın */
  FAZ: [0, 0.22, 0.47],         /* satır sırasına göre başlangıç kayması (bir metin takımının oranı): adlar alt alta hizalanmasın */
  kur: function () {
    this.liste = Array.prototype.map.call(document.querySelectorAll('.ud-serit'), function (el) {
      var satirlar = Array.prototype.map.call(el.querySelectorAll('.ud-serit__satir'), function (satir, i) {
        var ray = document.createElement('span'); ray.className = 'ud-serit__ray';
        var asil = Array.prototype.slice.call(satir.children);
        if (!asil.length) { var tek = document.createElement('span'); tek.textContent = satir.textContent.replace(/\s+/g, ' ').trim(); satir.textContent = ''; asil = [tek]; }
        asil.forEach(function (o) { ray.appendChild(o); });
        satir.textContent = ''; satir.appendChild(ray);
        return { ray: ray, asil: asil, takim: 1, sola: i % 2 === 0, sira: i, birim: 0, yol: 0, faz: 0, x: null };
      });
      return { el: el, satirlar: satirlar, fotolar: Array.prototype.slice.call(el.querySelectorAll('.ud-serit__foto')), ilk: 0, fotoYol: 0, son: -1 };
    });
    this.boyut();
  },
  /* Genişlik değişince ya da yazı tipi gelince: takım genişliğini ölç, satır ekranı her konumda dolduracak kadar kopya ekle */
  boyut: function () {
    var m = this, vh = UD.vh(), en = document.documentElement.clientWidth;
    this.liste.forEach(function (s) {
      var r = s.el.getBoundingClientRect(), yol = m.YOL * (vh + r.height);
      /* Sayfa en üstteyken sahnenin ilerlemesi: ilk ekranda görünen şeridin ilk satırı kenar boşluğundan başlar */
      s.ilk = UD.sinirla((vh - (r.top + (window.scrollY || window.pageYOffset))) / (vh + r.height));
      s.fotoYol = UD.genis() ? Math.min(210, vh * 0.26) : vh * 0.11;
      s.son = -1;
      s.satirlar.forEach(function (t) {
        t.birim = t.ray.getBoundingClientRect().width / t.takim;
        if (t.birim < 1) return;
        t.yol = yol * m.HIZ[t.sira % m.HIZ.length];
        t.faz = t.sira ? Math.max(90, t.birim * m.FAZ[t.sira % m.FAZ.length]) : 0;
        var gereken = Math.min(60, Math.ceil(Math.max(en * 2.5, en + t.yol + t.faz + 120) / t.birim));
        for (; t.takim < gereken; t.takim++) {
          t.asil.forEach(function (o) { var k = o.cloneNode(true); k.classList.add('ud-serit__kopya'); k.setAttribute('aria-hidden', 'true'); t.ray.appendChild(k); });
        }
        t.x = null;
      });
    });
  },
  /* Hareket kapanırsa: kopyaları sil, kaydırmayı sıfırla; satır tek ve düz kalır */
  kapat: function () { this.liste.forEach(function (s) { s.satirlar.forEach(function (t) { t.ray.style.transform = ''; Array.prototype.slice.call(t.ray.querySelectorAll('.ud-serit__kopya')).forEach(function (k) { k.parentNode.removeChild(k); }); t.takim = 1; }); s.fotolar.forEach(function (f) { f.style.transform = ''; }); }); },
  guncelle: function (y, vh) {
    this.liste.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      var p = UD.sinirla((vh - r.top) / (vh + r.height));
      if (p === s.son) return;                       /* ekran dışındaki sahneye yeniden yazma */
      s.son = p;
      s.satirlar.forEach(function (t) {
        if (!t.birim) return;
        var x = t.sola ? -(t.faz + Math.max(0, p - s.ilk) * t.yol) : -(t.faz + (1 - p) * t.yol);
        t.ray.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      });
      var fy = ((0.5 - p) * s.fotoYol).toFixed(1);
      s.fotolar.forEach(function (f) { f.style.transform = 'translate3d(0,' + fy + 'px,0)'; });
    });
  }
});
