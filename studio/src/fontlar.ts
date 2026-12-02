/**
 * Yerel yazı tipleri (assets/fontlar/, OFL lisanslı). Render sırasında internet gerekmez.
 * Montserrat → başlık/gövde, Lora → meal/alıntı, Amiri Quran → Arapça âyet.
 */
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT =
  "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

export const BASLIK_FONT = "EA Montserrat";
export const MEAL_FONT = "EA Lora";
export const MEAL_ITALIK_FONT = "EA Lora";
export const ARAPCA_FONT = "EA Amiri Quran";

const yukle = (family: string, dosya: string, weight: string, style: "normal" | "italic", unicodeRange: string) =>
  loadFont({ family, url: staticFile(`fontlar/${dosya}`), weight, style, unicodeRange, format: "woff2" });

for (const w of ["500", "600", "700", "800", "900"]) {
  void yukle(BASLIK_FONT, `montserrat-latin-${w}-normal.woff2`, w, "normal", LATIN);
  void yukle(BASLIK_FONT, `montserrat-latin-ext-${w}-normal.woff2`, w, "normal", LATIN_EXT);
}
for (const v of ["400-normal", "500-normal", "600-normal", "400-italic", "500-italic"]) {
  const [w, s] = v.split("-") as [string, "normal" | "italic"];
  void yukle(MEAL_FONT, `lora-latin-${v}.woff2`, w, s, LATIN);
  void yukle(MEAL_FONT, `lora-latin-ext-${v}.woff2`, w, s, LATIN_EXT);
}
void loadFont({
  family: ARAPCA_FONT,
  url: staticFile("fontlar/amiri-quran-arabic-400-normal.woff2"),
  weight: "400",
  format: "woff2",
});
