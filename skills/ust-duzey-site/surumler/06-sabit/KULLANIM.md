# Sürüm 06 — Sabit

**İmza an:** sayfa iki sütundur; sol sütun (ad, açıklama, ana çağrı, bölüm bağlantıları) ekranda sabit durur, sağ sütun akar. Kaydırdıkça işaret çizgisi o an okunan bölümün bağlantısına kayar; ekranın ortasının biraz üstüne (boyun %38'i) gelen satır etkin olur ve fotoğrafı sol alttaki çerçevede belirir.
**Kime uyar:** hizmetini ya da ürününü satır satır anlatan, düzenli ve güven veren görünüm isteyenler: klinik, diş hekimi, avukat, mali müşavir, mimar, danışman, ajans, atölye, kurs, lokanta, kafe, otel.
**Fotoğrafsız:** güçlü
**Yazı tipi satırı:** `IBM Plex Sans` (400, 500, 600).

Görünüm: zemin lacivert (#14213d), yazı açık (#e8ecf3). Tek vurgu açık renkli düğme ve işaret çizgisi; başka renk yok. Köşeler keskin, çizgiler ince, başlıklar orta boy.

## Fotoğraf sayısına göre

Fotoğraf sol sütuna yazılmaz. Sağ sütunda açılışa ve satırlara konur; geniş ekranda hareket dosyası bunları sol alttaki çerçevede sırayla gösterir. Telefonda ve hareket kapalıyken her fotoğraf kendi yerinde düz durur.

| Fotoğraf | Kurulan görselli bölümler |
|---|---|
| 0 | Hiçbiri. Bütün `figure` blokları silinir; çerçeve kurulmaz. Sol sütun kimlik ve yön gösterir, etkin satırın başlığı parlar ve üst çizgisi çizilir. Bu hâl tamdır. |
| 1 | Açılış. Çerçevede hep bu fotoğraf durur. |
| 2 | Açılış. İkinci fotoğraf yalnız hikâye tek satırsa o satıra girer; değilse kullanılmaz. |
| 3-4 | Hizmet satırları (fotoğraf sayısı satır sayısına yetiyorsa, her satıra bir tane). Artan fotoğraf açılışa. Yetmiyorsa yalnız açılış. |
| 5 ve üstü | Açılış, hizmet satırları, sonra yetiyorsa hikâye satırları. |

- Kural: bir bölümde ya her satırın fotoğrafı olur ya hiçbirinin. Yarım kalırsa çerçevede önceki satırın fotoğrafı durur ve yanlış eşleşir.
- Açılış: en geniş, işletmeyi en iyi anlatan fotoğraf. Sayfa açılınca çerçevede ilk görünen odur.
- Satır: anlattığı şeyi gösteren fotoğraf. Uymayan fotoğraf konmaz.
- Çerçeve yataydır ve fotoğrafı kırpar; önemli kısmı ortada olan yatay fotoğraf seçilir.
- Aynı fotoğraf iki kez kullanılmaz.

## İçerik nereye girer

| Bölüm | İçine giren | Sınır |
|---|---|---|
| Sol sütun | Ad, tek cümle açıklama, ana çağrı, ikinci bağlantı, bölüm bağlantıları (yön) | Ad en çok 4 kelime; açıklama en çok 20 kelime; 3-6 bağlantı |
| Açılış | Yer ya da kısa bilgi, ana başlık, işletmeyi anlatan cümle, isteğe bağlı tek fotoğraf | Başlık en çok 9 kelime |
| Satırlar (imza) | Hizmetler ya da ürünler: ad, kısa bilgi (fiyat, süre), açıklama, fotoğraf | 2-8 satır; fazlası Liste'ye |
| Hikâye | Hikâye, hakkımızda, neden biz; aynı satır kalıbıyla | 1-4 satır, her biri en çok 45 kelime |
| Seçenekler | Fiyatlar, paketler | 2-6 satır |
| Yorumlar | Gerçek müşteri yorumları | 1-4 yorum |
| Liste | Saatler, adres, sık sorulanlar, 8'i aşan hizmetler, formlar | Birden çok kez kullanılabilir |
| Kapanış | Tek başlık ve ana çağrı | Başlık en çok 5 kelime |
| Alt bilgi, telefon çubuğu | Bağlantılar, iletişim, saatler; telefonda 1-2 ulaşım bağlantısı | Ad alt bilgide yinelenmez |

## Dikkat

- Yön bağlantıları sayfadaki bölüm sırasıyla yazılır ve her biri var olan bir `id` değerine gider. Karşılığı olmayan bağlantı işaretlenmez.
- Sayfanın tamamı `div.ud-iki` içindedir ve `data-ud-koyu` onun üstünde durur; bölümlere ayrıca yazılmaz.
- Üst çubuk (`.ud-ust`) yalnız telefonda, aşağı inip yukarı dönünce görünür; içine menü konmaz.
- Sol sütuna yazılan içerik ekrana sığmazsa (çok uzun ad, kısa ekran) hareket dosyası önce çerçeveden, sonra sabitlemeden vazgeçer; fotoğraflar satırlarda düz görünür. Elle ayar gerekmez.
- Hareket kapalıyken (JavaScript yok ya da cihazda "hareketi azalt" açık) sol sütun yine yerinde durur, fotoğraflar satırların yanında düz görünür, hiçbir yazı soluk kalmaz.
