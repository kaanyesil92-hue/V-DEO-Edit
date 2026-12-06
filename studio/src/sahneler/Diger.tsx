import { siFacebook, siInstagram, siTiktok, siX, siYoutube } from "simple-icons";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Sahne, Zamanlama } from "../sema";
import { RENK, YAZI } from "../tema";
import { BASLIK_FONT, MEAL_ITALIK_FONT } from "../fontlar";
import { GuvenliIcerik, useOlcek } from "../bilesenler/Cerceve";
import { Belir, KelimeKelime } from "../bilesenler/Yazi";
import { AltinAyrac, Etiket, Madalyon } from "../bilesenler/Susleme";
import { Nesne } from "../bilesenler/Nesneler";
import { anlatimPenceresi } from "../bilesenler/SahneSesi";

type P<T extends Sahne["tur"]> = { sahne: Extract<Sahne, { tur: T }>; z: Zamanlama };
const klamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** SAYAÇ – madalyon içinde yükselen sayı (ör. 1 → 16 peygamber). */
export const Sayac: React.FC<P<"sayac">> = ({ sahne, z }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const pencere = anlatimPenceresi(sahne, z, fps);
  const sayBas = Math.round(0.4 * fps);
  const sayBit = sayBas + Math.max(fps, Math.round(pencere.sure * 0.7));
  const deger = Math.round(
    interpolate(frame, [sayBas, sayBit], [sahne.baslangic, sahne.bitis], { ...klamp, easing: Easing.bezier(0.3, 0, 0.2, 1) }),
  );
  // Sayı her değiştiğinde küçük bir "tık" büyümesi.
  const vurus = interpolate(frame % 4, [0, 3], [1.04, 1], klamp);
  return (
    <GuvenliIcerik bosluk={44}>
      {sahne.ustYazi ? <KelimeKelime metin={sahne.ustYazi} boyut={YAZI.altBaslik * o} agirlik={800} /> : null}
      <Madalyon cap={460 * o} baslangic={0}>
        <div
          style={{
            fontFamily: BASLIK_FONT,
            fontWeight: 900,
            fontSize: 200 * o,
            color: RENK.krem,
            scale: String(frame < sayBit ? vurus : 1),
            fontVariantNumeric: "tabular-nums",
            textShadow: "0 6px 24px rgba(0,0,0,0.25)",
          }}
        >
          {deger}
        </div>
      </Madalyon>
      <KelimeKelime metin={sahne.altYazi} baslangic={sayBit - 6} boyut={YAZI.baslik * 0.85 * o} agirlik={900} />
    </GuvenliIcerik>
  );
};

const VIDEO_UZANTI = /\.(mp4|webm|mov)$/i;

/** GÖRSEL – üretilmiş görsel/video (assets/) yavaş kamera hareketiyle. */
export const Gorsel: React.FC<P<"gorsel">> = ({ sahne, z }) => {
  const frame = useCurrentFrame();
  const o = useOlcek();
  const p = frame / Math.max(1, z.kare);
  const hareket = {
    yakinlas: { scale: 1.04 + 0.1 * p, x: 0 },
    uzaklas: { scale: 1.14 - 0.1 * p, x: 0 },
    sola: { scale: 1.12, x: 3 - 6 * p },
    saga: { scale: 1.12, x: -3 + 6 * p },
  }[sahne.hareket];
  const src = staticFile(sahne.dosya);
  const ortak: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    scale: String(hareket.scale),
    translate: `${hareket.x}% 0`,
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: interpolate(frame, [0, 12], [0, 1], klamp) }}>
        {VIDEO_UZANTI.test(sahne.dosya) ? <OffthreadVideo src={src} muted style={ortak} /> : <Img src={src} style={ortak} />}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(250,244,228,0) 45%, rgba(250,244,228,0.92) 80%)" }} />
      </AbsoluteFill>
      {sahne.baslik || sahne.altYazi ? (
        <GuvenliIcerik hizala="flex-start" bosluk={20}>
          <div style={{ flex: 1 }} />
          {sahne.baslik ? <KelimeKelime metin={sahne.baslik} baslangic={10} boyut={YAZI.baslik * 0.85 * o} agirlik={900} /> : null}
          {sahne.altYazi ? <KelimeKelime metin={sahne.altYazi} baslangic={22} boyut={YAZI.aciklama * o} agirlik={600} /> : null}
        </GuvenliIcerik>
      ) : null}
    </AbsoluteFill>
  );
};

/** Logo dosyası gelmediyse geçici rozet (denetim bunu uyarı olarak raporlar). */
const GeciciRozet: React.FC<{ boyut: number }> = ({ boyut }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: boyut * 0.08 }}>
    <Madalyon cap={boyut}>
      <div style={{ scale: "0.62" }}>
        <Nesne ad="kitap" boyut={boyut * 0.8} />
      </div>
    </Madalyon>
    <div style={{ fontFamily: BASLIK_FONT, fontWeight: 900, fontSize: boyut * 0.2, color: RENK.yazi, letterSpacing: 1 }}>
      Enbiy<span style={{ color: RENK.vurgu }}>Analiz</span>
    </div>
  </div>
);

/** KAPANIŞ – logo + "devam edecek…" + çağrı. "1/3" gibi numara yazılmaz. */
const SIMGE = { instagram: siInstagram, facebook: siFacebook, tiktok: siTiktok, x: siX, youtube: siYoutube } as const;

/** Simge + hesap adı hapı: koyu yeşil yuvarlak içinde krem platform simgesi (palete uyarlanmış). */
const HesapHapi: React.FC<{ platform: keyof typeof SIMGE; ad: string; o: number }> = ({ platform, ad, o }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 12 * o,
      padding: `${7 * o}px ${22 * o}px ${7 * o}px ${7 * o}px`,
      borderRadius: 999,
      border: `${2 * o}px solid rgba(154,100,8,0.45)`,
      background: "rgba(255,253,246,0.82)",
      boxShadow: "0 6px 14px rgba(90,70,30,0.10)",
    }}
  >
    <div
      style={{
        width: 46 * o,
        height: 46 * o,
        borderRadius: 999,
        background: RENK.yazi,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg viewBox="0 0 24 24" width={25 * o} height={25 * o} aria-label={SIMGE[platform].title}>
        <path d={SIMGE[platform].path} fill="#FAF4E4" />
      </svg>
    </div>
    <span style={{ fontFamily: BASLIK_FONT, fontWeight: 700, fontSize: 27 * o, color: RENK.yazi }}>{ad}</span>
  </div>
);

/**
 * Hesap şeridi: tüm hesaplar aynı adı taşıyorsa büyük simgeler yan yana, altında tek ad.
 * Simgeler sırayla yaylanarak gelir; sonra altın bir vurgu simgeler üzerinde sırayla dolaşır.
 */
const HesapSeridi: React.FC<{ platformlar: (keyof typeof SIMGE)[]; ad: string; o: number; bas: number }> = ({ platformlar, ad, o, bas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame - bas) / fps;
  const kart = frame < bas ? 0 : spring({ frame: frame - bas, fps, config: { damping: 16 } });
  const cap = 124 * o;
  const adGel = interpolate(t, [0.75, 1.15], [0, 1], { ...klamp, easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20 * o,
        padding: `${30 * o}px ${38 * o}px ${26 * o}px`,
        borderRadius: 44 * o,
        background: "rgba(255,253,246,0.88)",
        border: `${3 * o}px solid rgba(154,100,8,0.45)`,
        boxShadow: "0 14px 30px rgba(90,70,30,0.14)",
        opacity: Math.min(1, kart * 1.4),
        scale: String(0.9 + 0.1 * kart),
        translate: `0 ${(1 - kart) * 30 * o}px`,
      }}
    >
      <div style={{ display: "flex", gap: 22 * o }}>
        {platformlar.map((p, i) => {
          const g = bas + Math.round((0.15 + i * 0.11) * fps);
          const q = frame < g ? 0 : spring({ frame: frame - g, fps, config: { damping: 9, mass: 0.6 } });
          // altın vurgu: 1,4 sn'den sonra simgeler üzerinde sırayla dolaşır (1,6 sn'de bir tur)
          const tur = (t - 1.4 - i * 0.22) / 1.6;
          const vurgu = t < 1.4 ? 0 : Math.max(0, Math.sin(Math.max(0, tur - Math.floor(tur)) * Math.PI * 2.4)) * (tur - Math.floor(tur) < 0.42 ? 1 : 0);
          const zemin = interpolateColors(vurgu, [0, 1], [RENK.yazi, RENK.vurgu]);
          return (
            <div
              key={p}
              style={{
                width: cap,
                height: cap,
                borderRadius: 999,
                background: zemin,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                scale: String(q * (1 + 0.08 * vurgu)),
                translate: `0 ${(-10 * vurgu + Math.sin(t * 2 + i) * 2) * o}px`,
                boxShadow: `0 ${8 * o}px ${16 * o}px rgba(23,54,46,${0.22 + 0.1 * vurgu})`,
                outline: `${4 * o}px solid rgba(250,244,228,0.9)`,
                outlineOffset: -9 * o,
              }}
            >
              <svg viewBox="0 0 24 24" width={60 * o} height={60 * o} aria-label={SIMGE[p].title}>
                <path d={SIMGE[p].path} fill="#FAF4E4" />
              </svg>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14 * o, opacity: adGel, translate: `0 ${(1 - adGel) * 14 * o}px` }}>
        <span style={{ fontFamily: BASLIK_FONT, fontWeight: 900, fontSize: 58 * o, color: RENK.vurgu, letterSpacing: 0.5 }}>@{ad}</span>
      </div>
    </div>
  );
};

export const Kapanis: React.FC<P<"kapanis">> = ({ sahne }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useOlcek();
  const giris = interpolate(frame, [0, 1.1 * fps], [0, 1], { ...klamp, easing: Easing.spring({ damping: 16 }) });
  const hale = 0.35 + 0.15 * Math.sin((frame / fps) * 1.5);
  return (
    <GuvenliIcerik bosluk={40}>
      {sahne.kunye ? <Etiket metin={sahne.kunye} baslangic={Math.round(0.3 * fps)} boyut={YAZI.etiket * o} /> : null}
      <div
        style={{
          position: "relative",
          scale: String((0.85 + 0.15 * giris) * (1 + 0.025 * Math.sin((frame / fps) * 1.3))),
          translate: `0 ${Math.sin((frame / fps) * 0.9) * 8 * o}px`,
          rotate: `${Math.sin((frame / fps) * 0.7) * 1.5}deg`,
          opacity: Math.min(1, giris * 1.3),
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -90 * o,
            borderRadius: 999,
            background: `radial-gradient(circle, rgba(201,149,46,${hale}) 0%, rgba(201,149,46,0) 65%)`,
          }}
        />
        {sahne.logo ? (
          <Img src={staticFile(sahne.logo)} style={{ width: (sahne.hesaplar?.length ? 500 : 600) * o, height: (sahne.hesaplar?.length ? 500 : 600) * o, objectFit: "contain", position: "relative" }} />
        ) : (
          <GeciciRozet boyut={380 * o} />
        )}
      </div>
      {sahne.hesap || sahne.hesaplar?.length ? (
        <>
          {sahne.cagri ? (
            <KelimeKelime metin={sahne.cagri} baslangic={Math.round(0.6 * fps)} boyut={56 * o} agirlik={800} aralik={0.12} />
          ) : null}
          {sahne.hesap ? (
            <Belir baslangic={Math.round(0.95 * fps)} style={{ marginTop: -18 * o }}>
              <div style={{ fontFamily: BASLIK_FONT, fontWeight: 800, fontSize: 36 * o, color: RENK.vurgu }}>{sahne.hesap}</div>
            </Belir>
          ) : null}
          {sahne.hesaplar?.length && new Set(sahne.hesaplar.map((h) => h.ad)).size === 1 ? (
            <HesapSeridi platformlar={sahne.hesaplar.map((h) => h.platform)} ad={sahne.hesaplar[0].ad} o={o} bas={Math.round(0.85 * fps)} />
          ) : sahne.hesaplar?.length ? (
            <div style={{ display: "flex", gap: 14 * o, flexWrap: "wrap", justifyContent: "center", maxWidth: 880 * o, marginTop: -8 * o }}>
              {sahne.hesaplar.map((h, i) => (
                <Belir key={h.platform} baslangic={Math.round((0.95 + i * 0.12) * fps)} kayma={18}>
                  <HesapHapi platform={h.platform} ad={h.ad} o={o} />
                </Belir>
              ))}
            </div>
          ) : null}
          {sahne.platformlar?.length && !sahne.hesaplar?.length ? (
            <Belir baslangic={Math.round(1.2 * fps)} style={{ display: "flex", gap: 10 * o, flexWrap: "wrap", justifyContent: "center", marginTop: -10 * o }}>
              {sahne.platformlar.map((p) => (
                <span
                  key={p}
                  style={{
                    padding: `${5 * o}px ${16 * o}px`,
                    borderRadius: 999,
                    border: `${2 * o}px solid rgba(154,100,8,0.45)`,
                    fontFamily: BASLIK_FONT,
                    fontWeight: 700,
                    fontSize: 22 * o,
                    color: RENK.ikincil,
                    background: "rgba(255,253,246,0.7)",
                  }}
                >
                  {p}
                </span>
              ))}
            </Belir>
          ) : null}
        </>
      ) : null}
      <AltinAyrac baslangic={Math.round(0.6 * fps)} genislik={380 * o} />
      {sahne.devamEdecek ? (
        <Belir baslangic={Math.round(0.9 * fps)}>
          <div style={{ fontFamily: MEAL_ITALIK_FONT, fontStyle: "italic", fontWeight: 500, fontSize: YAZI.altBaslik * o, color: RENK.yazi }}>
            {sahne.devamEdecek}
          </div>
        </Belir>
      ) : null}
      {sahne.cagri && !sahne.hesap && !sahne.hesaplar?.length ? (
        <Belir baslangic={Math.round(1.4 * fps)}>
          <div style={{ fontFamily: BASLIK_FONT, fontWeight: 700, fontSize: YAZI.etiket * o, letterSpacing: 4, color: RENK.vurgu }}>
            {sahne.cagri.toLocaleUpperCase("tr-TR")}
          </div>
        </Belir>
      ) : null}
    </GuvenliIcerik>
  );
};
