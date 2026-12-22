import React from 'react';
import {Easing, Img, random, staticFile} from 'remotion';
import {C, Cover, FONT, H, Kinetic, SERIF, W, ip, kf} from './lib';
import {ShadowDefs, WallShadows} from './shadows';
import score from './score.json';
import track from './track.json';

const file = (n: string) => staticFile(`kd/${n}`);
const linear = (x: number) => x;
const Full: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => (
	<Img src={file(src)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, objectFit: 'cover', ...style}} />
);

/* ---------- yardımcılar: grid → 4 köşe projeksiyonu ---------- */
type P2 = number[];
const quad = (w: number, h: number, p: P2[]) => {
	const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
	const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
	const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
	const den = dx1 * dy2 - dx2 * dy1;
	const g = (dx3 * dy2 - dx2 * dy3) / den;
	const k = (dx1 * dy3 - dx3 * dy1) / den;
	const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
	return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
};

/* ---------- toz zerreleri ---------- */
export const Dust: React.FC<{t: number; color?: string; n?: number; o?: number}> = ({t, color = '#FFE3AE', n = 34, o = 1}) =>
	o <= 0 ? null : (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o, mixBlendMode: 'screen'}}>
			{Array.from({length: n}).map((_, i) => {
				const r = (k: string) => random(`${k}${i}`);
				const x = (r('x') * 1300 - 110 + Math.sin(t * (0.2 + r('a') * 0.3) + r('b') * 6) * 60 + t * (r('v') - 0.3) * 16 + 4000) % 1300 - 110;
				const y = (((r('y') * 2100 - t * (8 + r('w') * 18)) % 2100) + 2100) % 2100 - 90;
				const big = r('s') > 0.86;
				return <circle key={i} cx={x} cy={y} r={big ? 9 + r('q') * 8 : 1.4 + r('q') * 2.4} fill={color} opacity={(big ? 0.1 : 0.5) * (0.55 + 0.45 * Math.sin(t * (0.8 + r('c')) + r('d') * 6))} />;
			})}
		</svg>
	);

/* ---------- fısıltı baloncuğu ---------- */
export const WHISPER = '"Bu da ancak sizin gibi bir insan…"';
export const Bubble: React.FC<{blur?: number; glow?: number; dots?: boolean; txt?: number; night?: number}> = ({blur = 0, glow = 0.6, dots = false, txt = 1, night = 1}) => (
	<div style={{width: dots ? 230 : 800, position: 'relative', filter: `drop-shadow(0 22px 26px rgba(0,0,0,${0.25 + 0.3 * night}))`}}>
		<div style={{background: 'linear-gradient(175deg,#FFFDF6 0%,#F6EBD2 100%)', border: `4px solid ${C.gold2}`, borderRadius: dots ? 54 : 66, padding: dots ? '12px 10px 22px' : '46px 48px 50px', boxShadow: `0 0 ${90 * glow}px rgba(255,205,115,${0.6 * glow}), inset 0 -10px 24px rgba(180,130,50,0.16)`, textAlign: 'center'}}>
			{dots ? (
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: '50px', letterSpacing: 10, color: C.green, paddingLeft: 10}}>•••</div>
			) : (
				<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 68, lineHeight: 1.2, color: C.green, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, opacity: txt}}>{WHISPER}</div>
			)}
		</div>
		<svg width={90} height={56} style={{position: 'absolute', left: '50%', marginLeft: -70, bottom: -50}}>
			<path d="M8,0 C 22,26 14,42 2,54 C 34,48 62,30 74,0 Z" fill="#F6EBD2" stroke={C.gold2} strokeWidth={4} />
			<rect x={4} y={-6} width={76} height={9} fill="#F6EBD2" />
		</svg>
	</div>
);
const At: React.FC<{y: number; x?: number; s?: number; o?: number; children: React.ReactNode}> = ({y, x = 540, s = 1, o = 1, children}) =>
	o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: o}}>{children}</div>;

/* ---------- taş duvar: ay ışığı, gölgeler maske ile ---------- */
const NightWall: React.FC<{t: number; id: string; z?: number; light?: number; sh?: number; soft?: number; blur?: number; rise?: number}> = ({t, id, z = 1, light = 1, sh = 1, soft = 1, blur = 1, rise = 0}) => (
	<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#070B14'}}>
		<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 46%'}}>
			<ShadowDefs blur={blur} />
			<defs>
				<radialGradient id={`${id}p`} cx="50%" cy="47%" r="62%" gradientTransform="translate(0.5 0.5) rotate(-14) scale(0.92 1) translate(-0.5 -0.5)">
					<stop offset="0" stopColor="#fff" />
					<stop offset="0.55" stopColor="#ddd" />
					<stop offset="1" stopColor="#1a1a1a" />
				</radialGradient>
				<mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
					<rect width={W} height={H} fill={`url(#${id}p)`} />
					{sh > 0 ? <WallShadows t={t} o={sh} soft={soft} rise={rise} /> : null}
				</mask>
			</defs>
			<image href={file('w_amb.jpg')} width={W} height={H} preserveAspectRatio="xMidYMid slice" opacity={0.72} />
			<image href={file('w_moon.jpg')} width={W} height={H} preserveAspectRatio="xMidYMid slice" mask={`url(#${id}m)`} opacity={light} style={{filter: 'brightness(1.28)'}} />
		</svg>
	</div>
);

/* ---------- KANCA (0–4) — telefondaki 'video' da budur ---------- */
export const Hook: React.FC<{T: number}> = ({T}) => {
	const blur = ip(T, [0.55, 1.15], [15, 0], Easing.out(Easing.cubic));
	const h = score.hook[T < 2.25 ? 0 : 1];
	const o = ip(T, [h.t1 - 0.18, h.t1], [1, 0]);
	const b = 0.5 + ip(T, [0.5, 1.2], [0, 0.7]) - ip(T, [1.2, 2.2], [0, 0.35]);
	return (
		<>
			<NightWall t={T} id="hk" z={kf(T, [[0, 1.16], [4, 1.03]], Easing.out(Easing.quad))} />
			<Dust t={T} color="#BBD0FF" n={22} o={0.8} />
			<At y={700 + Math.sin(T * 1.1) * 6} s={0.97 + 0.03 * ip(T, [0.5, 1.1], [0, 1])}>
				<Bubble blur={blur} glow={b} />
			</At>
			<div style={{position: 'absolute', left: 36, right: 36, top: 215}}>
				<Shade />
				<Kinetic t={T} text={h.text} t0={h.t0} step={0.11} size={73} style={{position: 'relative', opacity: o}} />
			</div>
		</>
	);
};
export const Shade: React.FC<{o?: number}> = ({o = 1}) => <div style={{position: 'absolute', opacity: o, left: -60, right: -60, top: -150, height: 520, background: 'radial-gradient(ellipse at center, rgba(4,6,12,0.62), rgba(4,6,12,0) 68%)'}} />;

/* ---------- MASA (4–16.6): Blender kareleri + ekrana/sayfaya oturan yazılar ---------- */
const NF = track.n;
const MARK: number[][] = track.mark;
const Desk: React.FC<{T: number}> = ({T}) => {
	const f = Math.max(0, Math.min(NF, Math.round((T - 4) * 30)));
	const tr = track.f[f] as {v: P2[]; p: P2[]};
	const ui = ip(T, [4.05, 4.7], [0, 1]);
	const push = T < 12.54 ? 1 : 1 + 0.07 * ip(T, [12.54, 15.6], [0, 1], linear) + 0.9 * ip(T, [15.2, 16.7], [0, 1], Easing.in(Easing.cubic));
	const hl = ip(T, [9.4, 10.0], [0, 1]) * ip(T, [10.35, 10.6], [1, 0]);
	const E = score.eski;
	let i = 0;
	const eo = ip(T, [15.5, 16.1], [1, 0]);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#120B06', transform: `scale(${push})`, transformOrigin: '50% 56%'}}>
			<Full src={`d/d_${String(f).padStart(4, '0')}.jpg`} />
			{/* sayfadaki cümle altınla işaretlenir */}
			{hl > 0 ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 1500, height: 2100, transformOrigin: '0 0', transform: quad(1500, 2100, tr.p), mixBlendMode: 'multiply', opacity: hl}}>
					{MARK.map((r, k) => {
						const q = ip(T, [9.4 + k * 0.2, 9.65 + k * 0.2], [0, 1], linear);
						return <div key={k} style={{position: 'absolute', left: r[0] * 1500 - 8, top: r[1] * 2100 + 6, width: (r[2] * 1500 + 16) * q, height: r[3] * 2100 - 8, borderRadius: 14, background: 'linear-gradient(90deg,#FFC95A,#FFB637)', filter: 'blur(3px)'}} />;
					})}
				</div>
			) : null}
			{/* telefon ekranı */}
			{T < 8.8 ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: quad(W, H, tr.v)}}>
					<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#000'}}>
						<Hook T={T} />
						<PhoneUI o={ui} />
						<div style={{position: 'absolute', inset: 0, opacity: 0.5 * ui, background: 'linear-gradient(118deg, rgba(255,226,180,0.20) 0%, rgba(255,226,180,0.05) 26%, rgba(255,255,255,0) 27%)'}} />
					</div>
				</div>
			) : null}
			{/* eski sayfada ışıkla beliren 21/3 */}
			{T > 12.6 && eo > 0 ? (
				<div style={{position: 'absolute', left: 60, right: 60, top: 560, textAlign: 'center', opacity: eo}}>
					{E.meal.map((ln, li) => (
						<div key={li} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 92, lineHeight: '132px'}}>
							{ln.map((w, k) => {
								const t0 = E.mealT[i++];
								const p = ip(T, [t0, t0 + 0.5], [0, 1]);
								const hot = ip(T, [t0 + 0.25, t0 + 1.3], [1, 0]);
								const em = w.startsWith('*');
								return (
									<span key={k} style={{display: 'inline-block', margin: '0 0.13em', opacity: p, filter: p < 1 ? `blur(${(1 - p) * 9}px)` : undefined, color: em ? '#7A3E06' : '#35200C', textShadow: `0 0 ${10 + 26 * hot}px rgba(255,214,120,${0.55 + 0.45 * hot}), 0 0 ${60 * hot}px rgba(255,190,80,${0.9 * hot}), 0 2px 0 rgba(255,236,190,0.45)`}}>
										{w.replace(/\*/g, '')}
									</span>
								);
							})}
						</div>
					))}
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, marginTop: 34, color: '#5C3408', textShadow: '0 0 14px rgba(255,226,160,0.7)', opacity: ip(T, [E.refT, E.refT + 0.4], [0, 1])}}>{E.ref}</div>
				</div>
			) : null}
			<Dust t={T} o={ip(T, [4.6, 6], [0, 0.85])} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 52%, rgba(12,5,0,0.55) 100%)', opacity: ip(T, [4.1, 5.5], [0, 1])}} />
		</div>
	);
};
const PhoneUI: React.FC<{o: number}> = ({o}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
		<defs>
			<linearGradient id="uib" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopOpacity={0} />
				<stop offset="1" stopOpacity={0.7} />
			</linearGradient>
		</defs>
		<rect y={1450} width={W} height={470} fill="url(#uib)" />
		<g fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
			<path d="M975,1150 c-46,-42 -66,-62 -66,-92 c0,-24 18,-40 38,-40 c13,0 23,7 28,18 c5,-11 15,-18 28,-18 c20,0 38,16 38,40 c0,30 -20,50 -66,92 Z" fill="#fff" />
			<path d="M975,1260 a62,54 0 1 1 -34,98 l-28,10 l10,-30 a62,54 0 0 1 52,-78 Z" />
			<path d="M915,1478 L1035,1440 L990,1552 L968,1500 Z" />
		</g>
		<circle cx={98} cy={1690} r={42} fill={C.cream} stroke={C.gold2} strokeWidth={6} />
		<path d="M76,1676 q11,-7 22,0 q11,-7 22,0 v30 q-11,-7 -22,0 q-11,-7 -22,0 Z M98,1676 v30" fill="none" stroke={C.green} strokeWidth={5} />
		<text x={164} y={1705} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff">EnbiyAnaliz</text>
		<rect x={0} y={1900} width={W} height={12} fill="#ffffff44" />
		<rect x={0} y={1900} width={W * 0.09} height={12} fill="#fff" />
	</svg>
);

/* ---------- GECE + SORU (15.5–24.x) ---------- */
const Gece: React.FC<{T: number}> = ({T}) => {
	const q = Math.min(T, 21);                                  // 21'de her şey donar
	const fz = ip(T, [20.95, 21.35], [0, 1]);
	const z = kf(T, [[15.4, 1.55], [18.2, 1.06], [21, 1.0], [24.2, 1.07]]);
	const bIn = ip(T, [18.1, 18.7], [0, 1], Easing.out(Easing.back(1.3)));
	const pul = T < 21 ? Math.sin(T * 5) * 0.012 : 0;
	return (
		<>
			<NightWall t={q} id="gc" z={z} light={ip(T, [16, 17.4], [0.45, 1]) * (1 - 0.35 * fz)} sh={ip(T, [16.2, 17.8], [0, 1])} soft={ip(T, [16.2, 18.2], [1.12, 1], Easing.out(Easing.cubic))} blur={ip(T, [16.2, 18], [3, 1])} rise={ip(T, [16.2, 18.2], [70, 0], Easing.out(Easing.cubic))} />
			<Dust t={q} color="#BBD0FF" n={24} o={0.8} />
			<At y={700 + Math.sin(q * 1.1) * 6} s={(0.86 + 0.02 * fz) * (0.7 + 0.3 * bIn) * (1 + pul)} o={Math.min(1, bIn) * ip(T, [23.9, 24.5], [1, 0])}>
				<Bubble blur={13} glow={0.55 - 0.3 * fz} />
			</At>
			{fz > 0 ? <div style={{position: 'absolute', inset: 0, opacity: fz * ip(T, [24, 24.8], [1, 0]), background: 'radial-gradient(ellipse at 50% 40%, rgba(2,4,10,0.15) 20%, rgba(2,4,10,0.72) 100%)'}} /> : null}
		</>
	);
};

/* ---------- GÜN DOĞUMU + ÂYET + ÇÖZÜM (24–38.4) ---------- */
const NS = 6;
const Sabah: React.FC<{T: number}> = ({T}) => {
	const u = ip(T, [23.95, 26.5], [0, NS], Easing.inOut(Easing.quad));   // 0: gece, 1..6: w_sun0..5
	const z = kf(T, [[24, 1.07], [33.5, 1.0], [38.4, 1.05]], Easing.inOut(Easing.quad));
	const A = score.ayet;
	let i = 0;
	const out = ip(T, [33.3, 33.8], [1, 0]);
	const wash = ip(T, [24.6, 26.0], [0, 1]) * ip(T, [36.8, 37.6], [1, 0]);
	const bub = ip(T, [33.75, 34.35], [0, 1], Easing.out(Easing.back(1.25)));
	const m = ip(T, [36.95, 38.15], [0, 1], Easing.inOut(Easing.cubic));   // baloncuk → uzaktaki tek pencere
	const shG = ip(T, [24.1, 26.0], [1, 0]);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 46%'}}>
				{Array.from({length: NS}).map((_, k) => {
					const o = Math.max(0, Math.min(1, u - k));
					return o > 0 && u < k + 2 ? <Full key={k} src={`w_sun${k}.jpg`} style={{opacity: o}} /> : null;
				})}
				{/* gölgeler ışıkta uzayıp dağılır */}
				{shG > 0 ? (
					<svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.7 * shG * Math.min(1, u)}}>
						<ShadowDefs blur={1 + 5 * (1 - shG)} />
						<g fill="#1B2136" transform={`translate(${-260 * (1 - shG)},0) skewX(${10 * (1 - shG)})`}>
							<WallShadows t={21} soft={1 + 0.25 * (1 - shG)} />
						</g>
					</svg>
				) : null}
			</div>
			{/* güneş hüzmesi */}
			<div style={{position: 'absolute', inset: 0, mixBlendMode: 'soft-light', opacity: ip(T, [24.4, 26.5], [0, 0.9]) * ip(T, [36.8, 37.8], [1, 0]), background: 'linear-gradient(232deg, rgba(255,226,160,0.95) 0%, rgba(255,214,140,0.35) 38%, rgba(255,214,140,0) 62%)'}} />
			<div style={{position: 'absolute', inset: 0, opacity: 0.66 * wash, background: 'radial-gradient(ellipse 78% 52% at 50% 47%, #FFF8E8 0%, rgba(255,247,228,0.82) 55%, rgba(255,247,228,0) 100%)'}} />
			<Dust t={T} color="#FFF0C8" o={ip(T, [25, 27], [0, 0.9]) * ip(T, [36.8, 37.6], [1, 0])} />
			{T > 24.6 && out > 0 ? (
				<div style={{position: 'absolute', inset: 0, opacity: out}}>
					<div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: C.gold, opacity: ip(T, [25.15, 25.6], [0, 1])}}>
						ENBİYÂ SÛRESİ · 4. ÂYET
						<div style={{width: 160 * ip(T, [25.2, 26.0], [0, 1]), height: 4, background: C.gold, margin: '18px auto 0', borderRadius: 2}} />
					</div>
					<div style={{position: 'absolute', left: 30, right: 30, top: 655, textAlign: 'center'}}>
						{A.meal.map((ln, li) => (
							<div key={li} style={{fontFamily: FONT, fontWeight: 800, fontSize: 63, lineHeight: '110px', color: C.green, whiteSpace: 'nowrap'}}>
								{ln.map((tk, k) => {
									const t0 = A.mealT[i++];
									const p = ip(T, [t0, t0 + 0.55], [0, 1]);
									const hot = ip(T, [t0 + 0.2, t0 + 1.4], [1, 0]);
									const em = tk.includes('*') || (ln[k - 1]?.startsWith('*') && !ln[k - 1].endsWith('*'));
									return (
										<span key={k} style={{display: 'inline-block', margin: '0 0.14em', opacity: p, transform: `translateY(${(1 - p) * 14}px)`, filter: p < 1 ? `blur(${(1 - p) * 9}px)` : undefined, fontFamily: em ? SERIF : undefined, fontStyle: em ? 'italic' : undefined, fontWeight: em ? 700 : undefined, fontSize: em ? 75 : undefined, color: em ? C.gold : undefined, textShadow: `0 0 ${30 * hot}px rgba(255,196,80,${hot}), 0 0 12px rgba(255,250,235,0.9)`}}>
											{tk.replace(/\*/g, '')}
										</span>
									);
								})}
							</div>
						))}
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 42, color: C.sub, opacity: ip(T, [A.refT, A.refT + 0.4], [0, 1])}}>{A.ref}</div>
				</div>
			) : null}
			<City T={T} />
			{T > 33.7 && T < 38.6 ? (
				<At y={860 + 100 * m + Math.sin(T * 1.1) * 5 * (1 - m)} s={(0.75 + 0.25 * bub) * Math.exp(Math.log(0.06) * m)} o={Math.min(1, bub) * ip(T, [37.8, 38.1], [1, 0])}>
					<Bubble glow={0.9 + 2 * m} night={m} txt={ip(T, [36.95, 37.4], [1, 0])} />
				</At>
			) : null}
		</>
	);
};

/* ---------- ŞEHİR → PENCERE → PERDE (37.2–48) : iç içe zum ---------- */
const NZ = 8;
const R = Math.pow(38.269, 1 / (NZ - 1));
const City: React.FC<{T: number}> = ({T}) => {
	const o = ip(T, [37.25, 38.1], [0, 1]) * ip(T, [47.4, 48.1], [1, 0]);
	if (o <= 0) return null;
	const u = (NZ - 1) * ip(T, [38.4, 43.5], [0, 1], Easing.bezier(0.55, 0.02, 0.35, 1)) + 0.02 * ip(T, [37.2, 38.4], [0, 1]);
	const k = Math.min(NZ - 2, Math.floor(u));
	const s = Math.pow(R, u - k);
	const slow = kf(T, [[43, 1], [44.6, 1.05], [48, 1.08]], linear);
	const cu = T * 0.55;   // perde salınımı: 4 faz arasında döngü
	const c0 = Math.floor(cu) % 4;
	const cf = cu - Math.floor(cu);
	const feather = 'radial-gradient(ellipse closest-side, #000 82%, transparent 100%)';
	const inner = ip(u - k, [0.05, 0.55], [0, 1], linear);
	const P = ip(T, [43.0, 43.6], [0, 1]);
	const W1 = ip(u, [3.6, 6.4], [0, 1]);   // perdeye yaklaştıkça lamba sıcaklığı
	return (
		<div style={{position: 'absolute', inset: 0, opacity: o, overflow: 'hidden', background: '#0A0F1C'}}>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${s * slow})`}}>
				<Full src={`z${k}.jpg`} />
				<div style={{position: 'absolute', inset: 0, transform: `scale(${1 / R})`, opacity: inner, WebkitMaskImage: u > NZ - 1.02 ? undefined : feather, maskImage: u > NZ - 1.02 ? undefined : feather}}>
					<Full src={`z${k + 1}.jpg`} />
				</div>
			</div>
			{P > 0 ? (
				<div style={{position: 'absolute', inset: 0, opacity: P, transform: `scale(${slow})`}}>
					<Full src={`c${c0}.jpg`} />
					<Full src={`c${(c0 + 1) % 4}.jpg`} style={{opacity: cf * cf * (3 - 2 * cf)}} />
				</div>
			) : null}
			<Stars T={T} u={u} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(3,6,14,0.55) 100%)', opacity: 1 - 0.8 * W1}} />
			<div style={{position: 'absolute', inset: 0, mixBlendMode: 'soft-light', opacity: W1, background: `radial-gradient(ellipse at 50% 46%, rgba(255,232,180,${0.95 + 0.05 * Math.sin(T * 1.7)}) 0%, rgba(255,196,110,0.55) 55%, rgba(200,110,40,0.55) 100%)`}} />
			<Dust t={T} color="#FFF3D6" n={26} o={0.8 * P} />
			{T > 42.6 ? (
				<div style={{position: 'absolute', left: 40, right: 40, top: 690, opacity: ip(T, [47.1, 47.5], [1, 0])}}>
					{['Kimseye', 'söyleyemediğin', '*dua* da', '*biliniyor.*'].map((l, i) => (
						<Kinetic key={i} t={T} text={l} t0={43.05 + i * 0.3} step={0.16} size={i < 2 ? 88 : 116} color="#3A2010" emColor="#8A3E06" light style={{marginBottom: i === 1 ? 26 : 4, textShadow: '0 0 26px rgba(255,240,210,0.95)'}} />
					))}
				</div>
			) : null}
		</div>
	);
};
const Stars: React.FC<{T: number; u: number}> = ({T, u}) => {
	const o = ip(u, [0, 1.1], [1, 0], linear);
	return o <= 0 ? null : (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o, transform: `scale(${Math.pow(R, u)})`}}>
			{Array.from({length: 70}).map((_, i) => (
				<circle key={i} cx={random(`sx${i}`) * W} cy={random(`sy${i}`) * 470} r={0.8 + random(`sr${i}`) * 1.5} fill="#DCE8FF" opacity={(0.25 + 0.55 * random(`so${i}`)) * (0.75 + 0.25 * Math.sin(T * 2.2 + i))} />
			))}
		</svg>
	);
};

/* ---------- KÖPRÜ (47.4–51.2) ---------- */
const SPOTS = [[235, 730, 1], [800, 690, 1.05], [520, 600, 0.9], [330, 520, 0.72], [900, 520, 0.7], [660, 830, 0.8]];
const Kopru: React.FC<{T: number}> = ({T}) => (
	<>
		<NightWall t={T} id="kp" z={kf(T, [[47.4, 1.12], [51.4, 1.0]], linear)} light={0.95} sh={ip(T, [47.6, 48.6], [0, 1])} blur={ip(T, [47.6, 48.8], [3, 1])} />
		<div style={{position: 'absolute', inset: 0, opacity: ip(T, [47.5, 48.6], [0.5, 0]), background: 'radial-gradient(circle at 50% 45%, #FFC277, rgba(255,170,90,0) 60%)', mixBlendMode: 'screen'}} />
		<Dust t={T} color="#BBD0FF" n={22} o={0.8} />
		{SPOTS.map(([x, y, s], i) => {
			const t0 = 49.45 + i * 0.22;
			const p = ip(T, [t0, t0 + 0.3], [0, 1], Easing.out(Easing.back(2)));
			return (
				<At key={i} x={x} y={y + 60 - 10 * Math.sin(T * 3 + i)} s={s * p} o={Math.min(1, p * 1.5)}>
					<Bubble dots glow={0.5} />
				</At>
			);
		})}
	</>
);

/* ---------- SON (51–55) + DÖNGÜ ---------- */
const DEVAM = 'Devam edecek…';
const End: React.FC<{T: number}> = ({T}) => {
	const t = T - 51;
	const n = Math.round(ip(t, [0.5, 1.2], [0, DEVAM.length], linear));
	const logo = ip(t, [1.1, 1.7], [0, 1], Easing.out(Easing.back(1.3)));
	return (
		<div style={{position: 'absolute', inset: 0, opacity: ip(t, [0, 0.5], [0, 1])}}>
			<Full src="w_sun5.jpg" style={{transform: `scale(${1.08 - 0.02 * t})`}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 48%, rgba(252,246,230,0.95) 30%, rgba(246,235,208,0.62) 100%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green}}>
				{DEVAM.slice(0, n)}
				<span style={{opacity: 0}}>{DEVAM.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center', opacity: Math.min(1, logo)}}>
				<div style={{width: 612, height: 612, borderRadius: 74, overflow: 'hidden', transform: `scale(${0.85 + 0.15 * logo})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}>
					<Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} />
				</div>
			</div>
			<Dust t={T} color="#FFE9B0" o={0.6} />
		</div>
	);
};

/* ---------- tüm film, tek zaman çizgisi ---------- */
export const Film: React.FC<{T: number}> = ({T}) => (
	<>
		{T < 4 ? <Hook T={T} /> : null}
		{T >= 15.4 && T < 25.2 ? <Gece T={T} /> : null}
		{T >= 4 && T < 16.75 ? (
			<div style={{position: 'absolute', inset: 0, opacity: ip(T, [15.75, 16.7], [1, 0])}}>
				<Desk T={T} />
			</div>
		) : null}
		{T >= 47.4 && T < 51.6 ? <Kopru T={T} /> : null}
		{T >= 24 && T < 38.7 ? <Sabah T={T} /> : null}
		{T >= 38.7 && T < 48.1 ? <City T={T} /> : null}
		{T >= 51 ? <End T={T} /> : null}
		{T > 54.35 ? (
			<div style={{position: 'absolute', inset: 0, opacity: ip(T, [54.4, 54.95], [0, 1])}}>
				<Hook T={0} />
			</div>
		) : null}
		<Cover color="#000" o={0} />
	</>
);
