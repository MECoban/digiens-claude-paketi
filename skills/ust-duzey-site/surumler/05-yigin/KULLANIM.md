# Sürüm 05 — Yığın

**İmza an:** hizmet kartları kaydırdıkça üst üste yığılır. Yeni kart alttan gelip öncekinin üstüne oturur; alttaki kart hafifçe küçülür ve yalnız üst şeridi (adı ve kısa bilgisi) görünür kalır. Sonunda kartlar deste gibi dizilir, bir süre öyle durur, sonra birlikte çıkar.
**Kime uyar:** birbirinden ayrı 2-6 hizmeti, ürünü ya da paketi olanlar: lokanta, kafe, güzellik salonu, klinik, spor salonu, kurs, ajans, danışman. Fotoğrafı olmayan işletmeye de uyar.
**Yazı tipi satırları:** `Schibsted Grotesk` (500, 600, 700) ve yalnız ₺ işareti için `Inter` (`text=%E2%82%BA`). İkisi de şablonun başında hazır durur, değiştirilmez.

## Fotoğraf sayısına göre

| Fotoğraf | Kurulan görselli bölümler |
|---|---|
| 0 | Hiçbiri. Açılış `ud-acilis--yazi`, kartların hepsi `ud-kart--yazi` (dev başlıklı renkli kart), hikâyede `<figure>` silinir. |
| 1 | Açılış. Kartlar fotoğrafsız. |
| 2 | Açılış, hikâye. Kartlar fotoğrafsız. |
| 3-4 | Fotoğraf sayısı kart sayısına yetiyorsa: kartlar (her karta bir tane), artan olursa açılış. Yetmiyorsa: açılış ve hikâye; kartlar fotoğrafsız. |
| 5 ve üstü | Açılış, hikâye ve fotoğraf yetiyorsa kartlar (her karta bir tane). Yetmiyorsa (ör. 5 fotoğraf, 6 hizmet) kartlar fotoğrafsız kalır. Artan fotoğraf kullanılmaz. |

- Açılış ve hikâye fotoğrafı daire içine kırpılır: konusu ortada duran, kenarı kesilince bozulmayan fotoğraf seç.
- Kart fotoğrafı: o hizmeti gösteren fotoğraf. Yatay ya da kare olabilir; kart içinde kırpılır.
- Kartların ya hepsi fotoğraflı ya hepsi fotoğrafsız kurulur. Karışık deste çalışır ama dağınık görünür.
- Aynı fotoğraf iki bölümde kullanılmaz.

## İçerik nereye girer

| Bölüm | İçine giren |
|---|---|
| Açılış | Yer ya da kısa bilgi satırı, ana başlık, tek cümle açıklama, ana çağrı |
| Yığın | Hizmetler ya da ürünler: ad, kısa bilgi (fiyat, süre), açıklama, isteğe bağlı fotoğraf |
| Hikâye | İşletmeyi anlatan tek cümle; hikâye, hakkımızda, neden biz paragrafları (2-3) |
| Seçenekler | Fiyatlar, paketler (2-4) |
| Yorumlar | Gerçek müşteri yorumları (1-4) |
| Liste | Saatler, adres, sık sorulanlar, karta girmeyen hizmetler, formlar |
| Kapanış | Tek başlık ve ana çağrı |

## Yığının sınırları

- Kart sayısı 2-6. Tek kart düz durur. 7 ve üstü hizmette en önemli 6'sı kart olur, kalanı LİSTE'ye gider (7 kart yazılırsa yığılma kapanır, kartlar alt alta dizilir).
- Kart adı en çok 4 kelime, açıklama en çok 25 kelime. Daha uzun metin karta sığmazsa kit yığılmayı kendisi kapatır.
- Yığılma yalnız geniş ekranda (860 pikselin üstü) ve hareket açıkken çalışır. Telefonda, JavaScript kapalıyken ve "hareketi azalt" açıkken kartlar alt alta, renkli ve tam okunur dizilir.
- Kart renkleri sırayla pembe, nane, sarı, mavi; beşinci kart yine pembedir. Renkler `ud.css` başındaki `--yg-1` ... `--yg-4` değerleridir.
- Açılış ile yığın arasına bölüm konmaz: ilk kartın üst kenarı ilk ekranın altında görünür.
