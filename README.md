# Turbino

Oyuncak arabalarla dev bir mahallede geçen 3D yarış oyunu. Tarayıcıda çalışır (three.js), telefonda ve bilgisayarda oynanır.

- 1 pist (sokak), 8 araba, 5 rakip, 3 zorluk
- Jokerler: yağ, bomba, roket, turbo, ses dalgası
- Telefon: gaz otomatik, solda direksiyon, sağda joker, kaydırma, fren
- Bilgisayar: ok tuşları, boşluk (kaydırma), Enter (joker)

## Dosyalar

| Dosya | İçerik |
|---|---|
| `src/head.html` | Sayfa, menü ve arayüz stili |
| `src/1base.js` | Sahne, ışık, dokular, pist çizgisi (`curve`), rampa listesi |
| `src/2world.js` | Yol, kaldırım, evler, bitkiler, eşyalar |
| `src/3cars.js` | 8 araba: özellikler (`CARS`) ve modeller |
| `src/4game.js` | Ses, parçacıklar, jokerler, sürüş fiziği (`step`), rakipler (`ai`) |
| `src/5ui.js` | Görüntü efektleri, kamera, menü, kontroller, oyun döngüsü |
| `tex/` | Fotoğraf dokuları (renk ve `_n` kabartma) |

`index.html` elle düzenlenmez. `src/` içinde değişiklik yapıp `./build.sh` çalıştırılır.
Yerelde denemek için: `python3 -m http.server`, sonra `http://localhost:8000`.

## Sık ayarlar

- Araba özellikleri: `3cars.js` → `CARS`, `st: [hız, tutuş, denge]`
- Genel hız: `4game.js` → `step` içindeki `base` ve `acc`
- Joker sıklığı: `4game.js` → `giveItem`
- Rakip zorluğu: `4game.js` → `LVL`

## Kaynaklar

Dokular [Poly Haven](https://polyhaven.com), CC0. 3D motor [three.js](https://threejs.org), MIT.
