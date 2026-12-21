# Enbiyâ 4 – "Kimse duymadı" – SENARYO v2
v1 puanı 8,0/10. Bu sürümde 7 düzeltmenin hepsi işlendi: kanca, tempo, inanç hassasiyeti, görsel risk,
kişisel bağ, yorum sorusu, döngü.

## Âyet (doğrulandı)
- Arapça (acikkuran.com/21/4): قَالَ رَبّ۪ي يَعْلَمُ الْقَوْلَ فِي السَّمَٓاءِ وَالْاَرْضِۘ وَهُوَ السَّم۪يعُ الْعَل۪يمُ
- Diyanet meali (birebir): "Peygamber, onlara dedi ki: "Rabbim yerdeki ve gökteki her sözü bilir. O, hakkıyla işitendir, hakkıyla bilendir.""
- Tilavet: Alafasy 021004 (everyayah.com), 10,97 sn. Whisper ile doğrulandı. Kelime zamanları: `audio/tilavet/Alafasy_021004-words.json`.
- Fısıltı metni, 3. âyetin Diyanet mealinden birebir: "Bu da ancak sizin gibi bir insan…"

## Fikir
Kamera fısıltıdan uzaklaştıkça fısıltının yazısı netleşir. Mesaj "yukarıdan duyuldu" değil:
**uzaklık da yakınlık da sözü saklamaz**. Kamera yükselir, sonra fısıltıya geri iner (gök ve yer, âyetteki sıra).
Gizli konuşmanın cevabı öfke ya da kavga değil, tek cümle. Strateji: fısıltıya fısıltıyla karşılık verilmez; söz bilene bırakılır.

## Akış (~54 sn)
| Sn | Sahne | Görüntü | Yazı / anlatım (Cem) |
|---|---|---|---|
| 0–3 | **Kanca** | İlk karede yakın plan: 4 baş (tepeden), aralarında fener ışığı. Ortada büyük, altın kenarlı fısıltı baloncuğu; içindeki cümle bulanık, neredeyse okunuyor. | 0,0: "Bu konuşmayı *kimse* duymadı." · 1,6: "…öyle *sandılar.*" |
| 3–5 | Bağlam | Fener kısılır; kamera kalkmaya başlar. | "Öğüdü gülerek dinleyenler… şimdi *gizlice* konuşuyor." |
| 5–15 | **Yükseliş** | Kesintisiz: çit köşesi → tüm labirent (gece) → kasaba ışıkları → bulutların arasından geçiş → kamera yıldızlı göğe doğru yatar. Baloncuk ekranın ortasında kalır, her katta netleşir; 13. sn'de okunur: "Bu da ancak sizin gibi bir insan…" | 6: "Normalde ses, uzaklaştıkça *kaybolur.*" · 10: "Ama *uzaklık* sözü saklamadı." |
| 15–18 | **Dönüş** | Kamera yıldızlardan aynı yoldan hızla geri iner, ilk karedeki 4 başa döner. Baloncuk şimdi tam okunur. | "Ne uzaktan… ne *yakından.*" |
| 18–21 | Gerilim | Fısıldayanlar donar; ses kesilir. | "Peki bu fısıltıya cevap ne oldu?" · "Öfke değil. Kavga değil. *Tek cümle.*" |
| 21–37 | **Âyet** | Krem zemin (arkada bulanık gece labirenti). "ENBİYÂ SÛRESİ · 4. ÂYET". Tilavet (müzik susar), okunan kelime altınla parlar; ardından Diyanet meali kelime kelime; "(Enbiyâ, 4)". | Tilavet + meal yazısı |
| 37–44 | Vurgu | İki isim yan yana: **es-Semî'** "hakkıyla işiten" ve **el-Alîm** "hakkıyla bilen". | "Fısıltıya fısıltıyla cevap verilmedi." · "*Bilene* bırakıldı." |
| 44–47 | Kişisel bağ | Krem zeminde tek küçük, boş baloncuk. | "Bizim de *kimse duymaz* sandığımız sözlerimiz var." |
| 47–49 | Yorum sorusu | İki seçenek kartı: "işitmesi" / "bilmesi". | "Senin için hangisi daha *etkileyici*: işitmesi mi, bilmesi mi?" |
| 49–51 | Köprü (5. âyet) | Gece labirenti: baloncuklar bir kelimeden ötekine atlar. | "Ama sözleri bir türlü *bir yerde* durmadı…" |
| 51–54 | Son + döngü | "Devam edecek…" + logo; son 0,5 sn'de bulanık altın baloncuk belirir (ilk kareye kesintisiz bağlanır). | |

## Görsel plan
- Labirent boyaması (`enbiya-02-ogut/paint/maze.py`) gece ışığıyla yeniden kullanılır (ay ışığı, mavi gölge, fener sıcaklığı).
- Yeni gerçekçi katmanlar: gece kasabası tepeden (sokak lambaları, pencereler), bulut katmanı (ay ışıklı), yıldızlı gökyüzü + Samanyolu.
  Dünya kıvrımı yok (sahte görünme riski).
- Fısıltı baloncuğu: bulanıklık 18 → 0 px, kamera yüksekliğine bağlı.

## Ses
- Davulsuz; yükselişte derinleşen pad, dönüşte "whoosh" iniş, 18–21 sessizlik, tilavette müzik tamamen susar.
- Fısıltı sesi: anlaşılmayan, filtreli gürültü (kelime yok).
- Anlatım: Cem (ElevenLabs). Kredi yoksa ilk sürüm kinetik yazıyla çıkar.

## Kurallar kontrolü
- Peygamber figürü yok; "Peygamber dedi ki" yalnızca meal yazısı ve tilavetle.
- Mekân hassasiyeti: Allah için yer/yükseklik ima edilmez; kamera gök ve yerde gidip gelir, yazı "uzaklık sözü saklamadı".
- Meal ve fısıltı metni Diyanet'ten birebir; kendi cümlelerimiz meal gibi gösterilmez.
- İlk karede yazı + hareket; "öyle sandılar" merakı.
