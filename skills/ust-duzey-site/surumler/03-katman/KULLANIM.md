# Sürüm 03 — Katman

**İmza an:** bölümler üst üste biner: sıradaki katman alttan gelip öncekinin üstüne kapanır, alttaki katman küçülür ve kararır.
**Kime uyar:** söyleyecek net bir cümlesi olan işletmeler, fotoğrafı az olanlar dahil: danışman, avukat, klinik, ajans, atölye, mimar, lokanta, kafe.
**Fotoğrafsız:** güçlü
**Yazı tipi satırı:** `Inter Tight` (500, 600).

## Fotoğraf sayısına göre

| Fotoğraf | Kurulan görselli katmanlar |
|---|---|
| 0 | Hiçbiri. Açılış ve kapanış düz siyah, dev yazı. Hizmetler `ud-ikili--yazi` (her biri dev adıyla ayrı katman). Hikâye `ud-duz`. |
| 1 | Açılış |
| 2 | Açılış, hikâye |
| 3-4 | Açılış ve hizmet katmanları (fotoğraf her hizmete yetiyorsa). Yetmiyorsa hizmetler yazı katmanı kalır; fotoğraflar hikâye ve kapanışa gider. |
| 5 ve üstü | Açılış, hizmet katmanları, hikâye, kapanış |

- Açılış: koyu ya da sakin, geniş fotoğraf. Kit üstünü karartır; beyaz başlık solda altta durur.
- Hizmet katmanı: anlattığı şeyi gösteren fotoğraf. Dik bir yarıya kırpılır, ana konu ortada olmalı.
- Hizmet katmanlarının ya hepsi fotoğraflı ya hepsi fotoğrafsız olur.
- Kapanış: ayrıntısı bol, geniş fotoğraf.
- Aynı fotoğraf iki katmanda kullanılmaz.

## İçerik nereye girer

| Katman | İçine giren |
|---|---|
| Açılış | Ad, ana başlık, tek cümle açıklama, ana çağrı |
| Tek cümle | İşletmeyi anlatan cümle; altında hizmetlerin başlığı |
| Hizmet katmanı (2-5 kez) | Hizmet ya da ürün: ad, fiyat ya da kısa bilgi, açıklama, fotoğraf. 6 ve üstü hizmet varsa en iyi fotoğraflı 3'ü katman olur, kalanı Seçenekler'e gider. |
| Hikâye | Hikâye, hakkımızda, neden biz (2-3 kısa paragraf) |
| Seçenekler | Fiyatlar, paketler; 6 ve üstü hizmette katman olmayanlar (2-5 satır; fazlası ikinci bir Seçenekler katmanına) |
| Yorumlar | Gerçek müşteri yorumları (1-3) |
| Liste | Saatler, adres, sık sorulanlar, formlar |
| Kapanış | Tek başlık ve ana çağrı |

## Bilinmesi gerekenler

- Görünüm: yalnız siyah ve beyaz, katmanlar sırayla nöbetleşir. Tek yazı tipi, dev başlıklar, keskin köşe, ince çizgi. Fotoğraflar kenardan kenara.
- Katmanın rengi sırasından gelir (tek sıradakiler siyah, çift sıradakiler beyaz). Renk sınıfı ve `data-ud-koyu` yazılmaz; kit kendisi işaretler. Bir katman silinince renkler kendiliğinden yeniden dizilir.
- `<main>` içinde yalnız `<section class="ud-katman">` bulunur. Bağlantı hedefi olan `id`, section üstüne yazılır.
- Ekrana sığmayan katman (telefonda uzun metin, açılan satır) kesilmez: altı ekranın altına gelene kadar akar, sonra üstüne sıradaki katman kapanır.
- Hareket kapalıyken (JavaScript yok ya da cihazda "hareketi azalt" açık) katmanlar alt alta düz dizilir.
