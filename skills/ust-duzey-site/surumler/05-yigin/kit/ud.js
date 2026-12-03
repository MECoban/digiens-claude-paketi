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

/* ================= SÜRÜM 05 — YIĞIN =================
   Kartlar position: sticky ile kendi sırasındaki yükseklikte durur; bu dosya yalnız
   (1) yığılmanın açılıp açılmayacağına karar verir, (2) her karede iki CSS değişkeni yazar. */
UD.ekle({
  kur: function () {
    this.liste = Array.prototype.map.call(document.querySelectorAll('.ud-yigin'), function (el) {
      var deste = el.querySelector('.ud-yigin__deste');
      var kartlar = deste ? Array.prototype.slice.call(deste.querySelectorAll('.ud-kart')) : [];
      kartlar.forEach(function (kart, i) {
        kart.style.setProperty('--i', i);
        /* Üst şerit yazısı: kart örtülünce görünen ad + kısa bilgi. Şablona yazılmaz, burada üretilir. */
        var serit = document.createElement('div'); serit.className = 'ud-kart__serit'; serit.setAttribute('aria-hidden', 'true');
        [kart.querySelector('h3'), kart.querySelector('.ud-kart__bilgi')].forEach(function (kaynak) {
          if (!kaynak) return; var s = document.createElement('span'); s.textContent = kaynak.textContent.replace(/\s+/g, ' ').trim(); serit.appendChild(s);
        });
        kart.appendChild(serit);
      });
      el.style.setProperty('--n', kartlar.length);
      return { el: el, deste: deste, kartlar: kartlar, acik: false, son: [] };
    });
    this.boyut();
  },
  boyut: function () {
    var vh = UD.vh();
    this.liste.forEach(function (s) {
      var n = s.kartlar.length;
      s.el.classList.remove('ud-yigin--sabit'); s.acik = false; s.son = [];
      s.kartlar.forEach(function (kart) { kart.style.removeProperty('--d'); kart.style.removeProperty('--k'); });
      if (!UD.genis() || n < 2 || n > 6) return;          /* telefonda ve tek kartta düz dizilir */
      var serit = n <= 4 ? 56 : n === 5 ? 48 : 42;         /* kart çoğaldıkça şerit incelir */
      var ust = 84, tut = Math.max(96, Math.round(vh * 0.15));
      var boy = Math.min(Math.round(vh * 0.76), 780, vh - ust - (n - 1) * serit - 20);
      if (boy < 320) return;                               /* ekran çok kısa */
      s.el.style.setProperty('--ys', serit + 'px'); s.el.style.setProperty('--yt', ust + 'px');
      s.el.style.setProperty('--yh', boy + 'px'); s.el.style.setProperty('--ytut', tut + 'px');
      s.el.classList.add('ud-yigin--sabit');
      /* İçerik sabit yükseklikli karta sığmıyorsa (uzun metin) düz dizilişe dön */
      var sigar = s.kartlar.every(function (kart) {
        var yazi = kart.querySelector('.ud-kart__yazi');
        return kart.scrollHeight <= kart.clientHeight + 1 && (!yazi || yazi.scrollHeight <= yazi.clientHeight + 1);
      });
      if (!sigar) { s.el.classList.remove('ud-yigin--sabit'); return; }
      /* Her kartın destenin üstüne göre akıştaki yeri (sabitlenmeden önceki) */
      var y = 0; s.konum = s.kartlar.map(function (kart, i) { var k = y; y += boy + (n - 1 - i) * serit + 16; return k; });
      s.serit = serit; s.ust = ust; s.boy = boy; s.acik = true;
    });
  },
  guncelle: function () {
    this.liste.forEach(function (s) {
      if (!s.acik) return;
      var n = s.kartlar.length, tepe = s.deste.getBoundingClientRect().top, yol = s.boy - s.serit, k = [], i, d = 0, dz, kz;
      /* k[i]: i. kart yerine ne kadar yaklaştı (0: bir önceki karta daha değmedi, 1: yerine oturdu) */
      for (i = 0; i < n; i++) k[i] = i === 0 ? 1 : UD.sinirla(1 - (tepe + s.konum[i] - (s.ust + i * s.serit)) / yol);
      for (i = n - 1; i >= 0; i--) {
        dz = d.toFixed(3); kz = (i < n - 1 ? k[i + 1] : 0).toFixed(3);
        if (s.son[i] !== dz + kz) { s.son[i] = dz + kz; s.kartlar[i].style.setProperty('--d', dz); s.kartlar[i].style.setProperty('--k', kz); }
        d += k[i];
      }
    });
  }
});
