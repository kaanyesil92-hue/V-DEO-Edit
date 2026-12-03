/**
 * ETİKET DÖNGÜSÜ (Enbiyâ 5) – aynı söz ortada dururken etiketler birbiri ardına
 * yapıştırılır; sonunda hepsi düşer, söz olduğu gibi kalır.
 * Çıktı: assets/video/motion/etiket-dongusu.mp4 → Remotion'da `gorsel` sahnesiyle kullanılır.
 */
import {Line, Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {
  all,
  createRef,
  createRefArray,
  easeInCubic,
  easeInOutSine,
  easeOutBack,
  easeOutCubic,
  loop,
  sequence,
  waitFor,
} from '@motion-canvas/core';
import {ALAN, FONT, RENK} from '../ortak/tema';
import {zeminEkle} from '../ortak/zemin';

const ETIKETLER: {metin: string; sart?: boolean}[] = [
  {metin: 'Karma karışık düşler'},
  {metin: 'Onu kendisi uydurdu'},
  {metin: 'O bir şair'},
  {metin: 'Bize bir mucize getirsin', sart: true},
];

export default makeScene2D(function* (view) {
  zeminEkle(view);

  const sahne = createRef<Node>();
  const baslik = createRef<Txt>();
  const altBaslik = createRef<Txt>();
  const parsomen = createRef<Rect>();
  const satirlar = createRefArray<Line>();
  const omurga = createRef<Line>();
  const haplar = createRefArray<Rect>();
  const hapYazilari = createRefArray<Txt>();
  const sonSoz = createRef<Txt>();

  const pX = ALAN.merkezX;
  const pY = -330; // parşömen merkezi
  const pAlt = pY + 175; // parşömenin alt kenarı
  // Etiket yerleri: güvenli alanın alt sınırına (y=560) kadar dağıtılır; ŞART biraz ayrık.
  const HAP_Y = [-20, 130, 280, 450];
  const hapY = (i: number) => HAP_Y[i];

  view.add(
    <Node ref={sahne}>
      <Txt
        ref={baslik}
        y={-645}
        x={pX}
        fontFamily={FONT.baslik}
        fontWeight={800}
        fontSize={74}
        fill={RENK.yazi}
        opacity={0}
        text="Aynı söz…"
      />
      <Txt
        ref={altBaslik}
        y={-560}
        x={pX}
        fontFamily={FONT.baslik}
        fontWeight={700}
        fontSize={50}
        fill={RENK.vurgu}
        opacity={0}
        text="her defasında başka etiket"
      />
      {/* Etiketleri sözden aşağı bağlayan altın omurga */}
      <Line
        ref={omurga}
        points={[
          [pX, pAlt],
          [pX, hapY(ETIKETLER.length - 1)],
        ]}
        stroke={RENK.vurguAcik}
        lineWidth={6}
        lineCap="round"
        lineDash={[2, 16]}
        end={0}
      />
      <Rect
        ref={parsomen}
        x={pX}
        y={pY}
        width={280}
        height={340}
        radius={30}
        fill={RENK.krem}
        stroke={RENK.yazi}
        lineWidth={7}
        end={0}
        shadowColor={'rgba(60,45,15,0.18)'}
        shadowBlur={30}
        shadowOffsetY={14}
      >
        {[0, 1, 2, 3].map(i => (
          <Line
            ref={satirlar}
            points={[
              [-88, -90 + i * 58],
              [i === 3 ? 25 : 88, -90 + i * 58],
            ]}
            stroke={RENK.vurgu}
            lineWidth={12}
            lineCap="round"
            end={0}
          />
        ))}
      </Rect>
      {ETIKETLER.map((e, i) => (
        <Rect
          ref={haplar}
          layout
          x={pX}
          y={hapY(i)}
          direction={e.sart ? 'column' : 'row'}
          padding={e.sart ? [22, 46, 28] : [28, 46]}
          radius={e.sart ? 44 : 70}
          fill={e.sart ? '#FFF6DC' : RENK.krem}
          stroke={e.sart ? RENK.vurgu : RENK.yazi}
          lineWidth={5}
          alignItems="center"
          gap={6}
          scale={0}
          shadowColor={'rgba(60,45,15,0.16)'}
          shadowBlur={24}
          shadowOffsetY={10}
        >
          {e.sart ? (
            <Txt
              fontFamily={FONT.baslik}
              fontWeight={900}
              fontSize={34}
              letterSpacing={8}
              fill={RENK.vurgu}
              text="ŞART"
            />
          ) : null}
          <Txt
            ref={hapYazilari}
            fontFamily={FONT.baslik}
            fontWeight={800}
            fontSize={52}
            fill={e.sart ? RENK.vurgu : RENK.yazi}
            text={`“${e.metin}”`}
          />
        </Rect>
      ))}
      <Txt
        ref={sonSoz}
        x={pX}
        y={140}
        fontFamily={FONT.baslik}
        fontWeight={900}
        fontSize={78}
        lineHeight={98}
        textAlign="center"
        fill={RENK.yazi}
        opacity={0}
        text={'Etiketler düştü,\nsöz yerinde kaldı.'}
      />
    </Node>,
  );

  // Sabit kare yok: sahne baştan sona çok yavaş "nefes alır".
  yield loop(() => sahne().scale(1.012, 3, easeInOutSine).to(1, 3, easeInOutSine));
  yield loop(() =>
    parsomen().rotation(-1.2, 2.5, easeInOutSine).to(1.2, 2.5, easeInOutSine),
  );

  // 1) Söz kendini çizer (ilk 3 saniye: merak kancası).
  yield* all(
    baslik().opacity(1, 0.6),
    baslik().y(-655, 0.6, easeOutCubic),
    parsomen().end(1, 1.1, easeInOutSine),
  );
  yield* sequence(0.15, ...satirlar.map(s => s.end(1, 0.45, easeOutCubic)));
  yield* altBaslik().opacity(1, 0.5);

  // 2) Etiketler birer birer yapışır; öncekiler soluklaşır (çürütülmeden geçilir).
  for (let i = 0; i < haplar.length; i++) {
    const hedef = (hapY(i) - pAlt) / (hapY(ETIKETLER.length - 1) - pAlt);
    // Öncekiler opak kalır (arkadaki çizgi görünmesin) ama griye döner ve küçülür.
    yield* all(
      omurga().end(hedef, 0.5, easeOutCubic),
      ...haplar.slice(0, i).map(h => h.stroke(RENK.gri, 0.5)),
      ...hapYazilari.slice(0, i).map(t => t.fill(RENK.gri, 0.5)),
      ...haplar.slice(0, i).map(h => h.scale(0.86, 0.5)),
    );
    yield* haplar[i].scale(1, 0.55, easeOutBack);
    yield* waitFor(ETIKETLER[i].sart ? 1.4 : 1.0);
  }

  // 3) Hepsi düşer; söz olduğu gibi kalır.
  yield* waitFor(0.4);
  yield* all(
    altBaslik().opacity(0, 0.4),
    omurga().opacity(0, 0.5),
    sequence(
      0.12,
      ...haplar.map((h, i) =>
        all(
          h.y(h.y() + 900, 0.9, easeInCubic),
          h.rotation(i % 2 ? 14 : -14, 0.9, easeInCubic),
          h.opacity(0, 0.9, easeInCubic),
        ),
      ),
    ),
  );
  yield* all(
    parsomen().y(-220, 0.9, easeInOutSine),
    baslik().y(-560, 0.9, easeInOutSine),
    sonSoz().opacity(1, 0.8),
    sonSoz().y(120, 0.8, easeOutCubic),
  );
  yield* waitFor(2.2);
});
