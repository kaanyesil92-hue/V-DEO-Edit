import React from 'react';
import {Easing, Img, staticFile} from 'remotion';
import {C, FONT, H, SERIF, W, ip, kf} from './lib';
import score from './score.json';

const al = (n: string) => staticFile(`al/${n}.jpg`);
const pad = (n: number, k = 2) => String(n).padStart(k, '0');
const lin1 = (x: number) => x;
/** bütün halkaların ortak merkezi */
export const CX = 540;
export const CY = 760;
const KU = 1080 / 2.75; // kütük sahnesinde 1 birim = kaç piksel
const Full: React.FC<{src: string; o?: number; style?: React.CSSProperties}> = ({src, o = 1, style}) => (o > 0.002 ? <Img src={src} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: o, ...style}} /> : null);
/** merkeze doğru çok yavaş yaklaşma */
const Zoom: React.FC<{s: number; r?: number; children: React.ReactNode}> = ({s, r = 0, children}) => <div style={{position: 'absolute', inset: 0, transformOrigin: `${CX}px ${CY}px`, transform: `scale(${s}) rotate(${r}deg)`}}>{children}</div>;
const wob = (t: number) => 0.03 * Math.sin(2 * t + 0.6) + 0.018 * Math.sin(3 * t + 2) + 0.01 * Math.sin(5 * t + 1) + 0.006 * Math.sin(9 * t);
/** kütükteki k. yıl çizgisi (E: 0..1); doku ile birebir aynı formül */
const yilYol = (E: number, ek = 0) => {
	let d = '';
	for (let i = 0; i <= 180; i++) {
		const t = (i / 180) * Math.PI * 2 - Math.PI;
		let r = 0.92 * E;
		for (let k = 0; k < 3; k++) r = 0.92 * (1 + wob(t) * Math.min(1, r * 1.2)) * E;
		r = r * KU + ek;
		d += `${i ? 'L' : 'M'}${(CX + r * Math.cos(t)).toFixed(1)} ${(CY + r * Math.sin(t)).toFixed(1)}`;
	}
	return d + 'Z';
};
const YIL = score.yil;
const yilE = (k: number) => {
	const i = Math.min(23, Math.max(0, Math.floor(k)));
	return YIL[i] + (YIL[i + 1] - YIL[i]) * Math.min(1, k - i);
};

/* ---------- 0–4 kanca: alçak güneş halkaların üstünden süzülür ---------- */
const Kutuk: React.FC<{gun: number; o?: number}> = ({gun, o = 1}) => {
	const i = Math.min(4, Math.max(0, Math.floor(gun)));
	const f = Math.min(1, Math.max(0, gun - i));
	return (
		<div style={{position: 'absolute', inset: 0, opacity: o}}>
			<Full src={al(`k${i}`)} />
			<Full src={al(`k${i + 1}`)} o={f} />
		</div>
	);
};
/** ışıkta süzülen toz ve arada bir düşen yaprak */
const Toz: React.FC<{T: number; n?: number; o?: number; renk?: string}> = ({T, n = 34, o = 1, renk = '#FFE2A8'}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
		{Array.from({length: n}, (_, i) => {
			const a = (i * 137.5) % 360;
			const x = (i * 379.3 + 26 * Math.sin(T * 0.5 + i) + T * (6 + (i % 5) * 3)) % W;
			const y = (((i * 613.7 - T * (9 + (i % 7) * 4)) % H) + H) % H;
			return <circle key={i} cx={x} cy={y} r={1.2 + (i % 4) * 0.8} fill={renk} opacity={0.25 + 0.3 * Math.sin(T * 1.3 + a)} />;
		})}
	</svg>
);
const YAPRAK = 'M0 -30 C16 -22 24 -4 20 14 C14 26 4 32 0 40 C-4 32 -14 26 -20 14 C-24 -4 -16 -22 0 -30Z';
const DusenYaprak: React.FC<{T: number; t0: number; x0: number; y0: number; x1: number; y1: number; renk: string}> = ({T, t0, x0, y0, x1, y1, renk}) => {
	const u = (T - t0) / 2.6;
	if (u <= 0 || u >= 1.25) return null;
	const v = Math.min(1, u);
	const e = Easing.out(Easing.quad)(v);
	const s = 2.5 - 1.45 * e;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ip(u, [0, 0.08], [0, 1]) * ip(u, [1.02, 1.25], [1, 0]), filter: `blur(${(1 - e) * 5}px) drop-shadow(${16 * (1 - e) + 4}px ${26 * (1 - e) + 6}px ${10 * (1 - e) + 3}px rgba(0,0,0,0.55))`}}>
			<g transform={`translate(${x0 + (x1 - x0) * e + 46 * Math.sin(v * 9) * (1 - v)} ${y0 + (y1 - y0) * e}) rotate(${40 + 210 * e}) scale(${s * Math.cos(v * 7 * (1 - v))} ${s})`}>
				<path d={YAPRAK} fill={renk} />
				<path d="M0 -26 L0 46" stroke="#00000055" strokeWidth={1.8} />
			</g>
		</svg>
	);
};

/* ---------- 4–10,5 halkalar sayılır ---------- */
const Say: React.FC<{T: number}> = ({T}) => {
	const k = kf(T, score.say as [number, number][], lin1);
	const son = ip(T, [10.05, 10.4], [0, 1]);
	const ac = ip(T, [3.8, 4.3], [0, 1]);
	const E = yilE(k);
	const tam = Math.floor(k + 1e-6);
	const kurak = ip(T, [6.75, 7.0], [0, 1]) * ip(T, [10.0, 10.3], [1, 0]);
	const bol = ip(T, [8.0, 8.3], [0, 1]) * ip(T, [10.0, 10.3], [1, 0]);
	const vur = Math.exp(-((k - tam) * 5));
	return (
		<>
			<Full src={al('k_amb')} o={ac * (1 - son)} style={{filter: 'brightness(1.12) saturate(0.85)'}} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ac}}>
				<defs>
					<clipPath id="yil"><path d={yilYol(Math.max(0.004, E))} /></clipPath>
					{/* yıllar yelpaze gibi bir dilimde sayılır: ortada parlak daire göz bebeğine benziyor */}
					<mask id="dilim" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
						<path d={`M${CX},${CY} L${CX - 900},${CY - 560} L${CX},${CY - 1100} L${CX + 900},${CY - 560} Z`} fill="#fff" style={{filter: 'blur(5px)'}} />
					</mask>
				</defs>
				<g mask="url(#dilim)">
				<image href={al('k3')} width={W} height={H} clipPath="url(#yil)" style={{filter: 'brightness(1.1)'}} opacity={1 - son} />
				{kurak > 0 ? <path d={yilYol((YIL[10] + YIL[13]) / 2)} fill="none" stroke="#D2541E" strokeWidth={(YIL[13] - YIL[10]) * 0.92 * KU} opacity={0.5 * kurak} style={{mixBlendMode: 'multiply'}} /> : null}
				{bol > 0 ? <path d={yilYol((YIL[14] + yilE(Math.min(17, k))) / 2)} fill="none" stroke="#7FA83A" strokeWidth={Math.max(0, yilE(Math.min(17, k)) - YIL[14]) * 0.92 * KU} opacity={0.42 * bol} style={{mixBlendMode: 'multiply'}} /> : null}
				{k > 0.02 && k < 23.98 ? (
					<>
						<path d={yilYol(E)} fill="none" stroke="#FFC861" strokeWidth={12} opacity={0.2} style={{filter: 'blur(7px)'}} />
						<path d={yilYol(E)} fill="none" stroke="#FFE3A0" strokeWidth={3.2} opacity={0.95} />
					</>
				) : null}
				</g>
				{k >= 24 ? <path d={yilYol(1, 6 + 60 * ip(T, [10.05, 10.45], [0, 1], lin1))} fill="none" stroke="#FFE3A0" strokeWidth={4} opacity={0.8 * (1 - son)} /> : null}
			</svg>
			<Isaret o={kurak} x1={CX - 118} y1={CY - 118} x2={226} y2={418} yazi="kurak yıllar" renk="#FFB38A" />
			<Isaret o={bol} x1={CX + 176} y1={CY - 178} x2={842} y2={418} yazi="bereketli yıllar" renk="#CFE58E" />
			{tam > 0 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 206, textAlign: 'center', opacity: ip(T, [10.1, 10.4], [1, 0]), fontFamily: FONT, fontWeight: 900, color: C.cream, textShadow: '0 4px 22px rgba(0,0,0,0.8)'}}>
					<span style={{display: 'inline-block', fontSize: 132, lineHeight: 1, transform: `scale(${1 + 0.1 * vur})`, fontVariantNumeric: 'tabular-nums'}}>{tam}</span>
					<span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 66, color: C.glow, marginLeft: 22}}>yaş</span>
				</div>
			) : null}
		</>
	);
};
const Isaret: React.FC<{o: number; x1: number; y1: number; x2: number; y2: number; yazi: string; renk: string}> = ({o, x1, y1, x2, y2, yazi, renk}) =>
	o > 0 ? (
		<>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<line x1={x1} y1={y1} x2={x1 + (x2 - x1) * o} y2={y1 + (y2 + 16 - y1) * o} stroke={renk} strokeWidth={3.5} style={{filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.8))'}} />
				<circle cx={x1} cy={y1} r={7 * o} fill={renk} />
			</svg>
			<div style={{position: 'absolute', left: x2 - 250, width: 500, top: y2 - 62, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 52, color: renk, opacity: o, textShadow: '0 3px 12px rgba(0,0,0,0.95), 0 0 26px rgba(0,0,0,0.8)'}}>{yazi}</div>
		</>
	) : null;

/* ---------- düşen damla ---------- */
const Damla: React.FC<{T: number}> = ({T}) => {
	const u = (T - 9.95) / 0.55;
	if (u <= 0 || u >= 1) return null;
	const r = 13 + 92 * (1 - u) ** 1.7;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ip(u, [0, 0.25], [0, 0.95])}}>
			<defs>
				<radialGradient id="dm" cx="38%" cy="34%" r="68%">
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
					<stop offset="0.22" stopColor="#DDEBF5" stopOpacity={0.55} />
					<stop offset="0.72" stopColor="#7FA3BE" stopOpacity={0.35} />
					<stop offset="1" stopColor="#EAF4FB" stopOpacity={0.85} />
				</radialGradient>
			</defs>
			<circle cx={CX + 190 * (1 - u) ** 1.5} cy={CY - 330 * (1 - u) ** 1.5} r={r} fill="url(#dm)" style={{filter: `blur(${(1 - u) * 4}px) drop-shadow(${30 * (1 - u)}px ${50 * (1 - u)}px 14px rgba(0,0,0,0.5))`}} />
		</svg>
	);
};

/* ---------- sahneleri birbirine bağlayan halka: şekil yerinde dönüşür ---------- */
const Ac: React.FC<{T: number; t0: number; sure?: number; renk?: string; children: React.ReactNode}> = ({T, t0, sure = 0.75, renk = '#FFFFFF', children}) => {
	const u = (T - t0) / sure;
	if (u <= 0) return null;
	// Merkezden açılan daire yok: içinde daire olan her daire göze benziyor. Şekil yerinde dönüşür, halka dışa yayılır.
	const o = Easing.inOut(Easing.quad)(Math.min(1, u * 1.25));
	const r = 470 + 900 * Easing.out(Easing.quad)(Math.min(1, u));
	return (
		<>
			<div style={{position: 'absolute', inset: 0, opacity: o}}>{children}</div>
			{u < 1 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<circle cx={CX} cy={CY} r={r} fill="none" stroke={renk} strokeWidth={26} opacity={0.22 * (1 - u)} style={{filter: 'blur(9px)'}} />
					<circle cx={CX} cy={CY} r={r} fill="none" stroke={renk} strokeWidth={4} opacity={0.75 * (1 - u)} />
				</svg>
			) : null}
		</>
	);
};

/* ---------- 10,5–16,6 su ---------- */
const suK = (f: number) => staticFile(`al/su/s${pad(Math.min(516, Math.max(312, f)), 4)}.jpg`);
const Su: React.FC<{T: number}> = ({T}) => {
	const f = T * 30 + 26 * ip(T, [10.5, 13.3], [1, 0], lin1);   // halkalar baştan yayılmış olsun: küçük tek halka yok
	const i = Math.floor(f + 1e-6);
	return (
		<>
			<Full src={suK(i)} />
			{f - i > 0.02 ? <Full src={suK(i + 1)} o={f - i} /> : null}
		</>
	);
};

/* ---------- 16,6–22,6 tabak: döner, durunca meşe ile çam ayrılır ---------- */
const Tabak: React.FC<{T: number}> = ({T}) => {
	const f = Math.min(53, Math.max(0, Math.round((T - 16.6) * 30)));
	const e = ip(T, [18.9, 19.4], [0, 1]) * ip(T, [22.2, 22.5], [1, 0]);
	const isik = ((T - 19.1) / 1.6) * 1500 - 500;
	const et = (s: string, x: number, c: string) => <div style={{position: 'absolute', left: x - 200, width: 400, top: 214 + 14 * (1 - e), textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 70, color: c, opacity: e, textShadow: '0 3px 14px rgba(0,0,0,0.9)'}}>{s}</div>;
	return (
		<>
			<Zoom s={ip(T, [16.6, 23.2], [1, 1.05], lin1)}>
				<Full src={al(`t${pad(f)}`)} />
				{T > 19.1 && T < 21 ? <div style={{position: 'absolute', left: CX - 408, top: CY - 408, width: 816, height: 816, borderRadius: '50%', overflow: 'hidden', mixBlendMode: 'soft-light'}}><div style={{position: 'absolute', left: isik - 200, top: -300, width: 210, height: 1500, transform: 'rotate(24deg)', background: 'linear-gradient(90deg, transparent, #FFF3D0, transparent)'}} /></div> : null}
			</Zoom>
			{et('meşe', 318, '#E2B07C')}
			{et('çam', 762, '#FFE0A0')}
		</>
	);
};

/* ---------- 22,6–29 kalbin sesi ---------- */
const Kalp: React.FC<{T: number}> = ({T}) => {
	const Z = 446;
	const halka: React.ReactNode[] = [];
	let vur = 0;
	score.atis.forEach((t, i) => {
		const d = T - t;
		if (d < 0) return;
		vur += Math.exp(-d * 9) * 1 + (d > 0.17 ? 0.6 * Math.exp(-(d - 0.17) * 11) : 0);
		if (d > 1.5) return;
		for (let k = 0; k < 4; k++) {
			const r = (d - k * 0.075) * 430;
			if (r <= 2) continue;
			const ic = r < 0.5 * Z;
			const o = (ic ? 0.9 : 0.34) * Math.exp(-d * (ic ? 1.4 : 2.1)) * (1 - k * 0.2);
			if (!ic && r < 330) continue;
			halka.push(
				<g key={`${i}-${k}`} opacity={o} style={{filter: `blur(${ic ? 2.2 : 4}px)`}}>
					<circle cx={CX} cy={CY} r={r} fill="none" stroke="url(#kI)" strokeWidth={ic ? 8 : 12} />
					<circle cx={CX} cy={CY} r={r + (ic ? 8 : 12)} fill="none" stroke="url(#kG)" strokeWidth={ic ? 8 : 12} />
				</g>,
			);
		}
	});
	return (
		<Zoom s={ip(T, [22.5, 29.6], [1, 1.06], lin1) + 0.007 * Math.min(1, vur)}>
			<Full src={al('kalp')} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="kI" gradientUnits="userSpaceOnUse" x1={CX - 260} y1={CY - 230} x2={CX + 260} y2={CY + 230}>
						<stop offset="0" stopColor="#FFFDF5" /><stop offset="0.5" stopColor="#FFFDF5" stopOpacity={0.15} /><stop offset="1" stopColor="#3B4650" stopOpacity={0.8} />
					</linearGradient>
					<linearGradient id="kG" gradientUnits="userSpaceOnUse" x1={CX - 260} y1={CY - 230} x2={CX + 260} y2={CY + 230}>
						<stop offset="0" stopColor="#3B4650" stopOpacity={0.8} /><stop offset="0.5" stopColor="#3B4650" stopOpacity={0.1} /><stop offset="1" stopColor="#FFFDF5" />
					</linearGradient>
				</defs>
				{halka}
			</svg>
		</Zoom>
	);
};

/* ---------- 29–34,2 dört alâmet yan yana kare kartlarda (iç içe daire göze benziyor) ---------- */
const DISK: {src: string; r0: number; ox?: number; oy?: number; x: number; y: number; t: number; dx: number; dy: number; rot: number; ad: string}[] = [
	{src: 'k3', r0: 400, x: 300, y: 440, t: 29.1, dx: -500, dy: -300, rot: -30, ad: 'geçmişi'},
	{src: 'su/s0470', r0: 440, x: 780, y: 440, t: 29.35, dx: 500, dy: -300, rot: 30, ad: 'yağmuru'},
	{src: 't53', r0: 440, x: 300, y: 930, t: 29.6, dx: -500, dy: 300, rot: -34, ad: 'farkı'},
	{src: 'kalp', r0: 430, ox: -60, oy: 70, x: 780, y: 930, t: 29.85, dx: 500, dy: 300, rot: 26, ad: 'hastalığı'},
];
const DR = 188;
const Dort: React.FC<{T: number}> = ({T}) => (
	<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 540px 700px, #3A2C1E 0%, #1E1610 58%, #0E0A07 100%)'}}>
		<Zoom s={ip(T, [29, 34.6], [1, 1.035], lin1)}>
			{DISK.map((d, i) => {
				const u = ip(T, [d.t, d.t + 0.65], [0, 1], Easing.out(Easing.cubic));
				const e = ip(T, [d.t + 0.55, d.t + 0.9], [0, 1]);
				const yan = ip(T, [31.25 + i * 0.12, 31.6 + i * 0.12], [0, 1]);
				return (
					<React.Fragment key={i}>
						<div style={{position: 'absolute', left: d.x - DR, top: d.y - DR, width: DR * 2, height: DR * 2, borderRadius: 54, overflow: 'hidden', opacity: ip(u, [0, 0.2], [0, 1]), transform: `translate(${d.dx * (1 - u)}px, ${d.dy * (1 - u)}px) rotate(${d.rot * (1 - u)}deg) scale(${1 + 0.35 * (1 - u)})`, boxShadow: `0 ${14 + 50 * (1 - u)}px ${34 + 50 * (1 - u)}px rgba(0,0,0,0.65), 0 0 0 ${3 + 2 * yan}px rgba(255,210,122,${0.25 + 0.7 * yan}), 0 0 ${34 * yan}px rgba(255,190,90,${0.6 * yan})`}}>
							<Img src={al(d.src)} style={{position: 'absolute', width: W, height: H, left: DR - CX, top: DR - CY, transformOrigin: `${CX}px ${CY}px`, transform: `translate(${((d.ox ?? 0) * DR) / d.r0}px, ${((d.oy ?? 0) * DR) / d.r0}px) scale(${(DR / d.r0) * (1 + 0.03 * (T - 30))})`}} />
						</div>
						<div style={{position: 'absolute', left: d.x - 240, width: 480, top: d.y + DR + 14 + 12 * (1 - e), textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 48, color: '#FFE3AE', opacity: e, textShadow: '0 3px 12px rgba(0,0,0,0.9)'}}>{d.ad}</div>
					</React.Fragment>
				);
			})}
		</Zoom>
	</div>
);

/* ---------- 34,2–41 gece: ay ışığı yalnız bir dilimi gösterir ---------- */
const Gece: React.FC<{T: number}> = ({T}) => {
	const px = kf(T, [[34.4, 330], [36.2, 650], [37.5, 690], [38.9, 700], [40.6, 420]]);
	const py = kf(T, [[34.4, 560], [36.2, 610], [37.5, 850], [38.9, 860], [40.6, 900]]);
	const o = kf(T, [[34.5, 0], [35.0, 1], [36.55, 1], [36.95, 0.12], [37.5, 1], [39.9, 1], [40.8, 0.25]]);
	const su = ip(T, [36.9, 37.1], [0, 1]) * ip(T, [38.95, 39.5], [1, 0]);   // yanılma: aynı halkalar bir an su sanılır
	const r = 235 + 16 * Math.sin(T * 1.7) + 70 * su;
	const m = `radial-gradient(ellipse ${r * 1.15}px ${r * 0.86}px at ${px}px ${py}px, #000 30%, rgba(0,0,0,0.75) 55%, rgba(0,0,0,0.18) 82%, transparent 100%)`;
	const f = 330 + Math.round((T - 36.9) * 22);
	return (
		<Zoom s={ip(T, [34, 41.6], [1, 1.06], lin1)}>
			<Full src={al('g_amb')} />
			<div style={{position: 'absolute', inset: 0, opacity: o, WebkitMaskImage: m, maskImage: m}}>
				<Full src={al('g_ay')} style={{filter: 'brightness(1.25)'}} />
				{su > 0 ? <Full src={staticFile(`al/su/s${pad(Math.min(378, Math.max(330, f)), 4)}.jpg`)} o={su} style={{filter: 'brightness(0.78) saturate(0.7) contrast(1.15)'}} /> : null}
			</div>
		</Zoom>
	);
};

/* ---------- 41–47,5 gün: filiz → ağaç → kütük ---------- */
const Gun: React.FC<{T: number}> = ({T}) => {
	const f = Math.min(95, Math.max(0, kf(T, score.agac as [number, number][], lin1)));
	const i = Math.floor(f);
	const safak = ip(T, [41.0, 42.0], [1, 0]);
	return (
		<Zoom s={ip(T, [41, 48.2], [1.05, 1], lin1)}>
			<Full src={al(`a${pad(i)}`)} />
			{f > i + 0.02 && i < 95 ? <Full src={al(`a${pad(i + 1)}`)} o={f - i} /> : null}
			<div style={{position: 'absolute', inset: 0, background: '#0B1226', opacity: 0.8 * safak, mixBlendMode: 'multiply'}} />
		</Zoom>
	);
};

/* ---------- 47,5–54,4 meal ---------- */
const Meal: React.FC<{T: number}> = ({T}) => {
	const m = score.meal;
	let i = 0;
	let em = false;
	const cik = ip(T, [m.t1, m.t1 + 0.3], [1, 0]);
	const b = ip(T, [m.t0 - 0.2, m.t0 + 0.2], [0, 1]);
	const son = m.t0 + m.satir.join(' ').split(' ').length * m.step + 0.35;
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<Zoom s={ip(T, [47.4, 55.2], [1, 1.05], lin1)}><Full src={al('ahsap')} style={{filter: 'saturate(0.55) brightness(1.18)'}} /></Zoom>
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(250,244,228,0.70), rgba(250,244,228,0.62))'}} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.16, filter: 'blur(13px)'}}>
				{Array.from({length: 22}, (_, k) => {
					const a = 0.05 * Math.sin(T * 0.9 + k * 0.7);
					const sag = k % 2 ? 1 : -1;
					const u = k / 22;
					return <path key={k} d={YAPRAK} fill="#3A2A12" transform={`translate(${1120 - 620 * u + 10 * Math.sin(T * 0.8 + k)} ${-10 + 330 * u + 70 * sag * (0.4 + 0.6 * Math.sin(k * 2.1))}) rotate(${100 + 55 * sag + a * 180}) scale(${2.5 - u * 0.7})`} />;
				})}
				<path d={`M1160 -30 Q 860 ${150 + 6 * Math.sin(T * 0.8)} 470 330`} stroke="#3A2A12" strokeWidth={16} fill="none" />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: cik}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: C.gold, opacity: b}}>{m.etiket}</div>
				<div style={{width: 170 * b, height: 4, background: C.gold2, margin: '24px auto 52px'}} />
				{m.satir.map((l, li) => (
					<div key={li} style={{fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.52, color: C.green}}>
						{l.split(' ').map((raw, wi) => {
							let w = raw;
							if (w.startsWith('*')) { em = true; w = w.slice(1); }
							const biter = w.includes('*');
							w = w.replace('*', '');
							const v = em;
							if (biter) em = false;
							const p = ip(T, [m.t0 + i * m.step, m.t0 + i * m.step + 0.35], [0, 1], Easing.out(Easing.cubic));
							i++;
							return <span key={wi} style={{display: 'inline-block', margin: '0 0.14em', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, fontFamily: v ? SERIF : undefined, fontStyle: v ? 'italic' : undefined, fontWeight: v ? 700 : undefined, fontSize: v ? 70 : undefined, color: v ? C.gold : undefined}}>{w}</span>;
						})}
					</div>
				))}
				<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.sub, marginTop: 40, opacity: ip(T, [son, son + 0.4], [0, 1])}}>{m.ref}</div>
			</div>
		</div>
	);
};

/* ---------- 54,4–57,5 yeni filiz ---------- */
const Son: React.FC<{T: number}> = ({T}) => {
	const f = Math.min(33, Math.max(0, Math.round((T - 54.95) * 21)));
	const m = 'linear-gradient(90deg, transparent, #000 12%)';
	const m2 = 'linear-gradient(transparent, #000 10%, #000 90%, transparent)';
	return (
		<Zoom s={ip(T, [54.2, 58.3], [1, 1.04], lin1)}>
			<Full src={al('k3')} />
			<div style={{position: 'absolute', left: 690, top: 900, width: 390, height: 430, WebkitMaskImage: m, maskImage: m}}>
				<div style={{position: 'absolute', inset: 0, WebkitMaskImage: m2, maskImage: m2}}><Img src={al(`f${pad(f)}`)} style={{width: 390, height: 430}} /></div>
			</div>
		</Zoom>
	);
};

/* ---------- 57,5–60 en dıştaki halka logonun halkası olur ---------- */
const DEVAM = 'Devam edecek…';
const LG = {x: 540, y: 1035, s: 612};
const RING = {x: LG.x, y: LG.y - 0.1275 * LG.s, r: 0.318 * LG.s};
const End: React.FC<{T: number}> = ({T}) => {
	const z = ip(T, [57.45, 57.95], [0, 1]);
	const g = ip(T, [57.75, 58.45], [0, 1]);
	const logo = ip(T, [58.3, 58.8], [0, 1]);
	const x = CX + (RING.x - CX) * g;
	const y = CY + (RING.y - CY) * g;
	const r = 0.965 * KU * 1.03 + (RING.r - 0.965 * KU * 1.03) * g;
	const cik = ip(T, [59.65, 59.95], [1, 0]);
	const ro = ip(T, [57.2, 57.6], [0, 1]) * ip(T, [58.7, 59.0], [1, 0]);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, opacity: z * cik, background: `radial-gradient(circle at 50% 42%, #FFFCF2 0%, ${C.cream} 45%, ${C.cream2} 100%)`}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green, opacity: ip(T, [57.95, 58.3], [0, 1]) * cik}}>{DEVAM}</div>
			<div style={{position: 'absolute', left: LG.x - LG.s / 2, top: LG.y - LG.s / 2, width: LG.s, height: LG.s, borderRadius: 74, overflow: 'hidden', opacity: logo * cik, transform: `scale(${1 + 0.012 * Math.max(0, T - 58.3)})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}>
				<Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} />
			</div>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ro}}>
				{g < 0.02 ? <path d={yilYol(1, 8)} transform={`translate(${CX} ${CY}) scale(1.035) translate(${-CX} ${-CY})`} fill="none" stroke={C.gold2} strokeWidth={9} style={{filter: 'drop-shadow(0 0 14px rgba(255,180,60,0.95))'}} /> : <circle cx={x} cy={y} r={r} fill="none" stroke={C.gold2} strokeWidth={9} style={{filter: 'drop-shadow(0 0 12px rgba(255,180,60,0.9))'}} />}
			</svg>
		</>
	);
};

export const Film: React.FC<{T: number}> = ({T}) => (
	<>
		{T < 11.4 ? (
			<Zoom s={T < 4 ? ip(T, [0, 4], [1.12, 1.03], Easing.out(Easing.quad)) : ip(T, [4, 10.6], [1.03, 1], lin1)}>
				<Kutuk gun={T < 4 ? ip(T, [0, 3.9], [0.4, 3], Easing.inOut(Easing.sin)) : 3} />
				{T > 3.8 ? <Say T={T} /> : null}
				<DusenYaprak T={T} t0={0.15} x0={1010} y0={-60} x1={905} y1={1010} renk="#C27A22" />
				<Damla T={T} />
			</Zoom>
		) : null}
		{T > 10.45 && T < 17.5 ? <Ac T={T} t0={10.5} sure={0.8} renk="#DCEBF5"><Su T={T} /></Ac> : null}
		{T > 16.55 && T < 23.5 ? <Ac T={T} t0={16.6} sure={0.7} renk="#FFE0A8"><Tabak T={T} /></Ac> : null}
		{T > 22.5 && T < 29.8 ? <Ac T={T} t0={22.55} renk="#FFFFFF"><Kalp T={T} /></Ac> : null}
		{T > 28.9 && T < 35 ? <Ac T={T} t0={28.95} sure={0.6} renk="#FFD27A"><Dort T={T} /></Ac> : null}
		{T > 33.9 && T < 41.9 ? <div style={{position: 'absolute', inset: 0, opacity: ip(T, [33.95, 34.6], [0, 1])}}><Gece T={T} /></div> : null}
		{T > 40.9 && T < 48.4 ? <div style={{position: 'absolute', inset: 0, opacity: ip(T, [40.95, 41.6], [0, 1])}}><Gun T={T} /></div> : null}
		{T > 47.4 && T < 55.3 ? <Ac T={T} t0={47.45} renk="#FFF3D0"><Meal T={T} /></Ac> : null}
		{T > 54.4 ? <Ac T={T} t0={54.45} renk="#FFE9B8"><Son T={T} /></Ac> : null}
		{T < 11 || (T > 41.5 && T < 48) || (T > 54.6 && T < 57.8) ? <Toz T={T} o={0.8} /> : null}
		{T > 57.1 ? <End T={T} /> : null}
		{T > 59.6 ? <div style={{position: 'absolute', inset: 0, opacity: ip(T, [59.65, 59.97], [0, 1])}}><Zoom s={1.12}><Kutuk gun={0.4} /></Zoom></div> : null}
	</>
);
