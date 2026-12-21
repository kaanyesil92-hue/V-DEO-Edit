import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/montserrat/latin-ext-900.css';
import '@fontsource/amiri/arabic-400.css';
import '@fontsource/playfair-display/latin-ext-700-italic.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import React from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Kinetic, ip} from './lib';

import {Ayet, End, Gece, Kanca, Kanit, Kisisel, Kopru, Soru, Yolculuk, Yorum} from './scenes';
import score from './score.json';

const fontHandle = delayRender('fonts');
Promise.all([
	document.fonts.load('800 50px Montserrat', 'İŞĞÜÇÖâÂ'),
	document.fonts.load('900 50px Montserrat', 'İŞĞÜÇÖ'),
	document.fonts.load('700 50px Montserrat'),
	document.fonts.load('400 60px Amiri', 'مَا يَأْت۪يهِمْ يَلْعَبُونَۙ قُلُوبُهُمْۜ وَاَسَرُّوا النَّجْوٰىۗ رَبّ۪ي السَّم۪يعُ'),
	document.fonts.load('italic 700 60px "Playfair Display"', 'İŞĞÜÇÖıâ'),
]).then(() => continueRender(fontHandle));

const useT = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return f / fps;
};

const SCENES: Record<string, React.FC<{t: number}>> = {kanca: Kanca, gece: Gece, yolculuk: Yolculuk, soru: Soru, ayet: Ayet, kanit: Kanit, kisisel: Kisisel, yorum: Yorum, kopru: Kopru, end: End};

const Scene: React.FC<{C: React.FC<{t: number}>}> = ({C: Comp}) => {
	const t = useT();
	return (
		<AbsoluteFill>
			<Comp t={t} />
		</AbsoluteFill>
	);
};

type Cap = {t0: number; t1: number; text: string; step?: number; top?: number};

const Captions: React.FC = () => {
	const t = useT();
	const cap = (score.captions as Cap[]).find((c) => t >= c.t0 && t <= c.t1);
	if (!cap) return null;
	const o = ip(t, [cap.t1 - 0.25, cap.t1], [1, 0]);
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top: cap.top ?? 250, opacity: o}}>
			<div style={{position: 'absolute', left: -40, right: -40, top: -120, height: 460, background: 'radial-gradient(ellipse at center, rgba(10,6,2,0.45), rgba(10,6,2,0) 68%)'}} />
			<Kinetic t={t} text={cap.text} t0={cap.t0} step={cap.step ?? 0.09} size={68} style={{position: 'relative'}} />
		</div>
	);
};

export const Fisilti: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{background: C.cream}}>
			{Object.entries(score.scenes).map(([k, [s, e]]) => (
				<Sequence key={k} name={k} from={Math.round(s * fps)} durationInFrames={Math.round((e - s) * fps)}>
					<Scene C={SCENES[k]} />
				</Sequence>
			))}
			<Captions />
		</AbsoluteFill>
	);
};
