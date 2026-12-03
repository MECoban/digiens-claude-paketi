# Sürüm 10 — Tünel

**İmza an:** fotoğraflar derinlikten öne doğru gelir: ortada işletmeyi anlatan cümle sabit dururken 5-8 fotoğraf sırayla küçük ve soluk doğar, büyüyerek ekranın farklı köşelerinden dışarı kayar.
**Kime uyar:** elinde en az 5 iyi fotoğrafı olan, canlı ve cesur görünmek isteyen işletmeler: lokanta, kafe, burgerci, pastane, kahve dükkânı, bar, spor salonu, dövme stüdyosu, berber, etkinlik ve organizasyon, fotoğrafçı, oto yıkama ve kaplama.
**Fotoğrafsız:** zayıf
**Yazı tipi satırı:** `Syne` (700, 800) ve `Onest` (400, 500, 600, 700, 800). Tek satırdır, aynen kalır. Başlıklar Syne; gövde, fiyatlar ve ₺ işareti Onest (Syne'de ₺ yok).

**Görünüm:** zemin canlı sarı (#ffd60a), yazı siyah (#111111), ikincil yazı %70 opak. Koyu bölümlerde tersi: siyah zemin, sarı yazı. Başka renk yok. Köşeler keskin, fotoğraflar çerçevesiz.

## Fotoğraf sayısına göre

Fotoğrafların yeri TÜNEL bölümüdür. Tünel en az 5 fotoğrafla kurulur; daha azında fotoğraflar hareket etmez, cümlenin altında düz ızgara olarak durur. Açılışa ve kapanışa fotoğraf konmaz.

| Fotoğraf | Ne kurulur |
|---|---|
| 0 | Tünel yok. TÜNEL bölümüne `ud-tunel--duz` yazılır, `ud-tunel__fotolar` bloğu silinir: cümle tek başına iri yazıyla kalır. Hizmet satırları ve hikâye fotoğrafsız. Sayfa sarı siyah bir yazı sayfası olur; imza an yoktur. Bu sürümün en zayıf hâli, başka sürüm seçmek daha doğru. |
| 1 | Tünel yok (`ud-tunel--duz`). Cümlenin altında tek geniş fotoğraf. |
| 2 | Tünel yok (`ud-tunel--duz`). Cümlenin altında yan yana iki fotoğraf. |
| 3-4 | Tünel yok (`ud-tunel--duz`). Cümlenin altında 3 fotoğraf tek sıra, 4 fotoğraf ikişerli iki sıra. Hizmet satırları ve hikâye fotoğrafsız. |
| 5-7 | Tünel: fotoğrafların hepsi. Hizmet satırları ve hikâye fotoğrafsız. |
| 8 ve üstü | Tünel: 5-8 fotoğraf. Tünele 5 ayrıldıktan sonra kalan fotoğraf her hizmet satırına birer tane yetiyorsa satırlara, bir tane daha varsa hikâyeye konur; artanı tünele eklenir (tünel en çok 8). Kalanı kullanılmaz. |

- Tünel sırası: art arda gelen iki fotoğraf birbirine benzemesin (iki tabak, iki mekân yan yana gelmesin). En çarpıcı fotoğraf ilk sıraya.
- Tünelde ve düz ızgarada fotoğraf 3:2 kutuya kırpılır: yatay fotoğraf en iyisi, dikey fotoğrafın üstü ve altı kesilir.
- Hizmet satırı fotoğrafı: o hizmeti gösteren fotoğraf. Satırların ya hepsi fotoğraflı ya hepsi fotoğrafsız kurulur.
- Hikâye fotoğrafı dikey kırpılır (4:5): mekânı ya da ekibi gösteren fotoğraf.
- Aynı fotoğraf iki kez kullanılmaz. Birbirinin benzeri iki fotoğraftan (aynı mekânın iki açısı) yalnız biri kullanılır.

## İçerik nereye girer

| Bölüm | İçine giren | Sınır |
|---|---|---|
| Açılış | Yer ya da kısa bilgi satırı, ana başlık, tek cümle açıklama, ana çağrı, ikinci bağlantı | Başlık en çok 9 kelime; fotoğraf girmez |
| Tünel (imza) | İşletmeyi anlatan cümle, fotoğraflar | Cümle en çok 25 kelime; 5-8 fotoğraf |
| Hizmetler (siyah) | Hizmetler ya da ürünler: ad, kısa bilgi (fiyat, süre), açıklama, isteğe bağlı fotoğraf | 2-6 satır; fazlası Liste'ye |
| Hikâye | Hikâye, hakkımızda, neden biz; isteğe bağlı tek fotoğraf | 2-3 kısa paragraf, başlıkları 1-2 kelime |
| Seçenekler | Fiyatlar, paketler | 2-4 sütun; değer kısa olsun (₺1.650 gibi, en çok 8 karakter). Uzun değer ("1400 liradan başlar") taşmaz ama iri yazıyla iki üç satıra bölünür |
| Yorumlar (siyah) | Gerçek müşteri yorumları | 1-4 yorum |
| Liste | Saatler, adres, sık sorulanlar, satıra girmeyen hizmetler, formlar | Birden çok kez kullanılabilir |
| Kapanış (siyah) | Tek başlık ve ana çağrı | Başlık en çok 5 kelime |
| Alt bilgi, telefon çubuğu | Bağlantılar, iletişim, saatler; telefonda 1-2 ulaşım bağlantısı | |

## Tünelin sınırları

- Tünel telefonda da çalışır: fotoğraflar dik ekranda yukarı ve aşağı açılır, sahne alttaki ulaşım çubuğunun üstünde kalan alana ortalanır.
- JavaScript kapalıyken, cihazda "hareketi azalt" açıkken ve 5'ten az fotoğrafta bölüm düz hâlindedir: cümle üstte, fotoğraflar altında ızgara. Hiçbir fotoğraf ya da yazı gizli kalmaz.
- Uzun cümlede kit yazıyı kendisi küçültür. Cümle yine de sahnenin ortasına sığmıyorsa (çok uzun cümle, yatık tutulan telefon) tüneli kapatır, düz ızgara kalır.
- Tünele 8'den çok fotoğraf yazılırsa ilk 8'i girer; kalanı yalnız düz hâlde görünür. Fazlasını yazma.
- Sürüm bir yazı tipi sınırı taşır: Syne çok geniş bir ailedir. Başlıklarda 14 harften uzun kelime telefonda ortasından bölünür; böyle bir kelime varsa başlığı yeniden kur ya da başka sürüm seç.
- Siyah bölümlerde `ud-siyah` ile `data-ud-koyu` birlikte yazılır.
- AÇILIŞ ile TÜNEL arasına bölüm konmaz: ilk fotoğraf, açılış ekrandan çıkarken yola çıkar.
