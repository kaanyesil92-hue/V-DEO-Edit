import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/montserrat/latin-ext-900.css';
import '@fontsource/playfair-display/latin-ext-700-italic.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, K, K_, SERIF, cik, gir, ip, parcala} from './lib';
import {Film} from './sahneler';
import score from './score.json';

const EN = [420, 560, 700, 840, 980];
const olc = (s: string, b: number) => {
	const c = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
	return parcala(s).reduce((t, p) => {
		c.font = p.em ? `italic 700 ${b * 1.13}px "Playfair Display"` : `800 ${b}px Montserrat`;
		return t + c.measureText(p.w).width;
	}, 0);
};
/** her satır ayrı bir yırtık kâğıt şerit */
const Serit: React.FC<{T: number; s: string; t0: number; t1: number; y: number; i: number; b0?: number}> = ({T, s, t0, t1, y, i, b0 = 55}) => {
	let b = b0;
	let w = olc(s, b);
	if (w > 900) {
		b *= 900 / w;
		w = 900;
	}
	const ad = `serit${EN.find((e) => e >= w + 72) ?? 980}_${i % 2}`;
	const [, , kw, kh] = K_[ad];
	const u = gir(T, t0, 0.42);
	const c = cik(T, t1 - 0.05 + i * 0.04, 0.3);
	return u > 0.005 && c < 1 ? (
		<K ad={ad} x={(i % 2 ? 1 : -1) * 260 * (1 - u)} y={y - 953 + 220 * c} r={(i % 2 ? 0.7 : -0.7) + (i % 2 ? 7 : -7) * (1 - u) + (i % 2 ? 8 : -6) * c} op={Math.min(1, u * 2.2) * (1 - c)}>
			<div style={{position: 'absolute', left: 0, top: 0, width: kw - 6, height: kh - 12, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'pre', fontFamily: FONT, fontWeight: 800, fontSize: b, color: C.green}}>
				<div>{parcala(s).map((p, k) => <span key={k} style={p.em ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: b * 1.13, color: C.kiremit} : undefined}>{p.w}</span>)}</div>
			</div>
		</K>
	) : null;
};
export const Kagit: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const [hazir, setHazir] = React.useState(false);
	const [h] = React.useState(() => delayRender('yazı tipleri'));
	React.useEffect(() => {
		Promise.all(['700 40px Montserrat', '800 40px Montserrat', '900 40px Montserrat', 'italic 700 40px "Playfair Display"'].map((x) => document.fonts.load(x, 'Aığşİç'))).then(() => {
			setHazir(true);
			continueRender(h);
		});
	}, [h]);
	const T = f / fps;
	// şeritler kendi sahnesinin sayfasına yapışıktır; yeni sayfa gelince altında kalır
	const yazi = (ad: string) => {
		const y = score.yazi.find((q) => q.ad === ad);
		if (!hazir || !y || T < y.satir[0].t0 - 0.1 || T > y.t1 + 0.6) return null;
		return <>{y.satir.map((l, j) => <Serit key={j} T={T} s={l.s} t0={l.t0} t1={y.t1} y={1428 + (j - (y.satir.length - 1) / 2) * 126} i={j} b0={l.s.includes('adı:') ? 68 : 55} />)}</>;
	};
	return (
		<AbsoluteFill style={{background: '#0E1A22', overflow: 'hidden'}}>
			<Film T={T} yazi={yazi} />
			<div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, transparent 62%, rgba(8,14,20,0.28) 100%)', opacity: ip(T, [0, 0.01], [1, 1])}} />
		</AbsoluteFill>
	);
};
