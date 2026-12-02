import React from "react";
import { Composition, Folder } from "remotion";
import { Video, videoMetaverisi, type VideoProps } from "./Video";
import { FORMATLAR, FPS } from "./tema";
import ornek from "../../projeler/ornek-hesap-yaklasti/video.json";

/**
 * projeler/<ad>/video.json dosyalarını otomatik bulur ve her biri için Studio'da
 * bir kompozisyon açar. Yeni proje eklemek için sadece klasörü oluştur.
 */
type JsonModulu = { default?: VideoProps } & VideoProps;
const baglam = require.context("../../projeler", true, /^\.\/[^/]+\/video\.json$/);
const projeler = baglam.keys().map((k) => {
  const mod = baglam(k) as JsonModulu;
  const ad = k.split("/")[1];
  return { ad, props: (mod.default ?? mod) as VideoProps };
});

// Remotion kimliği yalnız harf, rakam ve tire alır.
const kimlik = (ad: string) => ad.replace(/[^a-zA-Z0-9-]/g, "-");

export const RemotionRoot: React.FC = () => (
  <>
    {/* Genel şablon: render betiği --props ile herhangi bir video.json verir. */}
    <Composition
      id="Video"
      component={Video}
      fps={FPS}
      durationInFrames={300}
      {...FORMATLAR["9:16"]}
      defaultProps={ornek as VideoProps}
      calculateMetadata={videoMetaverisi}
    />
    <Folder name="Projeler">
      {projeler.map((p) => (
        <Composition
          key={p.ad}
          id={kimlik(p.ad)}
          component={Video}
          fps={FPS}
          durationInFrames={300}
          {...FORMATLAR["9:16"]}
          defaultProps={p.props}
          calculateMetadata={videoMetaverisi}
        />
      ))}
    </Folder>
  </>
);
