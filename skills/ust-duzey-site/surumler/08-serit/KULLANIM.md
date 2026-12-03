# Sürüm 08 — Şerit

**İmza an:** ekrandan taşan dev yazı satırları kaydırmayla biri sola, biri sağa kayar; aralarından fotoğraf geçer.
**Kime uyar:** adı kısa ve akılda kalan hizmeti ya da ürünü olanlar: lokanta, kafe, fırın, berber, kuaför, spor salonu, dövme stüdyosu, oto yıkama, atölye, etkinlik mekânı, butik.
**Kime uymaz:** hizmet adı uzun ya da resmî olanlar (hukuk bürosu, muhasebe, klinik): dev harfle yazılmış uzun ad okunmaz.
**Fotoğrafsız:** güçlü
**Görünüm:** koyu orman yeşili zemin (#0f3d2e), sıcak açık ton yazı (#f0e6c8); açık bölümlerde tersi. Üçüncü renk, gri ve saydam ton yok. Köşeler keskin.
**Yazı tipi satırı:** `Anton` (tek ağırlık) ve `Barlow` (400, 500). Satır: `family=Anton&family=Barlow:wght@400;500`.

## Fotoğraf sayısına göre

| Fotoğraf | Kurulan görselli bölümler |
|---|---|
| 0 | Hiçbiri. Şeritlerdeki `figure` blokları silinir; hizmetlerden `ud-hizmetler--foto` sınıfı ve `figure` blokları silinir. Şeritler sayfayı tek başına taşır. |
| 1 | Açılış şeridi (1. ve 2. satırın arasında). |
| 2 | Açılış şeridi, ara şerit. |
| 3-4 | Açılış şeridi, ara şerit. Kalanlar her hizmete bir tane yetiyorsa hizmetlere girer; yetmiyorsa biri açılış şeridine ikinci fotoğraf olur (yalnız 3 satırlı şeritte), öbürü kullanılmaz. |
| 5 ve üstü | Açılış şeridi (1 ya da 2), ara şerit, hizmetler (her hizmete bir tane). Kalanı kullanılmaz. |

- Şerit fotoğrafı: koyu ya da orta tonlu, ayrıntısı bol fotoğraf (ateş, sofra, tezgâh, mekân). Üstünden açık renkli dev harfler geçer; beyaz zeminli ürün fotoğrafı buraya konmaz, hizmetlere gider.
- Hizmet fotoğrafı: o hizmeti gösteren fotoğraf. Her hizmetin fotoğrafı yoksa hiçbirine konmaz.
- Şerit fotoğrafı 3:2, hizmet fotoğrafı 4:3 kırpılır; dikey fotoğraf da olur, ortası görünür.
- Açılışa ve kapanışa fotoğraf girmez. Aynı fotoğraf iki bölümde kullanılmaz.

## İçerik nereye girer

| Bölüm | İçine giren | Sınır |
|---|---|---|
| Açılış | Yer ya da kısa bilgi, ana başlık, tek cümle açıklama, ana çağrı, ikinci bağlantı | Başlık en çok 9 kelime |
| Açılış şeridi (imza) | Hizmet ya da ürün adları; yoksa işletme adı | 2-3 satır; ad en çok 4 kelime; en çok 6 ad |
| Tek cümle | İşletmeyi anlatan cümle | En çok 25 kelime |
| Hizmetler | Hizmetler ya da ürünler: ad, kısa bilgi (fiyat), açıklama, fotoğraf | 2-6 satır; fazlası Liste'ye |
| Ara şerit + sütunlar | İşletme adı (şerit); hikâye, hakkımızda, neden biz (sütunlar) | 2-3 sütun, her biri en çok 45 kelime |
| Seçenekler | Fiyatlar, paketler | 2-5 satır; fiyat en çok 12 karakter |
| Yorumlar | Gerçek müşteri yorumları | 1-4 yorum |
| Liste | Saatler, adres, sık sorulanlar, 6'yı aşan hizmetler, formlar | Birden çok kez kullanılabilir |
| Kapanış | Kapanış başlığı (şerit olarak geçer), tek cümle, ana çağrı | Başlık en çok 5 kelime |
| Alt bilgi, telefon çubuğu | Bağlantılar, iletişim, saatler; telefonda 1-2 ulaşım bağlantısı | |

## Şerit kuralları

- Şerit metni uydurulmaz. İçine yalnız hizmet ya da ürün adları, işletme adı, bölüm başlığı ve kapanış başlığı girer. Slogan, sıfat dizisi, "hoş geldiniz" gibi söz yazılmaz.
- Metin bir kez yazılır; yan yana çoğaltmayı hareket dosyası yapar. Elle tekrar yazılmaz.
- Metin olağan yazılır ("Közde sebzeler"); büyük harfi stil dosyası yapar. `<html lang="tr">` aynen kalır, yoksa "i" harfi "İ" olmaz.
- Aynı metni yineleyen ikinci satır (`ud-serit__satir--yanki`, `aria-hidden="true"`) hareket kapalıyken gizlenir; sınıfı ve özelliği silinmez.
- Bir sahnede 2 ya da 3 satır; sayfada 2 ya da 3 şerit (açılışın altı şart, orta, kapanış). Daha fazlası sayfayı yorar ve yavaşlatır.
- Fotoğraf iki satırın arasına yazılır. Önündeki satır fotoğrafın üstünden, arkasındaki satır altından geçer.

## Dikkat

- Yeşil bölümde `data-ud-koyu`, açık bölümde `ud-krem` durur; ikisi birlikte yazılmaz. Üst çubuk rengini buna göre çevirir.
- Üst çubuktaki `ud-ust--koyuda` sınıfı silinmez: açılış yeşil olduğu için çubuk yazısı açık renkle başlar.
- Başlıkların hepsi Anton ve büyük harf: uzun başlık ağır durur. Bölüm başlıkları 2-5 kelime, hizmet adları en çok 4 kelime.
- Hareket kapalıyken (JavaScript yok ya da cihazda "hareketi azalt" açık) şerit satırları metni bir kez, büyük ve satıra sığacak boyda gösterir; fotoğraf aralarında durur. Sayfada gizli ya da taşan yazı kalmaz.
