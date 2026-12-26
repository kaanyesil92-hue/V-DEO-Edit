import React from 'react';
import {AbsoluteFill, Easing, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import '@fontsource/playfair-display/latin-ext-700-italic.css';
import {C, FONT, H, Kinetic, W, ip} from './lib';

export const SURE = 26.5;
const KLIP = 15; // klibin sonu; sonrası son kare + yavaş yaklaşma
/* Bulut planı 5,0–7,5 yavaşlatılıp 5,0–8,1'e yayılır ve sapın havada kalan ucu kadraj dışında kalsın diye yakınlaştırılır.
   Uzayda yalnız 8,75. sn karesi kullanılır (öncesinde yanak görünüyor, sonrasında filiz elden kaçıyor):
   çekişle yukarı gelir, titreyerek 9,83'e dek tutulur. Ses hiç kaymaz. */
const BULUT = 150, UZAY = 243, PIT = 295; // çıktı kareleri (30 fps)
const V: React.CSSProperties = {width: W, height: H, objectFit: 'cover'};
const MEAL = 15, SORU = 20, LOGO = 24;
const oq = Easing.out(Easing.cubic);
const mod = (a: number, b: number) => ((a % b) + b) % b;

const Toz: React.FC<{T: number; o: number}> = ({T, o}) => (
	<svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
		{Array.from({length: 30}, (_, i) => <circle key={i} cx={mod(i * 379.3 + 26 * Math.sin(T * 0.5 + i) + T * (6 + (i % 5) * 3), W)} cy={mod(i * 613.7 - T * (9 + (i % 7) * 4), H)} r={1.2 + (i % 4) * 0.8} fill="#FFF3D6" opacity={0.3 + 0.25 * Math.sin(T * 1.3 + i * 2.4)} />)}
	</svg>
);

/** üstte beliren yazı bloğu; alt %20 ve sağ kenar boş kalır */
const Blok: React.FC<{T: number; a: number; b: number; top: number; alt?: boolean; children: React.ReactNode}> = ({T, a, b, top, alt, children}) => {
	const o = ip(T, [a, a + 0.25], [0, 1]) * ip(T, [b - (alt ? 0.01 : 0.35), b], [1, 0]);
	if (o < 0.01) return null;
	return (
		<AbsoluteFill style={{opacity: o}}>
			{alt ? <AbsoluteFill style={{background: 'linear-gradient(transparent 1210px, rgba(20,10,6,0.66) 1330px, rgba(20,10,6,0.66) 1560px, transparent 1760px)'}} /> : null}
			<div style={{position: 'absolute', left: 90, right: 90, top}}>{children}</div>
		</AbsoluteFill>
	);
};

const Logo: React.FC<{T: number}> = ({T}) => {
	const l = ip(T, [LOGO + 0.35, LOGO + 0.8], [0, 1], oq);
	return (
		<AbsoluteFill style={{opacity: ip(T, [LOGO, LOGO + 0.4], [0, 1]), background: `radial-gradient(ellipse at 50% 42%, #FFFCF2 0%, ${C.cream} 45%, ${C.cream2} 100%)`}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green, opacity: ip(T, [LOGO + 0.15, LOGO + 0.5], [0, 1])}}>Devam edecek…</div>
			<div style={{position: 'absolute', left: 234, top: 729, width: 612, height: 612, borderRadius: 74, overflow: 'hidden', opacity: l, transform: `translateY(${30 * (1 - l)}px) scale(${0.97 + 0.03 * l + 0.01 * (T - LOGO)})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}>
				<Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} />
			</div>
		</AbsoluteFill>
	);
};

export const Filiz: React.FC = () => {
	const [h] = React.useState(() => delayRender('yazı tipleri'));
	React.useEffect(() => {
		Promise.all(['800 40px Montserrat', '700 40px Montserrat', 'italic 700 40px "Playfair Display"'].map((x) => document.fonts.load(x, 'Aığşİç'))).then(() => continueRender(h));
	}, [h]);
	const T = useCurrentFrame() / 30;
	const cek = ip(T, [8.1, 8.75], [0, 1], Easing.out(Easing.cubic));
	const gergin = ip(T, [8.5, 9.7], [0, 1], Easing.in(Easing.quad));
	return (
		<AbsoluteFill style={{background: '#0B2229', overflow: 'hidden'}}>
			<Sequence durationInFrames={BULUT}><OffthreadVideo src={staticFile('klip-temiz.mp4')} muted style={V} /></Sequence>
			<Sequence from={BULUT} durationInFrames={UZAY - BULUT}>
				<AbsoluteFill style={{transformOrigin: '88% 8%', transform: 'scale(1.28)'}}>
					<OffthreadVideo src={staticFile('klip-temiz.mp4')} trimBefore={BULUT} playbackRate={2.45 / 3.1} muted style={V} />
				</AbsoluteFill>
			</Sequence>
			<Sequence from={UZAY} durationInFrames={PIT - UZAY}>
				<AbsoluteFill style={{transformOrigin: '55% 45%', transform: `translate(${gergin * 5 * Math.sin(T * 71)}px, ${90 * (1 - cek) + gergin * 4 * Math.sin(T * 93 + 1)}px) scale(${1.1 + 0.07 * gergin})`}}>
					<Freeze frame={0}><OffthreadVideo src={staticFile('klip-temiz.mp4')} trimBefore={263} muted style={V} /></Freeze>
				</AbsoluteFill>
			</Sequence>
			<Sequence from={PIT}>
				<AbsoluteFill style={{transformOrigin: '80% 64%', transform: `scale(${1 + 0.012 * Math.max(0, T - KLIP)})`}}>
					<Freeze frame={KLIP * 30 - PIT - 2} active={(f) => f >= KLIP * 30 - PIT - 2}><OffthreadVideo src={staticFile('klip-temiz.mp4')} trimBefore={PIT} muted style={V} /></Freeze>
				</AbsoluteFill>
			</Sequence>
			<Toz T={T} o={ip(T, [13, 15.5], [0, 0.8])} />
			<Blok T={T} a={-1} b={2.5} top={1340} alt>
				<Kinetic t={T + 1} t0={0} text="Çekersem *daha_çabuk* büyür_mü?" size={76} />
			</Blok>
			<Blok T={T} a={MEAL} b={SORU} top={290}>
				<Kinetic t={T} t0={MEAL + 0.15} step={0.14} text="“İnsan *çok_aceleci* (tez_canlı) yaratılmıştır.”" size={88} color={C.green} emColor="#7A4A00" light />
				<div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 56, color: C.green, marginTop: 34, opacity: ip(T, [MEAL + 1.1, MEAL + 1.5], [0, 1])}}>(Enbiyâ, 37)</div>
			</Blok>
			<Blok T={T} a={SORU} b={LOGO + 0.4} top={300}>
				<Kinetic t={T} t0={SORU + 0.1} step={0.12} text="Peki sen, neyin büyümesini *bekleyemiyorsun?*" size={84} color={C.green} emColor="#7A4A00" light />
			</Blok>
			{T > LOGO - 0.05 ? <Logo T={T} /> : null}
		</AbsoluteFill>
	);
};
