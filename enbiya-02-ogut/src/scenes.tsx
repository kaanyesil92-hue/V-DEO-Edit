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
   2 SINAV — "Hatırla… Öğüdün asıl kısmı neydi?"
   ========================================================= */
export const Sinav: React.FC<{t: number}> = ({t}) => {
	const {hatirla, soru, sil, cevap: ans} = score.sinav;
	const card = ip(t, [0.8, 1.3], [0, 1], Easing.out(Easing.cubic));
	const ringP = ip(t, [sil + 0.05, ans - 0.05], [0, 1], (x) => x);
	const ringO = Math.min(ip(t, [sil - 0.2, sil + 0.05], [0, 1]), ip(t, [ans - 0.15, ans], [1, 0]));
	const textO = ip(t, [ans - 0.25, ans], [1, 0]);
	const a = ip(t, [ans, ans + 0.45], [0, 1], Easing.out(Easing.back(1.8)));
	return (
		<>
			<MazeBackdrop blur={16} />
			<Cover color="#0B1410" o={0.62} />
			<div style={{opacity: textO}}>
				<div style={{position: 'absolute', left: 40, right: 40, top: 330}}>
					<Kinetic t={t} text="*Hatırla…*" t0={0.2} k={hatirla} size={90} />
				</div>
				{/* boşluklu öğüt kartı */}
				<div style={{position: 'absolute', left: 90, right: 90, top: 640, padding: '46px 30px', borderRadius: 40, background: 'rgba(250,244,228,0.08)', border: '3px solid rgba(255,210,122,0.55)', textAlign: 'center', opacity: card, transform: `scale(${0.9 + 0.1 * card})`}}>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: 1.3, color: C.cream}}>
						Girişteki duvara elini koy…
						<br />
						ve <span style={{display: 'inline-block', width: 420, height: 8, borderRadius: 4, background: C.glow, verticalAlign: 'middle', boxShadow: '0 0 16px rgba(255,200,100,0.7)', opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 3))}} />
					</div>
				</div>
				<div style={{position: 'absolute', left: 40, right: 40, top: 1080}}>
					<Kinetic t={t} text="Öğüdün *asıl kısmı* neydi?" t0={2.0} k={soru} size={70} />
				</div>
			</div>
			{/* sessizlik: azalan süre çizgisi (halka kullanılmaz) */}
			{ringO > 0 ? (
				<div style={{position: 'absolute', left: 290, top: 1330, width: 500, height: 12, borderRadius: 6, background: '#FFFFFF22', opacity: ringO}}>
					<div style={{width: 500 * (1 - ringP), height: 12, borderRadius: 6, background: C.glow, boxShadow: '0 0 16px rgba(255,200,100,0.6)'}} />
				</div>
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
			<Cover color="#000" o={ip(t, [7.25, 7.6], [0, 0.6])} />
		</>
	);
};

/* =========================================================
   4 ÂYET — Enbiyâ 2 (+3'ün ilk iki kelimesi)
   ========================================================= */
const A = score.ayet;
const ALH = 90;
const AY0 = 620;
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

export const AyetBody: React.FC<{t: number}> = ({t}) => {
	const V = A.vurguT;
	const dim = ip(t, [V, V + 0.7], [1, 0.0]);
	let idx = 0;
	return (
		<>
			<div style={{opacity: dim}}>
				<div style={{position: 'absolute', left: 80, right: 80, top: 470, textAlign: 'center', opacity: ip(t, [0, 0.5], [0.4, 1])}}>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 6, color: C.gold}}>ENBİYÂ SÛRESİ · 2-3. ÂYET</div>
					<div style={{width: 160, height: 4, background: C.gold, margin: '16px auto 0', borderRadius: 2}} />
				</div>
			</div>
			{MEAL.map((ln, li) => (
				<div key={li} style={{position: 'absolute', left: 40, right: 40, top: AY0 + li * ALH, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: `${ALH}px`, color: C.green}}>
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
									fontSize: em ? 64 : undefined,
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
export const Vurgu: React.FC<{t: number; sil?: number; v2?: {text: string; k: number[]}}> = ({t, sil, v2 = {text: '*Dinliyorlar…* ama gülerek, kalpleri *başka yerde.*', k: A.v2}}) => {
	const V = A.vurguT;
	if (t < V) return null;
	const g = ip(t, [V + 0.1, V + 1.0], [0, 1], Easing.out(Easing.cubic));
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: g * (sil ? ip(t, [sil - 0.35, sil], [1, 0]) : 1), transform: `scale(${0.8 + 0.2 * g})`}}>
				<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 120, color: C.gold}}>dinlemesinler.</div>
				<div style={{width: 420 * g, height: 4, background: C.gold2, margin: '6px auto 0', borderRadius: 2}} />
			</div>
			<div style={{position: 'absolute', left: 50, right: 50, top: 860}}>
				<Kinetic t={t} text="Dinlemiyorlar *demiyor.*" t0={V + 1.0} k={A.v1} size={66} color={C.green} emColor={C.gold} light />
			</div>
			<div style={{position: 'absolute', left: 50, right: 50, top: 1040}}>
				<Kinetic t={t} text={v2.text} t0={V + 2.5} k={v2.k} size={62} color={C.green} emColor={C.gold} light />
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
			<Cover color={C.cream} o={ip(t, [A.son - 0.35, A.son], [0, 1])} />
		</>
	);
};

/* =========================================================
   6 SON — Devam edecek… + logo
   ========================================================= */
const DEVAM_TXT = 'Devam edecek…';
export const End: React.FC<{t: number}> = ({t}) => {
	const n = Math.round(ip(t, [score.end.devam[0], score.end.devam[1] + 0.4], [0, DEVAM_TXT.length], (x) => x));
	const logo = ip(t, [0.85, 1.4], [0, 1], Easing.out(Easing.back(1.4)));
	return (
		<>
			<AyetBg t={A.son + t} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 74, color: C.green}}>
				{DEVAM_TXT.slice(0, n)}
				<span style={{opacity: 0}}>{DEVAM_TXT.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center', opacity: Math.min(1, logo)}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `scale(${0.8 + 0.2 * logo})`, borderRadius: 64, boxShadow: '0 18px 40px rgba(23,54,46,0.25)'}} />
			</div>
			<Cover color={C.cream} o={ip(t, [0, 0.45], [1, 0])} />
		</>
	);
};
