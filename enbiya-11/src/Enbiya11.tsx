import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/montserrat/latin-ext-900.css';
import '@fontsource/press-start-2p/400.css';
import React from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, PIXEL, fade, ip, pop} from './lib';
import {Arcade, Ayet, Confess, Crack, Crash, End, Fines, Freeze, Rule, Town, Warn} from './scenes';
import score from './score.json';

const fontHandle = delayRender('fonts');
Promise.all([
	document.fonts.load('800 50px Montserrat', 'İŞĞÜÇÖâÂ'),
	document.fonts.load('900 50px Montserrat', 'İŞĞÜÇÖ'),
	document.fonts.load('700 50px Montserrat'),
	document.fonts.load('400 20px "Press Start 2P"', 'SKOR ×Ü'),
]).then(() => continueRender(fontHandle));

const useT = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return f / fps;
};

const SCENES: Record<string, React.FC<{t: number}>> = {
	arcade: Arcade,
	crack: Crack,
	rule: Rule,
	warn: Warn,
	fines: Fines,
	freeze: Freeze,
	crash: Crash,
	confess: Confess,
	town: Town,
	ayet: Ayet,
	end: End,
};

const Scene: React.FC<{C: React.FC<{t: number}>; speed?: number}> = ({C: Comp, speed = 1}) => {
	const t = useT();
	return (
		<AbsoluteFill>
			<Comp t={t * speed} />
		</AbsoluteFill>
	);
};

const Captions: React.FC = () => {
	const t = useT();
	const cap = score.captions.find((c) => t >= c.t0 && t <= c.t1);
	if (!cap) return null;
	const o = cap.t0 === 0 ? ip(t, [cap.t1 - 0.25, cap.t1], [1, 0]) : fade(t, cap.t0, cap.t1, 0.25);
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 150, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - ip(t, [cap.t0, cap.t0 + 0.3], [0, 1])) * -16}px)`}}>
			<div
				style={{
					background: 'rgba(23,54,46,0.92)',
					color: C.cream,
					fontFamily: FONT,
					fontWeight: 800,
					fontSize: 50,
					lineHeight: 1.25,
					padding: '26px 38px',
					borderRadius: 28,
					textAlign: 'center',
					boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
				}}
			>
				{cap.text}
			</div>
		</div>
	);
};

const Hud: React.FC = () => {
	const t = useT();
	const [a] = score.scenes.warn;
	const [, b] = score.scenes.freeze;
	if (t < a || t >= b) return null;
	const val = score.score.filter((s) => s.t <= t).reduce((s, x) => s + x.add, 0);
	const last = [...score.score].reverse().find((s) => s.t <= t);
	const bump = last ? 1 + 0.25 * (1 - ip(t, [last.t, last.t + 0.4], [0, 1])) : 1;
	const zulum = t >= score.scenes.freeze[0] + 0.3;
	const zk = zulum ? pop(t, score.scenes.freeze[0] + 0.3, 0.4) : 0;
	return (
		<div style={{position: 'absolute', right: 70, top: 420, opacity: ip(t, [a, a + 0.4], [0, 1])}}>
			<div
				style={{
					background: zulum ? '#7d0f14' : 'rgba(12,10,36,0.88)',
					border: `5px solid ${zulum ? '#fff' : '#FF3DD2'}`,
					padding: '18px 22px',
					fontFamily: PIXEL,
					textAlign: 'right',
					transform: `scale(${zulum ? 0.8 + 0.4 * zk : bump})`,
					transformOrigin: 'right top',
				}}
			>
				<div style={{color: '#fff', fontSize: 24, marginBottom: 12}}>{zulum ? 'SKOR =' : 'SKOR'}</div>
				{zulum ? <div style={{color: '#fff', fontSize: 30, marginBottom: 12}}>CEZA PUANI</div> : null}
				<div style={{color: zulum ? '#FFE14D' : '#FFE14D', fontSize: zulum ? 40 : 34}}>{String(val).padStart(6, '0')}</div>
			</div>
		</div>
	);
};

export const Enbiya11: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{background: C.cream}}>
			{Object.entries(score.scenes).map(([k, [s, e]]) => (
				<Sequence key={k} name={k} from={Math.round(s * fps)} durationInFrames={Math.round((e - s) * fps)}>
					<Scene C={SCENES[k]} speed={(score.speed as Record<string, number>)[k] ?? 1} />
				</Sequence>
			))}
			<Hud />
			<Captions />
		</AbsoluteFill>
	);
};
