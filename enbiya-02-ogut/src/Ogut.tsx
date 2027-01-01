import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/montserrat/latin-ext-900.css';
import '@fontsource/playfair-display/latin-ext-700-italic.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import React from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Kinetic, ip} from './lib';
import {Fisilti, Kopru, Maze} from './maze';
import {Ayet, End, Sinav} from './scenes';
import {Film5} from './v5/Film5';
import {Film6} from './v6/Film6';
import {Film9} from './v9/Film9';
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

const SCENES: Record<string, React.FC<{t: number}>> = {maze: Maze, sinav: Sinav, kopru: Kopru, ayet: Ayet, fisilti: Fisilti, end: End};

const Scene: React.FC<{C: React.FC<{t: number}>}> = ({C: Comp}) => {
	const t = useT();
	return (
		<AbsoluteFill>
			<Comp t={t} />
		</AbsoluteFill>
	);
};

type Cap = {t0: number; t1: number; text: string; k: number[]};

const Captions: React.FC = () => {
	const t = useT();
	const cap = (score.captions as Cap[]).find((c) => t >= c.t0 && t <= c.t1);
	if (!cap) return null;
	const o = ip(t, [cap.t1 - 0.25, cap.t1], [1, 0]);
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top: 250, opacity: o}}>
			<div style={{position: 'absolute', left: -40, right: -40, top: -120, height: 460, background: 'radial-gradient(ellipse at center, rgba(10,6,2,0.45), rgba(10,6,2,0) 68%)'}} />
			<Kinetic t={t} text={cap.text} t0={cap.t0} k={cap.k} size={68} style={{position: 'relative'}} />
		</div>
	);
};

export const Ogut: React.FC = () => {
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

/** v5: 3B bahçe */
export const Ogut5: React.FC = () => <Film5 />;

/** v6: Kling görüntüleri */
export const Ogut6: React.FC = () => <Film6 />;
/** v9: duvar kural, hayatta öğüt */
export const Ogut9: React.FC = () => <Film9 />;
