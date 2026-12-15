import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/montserrat/latin-ext-900.css';
import '@fontsource/press-start-2p/400.css';
import React from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, fade, ip} from './lib';
import {Arcade, Ayet, Crack, Crash, End, Fines, Hospital, Kim, Ride, Rule, Town, Warn, Zulum} from './scenes';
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
	zulum: Zulum,
	kim: Kim,
	crash: Crash,
	ride: Ride,
	hospital: Hospital,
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

type Cap = {t0: number; t1: number; text: string; inner?: boolean; pending?: boolean};
const Captions: React.FC = () => {
	const t = useT();
	const hook = score.hook;
	if (t >= hook.t0 && t <= hook.t1) {
		const o = ip(t, [hook.t1 - 0.25, hook.t1], [1, 0]);
		return (
			<div style={{position: 'absolute', left: 60, right: 60, top: 170, display: 'flex', justifyContent: 'center', opacity: o}}>
				<div
					style={{
						background: C.cream,
						color: C.green,
						fontFamily: FONT,
						fontWeight: 900,
						fontSize: 76,
						lineHeight: 1.15,
						padding: '30px 44px',
						borderRadius: 30,
						textAlign: 'center',
						border: `6px solid ${C.gold2}`,
						transform: `scale(${0.85 + 0.15 * ip(t, [0, 0.35], [0, 1])})`,
						boxShadow: '0 12px 34px rgba(0,0,0,0.35)',
					}}
				>
					{hook.text}
				</div>
			</div>
		);
	}
	const cap = (score.captions as Cap[]).find((c) => t >= c.t0 && t <= c.t1);
	if (!cap) return null;
	const o = fade(t, cap.t0, cap.t1, 0.25);
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 150, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - ip(t, [cap.t0, cap.t0 + 0.3], [0, 1])) * -16}px)`}}>
			<div
				style={{
					background: cap.inner ? 'rgba(23,54,46,0.78)' : 'rgba(23,54,46,0.92)',
					color: C.cream,
					fontFamily: FONT,
					fontWeight: 800,
					fontStyle: cap.inner ? 'italic' : 'normal',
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

export const Enbiya11: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{background: C.cream}}>
			{Object.entries(score.scenes).map(([k, [s, e]]) => (
				<Sequence key={k} name={k} from={Math.round(s * fps)} durationInFrames={Math.round((e - s) * fps)}>
					<Scene C={SCENES[k]} speed={(score.speed as Record<string, number>)[k] ?? 1} />
				</Sequence>
			))}
			<Captions />
		</AbsoluteFill>
	);
};
