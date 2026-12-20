import React from 'react';
import {Easing, Img, staticFile} from 'remotion';
import {C, Cover, FONT, H, Hand, Kinetic, SERIF, W, glowGold, ip} from './lib';
import {MazeBackdrop} from './maze';
import score from './score.json';

const mixHex = (a: string, b: string, k: number) => {
	const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const [x, y] = [p(a), p(b)];
	return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`;
};

/* =========================================================
   2 SINAV — "Sağ mı, sol mu?"
   ========================================================= */
export const Sinav: React.FC<{t: number}> = ({t}) => {
	const ans = 5.25;
	const handsIn = ip(t, [0.2, 0.7], [0, 1], Easing.out(Easing.back(1.5)));
	const handsOut = ip(t, [1.4, 2.2], [1, 0.25]);
	const ringP = ip(t, [3.2, 5.2], [0, 1], (x) => x);
	const ringO = Math.min(ip(t, [3.0, 3.3], [0, 1]), ip(t, [5.1, 5.3], [1, 0]));
	const textO = ip(t, [5.0, 5.25], [1, 0]);
	const a = ip(t, [ans, ans + 0.45], [0, 1], Easing.out(Easing.back(1.8)));
	const R = 120;
	return (
		<>
			<MazeBackdrop blur={16} />
			<Cover color="#0B1410" o={0.62} />
			<div style={{opacity: textO}}>
				<div style={{position: 'absolute', left: 40, right: 40, top: 330}}>
					<Kinetic t={t} text="Sağ mı, *sol mu?*" t0={0.2} size={86} />
				</div>
				{/* iki el */}
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: handsIn * handsOut}}>
					<g transform={`translate(330,760) scale(${150 * handsIn}) scale(-1,1)`}>
						<Hand fill="#F4E9D2" />
					</g>
					<g transform={`translate(750,760) scale(${150 * handsIn})`}>
						<Hand fill="#F4E9D2" />
					</g>
				</svg>
				<div style={{position: 'absolute', left: 230, width: 200, top: 880, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44, letterSpacing: 6, color: C.cream, opacity: handsIn * handsOut}}>SOL</div>
				<div style={{position: 'absolute', left: 650, width: 200, top: 880, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44, letterSpacing: 6, color: C.cream, opacity: handsIn * handsOut}}>SAĞ</div>
				<div style={{position: 'absolute', left: 40, right: 40, top: 1010}}>
					<Kinetic t={t} text="Aslında *fark etmez.*" t0={1.4} size={70} />
				</div>
				<div style={{position: 'absolute', left: 40, right: 40, top: 1180}}>
					<Kinetic t={t} text="Öğüdün *asıl kısmı* neydi?" t0={2.6} size={70} />
				</div>
			</div>
			{/* sessizlik: geri sayım halkası */}
			{ringO > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ringO}}>
					<circle cx={540} cy={1560} r={R} fill="none" stroke="#FFFFFF22" strokeWidth={10} />
					<circle
						cx={540}
						cy={1560}
						r={R}
						fill="none"
						stroke={C.glow}
						strokeWidth={10}
						strokeLinecap="round"
						strokeDasharray={2 * Math.PI * R}
						strokeDashoffset={2 * Math.PI * R * ringP}
						transform="rotate(-90 540 1560)"
					/>
					<text x={540} y={1585} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={72} fill={C.cream}>
						{Math.max(1, 2 - Math.floor(ringP * 2))}
					</text>
				</svg>
			) : null}
			{/* cevap */}
			{a > 0 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', transform: `scale(${a})`, opacity: Math.min(1, a)}}>
					<svg width={220} height={220} viewBox="-1 -1.2 2 2.2" style={{display: 'block', margin: '0 auto 30px', overflow: 'visible'}}>
						<g filter="drop-shadow(0 0 0.08px #FFD27A)">
							<Hand fill={C.glow} />
						</g>
					</svg>
					<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 132, color: C.glow, textShadow: glowGold}}>Hiç kaldırma.</div>
				</div>
			) : null}
			<Cover color="#000" o={ip(t, [6.45, 6.8], [0, 0.6])} />
		</>
	);
};

/* =========================================================
   4 ÂYET — Enbiyâ 2 (+3'ün ilk iki kelimesi)
   ========================================================= */
const A = score.ayet;
const AR_FS = 64;
const ALH = 76;
const AY0 = 1030;
const EMPH = new Set<number>();
let _i = 0;
const MEAL: {w: string; em: boolean}[][] = A.meal.map((ln) => {
	let em = false;
	return ln.map((raw) => {
		let w = raw;
		if (w.startsWith('*')) {
			em = true;
			w = w.slice(1);
		}
		const e = w.endsWith('*');
		w = w.replace('*', '');
		const r = {w, em};
		if (em) EMPH.add(_i);
		_i++;
		if (e) em = false;
		return r;
	});
});
const LAST = _i - 1;

export const AyetBg: React.FC<{t: number}> = ({t}) => (
	<>
		<div style={{position: 'absolute', inset: 0, transform: `scale(${1.06 + t * 0.002})`}}>
			<MazeBackdrop blur={22} />
		</div>
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id="abg" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={C.cream} />
					<stop offset="1" stopColor={C.cream2} />
				</linearGradient>
			</defs>
			<rect width={W} height={H} fill="url(#abg)" opacity={0.88} />
		</svg>
	</>
);

const AyetBody: React.FC<{t: number}> = ({t}) => {
	const V = A.vurguT;
	const dim = ip(t, [V, V + 0.7], [1, 0.0]);
	let k = 0;
	let idx = 0;
	const words = A.arLines.map((l) => l.split(' '));
	const nAr = A.arT.length;
	return (
		<>
			<div style={{opacity: dim}}>
				<div style={{position: 'absolute', left: 80, right: 80, top: 400, textAlign: 'center', opacity: ip(t, [0, 0.5], [0.4, 1])}}>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.gold}}>ENBİYÂ SÛRESİ · 2-3. ÂYET</div>
					<div style={{width: 160, height: 4, background: C.gold, margin: '16px auto 0', borderRadius: 2}} />
				</div>
				<div style={{position: 'absolute', left: 50, right: 50, top: 510, textAlign: 'center', direction: 'rtl', fontFamily: 'Amiri, serif', fontSize: AR_FS, lineHeight: '140px', color: C.green}}>
					{words.map((ws, li) => (
						<div key={li}>
							{ws.map((w, wi) => {
								const i = k++;
								const w0 = A.arT[i];
								const w1 = i + 1 < nAr ? A.arT[i + 1] : A.tilEnd - 0.6;
								const op = ip(t, [w0 - 0.3, w0 + 0.1], [0.13, 1]);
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
				<div style={{position: 'absolute', left: 340, right: 340, top: 975, height: 2, background: C.gold2, opacity: ip(t, [A.mealT[0] - 1.0, A.mealT[0] - 0.3], [0, 0.6])}} />
			</div>
			{MEAL.map((ln, li) => (
				<div key={li} style={{position: 'absolute', left: 40, right: 40, top: AY0 + li * ALH, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: `${ALH}px`, color: C.green}}>
					{ln.map((tk, wi) => {
						const i = idx++;
						const t0 = A.mealT[i] - 0.12;
						const op = ip(t, [t0, t0 + 0.6], [0, 1]);
						const em = EMPH.has(i);
						const u = em ? ip(t, [t0 + 0.4, t0 + 1.4], [0, 1]) : 0;
						const isLast = i === LAST;
						const keep = isLast ? 1 : dim;
						return (
							<span
								key={wi}
								style={{
									display: 'inline-block',
									margin: '0 10px',
									opacity: op * keep,
									transform: `translateY(${(1 - op) * 10}px)`,
									color: em ? mixHex(C.green, C.gold, u) : C.green,
									fontFamily: em ? SERIF : undefined,
									fontStyle: em ? 'italic' : undefined,
									fontWeight: em ? 700 : undefined,
									fontSize: em ? 56 : undefined,
								}}
							>
								{tk.w}
							</span>
						);
					})}
				</div>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: AY0 + MEAL.length * ALH + 18, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.sub, opacity: ip(t, [A.refT, A.refT + 0.8], [0, 1]) * dim}}>
				{A.ref}
			</div>
		</>
	);
};

/** vurgu: "dinlemesinler" büyür; ardından iki satır */
const Vurgu: React.FC<{t: number}> = ({t}) => {
	const V = A.vurguT;
	if (t < V) return null;
	const g = ip(t, [V + 0.1, V + 1.0], [0, 1], Easing.out(Easing.cubic));
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: g, transform: `scale(${0.8 + 0.2 * g})`}}>
				<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 120, color: C.gold}}>dinlemesinler.</div>
				<div style={{width: 420 * g, height: 4, background: C.gold2, margin: '6px auto 0', borderRadius: 2}} />
			</div>
			<div style={{position: 'absolute', left: 50, right: 50, top: 860}}>
				<Kinetic t={t} text="Dinlemiyorlar *demiyor.*" t0={V + 1.0} size={66} color={C.green} emColor={C.gold} light />
			</div>
			<div style={{position: 'absolute', left: 50, right: 50, top: 1040}}>
				<Kinetic t={t} text="*Dinliyorlar…* ama gülerek, kalpleri *başka yerde.*" t0={V + 2.5} step={0.16} size={62} color={C.green} emColor={C.gold} light />
			</div>
		</>
	);
};

export const Ayet: React.FC<{t: number}> = ({t}) => {
	const shrink = ip(t, [A.vurguT, A.vurguT + 0.7], [0, 1]);
	return (
		<>
			<AyetBg t={t} />
			<div style={{position: 'absolute', inset: 0, opacity: 1 - shrink}}>
				<AyetBody t={t} />
			</div>
			<Vurgu t={t} />
			<Cover color={C.cream} o={ip(t, [0, 0.35], [1, 0])} />
			<Cover color={C.cream} o={ip(t, [29.6, 30], [0, 1])} />
		</>
	);
};

/* =========================================================
   6 SON — Devam edecek… + logo
   ========================================================= */
const DEVAM_TXT = 'Devam edecek…';
export const End: React.FC<{t: number}> = ({t}) => {
	const n = Math.round(ip(t, [1.0, 1.6], [0, DEVAM_TXT.length], (x) => x));
	const logo = ip(t, [1.75, 2.4], [0, 1], Easing.out(Easing.back(1.4)));
	return (
		<>
			<AyetBg t={30 + t} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 74, color: C.green}}>
				{DEVAM_TXT.slice(0, n)}
				<span style={{opacity: 0}}>{DEVAM_TXT.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center', opacity: Math.min(1, logo)}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `scale(${0.8 + 0.2 * logo})`, filter: 'drop-shadow(0 18px 30px rgba(23,54,46,0.25))'}} />
			</div>
			<Cover color={C.cream} o={ip(t, [0, 0.45], [1, 0])} />
		</>
	);
};
