import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/montserrat/latin-ext-900.css';
import '@fontsource/playfair-display/latin-ext-700-italic.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Kinetic, ip, lin} from './lib';

import {Film, NoText, LX, LY, Shade, Spark, sparkPos} from './scenes';
import score from './score.json';

const fontHandle = delayRender('fonts');
Promise.all([
	document.fonts.load('800 50px Montserrat', 'İŞĞÜÇÖâÂ'),
	document.fonts.load('900 50px Montserrat', 'İŞĞÜÇÖ'),
	document.fonts.load('700 50px Montserrat'),
	document.fonts.load('italic 700 60px "Playfair Display"', 'İŞĞÜÇÖıâ'),
]).then(() => continueRender(fontHandle));

const useT = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return f / fps;
};

type Cap = {t0: number; t1: number; text: string; step: number; top: number; size: number; tone: string};
const Captions: React.FC<{T: number}> = ({T}) => {
	const cap = (score.captions as Cap[]).find((c) => T >= c.t0 && T <= c.t1);
	if (!cap) return null;
	const dark = cap.tone === 'dark';
	return (
		<div style={{position: 'absolute', left: 36, right: 36, top: cap.top, opacity: ip(T, [cap.t1 - 0.25, cap.t1], [1, 0])}}>
			{dark ? null : <Shade o={ip(T, [cap.t0, cap.t0 + 0.5], [0, 1])} />}
			<Kinetic t={T} text={cap.text} t0={cap.t0} step={cap.step} size={cap.size} light={dark} color={dark ? C.green : C.cream} emColor={dark ? C.gold : C.glow} style={{position: 'relative'}} />
		</div>
	);
};

/** ince film greni: her karede kayan tek doku */
const Grain: React.FC = () => {
	const f = useCurrentFrame();
	return <div style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay', backgroundImage: `url(${staticFile('kd/grain.png')})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 211) % 512}px`}} />;
};

/** geri sarma (43–49): filmin kendi kareleri geriye akar, üç karede durur; aynı noktadaki ışık parlar */
const Geri: React.FC<{T: number}> = ({T}) => {
	const g = score.geri;
	const at = (t: number) => lin(t, g.map);
	const sp = Math.min(1, Math.abs(at(T + 1 / 60) - at(T - 1 / 60)) * 30 / 8);      // 0..1 hız
	const stops = [43.8, 45.5, 46.62];
	const flash = Math.max(...stops.map((s) => (T >= s - 0.05 ? Math.exp(-Math.max(0, T - s) * 2.2) : 0)));
	const dim = ip(T, [43.0, 43.7], [0, 1]) * (1 - 0.35 * sp) * ip(T, [44.8, 45.4], [0.72, 1]);
	const f = Math.round(T * 30);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, filter: sp > 0.05 ? `blur(${3.5 * sp}px) saturate(${1 - 0.4 * sp})` : undefined, transform: `translateY(${sp * 14 * Math.sin(f * 2.1)}px) scale(${1 + 0.03 * sp})`}}>
				<NoText.Provider value={ip(T, [43.05, 43.4], [1, 0])}><Film T={at(T)} /></NoText.Provider>
			</div>
			{sp > 0.05 ? (
				<div style={{position: 'absolute', inset: 0, opacity: 0.5 * sp, mixBlendMode: 'screen', background: `repeating-linear-gradient(180deg, rgba(190,210,255,0.0) 0px, rgba(190,210,255,0.0) 34px, rgba(190,210,255,0.16) 38px, rgba(190,210,255,0) 46px)`, backgroundPosition: `0 ${(f * 61) % 400}px`}} />
			) : null}
			<div style={{position: 'absolute', inset: 0, opacity: dim, background: `radial-gradient(circle at ${LX}px ${LY}px, rgba(3,5,11,0) 60px, rgba(3,5,11,0.30) 190px, rgba(3,5,11,0.54) 460px, rgba(3,5,11,0.60) 100%)`}} />
			<svg width={108} height={60} viewBox="0 0 108 60" style={{position: 'absolute', left: 486, top: 250, opacity: ip(T, [43.0, 43.3], [0, 0.9]) * ip(T, [46.4, 46.7], [1, 0])}}>
				<path d="M50,4 L50,56 L6,30 Z M102,4 L102,56 L58,30 Z" fill="#fff" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
			</svg>
			{g.text.map((c, i) =>
				T >= c.t0 && T < c.t1 ? (
					<Kinetic key={i} t={T} text={c.text} t0={c.t0} step={0.12} size={i ? 124 : 96} style={{position: 'absolute', left: 40, right: 40, top: 960, opacity: ip(T, [c.t1 - 0.25, c.t1], [1, 0])}} />
				) : null,
			)}
			{stops.map((s) => {
				const p = T - s;
				return p > 0 && p < 1.1 ? <div key={s} style={{position: 'absolute', left: LX - 60 - 190 * p, top: LY - 60 - 190 * p, width: 120 + 380 * p, height: 120 + 380 * p, borderRadius: '50%', border: `${5 - 3.5 * p}px solid rgba(255,206,110,${0.85 * (1 - p / 1.1)})`, boxSizing: 'border-box'}} /> : null;
			})}
			<Spark T={T} k={1.5 + 2.2 * flash} />
		</>
	);
};

export const Fisilti: React.FC = () => {
	const T = useT();
	const [x, y] = sparkPos(T);
	const geri = T >= 43 && T < 48.95;
	return (
		<AbsoluteFill style={{background: '#070B14'}}>
			{geri ? <Geri T={T} /> : <Film T={T} />}
			{geri && T >= 48.6 ? <Film T={T} /> : null}
			{geri ? null : <Captions T={T} />}
			{!geri || T >= 48.6 ? <Spark T={T} x={x} y={y} k={T > 48 ? 1 + 0.5 * ip(T, [48.95, 50], [1, 0]) + 1.2 * ip(T, [49.5, 53.5], [0, 1]) * ip(T, [54.5, 57], [1, 0]) : 1} /> : null}
			<Grain />
		</AbsoluteFill>
	);
};
