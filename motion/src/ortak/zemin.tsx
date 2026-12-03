import {Gradient, Rect, View2D} from '@motion-canvas/2d';
import {RENK, TUVAL} from './tema';

/** Krem degrade zemin (#FAF4E4 → #EDE2C8). Her sahnenin İLK işi. */
export function zeminEkle(view: View2D) {
  view.fill(RENK.zeminUst);
  view.add(
    <Rect
      width={TUVAL.genislik}
      height={TUVAL.yukseklik}
      fill={
        new Gradient({
          type: 'linear',
          from: [0, -TUVAL.yukseklik / 2],
          to: [0, TUVAL.yukseklik / 2],
          stops: [
            {offset: 0, color: RENK.zeminUst},
            {offset: 1, color: RENK.zeminAlt},
          ],
        })
      }
    />,
  );
}
