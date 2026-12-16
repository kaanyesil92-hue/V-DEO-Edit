import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/montserrat/latin-ext-900.css';
import React from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, ECHO_Y, FONT, MEAL_FS, MEAL_LH, echoStyle, fade, ip} from './lib';
import {Ayet, End, Gez, Hook, Katman, Kayip, Merak, Sessiz} from './scenes';
import score from './score.json';

const fontHandle = delayRender('fonts');
Promise.all([
	document.fonts.load('800 50px Montserrat', 'İŞĞÜÇÖâÂ'),
	document.fonts.load('900 50px Montserrat', 'İŞĞÜÇÖ'),
	document.fonts.load('700 50px Montserrat'),
]).then(() => continueRender(fontHandle));

const useT = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return f / fps;
};

const SCENES: Record<string, React.FC<{t: number}>> = {hook: Hook, merak: Merak, kayip: Kayip, katman: Katman, gez: Gez, ayet: Ayet, sessiz: Sessiz, end: End};

const Scene: React.FC<{C: React.FC<{t: number}>}> = ({C: Comp}) => {
	const t = useT();
	return (
		<AbsoluteFill>
			<Comp t={t} />
		</AbsoluteFill>
	);
};

type Cap = {t0: number; t1: number; text: string; kind?: string; lead?: string; leadT?: number; pending?: boolean};

const Echo: React.FC<{t: number; cap: Cap}> = ({t, cap}) => {
	const o = ip(t, [cap.t1 - 0.3, cap.t1], [1, 0]);
	const u = ip(t, [cap.t0 + 0.2, cap.t0 + 0.65], [0, 1]);
	const o2 = ip(t, [cap.t0 + 1.0, cap.t0 + 1.3], [0, 1]);
	const shadow = '0 0 18px rgba(250,244,228,0.95), 0 0 34px rgba(250,244,228,0.9)';
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: ECHO_Y, textAlign: 'center', fontFamily: FONT, fontWeight: 800, opacity: o}}>
			<div style={{fontSize: MEAL_FS, lineHeight: `${MEAL_LH}px`, opacity: ip(t, [cap.t0, cap.t0 + 0.3], [0, 1])}}>
				<span style={{display: 'inline-block', margin: '0 11px', padding: '0 6px', borderRadius: 10, background: 'rgba(250,244,228,0.88)', ...echoStyle(u)}}>Onlardan sonra…</span>
			</div>
			<div style={{fontSize: 46, color: C.green, marginTop: 6, opacity: o2, transform: `translateY(${(1 - o2) * 14}px)`, textShadow: shadow}}>{cap.text}</div>
		</div>
	);
};

const Captions: React.FC = () => {
	const t = useT();
	const cap = (score.captions as Cap[]).find((c) => t >= c.t0 && t <= c.t1);
	if (!cap) return null;
	if (cap.kind === 'echo') return <Echo t={t} cap={cap} />;
	const o = fade(t, cap.t0, cap.t1, 0.25);
	const hook = cap.kind === 'hook';
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: hook ? 170 : 150, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - ip(t, [cap.t0, cap.t0 + 0.3], [0, 1])) * -16}px)`}}>
			<div
				style={
					hook
						? {
								background: C.cream,
								color: C.green,
								fontFamily: FONT,
								fontWeight: 900,
								fontSize: 62,
								lineHeight: 1.18,
								padding: '28px 40px',
								borderRadius: 30,
								textAlign: 'center',
								border: `6px solid ${C.gold2}`,
								transform: `scale(${0.85 + 0.15 * ip(t, [cap.t0, cap.t0 + 0.35], [0, 1])})`,
								boxShadow: '0 12px 34px rgba(0,0,0,0.35)',
							}
						: {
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
							}
				}
			>
				{cap.text}
			</div>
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
