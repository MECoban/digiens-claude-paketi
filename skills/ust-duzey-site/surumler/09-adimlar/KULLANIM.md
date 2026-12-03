# Sürüm 09 — Adımlar

**İmza an:** açılışın hemen ardından ekrana sabitlenen sahnede dev bir sayaç döner. Kaydırdıkça rakam bir sonrakine kayar, o adımın fotoğrafı öncekinin üstüne alttan yukarı perde gibi açılır, başlık ile açıklama değişir; iki sütunun arasındaki ince çizgi adım adım dolar.
**Kime uyar:** işi ya da hizmeti sırayla anlatılabilen işletmeler: diş kliniği ve muayenehane (muayene, plan, tedavi), usta ve tadilat (keşif, teklif, iş), avukat, mali müşavir, danışman, ajans, kurs, oto servis; yemek gruplarını sırayla sunan lokanta ve kafe.
**Fotoğrafsız:** çalışır
**Yazı tipi satırı:** `Space Grotesk` (400, 500, 700). Türkçe harfler ve ₺ işareti bu ailede var; ikinci bir yazı tipi satırı gerekmez.
**Kime uymaz:** birbirinden bağımsız, sırası olmayan çok sayıda ürünü olanlar (katalog, butik) ve sıralanacak en az 2 hizmeti olmayanlar. Numara burada süs değil, gerçek sıradır.
**Görünüm:** beyaz zemin, siyah yazı, gri ikincil yazı, ince yatay çizgiler, keskin köşeler. Tek vurgu koyu zümrüt (#0a7d4f) ve yalnız üç yerde: dev rakam, ilerleme çizgisi, düğme.

## Fotoğraf sayısına göre

| Fotoğraf | Kurulan görselli bölümler |
|---|---|
| 0 | Hiçbiri. Açılış `ud-acilis--yazi`; adımlarda ve hikâyede `<figure>` blokları silinir. Sahnede rakam büyür ve sağ alanı doldurur. |
| 1 | Açılış. Adımlar fotoğrafsız. |
| 2 | Açılış, hikâye. Adımlar fotoğrafsız. |
| 3-4 | Fotoğraf adım sayısına yetiyorsa: adımlar (her adıma bir tane), artan olursa açılış. Yetmiyorsa: açılış ve hikâye; adımlar fotoğrafsız. |
| 5 ve üstü | Fotoğraf yetiyorsa adımlar (her adıma bir tane), sonra açılış, sonra hikâye. Yetmiyorsa (ör. 5 fotoğraf, 6 adım) açılış ve hikâye; adımlar fotoğrafsız. Artan fotoğraf kullanılmaz. |

- Adım fotoğrafı: o adımı gösteren fotoğraf. Sahnede kareye yakın bir alana kırpılır; konusu ortada olan yatay ya da kare fotoğraf seç.
- Adımların ya hepsi fotoğraflı ya hepsi fotoğrafsız kurulur. Karışık kurulursa çalışır (fotoğrafsız adımda sağ alan düz beyaz kalır) ama sahne o adımda boş görünür.
- Açılış fotoğrafı dikeye yakın kırpılır. Hikâye fotoğrafı 4:3 kırpılır.
- Aynı fotoğraf iki bölümde kullanılmaz.

## İçerik nereye girer

| Bölüm | İçine giren | Sınır |
|---|---|---|
| Açılış | Yer ya da kısa bilgi satırı, ana başlık, tek cümle açıklama, ana çağrı, ikinci bağlantı | Başlık en çok 9 kelime |
| Adımlar (imza) | Sırayla anlatılan hizmetler ya da iş süreci: ad, kısa bilgi (fiyat, süre), açıklama, isteğe bağlı fotoğraf | 2-6 adım; ad en çok 4 kelime, açıklama en çok 25 kelime |
| Hikâye | İşletmeyi anlatan tek cümle; hikâye, hakkımızda, neden biz paragrafları | Cümle en çok 25 kelime; 2-3 paragraf |
| Seçenekler | Fiyatlar, paketler | 2-6 satır |
| Yorumlar | Gerçek müşteri yorumları | 1-4 yorum |
| Liste | Saatler, adres, sık sorulanlar, adımlara girmeyen hizmetler, formlar | Birden çok kez kullanılabilir |
| Kapanış | Tek başlık ve ana çağrı | Başlık en çok 5 kelime |
| Alt bilgi, telefon çubuğu | Bağlantılar, iletişim, saatler; telefonda 1-2 ulaşım bağlantısı | |

## Adımların sınırları

- Adım sayısı 2-6. Tek adım ya da 7 ve üstü yazılırsa sahne sabitlenmez, adımlar alt alta dizilir. 6'yı aşan hizmetin kalanı LİSTE'ye gider.
- Numara şablona yazılmaz. Rakamı, toplamı ("/ 3") ve ilerleme çizgisini kit üretir; sıra, `<li>` sırasıdır. JavaScript yokken numarayı CSS sayacı yazar.
- Sahne yalnız geniş ekranda (860 pikselin üstü), hareket açıkken ve her adımın yazısı sahneye sığıyorsa sabitlenir. Yazı sığmazsa kit önce rakamı küçültür; yine sığmazsa sahneyi kendisi kapatır. Sınırdaki metin (iki satıra kıran 4 kelimelik ad, 25 kelimelik açıklama) 1280x720 ve 1366x640 pencerede sahnede kalır; daha uzunu kısa pencerede düz dizilişe döner.
- Telefonda, JavaScript kapalıyken, "hareketi azalt" açıkken ve metin sığmadığında adımlar alt alta dizilir: her adımın numarası, fotoğrafı, adı, kısa bilgisi ve açıklaması görünür.
- Adım başına kaydırma yolu yaklaşık bir ekran boyudur: 3 adım 2,5 ekran, 6 adım 5,5 ekran kaydırma ister. Sıralı olmayan içeriği adım yapma; sayfa gereksiz uzar.
- Açılış ile adımlar arasına bölüm konmaz: adımların başlığı ilk ekranın altında, sahne ikinci ekranda görünür.
- Adımlara ve içlerindeki öğelere `data-ud` özelliği yazılmaz (sahnedeki perde ve geçişleri kit kendisi yönetir).
- Dev rakamın görünen yüksekliği masaüstünde 240-355 piksel arasındadır (1280x720'de 276, 1920x1080'de 355). 630 pikselden kısa pencerede ya da uzun metin yüzünden küçültüldüğünde 200-240 piksele iner. Fotoğrafsız sahnede yaklaşık 500 piksele çıkar.
