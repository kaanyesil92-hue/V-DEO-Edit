import {defineConfig} from 'vite';
import mcEklenti from '@motion-canvas/vite-plugin';
import ffmpegEklenti from '@motion-canvas/ffmpeg';

// Eklentiler CommonJS; "type": "module" altında varsayılan dışa aktarım .default içinde gelir.
const cjs = <T,>(m: T): T => ((m as {default?: T}).default ?? m);
const motionCanvas = cjs(mcEklenti);
const ffmpeg = cjs(ffmpegEklenti);

/**
 * Her klip ayrı bir Motion Canvas projesidir: src/klipler/<ad>.ts (+ <ad>.meta).
 * publicDir = ../assets → yazı tipleri (/fontlar/...) ve görseller Remotion ile ortak.
 */
export default defineConfig({
  publicDir: '../assets',
  plugins: [
    motionCanvas({
      project: ['./src/klipler/*.ts'],
      output: './cikti',
    }),
    ffmpeg(),
  ],
  server: {host: '127.0.0.1'},
});
