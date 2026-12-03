/**
 * Yazı tiplerini sahne başlamadan YÜKLE. Motion Canvas metni canvas'a çizer; yazı tipi
 * yüklenmeden ölçülen metin yanlış genişlikte kalır. Her klibin proje dosyası bunu ilk satırda içe aktarır.
 */
import './fontlar.css';

const ornekler = [
  '500 40px "EA Montserrat"',
  '700 40px "EA Montserrat"',
  '800 40px "EA Montserrat"',
  '900 40px "EA Montserrat"',
  '500 40px "EA Lora"',
  'italic 500 40px "EA Lora"',
  '400 40px "EA Amiri Quran"',
];

// Türkçe ve Arapça harfleri içeren örnek metinle yükle: unicode-range dilimlerinin hepsi gelsin.
await Promise.all(
  ornekler.map(f => document.fonts.load(f, 'AaĞğŞşİıÇçÖöÜüÂâÎîÛû اقترب')),
);
