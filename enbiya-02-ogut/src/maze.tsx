import React from 'react';
import {Easing, Img, staticFile} from 'remotion';
import {C, Cover, FONT, Grade, H, Hand, OX, OY, W, ip, kf, lin} from './lib';
import maze from './maze.json';
import score from './score.json';

/* ---------------- dünya, kamera ---------------- */
export type Cam = {x: number; y: number; z: number};
export const toScreen = (cam: Cam, x: number, y: number) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];

/** kamera boyalı alanın dışına çıkmaz (kenar çizgisi görünmesin) */
const sinirla = ({x, y, z}: Cam): Cam => ({z, x: Math.max(8 - OX + W / 2 / z, Math.min(W + OX - 8 - W / 2 / z, x)), y: Math.max(8 - OY + H / 2 / z, Math.min(H + OY - 8 - H / 2 / z, y))});

const LayerImg: React.FC<{name: string}> = ({name}) => (
	<Img src={staticFile(`layers/${name}.png`)} style={{position: 'absolute', left: -OX, top: -OY, width: W + 2 * OX, height: H + 2 * OY}} />
);

export const World: React.FC<{cam: Cam; children?: React.ReactNode; over?: React.ReactNode; blur?: number}> = ({cam, children, over, blur = 0}) => (
	<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#5E7A3C', filter: blur ? `blur(${blur}px)` : undefined}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${W / 2}px,${H / 2}px) scale(${cam.z}) translate(${-cam.x}px,${-cam.y}px)`}}>
			<LayerImg name="mz_ground" />
			<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				{children}
			</svg>
			<LayerImg name="mz_hedge" />
			<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				{over}
			</svg>
			<LayerImg name="mz_trees" />
		</div>
	</div>
);

/* ---------------- gezginler ---------------- */
type Key = number[];
type Wk = {id: string; role: string; keys: Key[]; hug: number; tDev?: number};
const WALKERS = maze.walkers as Wk[];
const LOOK: Record<string, {shirt: string; head: string; hat?: string; s?: number}> = {
	W1: {shirt: '#2F5D8A', head: '#3A2A1E'},
	W2: {shirt: '#C9A24A', head: '#E9E2D2', hat: '#8A5A2B'},
	W3: {shirt: '#7A3B3B', head: '#2A2018'},
	D: {shirt: '#3E7A6A', head: '#4A3424', s: 1.02},
	L0: {shirt: '#B4533A', head: '#2C2018', hat: '#26313B'},
	L1: {shirt: '#5B4E8C', head: '#3B2B20'},
	L2: {shirt: '#D08A3A', head: '#1F1A16', hat: '#B33A2E'},
	L3: {shirt: '#3D6E9E', head: '#5A4030'},
	L4: {shirt: '#8E8A3E', head: '#2C241C', hat: '#5E6B2E'},
	L5: {shirt: '#9A4A72', head: '#3A2A20'},
};

const posAt = (keys: Key[], w: number): [number, number, number] => {
	if (w <= keys[0][0]) return [keys[0][1], keys[0][2], 0];
	for (let i = 1; i < keys.length; i++) {
		if (w <= keys[i][0]) {
			const [t0, x0, y0] = keys[i - 1];
			const [t1, x1, y1] = keys[i];
			const k = t1 > t0 ? (w - t0) / (t1 - t0) : 1;
			return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.hypot(x1 - x0, y1 - y0) > 0.5 ? 1 : 0];
		}
	}
	const l = keys[keys.length - 1];
	return [l[1], l[2], 0];
};
const distAt = (keys: Key[], w: number) => {
	let d = 0;
	for (let i = 1; i < keys.length; i++) {
		const [t0, x0, y0] = keys[i - 1];
		const [t1, x1, y1] = keys[i];
		if (w <= t0) break;
		const k = Math.min(1, (w - t0) / Math.max(1e-6, t1 - t0));
		d += Math.hypot(x1 - x0, y1 - y0) * k;
	}
	return d;
};
const headingAt = (keys: Key[], w: number) => {
	for (let dt = 0.06; dt < 3; dt *= 1.8) {
		const a = posAt(keys, w - dt);
		const b = posAt(keys, w + dt);
		if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 2) return Math.atan2(b[0] - a[0], -(b[1] - a[1]));
	}
	return 0;
};
export const walkerPos = (id: string, w: number) => {
	const wk = WALKERS.find((k) => k.id === id)!;
	const p = posAt(wk.keys, w);
	return [p[0], p[1]];
};

/** tepeden insan: gölge, ayaklar, kollar, gövde, baş */
const Person: React.FC<{wk: Wk; w: number; laugh?: number; armOverride?: number; look?: number}> = ({wk, w, laugh = 0, armOverride, look = 0}) => {
	const L = LOOK[wk.id];
	const [x, y, moving] = posAt(wk.keys, w);
	const hd = (headingAt(wk.keys, w) * 180) / Math.PI;
	const d = distAt(wk.keys, w);
	const ph = Math.sin(d / 9);
	const stride = moving ? ph * 6 : 0;
	const s = (L.s ?? 1) * 1.3 * (1 + laugh * 0.06 * Math.abs(Math.sin(w * 18)));
	const exitY = (maze.grid.y0 as number) - 10;
	const hugArm = armOverride ?? (wk.hug && y > exitY ? 1 : 0);
	return (
		<g>
			<ellipse cx={x + 12} cy={y + 10} rx={22} ry={12} transform={`rotate(36 ${x + 12} ${y + 10})`} fill="#1E2A14" opacity={0.32} />
			<g transform={`translate(${x},${y}) rotate(${hd}) scale(${s})`}>
				{/* ayaklar */}
				<ellipse cx={-5} cy={-stride} rx={3.4} ry={5.5} fill="#2A2622" />
				<ellipse cx={5} cy={stride} rx={3.4} ry={5.5} fill="#2A2622" />
				{/* sol kol (sallanır) */}
				<ellipse cx={-12.5} cy={moving ? stride * 0.8 : 0} rx={3.6} ry={7} fill={L.shirt} stroke="#0003" strokeWidth={0.8} />
				{/* sağ kol: çite uzanır ya da sallanır */}
				{hugArm > 0.02 ? (
					<g>
						<line x1={10} y1={-1} x2={10 + 13 * hugArm} y2={-3} stroke={L.shirt} strokeWidth={6.5} strokeLinecap="round" />
						<circle cx={11 + 13 * hugArm} cy={-3} r={3.2} fill="#D9A884" />
					</g>
				) : null}
				{hugArm < 0.98 ? <ellipse cx={12.5} cy={moving ? -stride * 0.8 : 0} rx={3.6} ry={7} fill={L.shirt} stroke="#0003" strokeWidth={0.8} opacity={1 - hugArm} /> : null}
				{/* gövde (omuzlar) */}
				<ellipse cx={0} cy={0} rx={13} ry={7.6} fill={L.shirt} />
				<ellipse cx={-3} cy={-2} rx={9} ry={4.5} fill="#FFF" opacity={0.14} />
				<ellipse cx={0} cy={3} rx={12} ry={4} fill="#000" opacity={0.12} />
				{/* baş */}
				<g transform={`translate(${look * -3},${-1.5}) rotate(${look * -40})`}>
					{L.hat ? (
						<>
							<path d="M-6.4,-4 Q0,-14.5 6.4,-4 Z" fill={L.hat} stroke="#0003" strokeWidth={0.8} />
							<rect x={-7.2} y={-6.6} width={14.4} height={14} rx={5} fill={L.hat} />
							<path d="M-6.4,-3.6 H6.4" stroke="#0004" strokeWidth={1.2} />
						</>
					) : (
						<path d="M-6.6,-3 Q-7.4,6.6 0,7.4 Q7.4,6.6 6.6,-3 Q3.4,-7 0,-5.4 Q-3.4,-7 -6.6,-3 Z" fill={L.head} />
					)}
					<ellipse cx={0} cy={-6.2} rx={2.6} ry={1.6} fill="#D9A884" opacity={L.hat ? 0 : 0.9} />
				</g>
			</g>
		</g>
	);
};

export const Defs: React.FC = () => (
	<defs>
		<radialGradient id="bal" cx="35%" cy="32%" r="70%">
			<stop offset="0" stopColor="#FF9A8A" />
			<stop offset="0.45" stopColor="#D8283A" />
			<stop offset="1" stopColor="#7A0E1E" />
		</radialGradient>
		<filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
			<feGaussianBlur stdDeviation={6} />
		</filter>
		<filter id="glowf" x="-50%" y="-50%" width="200%" height="200%">
			<feGaussianBlur stdDeviation={5} result="b" />
			<feMerge>
				<feMergeNode in="b" />
				<feMergeNode in="SourceGraphic" />
			</feMerge>
		</filter>
	</defs>
);

/* D'nin sapma anı ve balon */
const D = WALKERS.find((k) => k.id === 'D')!;
const T_DEV = D.tDev as number;
const BAL = maze.balloon as number[];
export const balloonAt = (w: number) => {
	const [bx, by] = [BAL[0] - 34, BAL[1] - 46];
	const x = kf(w, [
		[14.2, bx + 160],
		[15.2, bx],
		[16.6, bx - 6],
		[18.5, bx - 140],
	]);
	const y = kf(w, [
		[14.2, by - 120],
		[15.2, by],
		[16.6, by - 8],
		[18.5, by - 200],
	]);
	return [x + Math.sin(w * 2.2) * 5, y + Math.cos(w * 1.7) * 4];
};
const Balloon: React.FC<{w: number}> = ({w}) => {
	if (w < 14.1 || w > 19) return null;
	const [x, y] = balloonAt(w);
	return (
		<g>
			<ellipse cx={x + 40} cy={y + 34} rx={15} ry={12} fill="#1E2A14" opacity={0.22} filter="url(#soft)" />
			<path d={`M${x + 4},${y + 18} L${x + 12},${y + 62}`} stroke="#EEE" strokeWidth={1.4} fill="none" opacity={0.8} />
			<ellipse cx={x} cy={y} rx={17} ry={19} fill="url(#bal)" />
			<path d={`M${x - 5},${y + 21} L${x + 3},${y + 16} L${x + 7},${y + 23} Z`} fill="#8E1424" />
		</g>
	);
};

/** tüm gezginler (dünya zamanı w) */
export const Walkers: React.FC<{w: number; t: number; only?: string[]}> = ({w, t, only}) => {
	const bub = score.bubbles;
	return (
		<>
			{WALKERS.filter((k) => !only || only.includes(k.id)).map((wk) => {
				const laugh = bub.some((b) => b.w === wk.id && t >= b.t0 && t <= b.t1) ? 1 : 0;
				let arm: number | undefined;
				let look = 0;
				if (wk.id === 'D') {
					arm = ip(w, [T_DEV - 0.18, T_DEV + 0.05], [1, 0]);
					look = Math.min(ip(w, [T_DEV - 0.55, T_DEV - 0.2], [0, 1]), ip(w, [T_DEV + 0.6, T_DEV + 1.2], [1, 0]));
				}
				return <Person key={wk.id} wk={wk} w={w} laugh={laugh} armOverride={arm} look={look} />;
			})}
		</>
	);
};

/* ---------------- baloncuklar (ekran uzayı) ---------------- */
const Bubbles: React.FC<{t: number; w: number; cam: Cam}> = ({t, w, cam}) => (
	<>
		{score.bubbles.map((b, i) => {
			if (t < b.t0 - 0.1 || t > b.t1 + 0.2) return null;
			const p = Math.min(ip(t, [b.t0, b.t0 + 0.28], [0, 1], Easing.out(Easing.back(2))), ip(t, [b.t1 - 0.2, b.t1], [1, 0]));
			const [wx, wy] = walkerPos(b.w, w);
			const [sx, sy] = toScreen(cam, wx, wy);
			const big = b.text.length > 6;
			const yari = b.text.length * 11 + 40; // ekran kenarına taşmaz
			return (
				<div key={i} style={{position: 'absolute', left: Math.max(yari, Math.min(W - yari, sx)), top: sy - 40 * cam.z, transform: `translate(-50%,-100%) scale(${p})`, transformOrigin: '50% 100%'}}>
					<div
						style={{
							background: '#FFFDF6',
							color: C.green,
							fontFamily: FONT,
							fontWeight: 800,
							fontSize: big ? 34 : 38,
							padding: '12px 22px',
							borderRadius: 26,
							whiteSpace: 'nowrap',
							boxShadow: '0 8px 22px rgba(0,0,0,0.35)',
						}}
					>
						{b.text}
					</div>
					<div style={{width: 0, height: 0, margin: '0 auto', borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderTop: '16px solid #FFFDF6'}} />
				</div>
			);
		})}
	</>
);

/* ---------------- 1 LABİRENT (0–23 sn) ---------------- */
const HAND_AT = [592, 1782];
const camMaze = (t: number, w: number): Cam => {
	const [dx, dy] = walkerPos('D', w);
	const full = {x: 540, y: 1050, z: 1.0};
	const track = (k: number) => ({x: 540 + (dx - 540) * k, y: 1050 + (Math.min(dy, 1640) - 1050) * k});
	const hook = (tt: number) => {
		const [lx] = walkerPos('L0', Math.min(w, 5.5));
		const z = kf(tt, [[0, 1.55], [2.95, 1.7]]);
		return {x: 540 + (lx - 540) * 0.45, y: 2010 - 960 / z, z};
	};
	if (t < 2.95) return hook(t);
	if (t < 6.0) {
		const h = hook(2.95);
		const k = ip(t, [2.95, 3.4], [0, 1], Easing.inOut(Easing.cubic));
		return {x: h.x + (585 - h.x) * k, y: h.y + (1640 - h.y) * k, z: h.z + (2.6 - h.z) * k};
	}
	if (t < 14.2) {
		const k = ip(t, [6.0, 6.6], [0, 1], Easing.inOut(Easing.cubic));
		return {x: 585 + (full.x - 585) * k, y: 1640 + (full.y - 1640) * k, z: 2.6 + (1.0 - 2.6) * k + ip(t, [6.6, 14.2], [0, 0.04])};
	}
	if (t < 18.0) {
		const k = ip(t, [14.2, 15.0], [0, 1], Easing.inOut(Easing.cubic));
		const tr = track(k);
		const z = 1.04 + (2.3 - 1.04) * k;
		return {x: tr.x, y: Math.min(tr.y, 2010 - 960 / z), z};
	}
	if (t < 19.6) {
		const k = ip(t, [18.0, 19.2], [1, 0], Easing.inOut(Easing.cubic));
		const tr = track(k);
		const z = 1.0 + (2.3 - 1.0) * k;
		return {x: tr.x, y: Math.min(tr.y, 2010 - 960 / z), z};
	}
	const k = ip(t, [19.6, 20.7], [0, 1], Easing.inOut(Easing.cubic));
	return {x: 540, y: 1050 + (470 - 1050) * k, z: 1.0 + (1.8 - 1.0) * k + ip(t, [20.7, 23], [0, 0.08])};
};

export const Maze: React.FC<{t: number}> = ({t: film}) => {
	const w = lin(film, score.warp);
	const t = lin(film, score.anim); // sahnenin iç saati (kamera ve geçişler)
	const cam = sinirla(camMaze(t, w));
	const hp = Math.min(ip(t, [3.25, 3.7], [0, 1]), ip(t, [5.7, 6.1], [1, 0]));
	const slow = Math.min(ip(t, [14.9, 15.2], [0, 1]), ip(t, [17.8, 18.1], [1, 0]));
	return (
		<>
			<World
				cam={cam}
				over={
					<>
						<Balloon w={w} />
						{hp > 0 ? (
							<g transform={`translate(${HAND_AT[0]},${HAND_AT[1]}) scale(${26})`} opacity={hp}>
								<g filter="url(#glowf)">
									<Hand fill="#FFD27A" />
								</g>
							</g>
						) : null}
					</>
				}
			>
				<Defs />
				<Walkers w={w} t={film} />
			</World>
			<Bubbles t={film} w={w} cam={cam} />
			<Grade />
			{/* yavaş çekim: hafif sinema bantları + desatürasyon */}
			{slow > 0 ? (
				<>
					<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 120 * slow, background: '#000'}} />
					<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120 * slow, background: '#000'}} />
				</>
			) : null}
			<Cover color="#000" o={ip(t, [22.6, 23], [0, 0.6])} />
		</>
	);
};

/* ---------------- 3 KÖPRÜ: yol baştan çizilir ---------------- */
const RH = maze.rh as number[][];
const RH_D = RH.map((p) => p.join(',')).join(' ');
const RH_LEN = RH.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - RH[i - 1][0], p[1] - RH[i - 1][1]) : 0), 0);
export const Kopru: React.FC<{t: number}> = ({t}) => {
	const cam = sinirla({x: 540, y: 1036, z: kf(t, [[0, 1.0], [3.95, 1.03]])});
	const p = ip(t, [0.2, 2.9], [0, 1], Easing.inOut(Easing.quad));
	return (
		<>
			<World
				cam={cam}
				over={
					<>
						<polyline points={RH_D} fill="none" stroke="#FFC860" strokeWidth={12} strokeOpacity={0.35} strokeLinejoin="round" strokeDasharray={RH_LEN} strokeDashoffset={RH_LEN * (1 - p)} filter="url(#soft)" />
						<polyline points={RH_D} fill="none" stroke="#FFE7A8" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={RH_LEN} strokeDashoffset={RH_LEN * (1 - p)} />
					</>
				}
			>
				<Defs />
				<Walkers w={23} t={0} />
			</World>
			<Grade />
			<Cover color="#000" o={ip(t, [0, 0.35], [0.6, 0])} />
			<Cover color={C.cream} o={ip(t, [3.65, 3.95], [0, 1])} />
		</>
	);
};

/* ---------------- 5 FISILTI: gülenler kendi aralarında ---------------- */
export const Fisilti: React.FC<{t: number}> = ({t}) => {
	const cam = {x: 610, y: kf(t, [[0, 1400], [2.6, 1380]]), z: kf(t, [[0, 1.9], [2.6, 2.1]])};
	const ids = ['L5', 'L4', 'L0', 'L3'];
	return (
		<>
			<World cam={cam}>
				<Defs />
				<Walkers w={23} t={0} />
			</World>
			<Grade dusk={0.55} vig={0.6} />
			{ids.map((id, i) => {
				const [x, y] = walkerPos(id, 23);
				const [sx, sy] = toScreen(cam, x, y);
				const p = ip(t, [0.25 + i * 0.2, 0.5 + i * 0.2], [0, 1], Easing.out(Easing.back(2)));
				return (
					<div key={id} style={{position: 'absolute', left: sx + (id === 'L4' ? -120 : id === 'L5' ? 60 : 0), top: sy - 30 * cam.z, transform: `translate(-50%,-100%) scale(${p})`, opacity: 0.92}}>
						<div style={{background: '#2A3144', color: '#E8E4D8', fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: '4px 24px 14px', borderRadius: 30, letterSpacing: 6, boxShadow: '0 8px 22px rgba(0,0,0,0.4)'}}>
							{[0, 1, 2].map((n) => (
								<span key={n} style={{opacity: 0.45 + 0.55 * Math.max(0, Math.sin(t * 7 + i - n * 0.9))}}>•</span>
							))}
						</div>
					</div>
				);
			})}
			<Cover color={C.cream} o={ip(t, [0, 0.4], [1, 0])} />
			<Cover color={C.cream} o={ip(t, [1.7, 2.0], [0, 1])} />
		</>
	);
};

/* statik, bulanık labirent zemini (sınav ve âyet için) */
export const MazeBackdrop: React.FC<{blur?: number}> = ({blur = 14}) => (
	<World cam={{x: 540, y: 1050, z: 1.0}} blur={blur}>
		<Defs />
		<Walkers w={23} t={0} />
	</World>
);

