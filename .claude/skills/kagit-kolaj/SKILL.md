---
name: kagit-kolaj
description: EnbiyAnaliz için yırtık kâğıt katman (kolaj) tarzında 9:16 animasyon yapar. Kullanıcı "kâğıt tarzı", "kolaj", "alâmet videosundaki gibi", "bu animasyonlar gibi" dediğinde ya da yeni bir âyet videosu bu görünümde istendiğinde kullan.
---

# Yırtık kâğıt kolaj animasyonu

Örnek proje: `enbiya-04-kagit/`. Yeni video için bu klasörü kopyala, sahneleri değiştir. Ücretli araç gerekmez; bütün resimler kodla boyanır.

## Önce
- Önce senaryo konuşulur, kullanıcı onaylamadan çizilmez.
- **Tek göz yasağı:** daire içinde daire, ortası parlak ya da koyu daire, badem biçimi, merkezden açılan geçiş yok. İç içe halkalı bulut da göze benzer; `bulut()` kümeleri yan yana bindirir. Her dökümde buna bak.
- Ekranda ve seste Arapça yok. Peygamber ve sahabe figürü yok; sıradan insan yalnız arkadan, yüzsüz.
- Meal acikkuran.com'daki Diyanet metniyle birebir; âyet etiketi yalnız mealde. "Allah ise…" sahnesinde ışık, hâle yok.

## Görünümün tarifi
1. Sahne düz bir zeminle başlar; gökyüzü, bulut, uzak dağ, tepe, yer, ana nesne sırayla kenarlardan ya da alttan kayar, hafifçe aşıp oturur (`gir`, 0,5–0,8 sn; bütün kurulum ~1 sn).
2. Her parçada beyaz yırtık kenar, kâğıt dokusu ve altına düşen gölge vardır. Yandan bakış; tepeden bakış yok.
3. Kurulumdan sonra küçük canlı hareketler sürer: atkı, yaprak, bulut, hafif kamera (`sal`, `Kam`).
4. Sahneler büyük bir kâğıt sayfa gibi üst üste gelir (`Sayfa`, alttan ve sağdan dönüşümlü).
5. Her yazı satırı ayrı bir krem kâğıt şerittir (`Serit`), söylendiği anda yapışır. Vurgu italik, kiremit rengi.
6. Anlam hareketle anlatılır: balon yırtılır altından gerçek çıkar, kartlar tek tek düşer, kabuk yırtılınca halkalar görünür.

## Dosyalar
- `boya/kagit.py`: motor (`Katman`, `.parca`, `.kaydet`, `zemin`, `bulut`, `tepe`, `dagsira`, `yaprak`, `govde`, `tas`, `cim`). `boya/kisi.py`: arkadan insan. `boya/bak.py`: hızlı önizleme (`/` yeni kare).
- `boya/liste.py`: parça boyutlarını `src/k.json`'a yazar; her boyamadan sonra çalıştır.
- `src/lib.tsx` (`K`, `Kam`, `Sayfa`, `gir`, `sal`), `src/sahneler.tsx`, `src/Kagit.tsx`.
- `plan.py`: sahne ve şerit zamanlarını anlatım dosyalarının süresinden çıkarır, 60 sn'ye sığdırır, kısa kalan yazıyı "KISA" diye uyarır.
- `audio/sound.py`: davulsuz müzik, kâğıt efektleri, anlatım; konuşurken yatak kısılır.
- `araclar/boya.sh` → `araclar/kareler.sh SAYFA t1 t2…` → `araclar/film.sh CIKTI.mp4`.

## Ses
- Anlatım: ElevenLabs "Cem - Deep documentary narrator" (`mScWJwY9Ty24PwwvyNcA`). `audio/vo/v00.wav…` olarak bölünür. Hak yoksa `audio/vo_kilavuz/` kullanılır (`kilavuz_tts.py`, sherpa-onnx==1.12.40, ücretsiz) ve teslimde geçici olduğu söylenir.
- ElevenLabs çağrısını asla tekrarlama; her çağrı hak harcar.

## Teslim öncesi
Bütün filmi 1 sn aralıkla dök ve bak; süre ≤60 sn, ≈ −14 LUFS; son kare ilk kareye bağlanır; yazılar tamamlandıktan sonra ≥1,5 sn kalır. Ses yalnız ölçülür, dinlenemez: kullanıcıya söyle.
