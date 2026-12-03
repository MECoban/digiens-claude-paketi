---
name: ust-duzey-site
description: Bir işletme sitesini ödüllü sitelerdeki görünüm ve harekete taşır (kaydırdıkça yana kayan galeri, üst üste binen bölümler, tam ekrana büyüyen görsel, kelime kelime koyulaşan paragraf, yumuşak kaydırma). İki durumda kullan. Birincisi sıfırdan site isteği, örneğin "lokantam için site yap". İkincisi var olan siteyi yükseltme isteği, örneğin "sitemi üst düzeye çıkar", "sitem sıradan duruyor", "siteme animasyon ekle". Çıktı düz HTML'dir, derleme gerekmez.
---

# Üst Düzey Site

Bu skill hazır ve denenmiş kitler taşır. Sen hareket kodu ya da stil yazmazsın. İşin dört adım: içeriği topla, sürümü seç, şablonu doldur, kontrol et.

Kullanıcı teknik biri değildir. Ona soru sorma, seçenek sunma, onay bekleme; tek seferde bitir. Tek istisna: işletmenin adı ve ne iş yaptığı hiçbir yerde yazmıyorsa (4. adım) yalnız onu sorarsın.

## Sürümler (bu skill klasöründe, `surumler/` altında)

Her sürüm ayrı bir görünüm ve ayrı bir kaydırma hareketidir. Her sürüm klasöründe:

- `KULLANIM.md`: o sürümde hangi fotoğrafın ve hangi içeriğin nereye gireceği.
- `kit/sablon.html`: sayfanın iskeleti; her bölümün üstünde ne zaman kullanılacağı yazılı.
- `kit/ud.css`, `kit/ud.js`, `kit/lenis.min.js`, `kit/lenis.css`: görünüm ve hareket. Bu dört dosyayı sitenin `ud/` klasörüne kopyala (her dosya için ayrı, sade bir `cp` komutu). Kopyalama komutu çalışmazsa her dosyayı oku ve tek karakterini değiştirmeden, kısaltmadan aynen yaz. İçlerini değiştirme, yanlarına yeni stil ya da betik dosyası ekleme. İki sürümün dosyalarını karıştırma.

| Klasör | Adı | Kaydırınca ne olur | Kime uyar | Fotoğrafsız | En az fotoğraf |
|---|---|---|---|---|---|
| `01-akis` | Akış | Fotoğraflar cümlenin iki yanından farklı hızda geçer; küçük bir görsel tam ekrana büyür. | Mekânı ve atmosferi önemli olanlar: lokanta, otel, pansiyon, emlak, düğün mekânı, spa. | zayıf | 4 |
| `02-yatay` | Yatay | Aşağı kaydırma, yana kayan bir galeriye döner. | Gösterecek ürünü ya da işi olanlar: lokanta, kafe, pastane, mobilya, mimar, fotoğrafçı, butik. | çalışır | 0 |
| `03-katman` | Katman | Bölümler üst üste kapanır; alttaki küçülür ve kararır. | Net bir cümlesi olan, ciddi duran işler: avukat, danışman, mimar, ajans, klinik, atölye. | güçlü | 0 |
| `04-manifesto` | Manifesto | Dev paragraf kaydırdıkça kelime kelime koyulaşır. | Söyleyecek sözü olan, fotoğrafı az ya da hiç olmayanlar: danışman, eğitmen, dernek, ajans, yazar, koç. | güçlü | 0 |
| `05-yigin` | Yığın | Hizmet kartları renk renk üst üste yığılır. | Birbirinden ayrı 2-6 hizmeti ya da paketi olanlar: güzellik salonu, spor salonu, kurs, kreş, kafe, klinik. | güçlü | 0 |
| `06-sabit` | Sabit | Sol taraf sabit durur, sağ taraf akar; okunan satırın fotoğrafı solda belirir. | Çok bilgisi ve uzun listesi olanlar: muhasebeci, klinik, tamirci, servis, danışman, kurum. | güçlü | 0 |
| `07-cift` | Çift şerit | İki fotoğraf sütunu zıt yönde kayar, ortada metin sabit durur. | Görüntüsü zarif işler, en az 6 fotoğrafla: kuaför, güzellik, çiçekçi, butik, takı, düğün, pastane. | zayıf | 6 |
| `08-serit` | Şerit | Dev yazı satırları kaydırmayla sağa sola kayar, aralarından fotoğraf geçer. | Sesi yüksek, enerjik işler: lokanta, burgerci, kahveci, spor salonu, berber, etkinlik, tur. | güçlü | 0 |
| `09-adimlar` | Adımlar | Sabit sahnede dev sayaç döner; fotoğraf ve metin adım adım değişir. | İşi adım adım ilerleyenler: diş kliniği, usta, tadilat, oto servis, eğitim, danışmanlık süreci. | çalışır | 0 |
| `10-tunel` | Tünel | Fotoğraflar derinlikten öne doğru gelip ekrandan çıkar. | Cesur ve genç işler, en az 5 fotoğrafla: etkinlik, stüdyo, fotoğrafçı, sokak lezzeti, mağaza. | zayıf | 5 |

## 1. Durumu anla

Çalışma klasörüne bak.

- İçinde bir site varsa (`index.html`): **yükseltme**. Var olan metinler aynen korunur.
- Site yoksa: **sıfırdan**. Bilgiyi şu sırayla topla: kullanıcının yazdığı cümle, klasördeki `CLAUDE.md` ve diğer yazılı dosyalar.

Fotoğrafları bul: `fotograflar/`, `images/`, `img/`, `assets/` ve var olan sitenin kullandığı görseller. Her fotoğrafı aç ve bak. Ne gösterdiğini, yatay mı dikey mi olduğunu, eni ve boyunu not et. Logo, ikon ve çizimler fotoğraf sayılmaz.

## 2. Yükseltmeden önce yedek al

İlk işin budur, hiçbir dosyayı değiştirmeden önce yapılır.

- Önce daha önce yedek alınmış mı bak: sitede içinde `yedek-notu.txt` dosyası olan bir klasör varsa (`eski/`, `eski-yedek/` gibi) o, bu skill'in aldığı ilk yedektir, yani sitenin asıl hâlidir. Ona dokunma, yeni yedek alma; üzerine yazılırsa asıl site kaybolur. İçerik kaynağın şimdiki `index.html` ile birlikte o klasördeki `index.html` dosyasıdır.
- Öyle bir klasör yoksa yedek al. Yedek klasörü sitede henüz olmayan bir klasördür: `eski/`; o varsa `eski-yedek/`; o da varsa `eski-yedek-2/`, `eski-yedek-3/` diye sayıyı artırarak ilk boş ad. Var olan bir klasörün içine asla yedek kopyalama ve o klasördekileri içerik kaynağı sayma: o klasör kullanıcınındır.
- `index.html` dosyasını ve onun bağlandığı yerel stil ile betik dosyalarını, klasör yollarını bozmadan yedek klasörüne kopyala (`css/site.css` ise `eski/css/site.css`).
- Yedek klasörüne `yedek-notu.txt` adında bir dosya yaz. İçeriği tek satır: `Bu klasör sitenin yenilenmeden önceki hâlidir. Silmeyin.`
- Kopyaların yerinde olduğunu gördükten sonra yenisini yaz.
- Aşağıda `eski/` yazan her yerde kendi yedek klasörünün adını kullan.
- Kit klasörü de aynı kurala uyar. Yedeği bu çalıştırmada aldıysan kit dosyaları sitede henüz olmayan bir klasöre konur: `ud/`; o varsa `ud-kit/`; o da varsa `ud-kit-2/` diye sayıyı artırarak ilk boş ad. Var olan bir klasöre kit dosyası kopyalama: içindekiler başka sayfaların kullandığı dosyalar olabilir. Site daha önce yükseltilmişse (işaretli yedek klasörü varsa) şimdiki `index.html` kit dosyalarını hangi klasörden yüklüyorsa o klasör bu skill'indir; yeni kit dosyalarını oraya koy. Sayfadaki dört dosya yolunu kit klasörünün adıyla yaz.
- Diğer sayfalara dokunma.

## 2b. Çalışan şeyleri bozma

Yeni sayfa eski görünüm dosyalarını yüklemez. Ama sitede iş gören her şey aynen taşınır:

- Her `<form>` bloğu bütün özellikleriyle (`action`, `method`, alan adları, gizli alanlar) olduğu gibi kalır. Kit forma yalnız görünüm verir.
- Formu gönderen, ziyaretçi sayan (analytics, pixel), harita, rezervasyon aracı, sohbet penceresi, WhatsApp düğmesi gibi şeyleri çalıştıran betik ve gömme kodları aynen kalır.
- Yalnız eski görünüm stili ve eski animasyon betiği bırakılır. Bir betiğin ne yaptığından emin değilsen koru ve sonunda söyle.
- Korunan her betiği oku: aradığı `id`, sınıf ve `name` değerleri (örneğin `getElementById('randevu')`, `querySelector('.form')`) yeni sayfada aynı öğelerin üstünde aynen durur. Betiklerin sırası ve sayfadaki yeri (`<head>` içinde ya da sayfa sonunda) değişmez.
- `<head>` içindeki başlık, açıklama, paylaşım görseli ve site simgesi satırları kalır.

## 3. Sürümü seç

Kullanıcıya sorma, kendin seç. Sırayla:

1. Kullanıcı bir sürümün adını söylediyse (örneğin "yatay sürümle yap") onu kullan. Fotoğrafı o sürümün "En az fotoğraf" değerinden azsa yine o sürümü kur, sonunda kaç fotoğraf daha gerektiğini söyle.
2. Elindeki fotoğraf sayısı bir sürümün "En az fotoğraf" değerinden azsa o sürüm aday değildir. O sürümün hareketi az fotoğrafla ya hiç kurulmaz ya da zayıf kalır.
2b. Fotoğraf sayısı 0 ya da 1 ise yalnız "Fotoğrafsız" sütununda **güçlü** yazan sürümler adaydır.
3. Adaylar arasından, "Kime uyar" sütunu işletmeye en yakın olanı seç.
4. Birden çok sürüm aynı derecede uyuyorsa: uyan sürümleri tablodaki sırayla diz. İşletme adındaki harfleri say (boşluk sayılmaz), uyan sürüm sayısına böl. Kalan 0 ise dizinin birincisini, 1 ise ikincisini, 2 ise üçüncüsünü al. Örnek: üç sürüm uyuyor, ad 9 harfli; 9'un 3'e bölümünden kalan 0, birinci sürüm. Böylece aynı işi yapan iki işletme aynı siteyi almaz.

Seçtiğin sürümün `KULLANIM.md` ve `kit/sablon.html` dosyalarını oku. Bundan sonraki her şey o sürümün dosyalarına göre yapılır.

## 4. Metin kuralları

**Yükseltmede:**
- Sitedeki her görünür metin yeni sayfada kelimesi kelimesine yer alır: başlıklar, paragraflar, fiyatlar, saatler, adres, telefon, yorumlar, düğme yazıları.
- Metni kısaltma, düzeltme, yeniden yazma. Yeni cümle ekleme.
- Bir metin hiçbir bölüme uymuyorsa LİSTE kalıbına koy. Hiçbir metin dışarıda kalmaz.
- Bağlantıların adresleri (`href`) ve formların alanları aynen kalır.

**Sıfırdan:**
- İşletmenin adı hiçbir yerde yazmıyorsa tek bir soru sor: adı ne ve ne iş yapıyor. Başka soru sorma.
- Başlık ve tanıtım cümlelerini sen yazarsın: kısa, somut, işletmenin gerçekten yaptığı işi söyleyen cümleler. Süslü söz yok ("hayalinizdeki", "kalitenin adresi", "fark yaratan" gibi).
- Şunları asla uydurma: telefon, adres, fiyat, çalışma saati, müşteri yorumu, kuruluş yılı, ödül, sayı. Elinde yoksa o bölümü sil ve sonunda kullanıcıya "şunları verirsen eklerim" diye yaz.

**İkisinde de:**
- Başlıkların içinde tek tek kelimeleri italik, kalın ya da renkli yapma. Başlık tek biçimde durur.
- Emoji, ikon, rozet, kart gölgesi, renk geçişi ekleme.

## 5. Fotoğrafları ve içeriği yerleştir

Seçtiğin sürümün `KULLANIM.md` dosyasındaki iki tabloya uy: fotoğraf sayısına göre hangi bölümlerin kurulacağı ve hangi içeriğin hangi bölüme gireceği. Sitenin `index.html` dosyasını o sürümün `kit/sablon.html` dosyasından üret. Bölüm sırası şablondaki gibidir. Kullanılmayan bölüm tümüyle silinir.

Her sürümde geçerli kurallar:

- Başka yerden fotoğraf alma, internetten görsel bağlama, yer tutucu kutu koyma.
- Her `<img>` için gerçek `width` ve `height` değerlerini yaz. Açılış dışındaki hepsine `loading="lazy"`. Alt metin fotoğrafta ne göründüğünü söyler.
- Fotoğrafın eni 2000 pikselden büyükse ve Mac'te çalışıyorsan küçültülmüş bir kopya üret ve sayfada onu kullan: `sips -Z 1920 fotograflar/dosya.jpg --out fotograflar/dosya-1920.jpg`. Çıktı adı asla aslıyla aynı olmaz; asıl dosyaya dokunma. Küçültemiyorsan olduğu gibi kullan ve sonunda söyle.
- Fiyat ya da kısa bilgi için ayrılmış yere yalnız kısa değer girer: rakam ve birim, en çok 12 karakter (`₺950`, `180-320 lira`). "Kişi başı", "başlangıç", "ortalama" gibi sözler yanındaki açıklamaya yazılır.
- Ana çağrı düğmesi gerçek bir yere gider: var olan adres, `tel:`, WhatsApp bağlantısı, `mailto:` ya da sayfadaki form. Hiçbiri yoksa düğmeyi ve telefondaki sabit çubuğu sil, sonunda iste.
- Telefonda üst menü görünmez. Üst menüdeki her bağlantı alt bilgideki "Sayfalar" sütununda da yer alır.
- Üst menüde en çok 4 bağlantı. Her biri sayfadaki bir bölümün `id` değerine ya da var olan bir sayfaya gider.
- Şablondaki `class` adlarını, `data-ud` işaretlerini ve iç içe kutu düzenini değiştirme. Hareket bunlara bakarak çalışır.
- `<head>` içindeki küçük betik satırı, yazı tipi satırı ve sayfa sonundaki iki `<script>` satırı aynen kalır.
- `style` özelliği ekleme. Şablonda zaten olanlar kalır.
- Şablondaki yorum satırlarında yazan sınırlara uy (kelime sayısı, öğe sayısı).

## 6. Bitirmeden önce kontrol et

1. `index.html` içinde `[[` ara. Hiç kalmamalı.
2. Sayfadaki her `src` ve yerel `href` için dosyanın gerçekten var olduğunu doğrula.
3. Kit klasöründe (`ud/` ya da seçtiğin ad) dört kit dosyası var mı ve seçtiğin sürümün dosyaları mı, bak.
4. Yükseltmede: `eski/index.html` içindeki görünür metinleri tek tek yeni sayfada ara. Eksik kalan varsa ekle.
5. Yükseltmede: `eski/index.html` içindeki her `<form>` ve her `<script>` için yeni sayfada karşılığına bak. Bilerek bıraktığın yalnız eski görünüm betiği olmalı.
6. Sıfırdan: uydurulmuş telefon, fiyat, yorum, yıl var mı bak. Varsa sil.

## 7. Kullanıcıya ne söyleyeceksin

Kısa ve sade, teknik terim kullanmadan, en çok 8 satır:

- Ne yaptığın (tek cümle), hangi görünümü seçtiğin (adıyla, tek cümle) ve siteyi nasıl açacağı: `index.html` dosyasına çift tıklaması yeter.
- Başka bir görünüm isterse ne yazacağı: örneğin "katman sürümüyle yap".
- Yükseltmeyse: eski hâlin hangi klasörde durduğu (yedek klasörünün adını yaz), geri dönmek için oradaki dosyaları ana klasöre geri kopyalamanın yettiği, ve yalnız ana sayfanın yenilendiği (başka sayfalar varsa eski görünümde kalır).
- Eksik fotoğraf varsa hangi fotoğrafları çekmesi gerektiği. Somut yaz: "dükkânın dışarıdan geniş bir fotoğrafı (yatay)", "çalışırken bir fotoğraf", "en çok satan üç ürünün her birinden birer fotoğraf". Altıya tamamlayacak kadar iste.
- Sıfırdansa: eklemek için beklediğin bilgiler (telefon, adres, saatler, fiyat, yorum).
- Dosyaları nasıl kopyaladığını, hangi komutun çalışıp çalışmadığını anlatma; kullanıcının işine yaramaz.
