// Klip projesi: yazı tipleri ÖNCE yüklenir, sonra sahne.
import '../ortak/fontlar';
import {makeProject} from '@motion-canvas/core';
import sahne from '../sahneler/etiket-dongusu?scene';

export default makeProject({
  name: 'etiket-dongusu',
  scenes: [sahne],
});
