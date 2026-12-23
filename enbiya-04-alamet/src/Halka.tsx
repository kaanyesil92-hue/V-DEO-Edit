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
import {Kinetic, ip} from './lib';
import {Film} from './scenes';
import score from './score.json';

const Yazilar: React.FC<{T: number}> = ({T}) => (
	<>
		{score.yazi.map((y, i) => {
			const a = y.satir[0].t0;
			if (T < a - 0.35 || T > y.t1 + 0.35) return null;
			const o = ip(T, [y.t1, y.t1 + 0.28], [1, 0]);
			const golge = ip(T, [a - 0.3, a + 0.15], [0, 1]) * o;
			const n = y.satir.length;
			return (
				<React.Fragment key={i}>
					<div style={{position: 'absolute', left: 0, right: 0, top: 1130, height: 790, opacity: golge, background: 'linear-gradient(transparent, rgba(6,8,12,0.60) 24%, rgba(6,8,12,0.64) 46%, rgba(6,8,12,0.42))'}} />
					<div style={{position: 'absolute', left: 0, right: 0, top: n === 3 ? 1262 : n === 1 ? 1352 : 1310, opacity: o}}>
						{y.satir.map((l, j) => <Kinetic key={j} t={T} text={l.s} t0={l.t0} size={57 * (y.k > 1 && j === 1 ? 1.7 : y.k)} style={{lineHeight: 1.44, whiteSpace: 'nowrap'}} />)}
					</div>
				</React.Fragment>
			);
		})}
	</>
);
const Grain: React.FC = () => {
	const f = useCurrentFrame();
	return <div style={{position: 'absolute', inset: 0, opacity: 0.06, mixBlendMode: 'overlay', backgroundImage: `url(${staticFile('al/grain.png')})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 211) % 512}px`}} />;
};

export const Halka: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const [h] = React.useState(() => delayRender('yazı tipleri'));
	React.useEffect(() => {
		Promise.all(['800 40px Montserrat', '900 40px Montserrat', '700 40px Montserrat', 'italic 700 40px "Playfair Display"'].map((x) => document.fonts.load(x, 'Aığşİç'))).then(() => continueRender(h));
	}, [h]);
	const T = f / fps;
	return (
		<AbsoluteFill style={{background: '#0E0A07', overflow: 'hidden'}}>
			<Film T={T} />
			<Yazilar T={T} />
			<Grain />
		</AbsoluteFill>
	);
};
