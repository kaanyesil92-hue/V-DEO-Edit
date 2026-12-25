import React from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig, Img} from 'remotion';
import {C, FONT, H, Kinetic, SERIF, W, ip, kf} from '../lib';
import {Anne, Cizgi, Hekim, Kamera, Kok, Kat, L, R, SC, Sokak, Toz, lin1, nabizYol, oq, pad} from './parca';
import S from './score.json';

const orta = (a: number[], f: number) => a[0] + (a[1] - a[0]) * f;
const dik = (b: number): React.CSSProperties => (b > 0.4 ? {filter: 'url(#dikey)'} : {});

/** kamera kütüğün köşesine kayar: tam daire ekranın ortasında durmaz, göze benzemez (iki sahnede ortak) */
const kose = (T: number) => {
	const e = SC.kanca[1];
	const zu = ip(T, [e - 2.0, e + 0.1], [0, 1]);
	const Z = 1 + 0.78 * zu + 0.06 * ip(T, [e, SC.halka[1]], [0, 1], lin1);
	const MX = 540 - 240 * zu, MY = 760 + 225 * zu;
	return {Z, MX, MY, s: {transformOrigin: '0 0', transform: `translate(${MX}px, ${MY}px) scale(${Z}) translate(-540px, -760px)`} as React.CSSProperties};
};

/* ================= 1. ağaç ================= */
const [, k1] = L.kanca;
const Kanca: React.FC<{T: number}> = ({T}) => {
	const e = SC.kanca[1];
	// yapraklar tam "Ama içine yazdı" derken savrulur (kare 0,30–0,55)
	const u = kf(T, [[0, 0], [k1[0] - 0.12, 0.3], [k1[1] + 0.25, 0.55], [e + 0.15, 1]], lin1);
	return <Kat s={kose(T).s}><Kamera u={u} /></Kat>;
};

/* ================= 2. halkalar: yıllar dilim dilim sayılır ================= */
const CX = 540, CY = 760, KU = 1080 / 2.75;
const wob = (t: number) => 0.03 * Math.sin(2 * t + 0.6) + 0.018 * Math.sin(3 * t + 2) + 0.01 * Math.sin(5 * t + 1) + 0.006 * Math.sin(9 * t);
const yilYol = (E: number) => {
	let d = '';
	for (let i = 0; i <= 180; i++) {
		const t = (i / 180) * Math.PI * 2 - Math.PI;
		let r = 0.92 * E;
		for (let k = 0; k < 3; k++) r = 0.92 * (1 + wob(t) * Math.min(1, r * 1.2)) * E;
		d += `${i ? 'L' : 'M'}${(CX + r * KU * Math.cos(t)).toFixed(1)} ${(CY + r * KU * Math.sin(t)).toFixed(1)}`;
	}
	return d + 'Z';
};
const YIL = S.yil as number[];
const yilE = (k: number) => {
	const i = Math.min(23, Math.max(0, Math.floor(k)));
	return YIL[i] + (YIL[i + 1] - YIL[i]) * Math.min(1, k - i);
};
// dilim sağ üste açılır; kadraj kütüğün köşesine yaklaşır: tam daire ortada durmaz (göze benzemesin)
const yon = (a: number, r: number) => [CX + r * Math.cos((a * Math.PI) / 180), CY + r * Math.sin((a * Math.PI) / 180)];
const DILIM = `M${CX},${CY} L${yon(-104, 900).join()} L${yon(-55, 1100).join()} L${yon(-8, 900).join()} Z`;
const Halkalar: React.FC<{T: number}> = ({T}) => {
	const k = kf(T, S.say as [number, number][], lin1);
	const [b, e] = SC.halka;
	const ac = ip(T, [b, b + 0.45], [0, 1]);
	const son = ip(T, [e - 0.35, e], [0, 1]);
	const [e0, e1] = S.etiket; // kurak ve bereketli söylenmez, yalnız etiketi görünür
	const kurak = ip(T, [e0, e0 + 0.35], [0, 1]);
	const bol = ip(T, [e1, e1 + 0.35], [0, 1]);
	const E = yilE(k);
	const tam = Math.floor(k + 1e-6);
	const vur = Math.exp(-((k - tam) * 5));
	const {Z, MX, MY, s: ks} = kose(T);
	const ek = (a: number, En: number) => {
		const [x, y] = yon(a, 0.92 * En * KU);
		return [MX + (x - CX) * Z, MY + (y - CY) * Z];
	};
	const [p1, p2] = [ek(-92, (YIL[10] + YIL[13]) / 2), ek(-38, (YIL[14] + YIL[17]) / 2)];
	const isaret = (o: number, x1: number, y1: number, x2: number, y2: number, yazi: string, renk: string) =>
		o > 0 ? (
			<>
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<line x1={x1} y1={y1} x2={x1 + (x2 - x1) * o} y2={y1 + (y2 + 16 - y1) * o} stroke={renk} strokeWidth={5} style={{filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.8))'}} />
				</svg>
				<div style={{position: 'absolute', left: x2 - 250, width: 500, top: y2 - 74, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 52, color: renk, opacity: o}}><span style={{display: 'inline-block', padding: '4px 26px 12px', borderRadius: 22, background: 'rgba(26,15,7,0.82)', boxShadow: '0 6px 18px rgba(0,0,0,0.45)'}}>{yazi}</span></div>
			</>
		) : null;
	return (
		<>
			<Kat s={ks}>
				<R src="kson.jpg" s={{filter: 'brightness(1.2) contrast(1.03)'}} />
				<R src="kamb.jpg" o={ac * (1 - son)} s={{filter: 'brightness(1.3) saturate(0.85)'}} />
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: ac}}>
					<defs>
						<clipPath id="yil"><path d={yilYol(Math.max(0.004, E))} /></clipPath>
						<mask id="dilim" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><path d={DILIM} fill="#fff" style={{filter: 'blur(5px)'}} /></mask>
					</defs>
					<g mask="url(#dilim)" opacity={ip(k, [2.5, 5.5], [0, 1], lin1)}>
						<image href={staticFile('v4/kson.jpg')} width={W} height={H} clipPath="url(#yil)" style={{filter: 'brightness(1.32) contrast(1.03)'}} opacity={1 - son} />
						{kurak > 0 ? <path d={yilYol((YIL[10] + YIL[13]) / 2)} fill="none" stroke="#D2541E" strokeWidth={(YIL[13] - YIL[10]) * 0.92 * KU} opacity={0.5 * kurak * (1 - son)} style={{mixBlendMode: 'multiply'}} /> : null}
						{bol > 0 ? <path d={yilYol((YIL[14] + yilE(Math.min(17, k))) / 2)} fill="none" stroke="#7FA83A" strokeWidth={Math.max(0, yilE(Math.min(17, k)) - YIL[14]) * 0.92 * KU} opacity={0.44 * bol * (1 - son)} style={{mixBlendMode: 'multiply'}} /> : null}
						{k > 0.02 && k < 23.98 ? (
							<>
								<path d={yilYol(E)} fill="none" stroke="#FFC861" strokeWidth={12} opacity={0.2} style={{filter: 'blur(7px)'}} />
								<path d={yilYol(E)} fill="none" stroke="#FFE3A0" strokeWidth={3.2} opacity={0.95} />
							</>
						) : null}
					</g>
				</svg>
			</Kat>
			<div style={{opacity: 1 - son}}>
				{isaret(kurak, p1[0], p1[1], 262, 470, 'kurak', '#FFB38A')}
				{isaret(bol, p2[0], p2[1], 842, 470, 'bereketli', '#CFE58E')}
			</div>
			{tam > 0 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', opacity: 1 - son, fontFamily: FONT, fontWeight: 900, color: C.cream, textShadow: '0 4px 22px rgba(0,0,0,0.85)'}}>
					<span style={{display: 'inline-block', fontSize: 128, lineHeight: 1, transform: `scale(${1 + 0.08 * vur})`, fontVariantNumeric: 'tabular-nums'}}>{tam}</span>
					<span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 64, color: C.glow, marginLeft: 22}}>yaş</span>
				</div>
			) : null}
		</>
	);
};

/* ================= 3. bulut ================= */
const [b0, b1, b2] = L.bulut;
const BULUT = SC.bulut;
const yagBas = orta(b0, 0.62);
const sokakP = (T: number) => ({
	T,
	cy: kf(T, [[BULUT[0], 0], [b0[0] + 0.35, 40], [b0[1] + 0.05, 800]], Easing.inOut(Easing.cubic)),
	kara: ip(T, [BULUT[0], b0[1]], [0, 1]),
	yag: ip(T, [yagBas, yagBas + 0.9], [0, 1], lin1),
	sem: ip(T, [orta(b1, 0.42), orta(b1, 0.42) + 0.62], [0, 1], lin1),
	gaz: ip(T, [b2[0] - 0.25, b2[0] + 0.45], [0, 1], lin1),
	islak: ip(T, [b2[0] + 0.35, b2[1] + 0.3], [0, 1]),
});
const Bulut: React.FC<{T: number}> = ({T}) => {
	const son = ip(T, [BULUT[1] - 0.55, BULUT[1] + 0.15], [0, 1], Easing.in(Easing.cubic)); // sondaki ışıklı pencereye dalış
	return <Sokak {...sokakP(T)} z={1 + 0.05 * ip(T, [b0[1], BULUT[1]], [0, 1], lin1) + 4.2 * son} ox={540 + 475 * Math.min(1, son * 6)} oy={1290 - 1010 * Math.min(1, son * 6)} />;
};

/* ================= 4. anne ================= */
const [a0, a1, a2] = L.anne;
const ANNE = SC.anne;
const anneP = (T: number) => ({
	T,
	gir: ip(T, [ANNE[0] - 0.1, ANNE[0] + 0.7], [0, 1], oq),
	k: ip(T, [ANNE[0], ANNE[1] + 0.4], [0, 1], lin1),
	balon: T < orta(a0, 0.25) ? 0 : 1 + 0.18 * Math.exp(-(T - orta(a0, 0.25)) * 7) * Math.sin((T - orta(a0, 0.25)) * 18) - Math.exp(-(T - orta(a0, 0.25)) * 16),
	dus: ip(T, [a1[0] + 0.1, a2[0] + 0.35], [0, 1]),
	konus: 0.35 + 0.65 * ip(T, [a0[0] - 0.25, a0[0]], [0, 1]) * ip(T, [a2[1], a2[1] + 0.5], [1, 0.4]),
});

/* ================= 5. hekim ================= */
const HEK = SC.hekim;
const hekimK = (T: number) => ip(T, [HEK[0], HEK[1] + 0.5], [0, 1], lin1);
/** kökteki "ilim" kelimesinin hizasından bir çizgi uzar, göğsün önünde kalp atışına dönüşür */
const DalgaNabiz: React.FC<{T: number}> = ({T}) => {
	const t0 = HEK[0] - 0.55;
	const u = ip(T, [t0, t0 + 0.65], [0, 1]);
	const o = ip(T, [t0, t0 + 0.25], [0, 1]) * ip(T, [HEK[1] - 0.05, HEK[1] + 0.25], [1, 0]);
	const y = ip(T, [t0 + 0.35, t0 + 1.05], [1330, 1165]);
	const x0 = 540 - 600 * u;
	return <Cizgi d={nabizYol(T, x0, 540 + 560 * u, y, ip(T, [HEK[0] + 0.3, HEK[0] + 0.5], [0, 1]))} o={o} />;
};

/* ================= kart: görüntü masaya konur ya da tam ekrandan küçülerek yerine oturur ================= */
type KartP = {T: number; gel: number; sn?: number; yer: number[]; en?: number; boy?: number; ofs: number[]; z: number; don: number; yon?: number[]; tam?: boolean; yan?: number; children: React.ReactNode};
const Kart: React.FC<KartP> = ({T, gel, sn = 1, yer, en = 432, boy = 490, ofs, z, don, yon: gy = [0, 0], tam = false, yan = 0, children}) => {
	if (T < gel || sn <= 0.002) return null;
	const g = ip(T, [gel, gel + 0.6], [0, 1], tam ? Easing.inOut(Easing.cubic) : Easing.out(Easing.quad));
	const [cx, cy] = yer;
	const w = tam ? W + (en - W) * g : en, h = tam ? H + (boy - H) * g : boy;
	const x = tam ? 540 + (cx - 540) * g : cx, y = tam ? 960 + (cy - 960) * g : cy;
	const ic = tam ? 1 + (z - 1) * g : z;
	const ox = tam ? 540 + (ofs[0] - 540) * g : ofs[0], oy = tam ? 960 + (ofs[1] - 960) * g : ofs[1];
	const d = don * (tam ? g : 1) + (tam ? 0 : (1 - g) * Math.sign(don) * 11);
	return (
		<div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 34 * (tam ? g : 1), overflow: 'hidden', opacity: (tam ? 1 : ip(T, [gel, gel + 0.16], [0, 1])) * sn, transform: `translate(${gy[0] * (1 - g)}px, ${gy[1] * (1 - g)}px) rotate(${d}deg) scale(${(tam ? 1 : 1 + 0.3 * (1 - g)) * (1 - 0.06 * (1 - sn))})`, boxShadow: `0 ${16 + 60 * (1 - g)}px ${36 + 50 * (1 - g)}px rgba(0,0,0,0.7), 0 0 0 ${tam ? 4 * g : 4}px rgba(255,205,115,${0.4 + 0.55 * yan}), 0 0 ${50 * yan}px rgba(255,180,80,${0.55 * yan})`}}>
			<div style={{position: 'absolute', left: w / 2 - ox, top: h / 2 - oy, width: W, height: H, transformOrigin: `${ox}px ${oy}px`, transform: `scale(${ic})`, filter: `brightness(${1 + 0.15 * yan})`}}>{children}</div>
		</div>
	);
};
const AgacK = <Kamera u={0.5} />;
const SokakK: React.FC<{T: number}> = ({T}) => <Sokak {...sokakP(BULUT[1] - 0.6)} T={T} cy={800} />;

/* ================= 5. kök: üç alâmet yan yana, kamera kütüğün altına iner, tek kök üç kola ayrılır ================= */
const KOKS = SC.kok;
const [g0, g1] = L.kok;
const KL = S.kelime as number[];
const KokS: React.FC<{T: number}> = ({T}) => {
	const in0 = g0[1] + 0.5, in1 = g1[0] + 0.1;
	const cy = 90 + 550 * ip(T, [in0, in1], [0, 1], Easing.inOut(Easing.cubic));
	const yan = Math.exp(-(((T - (g0[0] + (g0[1] - g0[0]) * 0.75)) / 0.45) ** 2));
	const z = 1.03 + 0.05 * ip(T, [KOKS[0], KOKS[1] + 0.3], [0, 1], lin1);
	const ust = {transform: `translateY(${-(cy - 90) * 1.7}px)`};
	return (
		<Kat>
			<Kok ka={ip(T, [in0 + 0.1, in1], [0, 1])} cy={cy} z={z} govde={ip(T, [in0 + 0.25, g1[0] + 0.15], [0, 1], lin1)} kol={KL.map((k) => ip(T, [k - 0.2, k + 0.42], [0, 1], Easing.inOut(Easing.quad)))} kel={KL.map((k) => ip(T, [k + 0.05, k + 0.4], [0, 1], oq))} />
			<Kat s={ust}>
				<Kart T={T} gel={KOKS[0] + 0.12} yer={[196, 500]} en={308} boy={400} ofs={[770, 800]} z={0.6} don={-2.4} yon={[-520, -40]} yan={yan}>{AgacK}</Kart>
				<Kart T={T} gel={KOKS[0] + 0.28} yer={[540, 470]} en={308} boy={400} ofs={[540, 760]} z={0.34} don={1.4} yon={[0, -560]} yan={yan}><SokakK T={T} /></Kart>
				<Kart T={T} tam gel={KOKS[0]} yer={[884, 500]} en={308} boy={400} ofs={[535, 545]} z={0.4} don={2.2} yan={yan}><Anne {...anneP(ANNE[1] - 0.05)} T={T} /></Kart>
			</Kat>
		</Kat>
	);
};

/* ================= 7. insanın sınırı: dört görüntü tek tek söner ================= */
const SIN = SC.sinir;
const [s0] = L.sinir;
const SON = [orta(s0, 0.5), s0[1] + 0.02, orta(s0, 0.76), s0[1] + 0.34]; // ağaç, ses, bulut, en son kalp
const Dort: React.FC<{T: number}> = ({T}) => {
	const sn = (i: number) => ip(T, [SON[i], SON[i] + 0.32], [1, 0]);
	return (
		<Kat s={{background: '#070504'}}>
			<R src="ahsap.jpg" o={ip(T, [SIN[0], SIN[0] + 0.4], [0, 1]) * ip(T, [s0[1], SON[3] + 0.3], [1, 0])} s={{filter: 'brightness(0.26) saturate(1.1)', transform: `scale(${ip(T, [SIN[0], SIN[1]], [1.12, 1.04], lin1)})`}} />
			<Kat s={{background: 'radial-gradient(ellipse at 50% 34%, transparent 30%, rgba(4,3,2,0.85) 100%)'}} />
			<Kart T={T} tam gel={SIN[0]} sn={sn(3)} yer={[794, 868]} ofs={[600, 770]} z={0.52} don={-1.5}><Hekim T={T} k={hekimK(T)} /></Kart>
			<Kart T={T} gel={SIN[0] + 0.12} sn={sn(0)} yer={[286, 330]} ofs={[770, 800]} z={0.74} don={-2.2} yon={[-620, -60]}>{AgacK}</Kart>
			<Kart T={T} gel={SIN[0] + 0.22} sn={sn(2)} yer={[794, 330]} ofs={[540, 760]} z={0.44} don={1.6} yon={[620, -60]}><SokakK T={T} /></Kart>
			<Kart T={T} gel={SIN[0] + 0.32} sn={sn(1)} yer={[286, 868]} ofs={[535, 545]} z={0.5} don={1.8} yon={[-620, -60]}><Anne {...anneP(ANNE[1] - 0.2)} T={T} /></Kart>
		</Kat>
	);
};

/* ================= 8. asıl cümle: boş toprak ================= */
const [c0, , c2] = L.asil;
const ASIL = SC.asil;
const FT = orta(c2, 0.45); // filiz "yaratandır" denirken çıkar
const Asil: React.FC<{T: number}> = ({T}) => {
	const f = kf(T, [[FT, 0], [FT + 0.45, 9], [Math.min(FT + 2.35, ASIL[1] + 0.1), 44]], Easing.out(Easing.sin));
	const i = Math.min(43, Math.floor(f));
	const y = (n: number, o: number) => (n > 0 ? <R src={`toprak/f${pad(n)}.jpg`} x={280} y={340} w={600} h={720} o={o} s={{WebkitMaskImage: 'radial-gradient(closest-side, #000 86%, transparent)', maskImage: 'radial-gradient(closest-side, #000 86%, transparent)'}} /> : null);
	return (
		<Kat s={{background: '#000', overflow: 'hidden'}}>
			<Kat s={{opacity: ip(T, [ASIL[0] - 0.05, ASIL[0] + 0.85], [0, 1]), transformOrigin: '560px 800px', transform: `scale(${ip(T, [ASIL[0], SC.meal[0] + 0.4], [1.0, 1.13], lin1)})`}}>
				<R src="toprak/f00.jpg" />
				{y(i, 1)}
				{y(i + 1, f - i)}
			</Kat>
		</Kat>
	);
};

/* ================= 9. meal ================= */
const MEAL: {s: string; k: number; a: number; n: number}[] = [
	{s: 'Peygamber, onlara dedi ki:', k: 0, a: 0, n: 4},
	{s: '“Rabbim yerdeki ve gökteki', k: 1, a: 0, n: 7},
	{s: '*her sözü* bilir. O, hakkıyla', k: 1, a: 4, n: 7},
	{s: '*işitendir,* hakkıyla *bilendir.”*', k: 2, a: 2, n: 5},
];
const YAPRAK = 'M0 -30 C16 -22 24 -4 20 14 C14 26 4 32 0 40 C-4 32 -14 26 -20 14 C-24 -4 -16 -22 0 -30Z';
const ML = L.meal;
const Meal: React.FC<{T: number}> = ({T}) => {
	const [b, e] = SC.meal;
	const g = ip(T, [b + 0.05, b + 0.45], [0, 1]);
	return (
		<Kat s={{background: '#F3EAD5'}}>
			<R src="ahsap.jpg" s={{filter: 'saturate(0.55) brightness(1.18)', transform: `scale(${ip(T, [b, e + 0.4], [1, 1.05], lin1)})`}} />
			<Kat s={{background: 'linear-gradient(rgba(250,244,228,0.72), rgba(250,244,228,0.64))'}} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.16, filter: 'blur(13px)'}}>
				{Array.from({length: 22}, (_, k) => {
					const sag = k % 2 ? 1 : -1;
					const u = k / 22;
					return <path key={k} d={YAPRAK} fill="#3A2A12" transform={`translate(${1120 - 620 * u + 10 * Math.sin(T * 0.8 + k)} ${-10 + 330 * u + 70 * sag * (0.4 + 0.6 * Math.sin(k * 2.1))}) rotate(${100 + 55 * sag + 9 * Math.sin(T * 0.9 + k * 0.7)}) scale(${2.5 - u * 0.7})`} />;
				})}
				<path d={`M1160 -30 Q 860 ${150 + 6 * Math.sin(T * 0.8)} 470 330`} stroke="#3A2A12" strokeWidth={16} fill="none" />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: ip(T, [e - 0.12, e + 0.1], [1, 0])}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: C.gold, opacity: g}}>ENBİYÂ SÛRESİ · 4. ÂYET</div>
				<div style={{width: 170 * g, height: 4, background: C.gold2, margin: '24px auto 52px'}} />
				{MEAL.map((l, li) => {
					let em = false;
					// ses parçaları: 0 giriş · 1 "Rabbim … bilir." (6 kelime) · 2 "O, hakkıyla … bilendir." (5 kelime)
					return (
						<div key={li} style={{fontFamily: FONT, fontWeight: 800, fontSize: 59, lineHeight: 1.54, color: C.green, whiteSpace: 'nowrap'}}>
							{l.s.split(' ').map((raw, wi) => {
								let w = raw;
								if (w.startsWith('*')) { em = true; w = w.slice(1); }
								const biter = w.includes('*');
								w = w.replace('*', '');
								const vv = em;
								if (biter) em = false;
								let z: number[] = ML[l.k], sira = l.a + wi, n = l.n;
								if (li === 2 && wi >= 3) { z = ML[2]; sira = wi - 3; n = 5; }
								const t0 = z[0] + ((z[1] - z[0]) * sira) / n - 0.1;
								const p = ip(T, [t0, t0 + 0.35], [0, 1], oq);
								return <span key={wi} style={{display: 'inline-block', margin: '0 0.14em', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, fontFamily: vv ? SERIF : undefined, fontStyle: vv ? 'italic' : undefined, fontWeight: vv ? 700 : undefined, fontSize: vv ? 69 : undefined, color: vv ? C.gold : undefined}}>{w}</span>;
							})}
						</div>
					);
				})}
				<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.sub, marginTop: 40, opacity: ip(T, [ML[2][1], ML[2][1] + 0.4], [0, 1])}}>(Enbiyâ, 4)</div>
			</div>
		</Kat>
	);
};

/* ================= 10-11. kapanış ve logo ================= */
const SONB = SC.son, LOGO = SC.logo;
// yapraklar geri döner ve yazılanı örter: örtülü olanı da bilir (karelerin tersi; son kare ilk kareye bağlanır)
const [n0, n1] = L.son;
const Kapanis: React.FC<{T: number}> = ({T}) => <Kamera u={kf(T, [[SONB[0], 0.66], [n0[0] + 0.3, 0.57], [n0[1] + 0.25, 0.32], [n1[1] + 0.2, 0.12], [LOGO[0] + 0.45, 0.04]], lin1)} />;
const LogoS: React.FC<{T: number}> = ({T}) => {
	const [b, e] = LOGO;
	const l = ip(T, [b + 0.45, b + 0.95], [0, 1], oq);
	return (
		<Kat s={{background: `radial-gradient(ellipse at 50% 42%, #FFFCF2 0%, ${C.cream} 45%, ${C.cream2} 100%)`}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green, opacity: ip(T, [b + 0.2, b + 0.55], [0, 1])}}>Devam edecek…</div>
			<div style={{position: 'absolute', left: 234, top: 729, width: 612, height: 612, borderRadius: 74, overflow: 'hidden', opacity: l, transform: `translateY(${30 * (1 - l)}px) scale(${0.97 + 0.03 * l + 0.01 * (T - b)})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}>
				<Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} />
			</div>
			{T > e - 0.4 ? <Kat s={{opacity: ip(T, [e - 0.38, e - 0.03], [0, 1])}}><Kamera u={0} /></Kat> : null}
		</Kat>
	);
};

/* ================= yazılar ================= */
const Yazilar: React.FC<{T: number}> = ({T}) => (
	<>
		<div style={{position: 'absolute', left: 0, right: 0, top: 1080, height: 840, opacity: ip(T, [c0[0] - 0.4, c0[0] + 0.05], [0, 1]) * ip(T, [ASIL[1] - 0.1, ASIL[1] + 0.2], [1, 0]), background: 'linear-gradient(transparent, rgba(6,8,12,0.58) 24%, rgba(6,8,12,0.66) 48%, rgba(6,8,12,0.42))'}} />
		{(S.yazi as {ad: string; t1: number; satir: {s: string; t0: number; step: number}[]}[]).map((y) => {
			const t1 = y.t1;
			const ilk = y.ad === 'kanca';
			const a = y.satir[0].t0;
			if (T < a - 0.35 || T > t1 + 0.3) return null;
			const o = ip(T, [t1, t1 + 0.25], [1, 0]);
			const g = (ilk ? 1 : ip(T, [a - 0.3, a + 0.15], [0, 1])) * o;
			const n = y.satir.length;
			const kart = y.ad === 'sinir';
			const cok = y.ad === 'asil' || y.ad === 'kok'; // çok sayfalı sahne: zemin gölgesi sayfa arasında sönmez
			return (
				<React.Fragment key={y.ad + a}>
					<div style={{position: 'absolute', left: 0, right: 0, top: 1080, height: 840, opacity: kart || cok ? 0 : g, background: 'linear-gradient(transparent, rgba(6,8,12,0.58) 24%, rgba(6,8,12,0.66) 48%, rgba(6,8,12,0.42))'}} />
					<div style={{position: 'absolute', left: 0, right: 0, top: (kart ? 1200 : 0) + (kart ? 0 : [0, 1352, 1300, 1262, 1228][n]), opacity: o}}>
						{y.satir.map((l, j) => {
							return <Kinetic key={j} t={ilk && j === 0 ? T + 1.2 : T} text={l.s} t0={l.t0} step={l.step} size={57} style={{lineHeight: 1.44, whiteSpace: 'nowrap'}} />;
						})}
					</div>
				</React.Fragment>
			);
		})}
	</>
);

/* ================= kurgu ================= */
const Film: React.FC<{T: number}> = ({T}) => {
	const gecis = (t0: number, s = 0.4) => ip(T, [t0, t0 + s], [0, 1]);
	// halka → bulut: kamera kütükten göğe kalkar (dikey savurma)
	const wb = BULUT[0], wp = ip(T, [wb - 0.26, wb + 0.34], [0, 1], Easing.inOut(Easing.cubic));
	const hiz = Math.exp(-(((T - wb - 0.04) / 0.15) ** 2));
	return (
		<>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id="dikey" x="0" y="-10%" width="100%" height="120%"><feGaussianBlur stdDeviation={`0 ${(70 * hiz).toFixed(1)}`} /></filter>
			</svg>
			{T < SC.halka[0] + 0.1 ? <Kanca T={T} /> : null}
			{T >= SC.halka[0] - 0.05 && wp < 1 ? <Kat s={{opacity: gecis(SC.halka[0] - 0.05, 0.15), transform: `translateY(${H * wp}px)`, ...dik(hiz * 5)}}><Halkalar T={T} /></Kat> : null}
			{wp > 0 && T < ANNE[0] + 0.2 ? <Kat s={{transform: `translateY(${-H * (1 - wp)}px)`, ...dik(wp < 1 ? hiz * 5 : 0)}}><Bulut T={T} /></Kat> : null}
			{T > ANNE[0] - 0.12 && T < KOKS[0] ? <Kat s={{opacity: gecis(ANNE[0] - 0.12, 0.3)}}><Anne {...anneP(T)} /></Kat> : null}
			{T >= KOKS[0] && T < HEK[0] + 0.35 ? <KokS T={T} /> : null}
			{T > HEK[0] - 0.2 && T < SIN[0] ? <Kat s={{opacity: gecis(HEK[0] - 0.2, 0.5)}}><Hekim T={T} k={hekimK(T)} /></Kat> : null}
			{T >= SIN[0] && T < ASIL[0] ? <Dort T={T} /> : null}
			{T > HEK[0] - 0.6 && T < HEK[1] + 0.3 ? <DalgaNabiz T={T} /> : null}
			{T >= ASIL[0] && T < SC.meal[0] + 0.5 ? <Asil T={T} /> : null}
			{T > SC.meal[0] - 0.1 && T < SONB[0] + 0.5 ? <Kat s={{opacity: gecis(SC.meal[0] - 0.1, 0.45)}}><Meal T={T} /></Kat> : null}
			{T > SONB[0] + 0.02 && T < LOGO[0] + 0.45 ? <Kat s={{opacity: gecis(SONB[0] + 0.02, 0.38)}}><Kapanis T={T} /></Kat> : null}
			{T < SC.halka[1] - 0.2 || (T > SONB[0] && T < LOGO[0]) || (T > KOKS[0] + 0.6 && T < g0[1] + 0.6) ? <Toz T={T} o={0.8} /> : null}
			{T > LOGO[0] - 0.05 ? <Kat s={{opacity: gecis(LOGO[0] - 0.05, 0.4)}}><LogoS T={T} /></Kat> : null}
		</>
	);
};
const Grain: React.FC = () => {
	const f = useCurrentFrame();
	return <Kat s={{opacity: 0.06, mixBlendMode: 'overlay', backgroundImage: `url(${staticFile('v4/grain.png')})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 211) % 512}px`}} />;
};
export const Alamet: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const [h] = React.useState(() => delayRender('yazı tipleri'));
	React.useEffect(() => {
		Promise.all(['800 40px Montserrat', '900 40px Montserrat', '700 40px Montserrat', 'italic 700 40px "Playfair Display"'].map((x) => document.fonts.load(x, 'Aığşİç'))).then(() => continueRender(h));
	}, [h]);
	const T = f / fps;
	return (
		<AbsoluteFill style={{background: '#0E0A07', overflow: 'hidden'}}>
			<Film T={T} />
			<Yazilar T={T} />
			<Grain />
		</AbsoluteFill>
	);
};
