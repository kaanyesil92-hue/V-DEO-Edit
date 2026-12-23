import React from 'react';
import {Easing, interpolate} from 'remotion';

export const W = 1080;
export const H = 1920;

export const C = {
	cream: '#FAF4E4',
	cream2: '#EDE2C8',
	green: '#17362E',
	gold: '#9A6408',
	gold2: '#E0A526',
	sub: '#566B61',
	glow: '#FFD27A',
};
export const FONT = 'Montserrat, sans-serif';
export const SERIF = '"Playfair Display", serif';
export const glowGold = '0 0 18px rgba(255,196,90,0.75), 0 0 42px rgba(255,170,60,0.45), 0 3px 14px rgba(0,0,0,0.6)';
export const shadowTxt = '0 3px 16px rgba(0,0,0,0.65), 0 0 3px rgba(0,0,0,0.6)';

/** sınırlı interpolate (yumuşak geçişli) */
export const ip = (t: number, a: [number, number], b: [number, number], ease: (n: number) => number = Easing.inOut(Easing.cubic)) =>
	interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/** parça parça anahtar kareler [[t,v],...] */
export const kf = (t: number, keys: [number, number][], ease = Easing.inOut(Easing.cubic)) => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		if (t <= keys[i][0]) return ip(t, [keys[i - 1][0], keys[i][0]], [keys[i - 1][1], keys[i][1]], ease);
	}
	return keys[keys.length - 1][1];
};

/** doğrusal parça parça (zaman bükme için) */
export const lin = (t: number, keys: number[][]) => {
	if (t <= keys[0][0]) return keys[0][1] + (t - keys[0][0]);
	for (let i = 1; i < keys.length; i++) {
		if (t <= keys[i][0]) return interpolate(t, [keys[i - 1][0], keys[i][0]], [keys[i - 1][1], keys[i][1]]);
	}
	const l = keys[keys.length - 1];
	return l[1] + (t - l[0]);
};


/** kelime kelime beliren yazı: *vurgu* kelimeleri serif-italik */
export const Kinetic: React.FC<{
	t: number;
	text: string;
	t0: number;
	step?: number;
	size?: number;
	color?: string;
	emColor?: string;
	light?: boolean;
	style?: React.CSSProperties;
}> = ({t, text, t0, step = 0.09, size = 72, color = C.cream, emColor = C.glow, light = false, style}) => {
	const toks: {w: string; em: boolean}[] = [];
	let em = false;
	text.split(' ').forEach((raw) => {
		let w = raw;
		if (w.startsWith('*')) {
			em = true;
			w = w.slice(1);
		}
		const en = w.includes('*');
		w = w.replace('*', '');
		toks.push({w, em});
		if (en) em = false;
	});
	return (
		<div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.18, color, ...style}}>
			{toks.map((tk, i) => {
				const a = t0 + i * step;
				const p = ip(t, [a, a + 0.32], [0, 1], Easing.out(Easing.cubic));
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							margin: '0 0.16em',
							opacity: p,
							transform: `translateY(${(1 - p) * 22}px) scale(${0.92 + 0.08 * p})`,
							filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined,
							fontFamily: tk.em ? SERIF : undefined,
							fontStyle: tk.em ? 'italic' : undefined,
							fontWeight: tk.em ? 700 : undefined,
							fontSize: tk.em ? size * 1.12 : undefined,
							color: tk.em ? emColor : undefined,
							textShadow: light ? undefined : tk.em ? glowGold : shadowTxt,
						}}
					>
						{tk.w.replace(/_/g, '\u00a0')}
					</span>
				);
			})}
		</div>
	);
};

