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

/* ================= SÜRÜM 03 — KATMAN =================
   Her .ud-katman yerinde duran bir sarmal, içindeki .ud-katman__ic ekrana tutunan yüzdür.
   - boyut(): her yüzün boyunu ölçer. Ekrandan uzun yüz, altı ekranın altına gelene kadar akar, sonra tutunur (--ud-tut eksi değer).
     Böylece uzun metin ya da küçük ekranda hiçbir içerik kesilmez.
   - guncelle(): sıradaki katman ekrana ne kadar girdiyse alttaki o kadar küçülür ve kararır.
   - Koyu katmanlara data-ud-koyu'yu kit kendisi yazar (renk sıradan geldiği için şablonda yazılmaz). */
UD.ekle({
  kur: function () {
    var ben = this;
    this.cubuk = document.querySelector('.ud-cubuk');
    this.liste = Array.prototype.map.call(document.querySelectorAll('.ud-katman'), function (el) {
      var ic = el.querySelector('.ud-katman__ic'), ortu = document.createElement('div');
      ortu.className = 'ud-katman__ortu'; ortu.setAttribute('aria-hidden', 'true'); ic.appendChild(ortu);
      var renk = (getComputedStyle(ic).backgroundColor.match(/\d+(\.\d+)?/g) || [255, 255, 255]).map(Number);
      var koyu = (renk[0] + renk[1] + renk[2]) / 3 < 128;
      if (koyu) el.setAttribute('data-ud-koyu', ''); else el.removeAttribute('data-ud-koyu');
      return { el: el, ic: ic, ortu: ortu, koyu: koyu, p: 0, ortulu: false, yakin: false, geride: false, gomulu: false };
    });
    this.boyut();
    if (window.ResizeObserver) {           /* açılan satır, geç gelen yazı tipi: katmanın boyu değişince yeniden ölç */
      var gozle = new ResizeObserver(function () { ben.boyut(); UD.iste(); });
      this.liste.forEach(function (s) { gozle.observe(s.ic); });
    }
  },
  boyut: function () {
    var ekran = UD.vh();
    if (UD.genis()) ekran = Math.min(ekran, window.innerHeight);      /* masaüstünde pencere yalnız boyca küçülürse de kesilmesin */
    var pay = !UD.genis() && this.cubuk ? this.cubuk.offsetHeight : 0;
    var alan = this.alan = Math.max(1, ekran - pay);
    this.liste.forEach(function (s) {
      var tut = Math.min(0, alan - s.ic.offsetHeight);
      if (tut !== s.tut) { s.tut = tut; s.ic.style.setProperty('--ud-tut', tut + 'px'); }
    });
  },
  kapat: function () { this.liste.forEach(function (s) { s.ic.style.opacity = ''; s.ic.style.transform = ''; s.ortu.style.opacity = '0'; s.el.classList.remove('ud-katman--geride'); s.el.classList.remove('ud-katman--yakin'); }); },
  guncelle: function (y, vh) {
    var liste = this.liste, alan = this.alan, n = liste.length, i, s, ust = [];
    for (i = 0; i < n; i++) ust[i] = liste[i].el.getBoundingClientRect().top;      /* önce hepsini oku, sonra yaz */
    for (i = 0; i < n; i++) {
      s = liste[i];
      var sonraki = i + 1 < n ? ust[i + 1] : Infinity;
      var p = i + 1 < n ? UD.sinirla((alan - sonraki) / alan) : 0;
      var yakin = ust[i] < vh * 1.5 && sonraki > -vh * 0.5;
      if (yakin !== s.yakin) { s.yakin = yakin; s.el.classList.toggle('ud-katman--yakin', yakin); }
      if (p !== s.p) {
        var geride = p > 0 && p < 1;
        /* Tam örtülen katman hiç çizilmez: bırakıldıktan sonra kenarı, küçülen bir sonrakinin boşluğunda ince çizgi olarak sızmasın.
           (opacity ile; görünürlük kapatılmaz ki içindeki bağlantılar klavyeyle hâlâ ulaşılır kalsın.) */
        var gomulu = p >= 1;
        if (geride !== s.geride) { s.geride = geride; s.el.classList.toggle('ud-katman--geride', geride); }
        if (gomulu !== s.gomulu) { s.gomulu = gomulu; s.ic.style.opacity = gomulu ? '0' : ''; }
        s.p = p;
        s.ic.style.transform = p > 0 ? 'scale(' + (1 - 0.08 * p).toFixed(4) + ')' : '';
        s.ortu.style.opacity = (0.5 * p + 0.5 * p * p * p * p * p * p).toFixed(3);
      }
      if (s.koyu) {                          /* üstü örtülen koyu katman üst çubuğu artık koyu saymasın */
        var ortulu = sonraki <= 40;
        if (ortulu !== s.ortulu) { s.ortulu = ortulu; s.el.setAttribute('data-ud-koyu', ortulu ? 'hayir' : ''); }
      }
    }
  }
});
