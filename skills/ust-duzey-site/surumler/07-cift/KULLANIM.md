# Sürüm 07 — Çift şerit

**İmza an:** iki fotoğraf şeridi zıt yönde kayar (sol yukarı, sağ aşağı); ortadaki metin sabit durur ve sırayla değişir.
**Kime uyar:** işi fotoğrafla anlatılan, zarif görünmek isteyen işletmeler: butik, moda ve takı markası, güzellik salonu, kuaför, çiçekçi, pastane, lokanta, kafe, butik otel, düğün fotoğrafçısı, iç mimar.
**Fotoğrafsız:** zayıf
**Yazı tipi satırı:** `Bodoni Moda` (400, 500; italik yok) ve `Hanken Grotesk` (400, 500). Şablonda iki satır var, ikisi de aynen kalır: ikinci satır yalnız ₺ işaretini `Noto Serif Display` ve `Inter` ailelerinden getirir, çünkü ilk iki ailede ₺ yok.

**Görünüm:** zemin pudra pembe (#f1dcd9), yazı ve bütün çizgiler koyu bordo (#4a0f1e). Koyu bölümlerde tersi. Başka renk, gri ya da açık ton yok. Köşeler keskin, başlıklar ortalı.

## Fotoğraf sayısına göre

Fotoğrafların yeri ÇİFT ŞERİT bölümüdür; hizmet ve ürün fotoğrafları da oraya girer. Açılışa, hizmet listesine ve kapanışa fotoğraf konmaz.
Sahne en az 4 fotoğrafla kurulur. Daha azında şeritler kaymaz.

| Fotoğraf | Ne kurulur |
|---|---|
| 0 | Sahne yok. ÇİFT ŞERİT bölümündeki iki `ud-cift__serit` bloğu silinir; işletmeyi anlatan cümle büyük yazıyla, hikâye altında sütunlar hâlinde kalır. BANT silinir. Sayfa yalnız yazıdır: bu sürümün en zayıf hâli, başka sürüm seçmek daha doğru. |
| 1 | Sahne yok (0 fotoğraftaki gibi). Fotoğraf BANT'a gider. |
| 2 | Sahne yok. Her şeride 1 fotoğraf: metnin altında yan yana iki dikey fotoğraf durur, kaymaz. BANT silinir. |
| 3 | 2 fotoğraftaki gibi; üçüncü fotoğraf BANT'a gider. |
| 4 | Sahne: 2 + 2. Kayma kısa kalır (şerit ekrandan az uzun). BANT silinir. |
| 5 | Sahne: 3 + 2. BANT silinir. |
| 6 | Sahne: 3 + 3. BANT silinir. |
| 7 | Sahne: 4 + 3. BANT silinir. |
| 8 | Sahne: 4 + 4. En iyi hâl. BANT silinir. |
| 9 ve üstü | Sahne: 4 + 4, bir fotoğraf BANT'a. Kalanı kullanılmaz. |

- Şeritteki fotoğraflar dikey kırpılır (4:5). Konusu ortada olan fotoğraf seçilir; yatay fotoğrafın yanları kesilir.
- İki şeride karıştırarak dağıt: aynı türden iki fotoğraf (iki tabak, iki mekân) yan yana ya da alt alta gelmesin.
- BANT: mekânı ya da geniş bir görüntüyü gösteren yatay fotoğraf.
- Aynı fotoğraf iki kez kullanılmaz.

## İçerik nereye girer

| Bölüm | İçine giren | Sınır |
|---|---|---|
| Açılış | Ana başlık, tek cümle açıklama, ana çağrı, ikinci bağlantı | Başlık en çok 9 kelime; fotoğraf girmez |
| Çift şerit (imza) | İşletmeyi anlatan cümle (ilk adım), hikâye / hakkımızda / neden biz (sonraki adımlar), fotoğraflar | 1-4 adım; cümle en çok 25 kelime, her hikâye adımı başlık + en çok 35 kelime |
| Hizmetler | Hizmetler ya da ürünler: ad, kısa bilgi (fiyat), açıklama | 2-6 kalem; fazlası Liste'ye |
| Bant | Tek geniş fotoğraf | Yalnız 1, 3 ya da 9 ve üstü fotoğrafta |
| Seçenekler (bordo) | Fiyatlar, paketler | 2-5 satır; fiyat en çok 12 karakter |
| Yorumlar | Gerçek müşteri yorumları | 1-3 yorum, her biri en çok 30 kelime |
| Liste | Saatler, adres, sık sorulanlar, 6'yı aşan hizmetler, 4 adımı aşan hikâye, formlar | Birden çok kez kullanılabilir |
| Kapanış (bordo) | Tek başlık ve ana çağrı | Başlık en çok 5 kelime |
| Alt bilgi, telefon çubuğu | Bağlantılar, iletişim, saatler; telefonda 1-2 ulaşım bağlantısı | |

## Sahne nasıl davranır

- **Geniş ekran, 4 ve üstü fotoğraf:** sahne ekran boyunda sabitlenir. Sol şerit yukarı, sağ şerit aşağı kayar; ortada adımlar sırayla görünür. Fotoğraf azsa (2 + 2) şeritler kendiliğinden genişler ki ekrandan uzun kalsın.
- **Telefon (860 px altı), 4 ve üstü fotoğraf:** sabitleme yok. İşletmeyi anlatan cümle üstte, altında iki dar pencere; şeritler pencerelerin içinde zıt yönde kayar. Hikâye pencerelerin altında düz yazı olarak durur.
- **Düz hâl:** metin üstte, fotoğraflar altında iki sütunlu ızgara. Şu durumlarda kendiliğinden kurulur: JavaScript yok, cihazda "hareketi azalt" açık, şerit başına tek fotoğraf var, ortadaki metin ekrana sığmıyor (çok uzun hikâye ya da çok basık pencere), şerit genişledikten sonra da ekrandan uzun değil (4 fotoğraf ve çok yüksek pencere).

## Dikkat

- ÇİFT ŞERİT bölümünün içinde `data-ud` kullanılmaz; sınıf adları ve iki şeridin ayrı `div` olması aynen kalır.
- Hikâye adımı kısaltılmaz ya da yeniden yazılmaz. 35 kelimeyi aşan paragraf cümle sınırından iki adıma bölünür; 4 adımı aşan kısım Liste'ye açılır satır olarak gider.
- Bordo bölümlerde (`seçenekler`, `kapanış`, `alt bilgi`) `ud-koyu` ile `data-ud-koyu` birlikte yazılır.
- 4-5 fotoğrafta sahne çalışır ama kayma azdır; sürümün gücü 6-8 fotoğrafta çıkar.
