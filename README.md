# Turbino

**Oyna:** https://meistergames.github.io/turbino/

Oyuncak arabalarla dev bir mahallede geçen 3D yarış oyunu. Tarayıcıda çalışır (three.js), telefonda ve bilgisayarda oynanır.

- 6 pist (sokak, evin içi, çocuk parkı, plaj, garaj, okul), 8 araba, 5 rakip, 3 zorluk
- Jokerler: yağ, bomba, roket, turbo, ses dalgası, bowling topu
- Telefon: gaz otomatik, solda direksiyon, sağda joker, kaydırma, fren
- Drift turbosu: virajda kaydır, enerji dolsun, bırakınca turbo (mavi, turuncu, mor)
- Çevrimiçi: 2–6 oyuncu, 4 harfli oda kodu veya davet linki, boş yerleri botlar doldurur
- Bilgisayar: ok tuşları, boşluk (kaydırma), Enter (joker)

## Dosyalar

| Dosya | İçerik |
|---|---|
| `src/head.html` | Sayfa, menü ve arayüz stili |
| `src/1base.js` | Sahne, ışık, dokular, pist çizgisi (`curve`), rampa listesi |
| `src/2world.js` | Yol, kaldırım, evler, bitkiler, eşyalar |
| `src/3cars.js` | 8 araba: özellikler (`CARS`) ve modeller. Gövdeler yan görünüş eğrilerinden örülür (`loft`); cam, şerit ve numara boya gölgelendiricisinde (`5hava.js`). Direksiyon hassasiyeti Grafik menüsünde (`scn.dir`) |
| `src/3ev.js` | Evin içi pisti |
| `src/3park.js` | Çocuk parkı pisti (salıncak, atlıkarınca, tahterevalli, kaydırak) |
| `src/3plaj.js` | Plaj pisti (dalga: `seaL`, derin/ıslak kum, yengeçler) |
| `src/3garaj.js` | Garaj pisti (lift, kayan kapı, lastikler). Hareketli engelde rakiplerin zamanlaması `HINT` ile verilir |
| `src/3okul.js` | Okul pisti (zil: koridorun açık tarafı 9 sn'de bir değişir) |
| `src/4pist.js` | Pist yükleme (`loadTrack`), yeni pist `TRACKS.push` ile eklenir |
| `src/4game.js` | Ses, parçacıklar, jokerler, sürüş fiziği (`step`), rakipler (`ai`) |
| `src/5ui.js` | Görüntü efektleri, kamera, menü, kontroller, oyun döngüsü |
| `src/6kupa.js` | Kupa modu: pist sırası (`CUPO`), puanlar (`PTS`), puan tablosu, kürsü |
| `src/5efekt.js` | 16 grafik ayarı, kalite kademeleri ve ayar ekranı (`GFX`, `GP` hazır ayarlar, `gfxApply`) |
| `src/5hava.js` | Gün saati (`SAAT`), hava, sokak lambası ışığı, lastik izi, araba kiri, ağır çekim tekrar, ayar ekranı |
| `src/5model.js` | Gerçek eşya modellerini yükler, yakındakileri çizer |
| `src/2esya.js` | Eşyaların yerleri, `tools/yerlestir.py` üretir |
| `mdl/` | Poly Haven modelleri (küçültülmüş glb) |
| `src/6net.js` | Çevrimiçi yarış: oda, eşitleme, uzaktaki arabalar (`remStep`), joker olayları |
| `src/7son.js` | Açılış |
| `lib/` | PeerJS 1.5.5 (telefonları doğrudan bağlar) |
| `ico/` | Arayüz ikonları, `tools/ikon.html` içindeki 3D modellerden üretilir |
| `tex/` | Fotoğraf dokuları (renk ve `_n` kabartma) |

`index.html` elle düzenlenmez. `src/` içinde değişiklik yapıp `./build.sh` çalıştırılır.
Yerelde denemek için: `python3 -m http.server`, sonra `http://localhost:8000`.

## Sık ayarlar

- Zemin kuralları: `1base.js` → `SURF`. Her pist farklı arabayı öne çıkarır: sokak tutuş ve denge, ev hız ve drift
- Pist: `1base.js` → `SOKAK`, `3ev.js` → `EV`, her nokta `[x, z, yarı genişlik]`. `SP[i]` o noktanın pist üzerindeki yeri, eşyalar buna göre dizilir (`2world.js` → `props`)
- Su birikintileri: `wet(yer, yan, yarıçap)`, rampalar: `ramp(yer, yan, uzunluk, yarı genişlik, yükseklik)`
- Araba özellikleri: `3cars.js` → `CARS`, `st: [hız, tutuş, denge]`, `of` arazi yeteneği (kum), `zip` temiz inişte küçük turbo, `tmp` tampon (çarpınca karşısındaki savrulur), `ust` her zemine uyum
- Genel hız: `4game.js` → `step` içindeki `base` ve `acc`
- Joker sıklığı: `4game.js` → `giveItem`
- Drift turbosu: `4game.js` → `DT` (dolma eşikleri), turbo süreleri `step` içinde
- Rakip zorluğu: `4game.js` → `LVL`

## Çevrimiçi nasıl çalışır

Telefonlar WebRTC ile doğrudan bağlanır; PeerJS'in ücretsiz sunucusu sadece birbirlerini bulmalarını sağlar. Herkes kendi arabasını hesaplar, odayı kuran botları yürütür. İsabete vurulan arabanın sahibi karar verir. Oyunun bir web adresinde durması gerekir (GitHub Pages), Claude önizlemesinde bağlantı kapalıdır.

## Kaynaklar

Eşya modelleri [Poly Haven](https://polyhaven.com), CC0.

Dokular [Poly Haven](https://polyhaven.com), CC0. 3D motor [three.js](https://threejs.org), MIT. Bağlantı [PeerJS](https://peerjs.com), MIT.
