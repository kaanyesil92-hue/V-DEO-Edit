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
import {AbsoluteFill, Easing, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, ip} from './lib';
import {Ayet, End, Gomulu, Hook, Ibret, Kinetic, SERIF, Yeni} from './scenes';
import score from './score.json';

const fontHandle = delayRender('fonts');
Promise.all([
	document.fonts.load('800 50px Montserrat', 'İŞĞÜÇÖâÂ'),
	document.fonts.load('900 50px Montserrat', 'İŞĞÜÇÖ'),
	document.fonts.load('700 50px Montserrat'),
	document.fonts.load('400 60px Amiri', 'وَكَمْ قَصَمْنَا'),
	document.fonts.load('italic 700 60px "Playfair Display"', 'İŞĞÜÇÖıâ'),
]).then(() => continueRender(fontHandle));

const useT = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return f / fps;
};

const SCENES: Record<string, React.FC<{t: number}>> = {hook: Hook, gomulu: Gomulu, yeni: Yeni, ibret: Ibret, ayet: Ayet, end: End};

const Scene: React.FC<{C: React.FC<{t: number}>}> = ({C: Comp}) => {
	const t = useT();
	return (
		<AbsoluteFill>
			<Comp t={t} />
		</AbsoluteFill>
	);
};

type Cap = {t0: number; t1: number; text: string; kind?: string; lead?: string; leadT?: number; pending?: boolean};

const Captions: React.FC = () => {
	const t = useT();
	const cap = (score.captions as Cap[]).find((c) => t >= c.t0 && t <= c.t1);
	if (!cap) return null;
	const o = ip(t, [cap.t1 - 0.25, cap.t1], [1, 0]);
	if (cap.kind === 'label') {
		const p = ip(t, [cap.t0, cap.t0 + 0.4], [0, 1], Easing.out(Easing.cubic));
		return (
			<div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: o * p}}>
				<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 118, letterSpacing: 4 + 10 * p, color: '#FFF3DC', textShadow: '0 0 26px rgba(255,190,90,0.6), 0 4px 18px rgba(0,0,0,0.6)', filter: `blur(${(1 - p) * 10}px)`}}>{cap.text}</div>
				<div style={{width: 260 * p, height: 3, background: '#FFD27A', margin: '10px auto 0', boxShadow: '0 0 12px rgba(255,200,100,0.8)'}} />
			</div>
		);
	}
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top: 250, opacity: o}}>
			<div style={{position: 'absolute', left: -40, right: -40, top: -120, height: 460, background: 'radial-gradient(ellipse at center, rgba(10,6,2,0.42), rgba(10,6,2,0) 68%)'}} />
			<Kinetic t={t} text={cap.text} t0={cap.t0} size={70} style={{position: 'relative'}} />
		</div>
	);
};

export const Katmanlar: React.FC = () => {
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
