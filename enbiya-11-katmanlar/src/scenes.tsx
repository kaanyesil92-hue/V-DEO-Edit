import React from 'react';
import {Easing, Img, random, staticFile} from 'remotion';
import {C, ECHO_IDX, FONT, H, MEAL_LINES, Svg, W, echoStyle, ip, kf} from './lib';
import {Cam, Dust, FallingGrains, Grade, GodRays, Layer, OX, OY, Plume, SoilRise, Stack, Tourist, TouristDefs, TouristFig} from './real';
import score from './score.json';
import towers from './towers.json';
import city from './city.json';

const MT: number[] = score.mealTimes;
const len = (k: keyof typeof score.scenes) => score.scenes[k][1] - score.scenes[k][0];
const Cover: React.FC<{color: string; o: number}> = ({color, o}) => (o > 0 ? <div style={{position: 'absolute', inset: 0, background: color, opacity: o}} /> : null);
export const SERIF = '"Playfair Display", serif';
const glowGold = '0 0 18px rgba(255,196,90,0.75), 0 0 42px rgba(255,170,60,0.45), 0 3px 14px rgba(0,0,0,0.6)';
const shadowTxt = '0 3px 16px rgba(0,0,0,0.65), 0 0 3px rgba(0,0,0,0.6)';

/** kelime kelime beliren yazı: *vurgu* kelimeleri serif-italik altın parıltılı */
export const Kinetic: React.FC<{t: number; text: string; t0: number; step?: number; size?: number; color?: string; style?: React.CSSProperties}> = ({t, text, t0, step = 0.09, size = 72, color = C.cream, style}) => {
	const toks: {w: string; em: boolean}[] = [];
	let em = false;
	text.split(' ').forEach((raw) => {
		let w = raw;
		const st = w.startsWith('*');
		if (st) {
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
							color: tk.em ? '#FFD27A' : undefined,
							textShadow: tk.em ? glowGold : shadowTxt,
						}}
					>
						{tk.w}
					</span>
				);
			})}
		</div>
	);
};

/* =========================================================
   1 MERAK (0–4,6 sn) — altın saat, Göbekli Tepe'nin merkez dikilitaşı yakın plan;
   yazı ilk karede; toprak alttan yükselip örter
   ========================================================= */
const L2_T = 2.55; // anlatımda "sonra" (score: N1, %8 hızlı)
const CRACK_T = 1.3; // ilk 3 sn olayı: dikilitaş çatlar, taneler dökülür
const GB_SUN = {x: 250, y: 1000};
/* dikilitaşın başlığından gövdeye inen çatlak + dökülen parçalar (dünya koordinatı, gb_hero ile aynı kamera) */
const CRACK_PTS = (() => {
	const pts: [number, number][] = [[585, 1000]];
	let x = 585;
	for (let i = 1; i <= 12; i++) {
		x += (random('ck' + i) - 0.45) * 34;
		pts.push([x, 1000 + i * 36]);
	}
	return pts;
})();
const CRACK_BR: [number, number][] = [[CRACK_PTS[5][0], CRACK_PTS[5][1]], [CRACK_PTS[5][0] + 30, CRACK_PTS[5][1] + 26], [CRACK_PTS[5][0] + 44, CRACK_PTS[5][1] + 70]];
const CHIPS = Array.from({length: 9}, (_, i) => ({dx: (random('cx' + i) - 0.5) * 60, vx: (random('cvx' + i) - 0.5) * 120, r: 3 + random('cr' + i) * 6, d: random('cd' + i) * 0.25}));
const Crack: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
	if (t < 0) return null;
	const py = cam.py ?? 1300;
	const sp = (x: number, y: number) => `${(x - 540) * cam.z + 540 - cam.x},${(y - py) * cam.z + py - cam.y}`;
	const grow = ip(t, [0, 0.3], [0, 1], Easing.out(Easing.cubic));
	const path = (pts: [number, number][]) => pts.map((p) => sp(p[0], p[1])).join(' ');
	const len = 1400;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<polyline points={path(CRACK_PTS)} fill="none" stroke="#EAD8B2" strokeOpacity={0.45} strokeWidth={4} strokeDasharray={len} strokeDashoffset={len * (1 - grow)} transform="translate(2,1)" />
			<polyline points={path(CRACK_PTS)} fill="none" stroke="#24180F" strokeWidth={4.5} strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - grow)} />
			<polyline points={path(CRACK_BR)} fill="none" stroke="#24180F" strokeWidth={3} strokeDasharray={300} strokeDashoffset={300 * (1 - ip(t, [0.12, 0.35], [0, 1]))} />
			{CHIPS.map((c, i) => {
				const tt = t - c.d;
				if (tt < 0 || tt > 1.4) return null;
				const x = 585 + c.dx + c.vx * tt;
				const y = 1010 + 40 * tt + 0.5 * 2600 * tt * tt;
				const [X, Y] = sp(x, y).split(',').map(Number);
				return <circle key={i} cx={X} cy={Y} r={c.r * cam.z} fill="#B49A72" opacity={ip(tt, [1.0, 1.4], [1, 0])} />;
			})}
			<circle cx={Number(sp(585, 1010).split(',')[0])} cy={Number(sp(585, 1010).split(',')[1])} r={40 + t * 120} fill="#D8C29A" opacity={kf(t, [[0, 0], [0.1, 0.35], [0.8, 0]])} style={{filter: 'blur(18px)'}} />
		</svg>
	);
};
export const Hook: React.FC<{t: number}> = ({t}) => {
	const z = kf(t, [[0, 1.14], [0.7, 1.02], [4.6, 1.08]], Easing.out(Easing.cubic));
	const cam: Cam = {x: kf(t, [[0, 26], [4.6, -18]]), y: kf(t, [[0, 40], [4.6, -36]]), z, py: 1100};
	const shake =
		t > L2_T && t < L2_T + 0.6
			? (random('hs' + Math.floor(t * 30)) - 0.5) * 30 * ip(t, [L2_T, L2_T + 0.6], [1, 0])
			: t > CRACK_T && t < CRACK_T + 0.35
				? (random('hc' + Math.floor(t * 30)) - 0.5) * 14 * ip(t, [CRACK_T, CRACK_T + 0.35], [1, 0])
				: 0;
	const soilTop = ip(t, [2.7, 4.25], [H + 40, 760], Easing.inOut(Easing.quad));
	const hk = score.hook;
	return (
		<>
			<div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px,${shake * 0.4}px)`}}>
				<Stack layers={[['gb_sky', 0.05], ['gb_far', 0.2], ['gb_mid', 0.35], ['gb_site', 0.6, 3.5]]} cam={cam} />
				<GodRays t={t} sx={GB_SUN.x} sy={GB_SUN.y} o={0.85} />
				<Layer name="gb_hero" cam={cam} d={1} />
				<Crack t={t - CRACK_T} cam={cam} />
				<Layer name="gb_front" cam={cam} d={1.5} blur={9} />
				<Dust t={t} o={0.9} />
				<SoilRise t={t} top={soilTop} seed={3} active={ip(t, [2.7, 3.0], [0, 1]) * ip(t, [4.1, 4.5], [1, 0.3])} />
				<FallingGrains t={t} o={Math.max(ip(t, [CRACK_T, CRACK_T + 0.2], [0, 0.35]) * ip(t, [2.2, 2.6], [1, 0.6]), ip(t, [2.7, 3.1], [0, 0.8])) * ip(t, [3.95, 4.35], [1, 0])} />
				<Grade />
			</div>
			<div style={{position: 'absolute', left: 40, right: 40, top: 200, textAlign: 'center', transform: `translate(${shake}px,0)`}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 12, color: '#FFD27A', textShadow: shadowTxt}}>{hk.kicker}</div>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.12, color: C.cream, marginTop: 16, textShadow: shadowTxt}}>
					<div>{hk.l1[0]}</div>
					<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 96, color: '#FFD27A', textShadow: glowGold}}>{hk.l1[1]}</div>
					<div>{hk.l1[2]}</div>
				</div>
				<div
					style={{
						marginTop: 24,
						opacity: ip(t, [L2_T, L2_T + 0.12], [0, 1]),
						transform: `scale(${t > L2_T ? 1.45 - 0.45 * ip(t, [L2_T, L2_T + 0.3], [0, 1], Easing.out(Easing.back(1.6))) : 1.45})`,
						fontFamily: FONT,
						fontWeight: 900,
						fontSize: 78,
						lineHeight: 1.12,
						color: C.cream,
						textShadow: shadowTxt,
					}}
				>
					sonra <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 90, color: '#FFD27A', textShadow: glowGold}}>toprağın altında</span> kayboldu.
				</div>
			</div>
			<Cover color={C.cream} o={ip(t, [4.3, 4.6], [0, 1])} />
		</>
	);
};

/* =========================================================
   2 TOPRAK ALTI — her yer kendi karesinde, dron kamerası; toprak (Pompeii'de kül) yükselir
   ========================================================= */
type Shot = {t0: number; t1: number; c: [number, number]; to: number; layers: [string, number, number?][]; sun: {x: number; y: number}; ash?: boolean; whip?: boolean; mound?: number; cam: (lt: number) => Cam};
const drone = (lt: number, dur: number, z0 = 1.0, z1 = 1.07, x0 = 0, x1 = 0, y0 = 30, y1 = -30, py = 1300): Cam => ({
	x: ip(lt, [0, dur], [x0, x1], (k) => k),
	y: ip(lt, [0, dur], [y0, y1], (k) => k),
	z: ip(lt, [0, dur], [z0, z1], (k) => k),
	py,
});
const SHOTS: Shot[] = [
	{t0: 0, t1: 2.4, c: [0.55, 2.15], to: 1030, mound: 70, sun: {x: 250, y: 1000}, layers: [['gb_sky', 0.05], ['gb_far', 0.2], ['gb_mid', 0.35], ['gb_site', 1], ['gb_front', 1.5, 7]], cam: (lt) => drone(lt, 2.4, 1.0, 1.1, 0, 0, 40, -40)},
	{t0: 2.4, t1: 4.75, c: [2.95, 4.5], to: 800, mound: 40, sun: {x: 200, y: 1060}, layers: [['ef_sky', 0.05], ['ef_far', 0.2], ['ef_mid', 0.4], ['ef_main', 1], ['ef_cols', 1.15], ['ef_front', 1.5, 7]], cam: (lt) => drone(lt, 2.35, 1.0, 1.08, 30, -20, 20, -20)},
	{t0: 4.75, t1: 5.85, c: [5.05, 5.8], to: 1060, sun: {x: 250, y: 1000}, whip: true, layers: [['gb_sky', 0.05], ['gb_far', 0.25], ['tr_main', 1]], cam: (lt) => drone(lt, 1.1, 1.02, 1.08, 20, -20)},
	{t0: 5.85, t1: 6.95, c: [6.15, 6.9], to: 1150, sun: {x: 250, y: 1000}, whip: true, layers: [['gb_sky', 0.05], ['gb_far', 0.25], ['ca_main', 1]], cam: (lt) => drone(lt, 1.1, 1.02, 1.08, -20, 20)},
	{t0: 6.95, t1: 8.05, c: [7.2, 8.0], to: 1000, ash: true, sun: {x: 200, y: 1060}, whip: true, layers: [['ef_sky', 0.05], ['po_vesuv', 0.25], ['po_main', 1]], cam: (lt) => drone(lt, 1.1, 1.02, 1.08, 10, -10)},
];
const ShotView: React.FC<{s: Shot; t: number}> = ({s, t}) => {
	const lt = t - s.t0;
	const cam = s.cam(lt);
	const c = ip(t, s.c, [0, 1], Easing.inOut(Easing.quad));
	const top = H + 40 - c * (H + 40 - s.to);
	const act = ip(t, [s.c[0], s.c[0] + 0.2], [0, 1]) * ip(t, [s.c[1] - 0.1, s.c[1] + 0.3], [1, 0.25]);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<Stack layers={s.layers} cam={cam} />
			{s.ash ? (
				<>
					<Plume t={lt + 2} x={560 - cam.x * 0.25} y={780 - cam.y * 0.25} o={0.95} />
					<div style={{position: 'absolute', inset: 0, background: '#3A3430', opacity: ip(lt, [0, 1.1], [0.1, 0.42]), mixBlendMode: 'multiply'}} />
				</>
			) : (
				<GodRays t={t} sx={s.sun.x} sy={s.sun.y} o={0.55} />
			)}
			<Dust t={t} o={s.ash ? 0 : 0.6} />
			<SoilRise t={t} top={top} seed={11 + Math.round(s.t0 * 10)} ash={s.ash} mound={(s.mound ?? 0) * c} active={act} grass={s.ash ? 0 : ip(t, [s.c[1] - 0.2, s.c[1] + 0.2], [0, 1])} />
			<FallingGrains t={t} o={act * 0.8} ash={s.ash} wind={s.ash ? 40 : 140} />
			<Grade />
		</div>
	);
};
/* "ve diğerleri": höyükler + höyükten höyüğe ilerleyen ışık çizgisi */
const MOUND_PTS = [
	[180, 1150],
	[760, 1128],
	[420, 1232],
	[1000, 1288],
	[90, 1408],
	[700, 1438],
];
const Mounds: React.FC<{lt: number}> = ({lt}) => {
	const cam: Cam = drone(lt, 1.55, 1.0, 1.1, 0, 0, -10, -60, 1300);
	const prog = ip(lt, [0.15, 1.4], [0, MOUND_PTS.length - 1], (k) => k);
	const pts = MOUND_PTS.map(([x, y]) => {
		const z = cam.z;
		return [540 + (x - 540) * z - cam.x, 1300 + (y - 1300) * z - cam.y];
	});
	let d = `M${pts[0][0]},${pts[0][1]}`;
	const n = Math.floor(prog);
	for (let i = 1; i <= n; i++) d += ` L${pts[i][0]},${pts[i][1]}`;
	let head = pts[0];
	if (n < pts.length - 1) {
		const f = prog - n;
		head = [pts[n][0] + (pts[n + 1][0] - pts[n][0]) * f, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * f];
		d += ` L${head[0]},${head[1]}`;
	} else head = pts[pts.length - 1];
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<Stack layers={[['gb_sky', 0.05], ['gb_far', 0.25], ['mo_main', 1]]} cam={cam} />
			<GodRays t={lt} sx={250} sy={1000} o={0.5} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<filter id="lglow">
						<feGaussianBlur stdDeviation={6} />
					</filter>
				</defs>
				<path d={d} stroke="#FFE2A8" strokeWidth={10} fill="none" opacity={0.5} filter="url(#lglow)" />
				<path d={d} stroke="#FFF4DC" strokeWidth={3} fill="none" opacity={0.95} />
				{pts.slice(0, n + 1).map((p, i) => (
					<circle key={i} cx={p[0]} cy={p[1]} r={7} fill="#FFF4DC" opacity={0.9} />
				))}
				<circle cx={head[0]} cy={head[1]} r={26} fill="#FFE2A8" opacity={0.6} filter="url(#lglow)" />
				<circle cx={head[0]} cy={head[1]} r={8} fill="#FFFFFF" />
			</svg>
			<Dust t={lt} o={0.6} />
			<Grade />
		</div>
	);
};
export const Gomulu: React.FC<{t: number}> = ({t}) => {
	const i = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1);
	const cur = i >= 0 ? SHOTS[i] : null;
	const WH = 0.18;
	const inWhip = cur && cur.whip && t - cur.t0 < WH;
	const p = inWhip && cur ? Easing.inOut(Easing.cubic)((t - cur.t0) / WH) : 1;
	const prev = i > 0 ? SHOTS[i - 1] : null;
	const last = SHOTS[SHOTS.length - 1];
	return (
		<>
			{cur ? (
				<>
					{inWhip && prev ? (
						<div style={{position: 'absolute', inset: 0, transform: `translateX(${-p * W}px)`, filter: `blur(${Math.sin(p * Math.PI) * 14}px)`}}>
							<ShotView s={prev} t={prev.t1 - 0.01} />
						</div>
					) : null}
					<div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - p) * W}px)`, filter: inWhip ? `blur(${Math.sin(p * Math.PI) * 14}px)` : undefined}}>
						<ShotView s={cur} t={t} />
					</div>
					{i === 1 && t - cur.t0 < 0.4 && prev ? (
						<div style={{position: 'absolute', inset: 0, opacity: 1 - (t - cur.t0) / 0.4}}>
							<ShotView s={prev} t={prev.t1 - 0.01} />
						</div>
					) : null}
				</>
			) : (
				<>
					<Mounds lt={t - last.t1} />
					{t - last.t1 < 0.35 ? (
						<div style={{position: 'absolute', inset: 0, opacity: 1 - (t - last.t1) / 0.35}}>
							<ShotView s={last} t={last.t1 - 0.01} />
						</div>
					) : null}
				</>
			)}
			<Cover color={C.cream} o={Math.max(ip(t, [0, 0.35], [1, 0]), ip(t, [9.3, 9.6], [0, 1]))} />
		</>
	);
};

/* =========================================================
   3 YENİ TOPLULUKLAR — zaman akışı (gece→şafak→gündüz, hızlı bulutlar, dönen gölgeler);
   sonra boş ovada gökdelenler yükselir. Antik yer bu karede yok.
   ========================================================= */
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const SKY_KEYS: [number, number[], number[]][] = [
	[0, [40, 50, 92], [150, 108, 118]],
	[1.0, [58, 70, 120], [236, 150, 112]],
	[2.0, [92, 140, 196], [246, 214, 170]],
	[4.8, [120, 168, 214], [226, 228, 214]],
];
const skyAt = (t: number) => {
	let k = 0;
	while (k < SKY_KEYS.length - 2 && t > SKY_KEYS[k + 1][0]) k++;
	const [ta, a0, a1] = SKY_KEYS[k];
	const [tb, b0, b1] = SKY_KEYS[k + 1];
	const f = Math.min(1, Math.max(0, (t - ta) / (tb - ta)));
	return [mix(a0, b0, f), mix(a1, b1, f)];
};
const CLOUDS = new Array(9).fill(0).map((_, i) => ({y: 180 + random('cy' + i) * 650, x: random('cx' + i) * 1600, w: 220 + random('cw' + i) * 380, v: 0.6 + random('cv' + i)}));
const STARS = new Array(60).fill(0).map((_, i) => ({x: random('sx' + i) * W, y: random('sy' + i) * 1100, r: 1 + random('sr' + i) * 2.2}));
export const Yeni: React.FC<{t: number}> = ({t}) => {
	const [top, bot] = skyAt(t);
	const sunA = ip(t, [0.4, 4.8], [-0.15, 1.15], (k) => k);
	const sunX = 140 + sunA * 520;
	const sunY = 1300 - Math.sin(Math.max(0, Math.min(1, sunA)) * Math.PI * 0.55) * 900;
	const day = ip(t, [0, 2.2], [0.4, 1]);
	const cam: Cam = {x: 0, y: ip(t, [0, 4.8], [0, -50], (k) => k), z: ip(t, [0, 4.8], [1.0, 1.05], (k) => k), py: 1500};
	const shAng = ip(t, [0.4, 4.8], [-60, 40], (k) => k);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, background: `linear-gradient(rgb(${top}), rgb(${bot}) 68%)`}} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<filter id="cl">
						<feGaussianBlur stdDeviation={22} />
					</filter>
					<radialGradient id="sung">
						<stop offset="0" stopColor="#FFF6DE" />
						<stop offset="0.25" stopColor="#FFD890" stopOpacity={0.8} />
						<stop offset="1" stopColor="#FFB060" stopOpacity={0} />
					</radialGradient>
				</defs>
				{STARS.map((s, i) => (
					<circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFF" opacity={(1 - day) * 0.8} />
				))}
				<circle cx={sunX} cy={sunY} r={260} fill="url(#sung)" opacity={0.9} />
				<g filter="url(#cl)">
					{CLOUDS.map((c, i) => {
						const x = ((c.x + t * 420 * c.v) % 1900) - 400;
						const lit = mix([60, 64, 90], [255, 246, 236], day);
						return (
							<g key={i} opacity={0.85}>
								<ellipse cx={x} cy={c.y} rx={c.w / 2} ry={c.w / 7} fill={`rgb(${lit})`} />
								<ellipse cx={x + c.w * 0.18} cy={c.y - c.w * 0.06} rx={c.w / 3.2} ry={c.w / 8} fill={`rgb(${lit})`} />
							</g>
						);
					})}
				</g>
			</svg>
			<div style={{position: 'absolute', inset: 0, filter: `brightness(${0.45 + 0.6 * day}) saturate(${0.7 + 0.3 * day})`}}>
				<Layer name="yn_ground" cam={cam} d={1} />
				{/* bulut gölgeleri ovada süzülür */}
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply'}}>
					<defs>
						<filter id="cs">
							<feGaussianBlur stdDeviation={40} />
						</filter>
					</defs>
					<g filter="url(#cs)">
						{CLOUDS.slice(0, 5).map((c, i) => {
							const x = ((c.x + t * 520 * c.v) % 1900) - 400;
							return <ellipse key={i} cx={x} cy={1420 + i * 110} rx={c.w * 0.7} ry={c.w * 0.12} fill="#3A4A3A" opacity={0.35 * day} />;
						})}
					</g>
				</svg>
				{/* kule gölgeleri (güneşle döner) */}
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply'}}>
					{(towers as {x0: number; x1: number; y0: number; y1: number}[]).map((tw, i) => {
						const g = ip(t, [1.45 + i * 0.1, 2.15 + i * 0.1], [0, 1], Easing.out(Easing.cubic));
						if (g <= 0) return null;
						const L = (tw.y1 - tw.y0) * g * 0.35;
						const a = (shAng * Math.PI) / 180;
						const dx = Math.sin(a) * L;
						const dy = Math.cos(a) * L * 0.25 + 20;
						const p = (x: number, y: number) => `${540 + (x - 540) * cam.z - cam.x},${1500 + (y - 1500) * cam.z - cam.y}`;
						return <polygon key={i} points={`${p(tw.x0, tw.y1)} ${p(tw.x1, tw.y1)} ${p(tw.x1 + dx, tw.y1 + dy)} ${p(tw.x0 + dx, tw.y1 + dy)}`} fill="#283028" opacity={0.35 * day} />;
					})}
				</svg>
				{(towers as {x0: number; x1: number; y0: number; y1: number}[]).map((tw, i) => {
					const g = ip(t, [1.45 + i * 0.1, 2.15 + i * 0.1], [0, 1], Easing.out(Easing.cubic));
					if (g <= 0) return null;
					const h = tw.y1 - tw.y0;
					const z = cam.z;
					const X0 = 540 + (tw.x0 - 540) * z - cam.x;
					const Y1 = 1500 + (tw.y1 - 1500) * z - cam.y;
					return (
						<div key={i} style={{position: 'absolute', left: X0 - 2, top: Y1 - h * z - 4, width: (tw.x1 - tw.x0) * z + 4, height: h * z + 4, overflow: 'hidden'}}>
							<div style={{position: 'absolute', left: -(X0 - 2), top: -(Y1 - h * z - 4) + (1 - g) * h * z, width: W, height: H}}>
								<Layer name="yn_towers" cam={cam} d={1} />
							</div>
						</div>
					);
				})}
				<Traffic t={t} cam={cam} o={ip(t, [0.2, 0.9], [0, 1])} night={1 - day} />
			</div>
			<Dust t={t} o={0.35 * day} />
			<Grade warm={0.08} vig={0.35} />
			<Cover color={C.cream} o={ip(t, [0, 0.4], [1, 0])} />
		</>
	);
};


/* yoldaki araçlar: iki şerit, şafakta farlar yanık */
const CARS = Array.from({length: 14}, (_, i) => ({
	lane: i % 2,
	off: random('co' + i) * 1500,
	v: 150 + random('cv' + i) * 90,
	len: 44 + random('cl' + i) * 22,
	col: ['#C9CDD2', '#2E3440', '#8E2E2A', '#E8E6E0', '#3E5A78', '#5E6266', '#B89A5A'][i % 7],
}));
const Traffic: React.FC<{t: number; cam: Cam; o: number; night: number}> = ({t, cam, o, night}) => {
	const [r0, r1] = city.road as [number, number];
	const sp = (x: number, y: number) => [540 + (x - 540) * cam.z - cam.x, 1500 + (y - 1500) * cam.z - cam.y];
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
			<defs>
				<radialGradient id="hl">
					<stop offset="0" stopColor="#FFF4D8" />
					<stop offset="1" stopColor="#FFE0A0" stopOpacity={0} />
				</radialGradient>
				<radialGradient id="tl">
					<stop offset="0" stopColor="#FF5A40" />
					<stop offset="1" stopColor="#FF3020" stopOpacity={0} />
				</radialGradient>
			</defs>
			{CARS.map((c, i) => {
				const dir = c.lane === 0 ? 1 : -1;
				const yy = c.lane === 0 ? r0 + (r1 - r0) * 0.3 : r0 + (r1 - r0) * 0.72;
				const span = W + 400;
				const xx = dir > 0 ? (((c.off + t * c.v) % span) + span) % span - 200 : span - 200 - ((((c.off + t * c.v) % span) + span) % span);
				const [X, Y] = sp(xx, yy);
				const L = c.len * cam.z;
				const hh = 15 * cam.z;
				const front = dir > 0 ? X + L / 2 : X - L / 2;
				const back = dir > 0 ? X - L / 2 : X + L / 2;
				return (
					<g key={i}>
						<ellipse cx={X} cy={Y + 2} rx={L * 0.55} ry={4} fill="#000" opacity={0.28} />
						<rect x={X - L / 2} y={Y - hh} width={L} height={hh} rx={5} fill={c.col} />
						<rect x={X - L * 0.3} y={Y - hh - 9 * cam.z} width={L * 0.55} height={10 * cam.z} rx={4} fill={c.col} />
						<rect x={X - L * 0.26} y={Y - hh - 7 * cam.z} width={L * 0.47} height={6 * cam.z} rx={2} fill="#33414E" opacity={0.85} />
						<rect x={X - L / 2} y={Y - hh * 0.45} width={L} height={2} fill="#000" opacity={0.18} />
						<circle cx={front} cy={Y - hh * 0.55} r={18 * night + 2} fill="url(#hl)" opacity={0.4 + 0.6 * night} />
						<circle cx={back} cy={Y - hh * 0.55} r={10 * night + 2} fill="url(#tl)" opacity={0.4 + 0.6 * night} />
					</g>
				);
			})}
		</svg>
	);
};

/* =========================================================
   4 İBRET — Efes'i gezenler: yürüyüp durur, telefonları kaldırır, fotoğraf/özçekim;
   "ama" ile kare donar ve solar; kamera yerin altına iner: gömülü dikilitaşlar
   ========================================================= */
const FREEZE = 3.45;
const TOURISTS: Tourist[] = [
	{kind: 'hat', x: 150, y: 1880, s: 0.9, shirt: '#5D6E7E', pants: '#3C3A36', walkIn: 0.7, raise: 1.25, flash: [2.15], dir: -1},
	{kind: 'scarf', x: 355, y: 1860, s: 0.84, shirt: '#3A4A62', pants: '#2E3A50', walkIn: 0.9, raise: 1.05, flash: [1.5, 2.7], dir: -1},
	{kind: 'child', x: 515, y: 1895, s: 0.92, shirt: '#D08A3A', pants: '#3A4660', walkIn: 1.0, raise: 1.4, flash: [2.0], pack: '#2E6E8E'},
	{kind: 'cap', x: 700, y: 1870, s: 0.88, shirt: '#3F6E66', pants: '#2E3B4E', walkIn: 0.8, raise: 0.95, flash: [1.3, 3.0], pack: '#8E3A2E'},
	{kind: 'selfie', x: 920, y: 1890, s: 0.9, shirt: '#B8743A', pants: '#3E352E', walkIn: 0.6, raise: 1.1, flash: [1.75, 2.55], pack: '#2E3A46'},
];
export const Ibret: React.FC<{t: number}> = ({t}) => {
	const frozen = t >= FREEZE ? FREEZE : null;
	const tt = Math.min(t, FREEZE);
	const cam: Cam = {x: ip(tt, [0, FREEZE], [40, -10], (k) => k), y: 0, z: ip(tt, [0, FREEZE], [1.0, 1.05], (k) => k), py: 1500};
	const gray = 0.8 * Math.min(ip(t, [FREEZE, FREEZE + 0.6], [0, 1]), ip(t, [7.4, 8.4], [1, 0]));
	const down = ip(t, [6.7, 8.4], [0, 1930], Easing.inOut(Easing.cubic));
	const flashAll = frozen !== null ? 0 : Math.max(0, ...TOURISTS.flatMap((p) => p.flash.map((f) => (t >= f && t < f + 0.2 ? 1 - (t - f) / 0.2 : 0))));
	return (
		<>
			<div style={{position: 'absolute', inset: 0, filter: `grayscale(${gray}) brightness(${1 - gray * 0.15})`}}>
				<div style={{position: 'absolute', inset: 0, transform: `translateY(${-down}px)`}}>
					<Stack layers={[['ef_sky', 0.05], ['ef_far', 0.2], ['ef_mid', 0.4], ['ef_main', 1], ['ef_cols', 1.15]]} cam={cam} />
					<GodRays t={tt} sx={200} sy={1060} o={0.6 * (1 - gray)} />
					<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
						<TouristDefs colors={[]} />
						{TOURISTS.map((p, i) => (
							<TouristFig key={i} p={p} t={t} frozen={frozen} />
						))}
					</svg>
					<Layer name="ef_front" cam={cam} d={1.5} blur={7} />
					<div style={{position: 'absolute', left: 0, top: H, width: W, height: H, overflow: 'hidden'}}>
						<Img src={staticFile('layers/ib_under.png')} style={{position: 'absolute', left: -OX, top: -OY, width: W + 2 * OX, height: H + 2 * OY}} />
						<div style={{position: 'absolute', left: 140, top: 820, width: 800, height: 900, borderRadius: '50%', background: 'radial-gradient(rgba(255,214,150,0.35), rgba(255,214,150,0) 70%)', mixBlendMode: 'screen', opacity: ip(t, [7.8, 8.8], [0, 1])}} />
					</div>
				</div>
				<Dust t={tt} o={0.6 * (1 - ip(t, [6.7, 7.4], [0, 1]))} />
				<div style={{position: 'absolute', inset: 0, background: '#FFFFFF', opacity: flashAll * 0.16}} />
				<Grade />
			</div>
			<Cover color={C.cream} o={Math.max(ip(t, [0, 0.4], [1, 0]), ip(t, [9.1, 9.6], [0, 1]))} />
		</>
	);
};

/* =========================================================
   5 ÂYET — en sade ve ağırbaşlı sahne: krem zemin, Arapça metin, Diyanet meali; yavaş
   Kaynak: acikkuran.com, Enbiyâ 21/11 (Arapça metin ve Diyanet İşleri meali birebir)
   ========================================================= */
const AR_LINES = ['وَكَمْ قَصَمْنَا مِن قَرْيَةٍ كَانَتْ ظَالِمَةً', 'وَأَنشَأْنَا بَعْدَهَا قَوْمًا آخَرِينَ'];
const AFS = 54;
const AR_FS = 82;
const TIL = score.tilavet as {t0: number; t1: number; words: number[]; mealSay: number};
const TIL0 = score.scenes.ayet[0];
const mixHex = (a: string, b: string, k: number) => {
	const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const [x, y] = [p(a), p(b)];
	return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`;
};
const ALH = 78;
const AY0 = 960;
const AyetBody: React.FC<{t: number}> = ({t}) => {
	let idx = 0;
	return (
		<>
			<div style={{position: 'absolute', left: 80, right: 80, top: 450, textAlign: 'center', opacity: ip(t, [0, 0.5], [0.4, 1])}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.gold}}>ENBİYÂ SÛRESİ · 11. ÂYET</div>
				<div style={{width: 160, height: 4, background: C.gold, margin: '16px auto 0', borderRadius: 2}} />
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, top: 560, textAlign: 'center', direction: 'rtl', fontFamily: 'Amiri, serif', fontSize: AR_FS, lineHeight: '140px', color: C.green}}>
				{AR_LINES.map((l, i) => (
					<div key={i}>
						{l.split(' ').map((w, wi) => {
							const k = i === 0 ? wi : AR_LINES[0].split(' ').length + wi;
							const w0 = TIL.words[k];
							const w1 = TIL.words[k + 1] ?? TIL.t1 - TIL0;
							const op = ip(t, [w0 - 0.25, w0 + 0.15], [0.12, 1]);
							const hot = ip(t, [w0 - 0.1, w0 + 0.1], [0, 1]) * ip(t, [w1 - 0.1, w1 + 0.3], [1, 0]);
							return (
								<span key={wi} style={{opacity: op, color: hot > 0.01 ? mixHex(C.green, '#B07A12', hot) : C.green, textShadow: hot > 0.01 ? `0 0 ${24 * hot}px rgba(255,200,90,${0.55 * hot})` : undefined}}>
									{w}{' '}
								</span>
							);
						})}
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 340, right: 340, top: 900, height: 2, background: C.gold2, opacity: ip(t, [TIL.mealSay - 1.0, TIL.mealSay - 0.3], [0, 0.6])}} />
			{MEAL_LINES.map((ln, li) => (
				<div key={li} style={{position: 'absolute', left: 50, right: 50, top: AY0 + li * ALH, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: AFS, lineHeight: `${ALH}px`, color: C.green}}>
					{ln.map((w, wi) => {
						const i = idx++;
						const t0 = MT[i] - 0.12;
						const op = ip(t, [t0, t0 + 0.6], [0, 1]);
						const isE = ECHO_IDX.includes(i);
						const u = isE ? ip(t, [t0 + 0.5, t0 + 1.5], [0, 1]) : 0;
						return (
							<span key={wi} style={{display: 'inline-block', margin: '0 10px', opacity: op, transform: `translateY(${(1 - op) * 10}px)`, ...(isE ? echoStyle(u) : {})}}>
								{w}
							</span>
						);
					})}
				</div>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: AY0 + MEAL_LINES.length * ALH + 10, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.sub, opacity: ip(t, [score.mealRefT, score.mealRefT + 0.8], [0, 1])}}>
				{score.mealRef}
			</div>
		</>
	);
};
const AyetBg: React.FC<{t: number}> = ({t}) => (
	<>
	<Img src={staticFile('layers/gb_sky.png')} style={{position: 'absolute', left: -OX, top: -OY, width: W + 2 * OX, height: H + 2 * OY, filter: 'blur(28px)', transform: `scale(${1.05 + t * 0.003})`}} />
	<Svg>
		<defs>
			<linearGradient id="abg" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={C.cream} />
				<stop offset="1" stopColor={C.cream2} />
			</linearGradient>
		</defs>
		<rect width={W} height={H} fill="url(#abg)" opacity={0.86} />
		<g opacity={0.22} transform={`translate(0,${ip(t, [0, 13], [0, -12], (x) => x)})`}>
			{[
				[160, 300, 120],
				[520, 380, 150],
				[900, 320, 110],
			].map(([x, w, h]) => (
				<path key={x} d={`M${x - w / 2},1760 Q${x},${1760 - h * 2} ${x + w / 2},1760 Z`} fill="#A98962" />
			))}
			<rect y={1756} width={W} height={200} fill="#A98962" />
		</g>
	</Svg>
	</>
);
export const Ayet: React.FC<{t: number}> = ({t}) => (
	<>
		<AyetBg t={t} />
		<AyetBody t={t} />
	</>
);

/* =========================================================
   6 SON — Devam edecek… + logo
   ========================================================= */
const DEVAM_TXT = 'Devam edecek…';
export const End: React.FC<{t: number}> = ({t}) => {
	const n = Math.round(ip(t, [1.0, 1.6], [0, DEVAM_TXT.length], (x) => x));
	const logo = ip(t, [1.75, 2.4], [0, 1], Easing.out(Easing.back(1.4)));
	return (
		<>
			<AyetBg t={len('ayet') + t} />
			<div style={{position: 'absolute', inset: 0, opacity: ip(t, [0, 0.7], [1, 0])}}>
				<AyetBody t={len('ayet')} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 74, color: C.green}}>
				{DEVAM_TXT.slice(0, n)}
				<span style={{opacity: 0}}>{DEVAM_TXT.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center', opacity: Math.min(1, logo)}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `scale(${0.8 + 0.2 * logo})`, filter: 'drop-shadow(0 18px 30px rgba(23,54,46,0.25))'}} />
			</div>
		</>
	);
};
