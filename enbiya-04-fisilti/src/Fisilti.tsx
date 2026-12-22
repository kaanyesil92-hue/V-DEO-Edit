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
import {C, Kinetic, ip} from './lib';

import {Film, Shade} from './scenes';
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

export const Fisilti: React.FC = () => {
	const T = useT();
	return (
		<AbsoluteFill style={{background: '#070B14'}}>
			<Film T={T} />
			<Captions T={T} />
			<Grain />
		</AbsoluteFill>
	);
};
