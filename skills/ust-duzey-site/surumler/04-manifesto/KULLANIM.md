# Sürüm 04 — Manifesto

**İmza an:** dev bir paragraf, kaydırdıkça kelime kelime koyulaşır. Okuma hızı kaydırmaya bağlıdır.
**Kime uyar:** söyleyecek sözü olan, fotoğrafı az ya da hiç olmayan işletmeler: danışman, avukat, mimar, ajans, atölye, klinik, lokanta, dernek. Fotoğrafsız hâli en güçlü hâlidir.
**Kime uymaz:** işi fotoğrafla satılanlar (ürün kataloğu, galeri ağırlıklı işler). Onlar için görselli bir sürüm seçilir.
**Görünüm:** beyaz zemin, tek renk kırmızı (#e10600) yazı. Koyu bölüm yerine kırmızı zeminli, beyaz yazılı bölüm. Siyah ve gri yok.
**Yazı tipi satırı:** `Archivo` genişlik eksenli (`wdth,wght@62..125,400..700`). Satır aynen kalır; `wdth` olmadan geniş başlıklar çalışmaz.

## Fotoğraf sayısına göre

Fotoğraf bu sürümde ikincildir: yalnız MANİFESTO bölümünde, dev paragrafların arasında, küçük ya da orta boy durur. Açılışa, hizmet satırlarına ve kapanışa fotoğraf girmez.

| Fotoğraf | Kurulan görselli bölümler |
|---|---|
| 0 | Hiçbiri. Manifesto'daki `figure` blokları silinir; başka hiçbir şey değişmez. En güçlü hâl. |
| 1 | Manifesto: ilk dev paragraftan sonra, sağda (`ud-ara ud-ara--sag`). |
| 2 | Manifesto: iki ayrı paragraftan sonra; ilki sağda, ikincisi solda. |
| 3-4 | Manifesto: her biri ayrı bir paragraftan sonra, sırayla sağ, sol, sağ, sol. |
| 5 ve üstü | En iyi 3-4 fotoğraf seçilir, yukarıdaki gibi konur. Kalanı kullanılmaz. |

- Fotoğraf sayısı dev paragraf sayısını geçmez; iki fotoğraf art arda konmaz.
- Fotoğraf, önündeki paragrafın anlattığı şeyi göstermeli. Uymayan fotoğraf konmaz.
- Aynı fotoğraf iki kez kullanılmaz.

## İçerik nereye girer

| Bölüm | İçine giren | Sınır |
|---|---|---|
| Açılış | Ana başlık, tek cümle açıklama, ana çağrı, ikinci bağlantı | Başlık en çok 9 kelime |
| Manifesto (imza) | İşletmeyi anlatan cümle (ilk dev paragraf) ve hikâye paragrafları | 1-4 dev paragraf, her biri en çok 40 kelime |
| Manifesto devamı | Dev paragraflara sığmayan uzun hikâyenin kalanı, olağan boyda | Yalnız hikâye 4 paragrafı ya da 150 kelimeyi aşıyorsa |
| Büyük satırlar | Hizmetler ya da ürünler: ad, kısa bilgi (fiyat), açıklama | 2-6 satır; fazlası Liste'ye |
| Seçenekler (kırmızı) | Fiyatlar, paketler | 2-5 satır |
| Yorumlar | Gerçek müşteri yorumları | 1-4 yorum |
| Liste | Saatler, adres, sık sorulanlar, 6'yı aşan hizmetler, formlar | Birden çok kez kullanılabilir |
| Kapanış (kırmızı) | Tek başlık ve ana çağrı | Başlık en çok 5 kelime |
| Alt bilgi, telefon çubuğu | Bağlantılar, iletişim, saatler; telefonda 1-2 ulaşım bağlantısı | |

## Dikkat

- Dev paragrafın içine bağlantı ya da kalın yazı konmaz. Konursa o paragraf kelimelere bölünmez, baştan tam renkte durur.
- Dev paragraf metni kısaltılmaz ya da yeniden yazılmaz. 40 kelimeyi aşan paragraf cümle sınırından ikiye bölünür.
- Kırmızı bölümlerde `ud-kirmizi` ile `data-ud-koyu` birlikte yazılır.
- Hareket kapalıyken (JavaScript yok ya da cihazda "hareketi azalt" açık) bütün kelimeler tam renkte, sayfa düz yazı olarak durur.
