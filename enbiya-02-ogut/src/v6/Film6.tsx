/** v6: aynı film, gerçek çekim görünüşlü Kling görüntüleri (KLING-PLAN.md). Metin, ses ve zaman planı v5 ile aynı (score.json).
 *  public/v6/<klip>/NNNN.jpg: araclar/klip6.sh; public/v6/kare/<ad>.jpg: durağan kareler, hareketi burada. */
import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Cover, FONT, Kinetic, SERIF, glowGold, ip} from '../lib';
import {Ayet5, Polen, Yazilar, oturt} from '../v5/Film5';
import score from '../score.json';
import iz from './iz.json';

const S = score.scenes as Record<string, number[]>;
const [HK, OG, OY, SON] = [1, 2, 3, 6].map((i) => score.anim[i][0]);
const GENIS = 2.6; // koşudan labirentin geniş görüntüsüne
export const DAL = 21.5; // telefondan yol ayrımına
export const UC = 22.95; // çıkan üç kişi: üç çan (23,0 / 23,2 / 23,4) bu görüntüde
const fr = (x: number) => Math.round(x * 30);
const no = (n: number) => String(n).padStart(4, '0');
const I = iz as unknown as {son: Record<string, number>; ekran: Record<string, number[][]>};
const TAM: React.CSSProperties = {position: 'absolute', inset: 0, width: 1080, height: 1920};

export const Klip: React.FC<{ad: string; f: number}> = ({ad, f}) => <Img src={staticFile(`v6/${ad}/${no(Math.max(0, Math.min(I.son[ad], f)))}.jpg`)} style={TAM} />;
/** durağan kare: yavaş yaklaşma ve kayma */
export const Kare: React.FC<{ad: string; s: number; x?: number; y?: number; o?: string}> = ({ad, s, x = 0, y = 0, o = '50% 55%'}) => (
	<Img src={staticFile(`v6/kare/${ad}.jpg`)} style={{...TAM, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: o}} />
);
/** sürüklenen sis: durağan karelere hayat verir */
export const Sis: React.FC<{t: number; y: number; o: number}> = ({t, y, o}) => (
	<>
		{[0, 1, 2].map((i) => (
			<div key={i} style={{position: 'absolute', left: -700 + i * 620 + t * (46 + 22 * i), top: y + i * 46, width: 1100, height: 210, opacity: o * (0.75 + 0.25 * Math.sin(t * 0.9 + i * 2)), background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,244,226,0.75) 0%, rgba(255,244,226,0) 100%)'}} />
		))}
	</>
);

/** yazı arkası: üstten yumuşak koyulaşma; mavi, gök grileşmesin */
export const Perde: React.FC<{o: number}> = ({o}) => <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 960, opacity: o, background: 'linear-gradient(180deg, rgba(18,62,104,0.66) 0%, rgba(26,74,112,0.52) 40%, rgba(40,84,110,0) 100%)', mixBlendMode: 'multiply'}} />;

/* ---------------- kuşbakışı: altın yol girişten çıkışa çizilir ---------------- */
const YOL = [[362, 1290], [362, 915], [350, 900], [308, 900], [296, 886], [298, 852], [312, 843], [415, 843], [427, 856], [428, 918], [442, 933], [598, 933], [611, 918], [593, 698], [603, 681], [634, 681], [647, 696], [667, 920], [680, 933], [692, 920], [660, 598], [647, 582], [595, 582], [581, 568], [571, 418], [581, 403], [604, 403], [614, 418], [625, 523], [638, 535], [648, 523], [630, 336], [617, 322], [573, 322], [560, 309], [549, 140], [560, 126], [572, 126], [583, 140], [597, 262], [610, 275], [623, 262], [606, 120], [594, 108], [376, 108], [364, 96], [369, 40], [371, -8]].map(([x, y]) => [x + 180, y + 560]);
const YOL_D = `M${YOL.map((p) => p.join(' ')).join(' L')}`;
export const Kopru6: React.FC<{t: number; son?: number; isik?: number}> = ({t, son = 3.95, isik}) => {
	const g = 0.06 + 0.94 * (0.35 * ip(t, [0.1, 2.65], [0, 1]) + 0.65 * Math.min(Math.max((t - 0.1) / 2.55, 0), 1));
	const s = ip(t, [0, son], [1.27, 1.13], son > 4 ? Easing.linear : Easing.out(Easing.quad));
	// öğüt: çevre kararır, ışık altın yolu girişten çıkışa bir kez daha geçer, yol aydınlık kalır
	const d = isik === undefined ? 0 : ip(t, [isik - 0.2, isik + 0.4], [0, 1]);
	const u = isik === undefined ? 0 : ip(t, [isik, isik + 1.25], [0, 1], Easing.inOut(Easing.quad));
	return (
		<div style={{...TAM, transform: `translateY(${isik === undefined ? 50 : 84}px) scale(${s})`, transformOrigin: "52% 62%"}}>
			<Img src={staticFile('v6/kare/kopru.jpg')} style={{...TAM, filter: `sepia(0.16) saturate(${0.86 - 0.12 * d}) contrast(0.95) brightness(${1.06 - 0.3 * d})`}} />
			<svg width={1080} height={1920} style={TAM}>
				<path d={YOL_D} pathLength={1} strokeDasharray={`${g} 2`} fill="none" stroke="rgba(255,170,50,0.45)" strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" style={{filter: 'blur(7px)'}} />
				<path d={YOL_D} pathLength={1} strokeDasharray={`${g} 2`} fill="none" stroke="#FFC24A" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
				{u > 0 ? (
					<>
						<path d={YOL_D} pathLength={1} strokeDasharray={`${u} 2`} fill="none" stroke="rgba(255,205,110,0.75)" strokeWidth={30} strokeLinejoin="round" strokeLinecap="round" style={{filter: 'blur(10px)'}} />
						<path d={YOL_D} pathLength={1} strokeDasharray={`${u} 2`} fill="none" stroke="#FFF3D2" strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
					</>
				) : null}
			</svg>
		</div>
	);
};

/* ---------------- çekimler ---------------- */
const GEC = 5;
const KAY = 7; // koşandan geniş labirente: kamera hızla yukarı kalkar
export const YAKIN = 1.15; // kalabalık: alttan sabit yakınlaştırma
export const SICAK: React.CSSProperties = {...TAM, filter: 'sepia(0.13) saturate(1.08) contrast(1.03)'};
type Cek = {ad: string; a: number; b: number; gir: 'yok' | 'dal' | 'yuksel' | 'kay'; ciz: (f: number) => React.ReactNode};
const CEKIM: Cek[] = [
	{ad: 'kanca', a: 0, b: GENIS, gir: 'yok', ciz: (f) => <Klip ad="kanca" f={f} />},
	{ad: 'genis', a: GENIS, b: HK, gir: 'kay', ciz: (f) => (<><div style={SICAK}><Kare ad="genis" s={1.02 + 0.0011 * f} y={-0.35 * f} o="50% 70%" /></div><Sis t={f / 30} y={900} o={0.5} /></>)},
	{ad: 'ogut', a: HK, b: OG, gir: 'dal', ciz: (f) => <Klip ad="ogut" f={f} />},
	{ad: 'oyun', a: OG, b: OY, gir: 'yuksel', ciz: (f) => <div style={{...TAM, ...SICAK, transform: `scale(${YAKIN})`, transformOrigin: '540px 1920px'}}><Klip ad="oyun" f={f} /></div>},
	{ad: 'telefon', a: OY, b: DAL, gir: 'dal', ciz: (f) => <Klip ad="telefon" f={f} />},
	{ad: 'dalgin', a: DAL, b: UC, gir: 'yuksel', ciz: (f) => <Kare ad="dalgin" s={1.14 - 0.0022 * f} o="60% 45%" />},
	{ad: 'uc', a: UC, b: SON, gir: 'yuksel', ciz: (f) => (<><Kare ad="uc" x={-14} s={1.3 + 0.0006 * f} o="50% 10%" /><Sis t={f / 30} y={960} o={0.45} /></>)},
];
const Cekimler: React.FC<{f: number}> = ({f}) => (
	<>
		{CEKIM.map((c, i) => {
			const [a, b, son] = [fr(c.a), fr(c.b), CEKIM[i + 1]];
			const uzat = son ? GEC : 12;
			if (f < a - (c.gir === 'kay' ? KAY : 0) || f >= b + uzat) return null;
			if (c.gir === 'kay' || son?.gir === 'kay') {
				const m = c.gir === 'kay' ? a : b;
				const u = ip(f - m, [-KAY, KAY], [0, 1], Easing.inOut(Easing.cubic));
				if (u < 1 && f >= m - KAY) {
					const hiz = Math.abs(ip(f + 1 - m, [-KAY, KAY], [0, 1], Easing.inOut(Easing.cubic)) - u) * 1920;
					return (
						<div key={c.ad} style={{...TAM, overflow: 'hidden', transform: `translateY(${(c.gir === 'kay' ? u - 1 : u) * 1918}px)`, filter: 'url(#kay)'}}>
							<svg width={0} height={0} style={{position: 'absolute'}}><filter id="kay" x="0" y="-0.1" width="1" height="1.2"><feGaussianBlur stdDeviation={`0 ${hiz * 0.22}`} edgeMode="duplicate" /></filter></svg>
							{c.ciz(Math.max(0, f - a))}
						</div>
					);
				}
				if (f >= m && son?.gir === 'kay') return null;
			}
			const g = c.gir === 'yok' || c.gir === 'kay' ? 1 : ip(f - a, [0, GEC], [0, 1], Easing.inOut(Easing.quad));
			const c_ = son ? ip(f - b, [-5, GEC], [0, 1], Easing.in(Easing.quad)) : 0;
			const yon = son?.gir === 'dal' ? 1 : -0.35;
			const s = (1 + (c.gir === 'dal' ? 0 : 0.1) * (1 - g)) * (1 + 0.3 * c_ * Math.max(0, yon) + 0.05 * c_ * (yon < 0 ? 1 : 0));
			const bl = 9 * (1 - g) + 12 * c_;
			return (
				<div key={c.ad} style={{...TAM, overflow: 'hidden', opacity: g, transform: s !== 1 ? `scale(${s})` : undefined, transformOrigin: '50% 58%', filter: bl > 0.2 ? `blur(${bl}px)` : undefined}}>
					{c.ciz(f - a)}
				</div>
			);
		})}
	</>
);

/** konuşanlar gömlek renginden tanınır; labirentten çıkanlar (mavi, hardal, kızıl) burada konuşmaz.
 *  b0-b1: başın baloncuk başındaki ve sonundaki yeri; x: baloncuğun ortası (yolun yanında, kimsenin başını örtmez) */
const KONUSAN: Record<string, {b0: number[]; b1: number[]; x: number; yaz: string[]}> = {
	L1: {b0: [452, 1036], b1: [445, 1008], x: 178, yaz: ['Bu kadar', 'mı?']}, // lacivert
	L2: {b0: [650, 1127], b1: [628, 1072], x: 880, yaz: ['Kestirme', 'varken mi?']}, // mor
	L3: {b0: [491, 1274], b1: [483, 1200], x: 196, yaz: ['Ben yolu', 'bilirim.']}, // açık yeşil
	L4: {b0: [659, 1160], b1: [639, 1105], x: 880, yaz: ['Ha ha!']}, // gri kazak
	L5: {b0: [486, 1172], b1: [478, 1123], x: 230, yaz: ['Hah!']},
};
const Balonlar: React.FC<{t: number}> = ({t}) => (
	<>
		{score.bubbles.map((b, i) => {
			if (t < b.t0 || t > b.t1) return null;
			const p = Math.min(ip(t, [b.t0, b.t0 + 0.26], [0, 1], Easing.out(Easing.back(2))), ip(t, [b.t1 - 0.18, b.t1], [1, 0]));
			const k = KONUSAN[b.w];
			const u = (t - b.t0) / (b.t1 - b.t0);
			const [hx, hy] = [0, 1].map((j) => k.b0[j] + (k.b1[j] - k.b0[j]) * u);
			const [x, y] = [540 + (hx - 540) * YAKIN, 1920 - (1920 - hy) * YAKIN];
			const sol = k.x < x ? 1 : -1; // baloncuk başın solunda mı
			const w = Math.max(...k.yaz.map((z) => z.length)) * 30 + 84;
			const h = k.yaz.length * 60 + 44;
			const kenar = k.x + (sol * w) / 2;
			const uc = x - sol * 50;
			return (
				<div key={i} style={{...TAM, transformOrigin: `${uc}px ${y}px`, transform: `scale(${p})`}}>
					<svg width={1080} height={1920} style={TAM}>
						<path d={`M${kenar - sol * 16} ${y - 24} L${kenar - sol * 16} ${y + 24} L${uc} ${y} Z`} fill="#FFFDF6" />
					</svg>
					<div style={{position: 'absolute', left: k.x - w / 2, top: y - h / 2, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', background: '#FFFDF6', color: C.green, fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: '60px', borderRadius: 34, whiteSpace: 'pre', boxShadow: '0 10px 26px rgba(10,20,10,0.38)'}}>{k.yaz.join('\n')}</div>
				</div>
			);
		})}
	</>
);

/** telefon: titreşim baloncuğu; ekranın tamamı bizim (kamera deliği ve yansıma örtülür) */
export const Telefon: React.FC<{t: number; balon?: boolean}> = ({t, balon = true}) => {
	const {bzz, sus} = score.telefon;
	const [a, b] = [bzz[0], bzz[0] + 1.55];
	const p = Math.min(ip(t, [a, a + 0.22], [0, 1], Easing.out(Easing.back(2))), ip(t, [b - 0.18, b], [1, 0]));
	const tit = bzz.some((x) => t > x && t < x + 0.5) ? 1 : 0;
	const q = I.ekran[String(fr(t) - fr(OY))];
	const k = ip(t, [sus, sus + 0.22], [0, 1], Easing.out(Easing.back(1.4)));
	return (
		<>
			{balon && t > a && t < b ? (
				<div style={{position: 'absolute', left: 600, top: 1570, transformOrigin: '84% 150%', transform: `translate(${tit * 5 * Math.sin(t * 190)}px, ${tit * 3 * Math.cos(t * 230)}px) scale(${p})`}}>
					<div style={{background: '#FFFDF6', color: C.green, fontFamily: FONT, fontWeight: 800, fontSize: 60, padding: '20px 40px', borderRadius: 36, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(10,20,10,0.38)'}}>bzz… bzz…</div>
					<svg width={60} height={44} style={{position: 'absolute', right: 46, bottom: -40}}>
						<path d="M6 0 L54 0 L32 42 Z" fill="#FFFDF6" />
					</svg>
				</div>
			) : null}
			{q && t < DAL ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 700, height: 1514, transformOrigin: '0 0', transform: oturt(700, 1514, q), borderRadius: 60, overflow: 'hidden', background: 'linear-gradient(180deg, #1D4A63 0%, #17384C 55%, #0F2735 100%)'}}>
					<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 40%)'}} />
					<div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', fontFamily: FONT, fontWeight: 400, fontSize: 176, letterSpacing: -4, color: 'rgba(255,253,246,0.94)'}}>08.24</div>
					{k > 0 ? (
						<div style={{position: 'absolute', left: 22, right: 22, top: 560, height: 330, borderRadius: 58, background: 'rgba(247,248,246,0.95)', boxShadow: '0 16px 40px rgba(0,0,0,0.28)', opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * -40}px) scale(${0.9 + 0.1 * k})`}}>
							<svg width={112} height={112} viewBox="0 0 24 24" style={{position: 'absolute', left: 22, top: 109}}>
								<path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.600 21 3 13.400 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.3 0 .7-.2 1z" fill="#C62B22" />
							</svg>
							<div style={{position: 'absolute', left: 146, top: 48, color: '#16302A', fontFamily: FONT, fontWeight: 800, fontSize: 98, lineHeight: '116px', letterSpacing: -3}}>
								<span style={{color: '#B3261E'}}>Cevapsız</span>
								<br />
								arama
							</div>
						</div>
					) : null}
				</div>
			) : null}
		</>
	);
};

/* ---------------- sınav: öğüt anına geri dönüş ---------------- */
const Sinav6: React.FC<{t: number}> = ({t}) => {
	const {hatirla, soru, sil, cevap: ans} = score.sinav;
	const ac = ip(t, [ans - 0.1, ans + 0.45], [0, 1]);
	const f = Math.round(t < ans - 0.35 ? 8 + t * 12 : 8 + (ans - 0.35) * 12 + (t - ans + 0.35) * 30);
	const kart = ip(t, [0.8, 1.3], [0, 1], Easing.out(Easing.cubic));
	const yazO = ip(t, [ans - 0.25, ans], [1, 0]);
	const cz = ip(t, [sil + 0.05, ans - 0.05], [0, 1], (x) => x);
	const czO = Math.min(ip(t, [sil - 0.2, sil + 0.05], [0, 1]), ip(t, [ans - 0.15, ans], [1, 0]));
	return (
		<>
			<div style={{...TAM, transform: `scale(${1.1 - 0.012 * t})`, filter: ac < 1 ? `blur(${18 * (1 - ac)}px)` : undefined}}>
				<Klip ad="ogut" f={f} />
			</div>
			<Cover color="#0B1A16" o={0.62 * (1 - ac)} />
			<div style={{opacity: yazO}}>
				<div style={{position: 'absolute', left: 40, right: 40, top: 360}}>
					<Kinetic t={t} text="*Hatırla…*" t0={0.2} k={hatirla} size={100} />
				</div>
				<div style={{position: 'absolute', left: 70, right: 70, top: 650, padding: '50px 20px', borderRadius: 40, background: 'rgba(250,244,228,0.10)', border: '3px solid rgba(255,210,122,0.55)', textAlign: 'center', opacity: kart, transform: `scale(${0.92 + 0.08 * kart})`}}>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.36, color: C.cream}}>
						Girişteki duvara elini koy…
						<br />
						ve <span style={{display: 'inline-block', width: 440, height: 8, borderRadius: 4, background: C.glow, verticalAlign: 'middle', boxShadow: '0 0 16px rgba(255,200,100,0.7)', opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 3))}} />
					</div>
				</div>
				<div style={{position: 'absolute', left: 40, right: 40, top: 1090}}>
					<Kinetic t={t} text="Öğüdün *asıl kısmı* neydi?" t0={2} k={soru} size={68} />
				</div>
				<div style={{position: 'absolute', left: 290, top: 1300, width: 500, height: 12, borderRadius: 6, background: '#FFFFFF22', opacity: czO}}>
					<div style={{width: 500 * (1 - cz), height: 12, borderRadius: 6, background: C.glow, boxShadow: '0 0 16px rgba(255,200,100,0.6)'}} />
				</div>
			</div>
			{t > ans ? (
				<>
					<Perde o={ac} />
					<div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', opacity: ac, transform: `translateY(${(1 - ac) * 30}px)`, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 138, color: C.glow, textShadow: glowGold}}>Hiç kaldırma.</div>
				</>
			) : null}
		</>
	);
};

/* ---------------- fısıldaşanlar ve kapanış ---------------- */
const BAS = [[430, 742], [714, 771], [470, 811], [591, 815]]; // hâki, mor, lacivert, yeşil: sol, sağ, sol, sağ
const fisS = (t: number) => 1.02 + 0.022 * t;
const Fisilti6: React.FC<{t: number}> = ({t}) => (
	<>
		<Kare ad="fisilti" s={fisS(t)} o="50% 45%" />
		{BAS.map((q, i) => {
			const a = 0.2 + i * 0.42;
			const p = Math.min(ip(t, [a, a + 0.25], [0, 1], Easing.out(Easing.back(1.6))), ip(t, [a + 0.64, a + 0.82], [1, 0]));
			if (p <= 0) return null;
			return (
				<div key={i} style={{position: 'absolute', left: q[0] + (i % 2 ? 90 : -90), top: q[1] - 34, transform: `translate(-50%,-100%) scale(${1.5 * p})`, transformOrigin: '50% 100%', background: 'rgba(226,234,250,0.93)', color: '#26344F', fontFamily: FONT, fontWeight: 900, fontSize: 58, lineHeight: '34px', padding: '8px 24px 24px', borderRadius: 26, letterSpacing: 3}}>
					…
				</div>
			);
		})}
		<Cover color="#0A1020" o={ip(t, [0, 0.35], [1, 0])} />
	</>
);
const Son6: React.FC<{t: number}> = ({t}) => {
	const T = 'Devam edecek…';
	const [a, b] = score.end.devam;
	const n = Math.round(ip(t, [a, b + 0.4], [0, T.length], (x) => x));
	const l = ip(t, [0.85, 1.45], [0, 1], Easing.out(Easing.cubic));
	return (
		<>
			<div style={{...TAM, filter: `blur(${ip(t, [0, 0.7], [0, 14])}px)`}}>
				<Kare ad="fisilti" s={fisS(2 + t)} o="50% 45%" />
			</div>
			<Cover color="#0A1020" o={ip(t, [0, 0.7], [0, 0.45])} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 80, color: C.cream, textShadow: '0 3px 16px rgba(0,0,0,0.6)'}}>
				{T.slice(0, n)}
				<span style={{opacity: 0}}>{T.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 750, display: 'flex', justifyContent: 'center', opacity: l}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `translateY(${(1 - l) * 40}px)`, borderRadius: 64, boxShadow: '0 24px 50px rgba(60,40,10,0.28)'}} />
			</div>
		</>
	);
};

export const Film6: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	const ic = (k: string) => (f >= fr(S[k][0]) && f < fr(S[k][1]) ? Math.max(0, t - S[k][0]) : null);
	const [q, k, a, w, e] = ['sinav', 'kopru', 'ayet', 'fisilti', 'end'].map(ic);
	const sin = Math.min(ip(t, [S.sinav[0] - 0.33, S.sinav[0]], [0, 1]), ip(t, [S.sinav[1], S.sinav[1] + 0.33], [1, 0]));
	const gun = q === null && a === null && w === null && e === null;
	return (
		<AbsoluteFill style={{background: C.cream}}>
			<Cekimler f={f} />
			{k !== null ? <Kopru6 t={k} /> : null}
			{sin > 0 ? (
				<AbsoluteFill style={{opacity: sin}}>
					<Sinav6 t={Math.max(0, t - S.sinav[0])} />
				</AbsoluteFill>
			) : null}
			{gun ? <Polen t={t} o={k !== null ? 0.25 : 0.55} /> : null}
			{gun ? <Perde o={0.95} /> : null}
			{t >= OG && t < OY ? <Balonlar t={t} /> : null}
			{t >= OY && t < DAL ? <Telefon t={t} /> : null}
			<Yazilar t={t} />
			{k !== null ? <Cover color="#EFE4CB" o={ip(k, [3.55, 3.95], [0, 1])} /> : null}
			{a !== null ? <Ayet5 t={a} /> : null}
			{w !== null ? <Fisilti6 t={w} /> : null}
			{e !== null ? <Son6 t={e} /> : null}
		</AbsoluteFill>
	);
};
