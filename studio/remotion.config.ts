/**
 * Not: Node API'si (scripts/uret.mjs) bu dosyayı okumaz; aynı ayarlar orada da verilir.
 * Tüm ayarlar: https://remotion.dev/docs/config
 */
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Ses, logo, görseller depo kökündeki assets/ klasöründe durur → staticFile("logo/x.png")
Config.setPublicDir("../assets");
Config.setCodec("h264");
Config.setCrf(18);
Config.setPixelFormat("yuv420p");
