import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { RENK } from "../tema";

/**
 * Sürekli zemin: krem degrade + yavaş gezinen ışık + kâğıt dokusu + vinyet.
 * Tüm video boyunca tek parça çizilir; sahneler üstünden yumuşakça geçer.
 * Yıldız/geometrik desen YOK (marka kuralı).
 */
const TOZLAR = Array.from({ length: 26 }, (_, i) => ({
  x: ((i * 0.6180339) % 1) * 0.9 + 0.05,
  y: (i * 0.3819) % 1,
  r: 3 + ((i * 7) % 5),
  hiz: 0.012 + ((i * 13) % 7) * 0.003,
  salin: 0.3 + ((i * 5) % 4) * 0.1,
  o: 0.12 + ((i * 3) % 4) * 0.035,
}));

export const Zemin: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  // Işık lekesi çok yavaş bir elips çizer – sabit kare hissini kırar.
  const lx = 50 + Math.sin(t * 0.18) * 18;
  const ly = 34 + Math.cos(t * 0.13) * 10;
  const nefes = interpolate(Math.sin(t * 0.5), [-1, 1], [0.55, 0.8]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${RENK.zeminUst} 0%, ${RENK.zeminAlt} 100%)` }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 45% at ${lx}% ${ly}%, rgba(255,253,246,${nefes}) 0%, rgba(255,253,246,0) 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 40% at ${100 - lx}% ${100 - ly * 0.6}%, rgba(201,149,46,0.10) 0%, rgba(201,149,46,0) 70%)`,
        }}
      />
      {/* Süzülen ışık tozları: yuvarlak, çok soluk, yavaş yükselir (yıldız değil). */}
      <svg width={width} height={height} style={{ position: "absolute" }}>
        {TOZLAR.map((p, i) => {
          const y = (((p.y - t * p.hiz) % 1) + 1) % 1;
          const x = p.x + Math.sin(t * p.salin + i) * 0.015;
          const kenar = Math.min(1, y * 6, (1 - y) * 6);
          return (
            <circle
              key={i}
              cx={x * width}
              cy={y * height}
              r={p.r}
              fill="#C9952E"
              opacity={p.o * kenar * (0.7 + 0.3 * Math.sin(t * 1.3 + i))}
            />
          );
        })}
      </svg>
      {/* Kâğıt dokusu: çok hafif gren, baskı hissi verir. */}
      <svg width={width} height={height} style={{ position: "absolute", opacity: 0.18, mixBlendMode: "multiply" }}>
        <filter id="gren">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={7} stitchTiles="stitch" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.25  0 0 0 0.55 0"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#gren)" />
      </svg>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(0,0,0,0) 60%, rgba(90,70,30,0.16) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
