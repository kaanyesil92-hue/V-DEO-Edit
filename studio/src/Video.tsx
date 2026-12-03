import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, staticFile, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { ALL_FORMATS, Input, UrlSource } from "mediabunny";
import { videoSema, type HazirVideo, type Sahne, type VideoGirdisi, type Zamanlama } from "./sema";
import { FORMATLAR, FPS } from "./tema";
import { gecisKare, sesAraliklari, sesBaslangiclari, toplamKare, zamanla, type SesSureleri } from "./zamanlama";
import { Zemin } from "./bilesenler/Zemin";
import { FormatBaglami, GuvenliAlanKatmani } from "./bilesenler/Cerceve";
import { SahneSesi } from "./bilesenler/SahneSesi";
import { Altyazi, altyaziOlustur, type AltyaziParcasi } from "./bilesenler/Altyazi";
import { yumusakGecis } from "./bilesenler/Gecis";
import { MuzikYatagi } from "./ses/MuzikYatagi";
import { Kanca } from "./sahneler/Kanca";
import { Ayet } from "./sahneler/Ayet";
import { Zincir } from "./sahneler/Zincir";
import { Aciklama, Alinti, Dersler } from "./sahneler/Anlatim";
import { Gorsel, Kapanis, Sayac } from "./sahneler/Diger";
import { Etiketler } from "./sahneler/Etiketler";
import { Karsilastirma } from "./sahneler/Karsilastirma";
import { Sonuc } from "./sahneler/Sonuc";
import { Cizim } from "./sahneler/Cizim";
import { AyetKart } from "./sahneler/AyetKart";
import { Filigran } from "./bilesenler/Filigran";

export type VideoProps = VideoGirdisi & { zamanlama?: Zamanlama[] };

const sesSuresi = async (yol: string | undefined): Promise<number | null> => {
  if (!yol) return null;
  const input = new Input({ formats: ALL_FORMATS, source: new UrlSource(staticFile(yol)) });
  try {
    return await input.computeDuration();
  } finally {
    input.dispose();
  }
};

/** Ses dosyalarını ölçer, sahne sürelerini ve toplam süreyi hesaplar. */
export const videoMetaverisi: CalculateMetadataFunction<VideoProps> = async ({ props }) => {
  const v = videoSema.parse(props);
  const sesler: SesSureleri[] = await Promise.all(
    v.sahneler.map(async (s) => ({
      seslendirmeSn: await sesSuresi(s.seslendirme?.dosya),
      tilavetSn: await sesSuresi(s.tur === "ayet" ? s.tilavet : undefined),
    })),
  );
  const zamanlama = zamanla(v.sahneler, sesler, FPS);
  return {
    durationInFrames: toplamKare(zamanlama),
    fps: FPS,
    ...FORMATLAR[v.format],
    props: { ...v, zamanlama },
  };
};

const SahneCiz: React.FC<{ sahne: Sahne; z: Zamanlama }> = ({ sahne, z }) => {
  switch (sahne.tur) {
    case "kanca":
      return <Kanca sahne={sahne} z={z} />;
    case "ayet":
      return sahne.kart ? <AyetKart sahne={sahne} z={z} /> : <Ayet sahne={sahne} z={z} />;
    case "zincir":
      return <Zincir sahne={sahne} z={z} />;
    case "aciklama":
      return <Aciklama sahne={sahne} z={z} />;
    case "sayac":
      return <Sayac sahne={sahne} z={z} />;
    case "alinti":
      return <Alinti sahne={sahne} z={z} />;
    case "dersler":
      return <Dersler sahne={sahne} z={z} />;
    case "gorsel":
      return <Gorsel sahne={sahne} z={z} />;
    case "etiketler":
      return <Etiketler sahne={sahne} z={z} />;
    case "karsilastirma":
      return <Karsilastirma sahne={sahne} z={z} />;
    case "sonuc":
      return <Sonuc sahne={sahne} z={z} />;
    case "cizim":
      return <Cizim sahne={sahne} z={z} />;
    case "kapanis":
      return <Kapanis sahne={sahne} z={z} />;
  }
};

const sahneAdi = (s: Sahne, i: number) => `${i + 1}. ${s.ad ?? s.tur}`;

/** Ana şablon: video.json → video. */
export const Video: React.FC<VideoProps> = (girdi) => {
  const { fps } = useVideoConfig();
  const v = girdi as HazirVideo;
  const zaman =
    girdi.zamanlama ??
    zamanla(
      v.sahneler,
      v.sahneler.map(() => ({ seslendirmeSn: null, tilavetSn: null })),
      fps,
    );
  const toplam = toplamKare(zaman);
  const araliklar = sesAraliklari(v.sahneler, zaman, fps);

  const altyazilar: AltyaziParcasi[] = v.altyazi
    ? v.sahneler.flatMap((s, i) => {
        const z = zaman[i];
        const b = sesBaslangiclari(s, z);
        if (!s.seslendirme || b.seslendirme === null || !z.seslendirmeSn) return [];
        return altyaziOlustur(s.seslendirme.metin, z.baslangic + b.seslendirme * fps, z.seslendirmeSn * fps);
      })
    : [];

  return (
    <FormatBaglami.Provider value={v.format ?? "9:16"}>
      <AbsoluteFill>
        <Zemin />
        <TransitionSeries>
          {v.sahneler.flatMap((s, i) => {
            const parca = [
              <TransitionSeries.Sequence key={`s${i}`} name={sahneAdi(s, i)} durationInFrames={zaman[i].kare}>
                <SahneCiz sahne={s} z={zaman[i]} />
                <SahneSesi sahne={s} z={zaman[i]} />
              </TransitionSeries.Sequence>,
            ];
            if (i < v.sahneler.length - 1) {
              parca.push(
                <TransitionSeries.Transition
                  key={`g${i}`}
                  presentation={yumusakGecis()}
                  timing={linearTiming({ durationInFrames: gecisKare })}
                />,
              );
            }
            return parca;
          })}
        </TransitionSeries>
        {v.muzik ? (
          <Sequence name="Müzik" layout="none">
            <MuzikYatagi
              dosya={v.muzik.dosya}
              seviye={v.muzik.seviye ?? 1}
              konusma={araliklar.konusma}
              tilavet={araliklar.tilavet}
              toplamKare={toplam}
            />
          </Sequence>
        ) : null}
        {v.filigran ? (
          <Filigran gizleBas={v.sahneler[v.sahneler.length - 1]?.tur === "kapanis" ? zaman[zaman.length - 1].baslangic : null} />
        ) : null}
        {altyazilar.length ? <Altyazi parcalar={altyazilar} /> : null}
        {v.guvenliAlanGoster ? <GuvenliAlanKatmani /> : null}
      </AbsoluteFill>
    </FormatBaglami.Provider>
  );
};
