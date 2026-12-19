import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/montserrat/latin-ext-900.css';
import '@fontsource/amiri/arabic-400.css';
import React from 'react';
import {AbsoluteFill, Easing, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, fade, ip} from './lib';
import {Ayet, End, Gomulu, Hook, Ibret, Yeni} from './scenes';
import score from './score.json';

const fontHandle = delayRender('fonts');
Promise.all([
	document.fonts.load('800 50px Montserrat', 'İŞĞÜÇÖâÂ'),
	document.fonts.load('900 50px Montserrat', 'İŞĞÜÇÖ'),
	document.fonts.load('700 50px Montserrat'),
	document.fonts.load('400 60px Amiri', 'وَكَمْ قَصَمْنَا'),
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
	const o = fade(t, cap.t0, cap.t1, 0.25);
	const glow = '0 0 22px rgba(250,244,228,0.95), 0 0 44px rgba(250,244,228,0.85)';
	if (cap.kind === 'label') {
		const p = ip(t, [cap.t0, cap.t0 + 0.22], [0, 1], Easing.out(Easing.back(2)));
		return (
			<div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', opacity: o, transform: `scale(${0.7 + 0.3 * p})`}}>
				<span style={{fontFamily: FONT, fontWeight: 900, fontSize: 112, letterSpacing: 10, color: C.green, textShadow: glow}}>{cap.text}</span>
			</div>
		);
	}
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: 280, textAlign: 'center', opacity: o, transform: `translateY(${(1 - ip(t, [cap.t0, cap.t0 + 0.35], [0, 1])) * 18}px)`}}>
			<span style={{display: 'inline-block', fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.2, color: C.green, background: 'rgba(250,244,228,0.86)', padding: '20px 34px', borderRadius: 28, boxShadow: '0 10px 30px rgba(0,0,0,0.12)'}}>{cap.text}</span>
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
