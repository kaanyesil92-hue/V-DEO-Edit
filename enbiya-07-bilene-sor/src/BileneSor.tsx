import React from 'react';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/montserrat/latin-ext-900.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import '@fontsource/playfair-display/latin-ext-700-italic.css';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, H, SERIF, W, glowGold, ip, kf, shadowTxt} from './lib';
import S from './score.json';
import YER from './yer.json';

const SC = S.scenes as unknown as Record<string, [number, number]>;
const L = S.L as unknown as Record<string, [number, number][]>;
const K = S.K as Record<string, number[]>;
const oq = Easing.out(Easing.cubic);
const lin1 = (n: number) => n;
const fr = (t: number) => Math.round(t * 30);
const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp = (a: number, b: number, x: number) => Math.min(b, Math.max(a, x));
const p3 = (n: number) => String(n).padStart(3, '0');
const TAM: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: W, height: H};

const Kat: React.FC<{s?: React.CSSProperties; children?: React.ReactNode}> = ({s, children}) => <div style={{position: 'absolute', inset: 0, ...s}}>{children}</div>;
const Kare: React.FC<{set: string; k: number; s?: React.CSSProperties}> = ({set, k, s}) => <Img src={staticFile(`film/${set}/k${p3(k)}.jpg`)} style={{...TAM, ...s}} />;

/** uçan arı katmanı: 24 karelik döngü; yatış (don) ve süzülme burada */
const Ari: React.FC<{T: number; set: 'kuru' | 'mor' | 'toz'; x: number; y: number; w: number; don?: number; o?: number; faz?: number; blur?: number}> = ({T, set, x, y, w, don = 0, o = 1, faz = 0, blur = 0}) => (
	<Img
		src={staticFile(`film/ari_${set}/a${String(mod(Math.floor(T * 30 + faz), 24)).padStart(2, '0')}.webp`)}
		style={{position: 'absolute', left: x - w / 2, top: y - (w * 9) / 22, width: w, height: (w * 9) / 11, transform: `rotate(${don}deg)`, opacity: o, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}
	/>
);
const sal = (T: number, a: number, h: number, f = 0) => a * (0.65 * Math.sin(T * h + f) + 0.35 * Math.sin(T * h * 1.73 + f * 2 + 1));

/* ---------- 1. kanca + soru: ezbere bildiği yol, kuruyan tarla ---------- */
const FD = fr(K.kanca[9]) - 4; // "Çünkü" derken yavaşlar
const Kuru: React.FC<{T: number}> = ({T}) => {
	const f = fr(T);
	const dur = f >= FD;
	const [sb, se] = SC.soru;
	const zi = ip(T, [sb, se + 0.4], [1, 1.07], lin1);
	const git = ip(T, [FD / 30 + 0.9, sb + 0.9], [0, 1]);
	const kal = ip(T, [se - 0.55, se + 0.15], [0, 1], Easing.in(Easing.cubic));
	const gir = ip(T, [0, 0.75], [0, 1], oq);
	const fren = Math.exp(-(((T - FD / 30 - 0.35) / 0.32) ** 2));
	const x = 540 + sal(T, 30, 3.1) * (1 - 0.45 * git) + 34 * Math.sin((T - sb) * 1.9) * git;
	const y = kf(T, [[0, 760], [0.75, 590], [FD / 30, 600], [FD / 30 + 0.55, 545], [sb + 0.9, 560]]) + sal(T, 14, 4.3, 1) - 760 * kal;
	const w = (640 + 380 * (1 - gir)) * (1 - 0.53 * git) * (1 + 0.05 * fren);
	return (
		<Kat s={{transform: `scale(${zi})`, transformOrigin: '540px 620px'}}>
			{dur ? <Kare set="kuru_dur" k={Math.min(47, f - FD)} /> : <Kare set="kuru_dongu" k={mod(f - FD, 54)} />}
			<Ari T={T} set="kuru" x={x} y={y} w={w} don={sal(T, 6, 3.1, 1.2) * (1 - 0.3 * git) - 10 * fren + 9 * Math.sin((T - sb) * 1.9 + 1.2) * git} />
			<Yaprak T={T} t0={K.kanca[12] - 0.35} />
		</Kat>
	);
};
/** tek kuru yaprak: süzülerek düşer */
const Yaprak: React.FC<{T: number; t0: number}> = ({T, t0}) => {
	const u = (T - t0) / 3.6;
	if (u < 0 || u > 1) return null;
	const q = u * 3.6;
	const x = 800 + 105 * Math.sin(q * 2.0) - 60 * u, y = -90 + 1560 * u ** 1.12, r = 38 * Math.cos(q * 2.0) + 40 * u, eg = 0.45 + 0.5 * Math.abs(Math.cos(q * 1.5));
	return (
		<svg width={W} height={H} style={TAM}>
			<defs>
				<linearGradient id="yp" x1="0" x2="1"><stop offset="0" stopColor="#5E3A18" /><stop offset="0.5" stopColor="#A9713A" /><stop offset="1" stopColor="#6E4520" /></linearGradient>
			</defs>
			<g transform={`translate(${x} ${y}) rotate(${r}) scale(${2.1 * eg} 2.1)`} style={{filter: 'drop-shadow(0 10px 8px rgba(0,0,0,0.35))'}}>
				<path d="M0 -44 C10 -38 11 -30 19 -25 C17 -14 25 -6 20 6 C22 16 11 22 7 32 C4 38 1 41 0 46 C-3 38 -10 34 -13 25 C-22 18 -17 8 -22 -2 C-19 -12 -21 -20 -13 -27 C-10 -35 -5 -38 0 -44Z" fill="url(#yp)" />
				<path d="M0 -40 L1 60 M0 -20 L12 -14 M0 -4 L14 4 M1 14 L9 21 M0 -12 L-12 -5 M0 6 L-13 13" stroke="#4A2C12" strokeWidth={1.7} fill="none" strokeLinecap="round" />
			</g>
		</svg>
	);
};

/* ---------- 2. kovan: dans ---------- */
const KB = SC.kovan[0];
const FK = fr(KB) - 5; // yanaşma karesi 100 buradan başlar
const SK = Math.round((K.kovan[11] - 0.05) * 30) - FK - 36; // ikinci dans koşusu tam "süresi" derken başlar
const TC = L.bulur[1][0] - 0.22; // kovandan mor tarlaya kesme
const G0 = L.bulur[0][1] - 0.35; // ok yeniden doğar, kamera ona döner
const [dx, dy] = YER.dans, [bx, by] = YER.bas, [ux, uy] = YER.uc, [zx, zy] = YER.biz;
const ACI = (Math.atan2(ux - bx, by - uy) * 180) / Math.PI; // okun dikten sapması
const Kovan: React.FC<{T: number}> = ({T}) => {
	const g = fr(T) - FK;
	const d = g - 36;
	const k = d < 0 ? 100 + clamp(0, 35, g) : d < SK ? mod(Math.floor((d * 168) / SK), 84) : mod(d - SK, 84);
	const yon = K.kovan[9], sure = K.kovan[11], cunku = K.kovan[18], konum = K.kovan[16];
	// kamera: önce gelen arı, sonra dansçı, "gidip görmüş"te polen, en son izleyen arı
	const z = kf(T, [[KB - 0.2, 1.24], [KB + 1.4, 1.04], [cunku - 0.1, 1.07], [cunku + 1.0, 1.2], [SC.bulur[0], 1.2], [TC, 1.27]]);
	const m = ip(T, [cunku - 0.1, cunku + 1.0], [0, 1]), n = ip(T, [SC.bulur[0] - 0.1, SC.bulur[0] + 0.9], [0, 1]);
	const ox = kf(T, [[KB - 0.2, 330], [KB + 1.4, 540]]) * (1 - m) + (dx * (1 - n) + (zx + 100) * n) * m;
	const oy = kf(T, [[KB - 0.2, 900], [KB + 1.4, 700]]) * (1 - m) + (dy * (1 - n) + zy * n) * m;
	const kapat = ip(T, [cunku - 0.15, cunku + 0.25], [1, 0]);
	const yeni = ip(T, [G0 - 0.1, G0 + 0.45], [0, 1], oq);
	const g0 = ip(T, [G0, TC], [0, 1], Easing.in(Easing.cubic)), g1 = Math.min(1, g0 * 1.35); // ok yukarı döner, kamera oka dalar
	const zz = z * Math.exp(Math.log(3.4 / 1.27) * g1);
	const SX = ox + (540 - ox) * g1, SY = oy + (960 - oy) * g1, PX = ox + (715 - ox) * g1, PY = oy + (470 - oy) * g1;
	const kon = Math.exp(-(((T - konum - 0.3) / 0.28) ** 2)); // "konum" derken ok ve sayaç parlar
	const oy1 = T < G0 - 0.1 ? ip(T, [yon - 0.08, yon + 0.42], [0, 1], oq) : yeni * (1 + 0.75 * g0), os = ip(T, [sure - 0.1, sure + 0.2], [0, 1]) * kapat;
	const l = Math.hypot(ux - bx, uy - by), ex = (ux - bx) / l, ey = (uy - by) / l, nx = -ey, ny = ex;
	const a = [bx + ex * 24, by + ey * 24], tip = [a[0] + ex * (l - 24) * oy1, a[1] + ey * (l - 24) * oy1], b = [tip[0] - ex * 46, tip[1] - ey * 46];
	const q = (p: number[], s: number) => `${p[0] + nx * s},${p[1] + ny * s}`;
	const dolu = clamp(0, 1, (d - SK + 1) / 48); // 48 kare = 1,6 sn'lik dans koşusu
	const km = Math.max(0, (dolu * 1.6 - 0.17) / 1.38); // Schürch ve ark. 2019: süre = 0,17 + 1,38 × km
	const metre = dolu >= 1 ? '≈ 1 km' : `${Math.round((km * 1000) / 50) * 50} m`;
	return (
		<Kat s={{transform: `translate(${SX}px, ${SY}px) rotate(${-ACI * g0}deg) scale(${zz}) translate(${-PX}px, ${-PY}px)`, transformOrigin: '0 0', filter: g0 > 0.3 ? `blur(${1.4 * (g0 - 0.3)}px)` : undefined}}>
			<Kare set="kovan" k={k} />
			<svg width={W} height={H} style={{...TAM, opacity: Math.max(kapat * ip(T, [yon - 0.08, yon], [0, 1]), yeni), filter: `brightness(${1 + 0.25 * kon})` + ' drop-shadow(0 0 14px rgba(255,190,80,0.8)) drop-shadow(0 4px 8px rgba(0,0,0,0.6))'}}>
				{oy1 > 0.12 ? <polygon points={`${q(a, 5)} ${q(b, 11)} ${q(b, 34)} ${tip[0]},${tip[1]} ${q(b, -34)} ${q(b, -11)} ${q(a, -5)}`} fill="#FFE3A3" /> : null}
			</svg>
			<div style={{...ETIKET, left: ux - 196, top: uy - 62, opacity: kapat * ip(T, [yon + 0.1, yon + 0.4], [0, 1])}}>yön</div>
			<div style={{...ETIKET, left: dx + 216, top: dy + 96, opacity: os}}>uzaklık</div>
			<div style={{position: 'absolute', left: dx + 218, top: dy + 200, width: 205, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.cream, textShadow: '0 3px 14px rgba(0,0,0,0.85)', opacity: os, transform: `scale(${1 + 0.16 * kon + 0.1 * Math.exp(-(((d - SK - 49) / 4) ** 2))})`}}>{metre}</div>
			<div style={{position: 'absolute', left: dx + 178, top: dy + 266, width: 285, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.cream2, textShadow: '0 2px 10px rgba(0,0,0,0.9)', opacity: os * ip(T, [sure + 1.5, sure + 1.8], [0, 1])}}>1,6 saniyelik dans</div>
			<div style={{position: 'absolute', left: dx + 218, top: dy + 176, width: 205, height: 20, borderRadius: 10, background: 'rgba(20,8,0,0.8)', outline: '3px solid rgba(255,227,163,0.55)', opacity: os}}>
				<div style={{width: `${100 * dolu}%`, height: 20, borderRadius: 10, background: '#FFE3A3', boxShadow: '0 0 16px rgba(255,190,80,0.8)'}} />
			</div>
			<Polen T={T} x={dx} y={dy} o={ip(T, [cunku, cunku + 0.5], [0, 1]) * ip(T, [SC.bulur[0], SC.bulur[0] + 0.6], [1, 0])} />
		</Kat>
	);
};
const ETIKET: React.CSSProperties = {position: 'absolute', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 56, color: C.glow, textShadow: glowGold};
/** dansçının üstünden kalkan çiçek tozu */
const Polen: React.FC<{T: number; x: number; y: number; o: number}> = ({T, x, y, o}) =>
	o < 0.01 ? null : (
		<svg width={W} height={H} style={{...TAM, opacity: o}}>
			{Array.from({length: 46}, (_, i) => {
				const u = mod(T * (0.28 + (i % 5) * 0.05) + i * 0.377, 1), r = 60 + 170 * u, t = i * 2.399 + 0.6 * Math.sin(T + i);
				return <circle key={i} cx={x + r * Math.cos(t)} cy={y + r * 0.85 * Math.sin(t) - 70 * u} r={2.4 + (i % 4)} fill={i % 3 ? '#FFC94D' : '#FFE7A6'} opacity={Math.sin(Math.PI * u) * 0.95} />;
			})}
		</svg>
	);

/** kovandan kalkan arı: ok dönerken onun üstünde yükselir, kesmede mor tarladaki arıyla aynı yerde */
const Kalkis: React.FC<{T: number}> = ({T}) => {
	const u = ip(T, [TC - 0.55, TC], [0, 1], oq);
	return u <= 0 ? null : <Ari T={T} set="mor" x={250 + 290 * u} y={1650 - 650 * u} w={620 + 180 * u} don={ACI * (1 - u)} o={Math.min(1, u * 5)} blur={3 * u} />;
};
/** ok, tarlada yere yatmış yol gösterici; uzaklık sayacı 1 km'den iner */
const YerOku: React.FC<{T: number}> = ({T}) => {
	const u = (T - TC) / 1.9;
	if (u < 0 || u > 1) return null;
	const o = ip(u, [0.8, 1], [1, 0]), oo = ip(u, [0.5, 0.72], [1, 0]);
	const v = Easing.inOut(Easing.quad)(Math.min(1, u * 1.15)), H0 = 655;
	const yb = H0 + 1180 * (1 - v) + 30, yu = H0 + (420 - 380 * v); // dip ve uç ufka doğru akar
	const gen = (y: number) => (y - H0) * 0.115, ym = yu + (yb - yu) * 0.24;
	const n = (y: number, s: number) => `${540 + s * gen(y)},${y}`;
	const m = Math.round((1000 * (1 - ip(u, [0.05, 0.8], [0, 1]))) / 50) * 50;
	return (
		<>
			<svg width={W} height={H} style={{...TAM, opacity: 0.92 * oo, filter: 'drop-shadow(0 0 16px rgba(255,190,80,0.75))'}}>
				<polygon points={`${n(yb, -0.8)} ${n(ym, -0.8)} ${n(ym, -2.3)} 540,${yu} ${n(ym, 2.3)} ${n(ym, 0.8)} ${n(yb, 0.8)}`} fill="#FFE3A3" />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 104, color: C.cream, textShadow: '0 4px 24px rgba(40,20,60,0.6)', opacity: o}}>{m >= 1000 ? '1 km' : `${m} m`}</div>
		</>
	);
};

/* ---------- 3. mor tarla: bulur, Nahl 69, düğüm ---------- */
const FC = fr(TC);
const morK = (f: number) => (f - FC < 26 ? {set: 'mor_giris', k: Math.max(0, f - FC)} : {set: 'mor_dongu', k: mod(f - FC - 26, 60)});
const Bulur: React.FC<{T: number}> = ({T}) => {
	const g = ip(T, [TC, TC + 1.15], [0, 1], oq);
	return (
		<>
			<Kare {...morK(fr(T))} />
			<YerOku T={T} />
			<Ari T={T} set="mor" x={540 + sal(T, 32, 2.7) * g} y={600 + sal(T, 15, 3.9, 1) * g + 400 * (1 - g)} w={620 + 180 * (1 - g)} don={sal(T, 7, 2.7, 1.2) * g} blur={3 * (1 - g)} />
		</>
	);
};
const NB = SC.nahl[0];
const AC = K.nahl[6] + 0.42; // "yaylım"a varmadan ilk çiçekler açılır
const Nahl: React.FC<{T: number}> = ({T}) => {
	const f = fr(T) - fr(NB);
	const k = mod(f, 60);
	const y = ip(T, [AC, AC + 1.7], [2150, 330], Easing.inOut(Easing.quad)); // yakından ufka doğru açar
	const m = `linear-gradient(to bottom, transparent ${y - 150}px, black ${y + 170}px)`;
	return (
		<Kat s={{transform: `scale(${ip(T, [NB, SC.nahl[1]], [1.0, 1.06], lin1)})`, transformOrigin: '540px 600px'}}>
			<Kare set="tom_yol" k={k} />
			{T > AC ? <Kare set="mor_yol" k={k} s={{maskImage: m, WebkitMaskImage: m}} /> : null}
			<Ari T={T} set="mor" x={540 + sal(T, 46, 2.2)} y={455 + sal(T, 18, 3.3, 1)} w={430} don={sal(T, 9, 2.2, 1.2)} />
			<Yapraklar T={T} t0={AC} />
		</Kat>
	);
};
/** açan çiçeklerden kalkan taç yaprakları */
const Yapraklar: React.FC<{T: number; t0: number}> = ({T, t0}) => (
	<svg width={W} height={H} style={TAM}>
		{Array.from({length: 54}, (_, i) => {
			const a = t0 + 0.15 + (i % 18) * 0.10, u = (T - a) / (1.9 + (i % 5) * 0.25);
			if (u < 0 || u > 1) return null;
			const yan = i % 2 ? 1 : -1, uz = ((i * 0.618) % 1);
			const x0 = 540 + yan * (150 + 420 * uz), y0 = 700 + 620 * uz;
			const x = x0 - yan * 90 * u + 34 * Math.sin(T * 3 + i), y = y0 - (330 + 200 * uz) * u ** 0.8, b = (4 + 11 * uz) * (0.8 + (i % 3) * 0.2);
			return <ellipse key={i} cx={x} cy={y} rx={b} ry={b * 0.5} transform={`rotate(${T * 130 + i * 47} ${x} ${y})`} fill={['#A56BE0', '#C99BF2', '#8447C4'][i % 3]} opacity={0.9 * Math.sin(Math.PI * u) ** 0.6} />;
		})}
	</svg>
);
const Dugum: React.FC<{T: number}> = ({T}) => {
	const [b] = SC.dugum;
	const iz = (t: number) => ({x: 540 + 120 * Math.sin((t - b) * 1.25), y: 470 + 26 * Math.sin((t - b) * 2.1), r: 13 * Math.cos((t - b) * 1.25)});
	const a = iz(T + 0.55), c = iz(T);
	const g = ip(T, [b - 0.2, b + 1.1], [0, 1], oq), h = ip(T, [K.dugum[4] - 0.45, K.dugum[4] + 0.7], [0, 1]); // "yolu bilen" derken bilenin peşine takılır
	const e = ip(T, [SC.dugum[1] - 0.35, SC.dugum[1] + 0.2], [0, 1], Easing.in(Easing.quad));
	return (
		<>
			<Kare {...morK(fr(T))} />
			<Ari T={T} set="toz" x={a.x + 40} y={a.y - 40 - 260 * (1 - h) + 110 * e} w={360 * (1 - 0.6 * e) * (0.6 + 0.4 * h)} don={a.r} o={ip(h, [0, 0.35], [0, 1])} faz={9} />
			<Ari T={T} set="mor" x={c.x * h + (540 + sal(T, 34, 2.5)) * (1 - h) - 40 * h} y={(c.y + 285) * h + 600 * (1 - h) + 240 * (1 - g) - 90 * e} w={560 * (1 - 0.55 * e)} don={c.r * h + sal(T, 5, 2.5, 1)} />
		</>
	);
};

/* ---------- 4. sokak: üç tur, telefon, duruş ---------- */
const BB = SC.biz[0];
const UC = K.biz[4] - 0.2; // "üçüncü" → 3. tur
const T0 = BB - 0.28, T1 = (T0 + UC) / 2 + 0.06;
const TEL = [L.biz[1][0] - 0.28, L.biz[1][1] + 0.34];
const Tur: React.FC<{T: number; t0: number; n: number}> = ({T, t0, n}) => {
	const p = ip(T, [t0, t0 + 0.22], [0, 1], Easing.out(Easing.back(1.6)));
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 138, color: C.cream, textShadow: '0 4px 24px rgba(0,0,0,0.55)', transform: `scale(${0.72 + 0.28 * p})`, opacity: Math.min(1, p * 1.6)}}>
			{n}.<span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 78, color: C.glow, marginLeft: 18}}>tur</span>
		</div>
	);
};
const Sokak: React.FC<{T: number}> = ({T}) => {
	const son = T > SC.itiraz[0];
	const pus = ip(T, [SC.itiraz[0] - 0.1, SC.itiraz[0] + 0.7], [0, 1]) * (T < SC.kapanis[0] - 0.6 ? 1 : 0);
	const tur = T < T1 ? 1 : T < UC ? 2 : 3;
	const bas = [0, T0, T1, UC][tur];
	const k = tur < 3 ? clamp(0, 35, Math.floor(((T - bas) / ((tur === 1 ? T1 : UC) - bas)) * 34)) : clamp(0, 39, fr(T) - fr(UC));
	const s0 = K.kapanis[3] - 0.25;
	const kap = T > SC.kapanis[0] - 0.6;
	const z = kap ? ip(T, [SC.kapanis[0] - 0.4, SC.kapanis[1] + 0.3], [1.02, 1.17]) : 1 + 0.02 * ip(T, [UC, SC.meal[0]], [0, 1], lin1) + 0.05 * pus;
	const u = ip(T, [L.kapanis[0][0] - 0.35, L.kapanis[0][0] + 3.1], [0, 1], Easing.out(Easing.quad));
	return (
		<Kat>
			<Kat s={{transform: `scale(${z})`, transformOrigin: kap ? '640px 800px' : '520px 760px', filter: pus > 0.01 ? `blur(${9 * pus}px) brightness(${1 - 0.36 * pus})` : undefined}}>
				{kap ? <Kare set="sokak_kol" k={clamp(0, 15, Math.floor((T - s0) * 20))} /> : <Kare set={tur < 3 ? 'sokak_gec' : 'sokak_dur'} k={k} />}
				{kap && u > 0 && u < 1 ? <Ari T={T} set="mor" x={kf(u, [[0, 1240], [0.3, 760], [0.62, 600], [1, 492]], Easing.inOut(Easing.sin))} y={kf(u, [[0, 1080], [0.3, 640], [0.62, 560], [1, 690]], Easing.inOut(Easing.sin)) + sal(T, 12, 4)} w={620 * (1 - u) ** 1.25 + 26} don={-34 * (1 - u) + sal(T, 8, 3)} o={ip(u, [0.9, 1], [1, 0])} blur={Math.max(0, 5 - u * 22)} /> : null}
			</Kat>
			{!son && !kap ? <Tur T={T} t0={bas} n={tur} /> : null}
			{T > TEL[0] && T < TEL[1] ? <Telefon T={T} /> : null}
		</Kat>
	);
};
const Telefon: React.FC<{T: number}> = ({T}) => {
	const u = T - TEL[0];
	return <Img src={staticFile('film/telefon.jpg')} style={{...TAM, transform: `scale(${1.05 + 0.05 * u}) translate(${3 * Math.sin(u * 9)}px, ${-10 + 4 * Math.sin(u * 13)}px)`, transformOrigin: '540px 860px'}} />;
};

/* ---------- 5. meal kartı ---------- */
const MEAL = [['“…Eğer', 'bilmiyorsanız'], ['ilim', 'sahiplerine'], ['sorun.”']];
const Meal: React.FC<{T: number}> = ({T}) => {
	const [b, e] = SC.meal;
	const g = ip(T, [b + 0.02, b + 0.4], [0, 1]);
	let i = -1;
	return (
		<Kat s={{background: '#F3EAD5'}}>
			<Img src={staticFile('ahsap.jpg')} style={{...TAM, filter: 'saturate(0.55) brightness(1.18)', transform: `scale(${ip(T, [b - 0.3, e + 0.4], [1, 1.05], lin1)})`}} />
			<Kat s={{background: 'linear-gradient(rgba(250,244,228,0.72), rgba(250,244,228,0.64))'}} />
			<Dal T={T} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center'}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: C.gold, opacity: g}}>ENBİYÂ SÛRESİ · 7. ÂYET</div>
				<div style={{width: 170 * g, height: 4, background: C.gold2, margin: '24px auto 46px'}} />
				{MEAL.map((l, li) => {
					const vur = li > 0;
					return (
						<div key={li} style={{fontFamily: FONT, fontWeight: 800, fontSize: 74, lineHeight: 1.5, color: C.green, whiteSpace: 'nowrap'}}>
							{l.map((w) => {
								i++;
								const t0 = K.meal[i] - 0.1;
								const p = ip(T, [t0, t0 + 0.32], [0, 1], oq);
								return <span key={w} style={{display: 'inline-block', margin: '0 0.14em', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, ...(vur ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: li === 2 ? 158 : 112, lineHeight: 1.24, color: C.gold} : {})}}>{w}</span>;
							})}
						</div>
					);
				})}
				<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.sub, marginTop: 40, opacity: ip(T, [K.meal[4] + 0.4, K.meal[4] + 0.8], [0, 1])}}>(Enbiyâ, 7)</div>
			</div>
		</Kat>
	);
};
/** kartın köşesine düşen lavanta gölgesi */
const Dal: React.FC<{T: number}> = ({T}) => (
	<svg width={W} height={H} style={{...TAM, opacity: 0.16, filter: 'blur(6px)'}}>
		{[[1190, -190, 34], [1010, -330, 20], [-90, 2130, 208], [60, 2230, 192]].map(([x, y, r], j) => (
			<g key={j} transform={`translate(${x} ${y}) rotate(${r + 2.2 * Math.sin(T * 0.9 + j)})`} fill="#3A2A12">
				<rect x={-4} y={0} width={8} height={750} />
				{Array.from({length: 13}, (_, k) => { const y = 330 + k * 33 + (k < 2 ? -30 : 0), q = 1 - (k / 13) ** 2 * 0.62; return <g key={k}><ellipse cx={-22 * q} cy={y} rx={27 * q} ry={11 * q} transform={`rotate(38 ${-22 * q} ${y})`} /><ellipse cx={22 * q} cy={y + 9} rx={27 * q} ry={11 * q} transform={`rotate(-38 ${22 * q} ${y + 9})`} /></g>; })}
			</g>
		))}
	</svg>
);

/* ---------- 6. logo ---------- */
const Logo: React.FC<{T: number}> = ({T}) => {
	const [b] = SC.logo;
	const l = ip(T, [b + 0.35, b + 0.8], [0, 1], oq);
	return (
		<Kat s={{background: `radial-gradient(ellipse at 50% 42%, #FFFCF2 0%, ${C.cream} 45%, ${C.cream2} 100%)`}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green, opacity: ip(T, [b + 0.15, b + 0.5], [0, 1])}}>Devam edecek…</div>
			<div style={{position: 'absolute', left: 234, top: 729, width: 612, height: 612, borderRadius: 74, overflow: 'hidden', opacity: l, transform: `translateY(${30 * (1 - l)}px) scale(${0.97 + 0.03 * l + 0.01 * (T - b)})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}>
				<Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} />
			</div>
		</Kat>
	);
};

/* ---------- yazılar ---------- */
type Kel = [string, boolean, number];
const Satir: React.FC<{T: number; k: Kel[]; boy?: number}> = ({T, k, boy = 58}) => (
	<div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: boy, lineHeight: 1.44, color: C.cream, textShadow: shadowTxt, whiteSpace: 'nowrap'}}>
		{k.map(([w, em, t0], i) => {
			const p = ip(T, [t0, t0 + 0.3], [0, 1], oq);
			return <span key={i} style={{display: 'inline-block', margin: '0 0.14em', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, ...(em ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: boy * 1.12, color: C.glow, textShadow: glowGold} : {})}}>{w}</span>;
		})}
	</div>
);
const kn = K.nahl, q0 = kn[4];
const h0 = (i: number) => q0 + (kn[i] - q0) * 0.6 - 0.1;
const NAHL: Kel[][] = [
	[['Arıya', false, kn[0] - 0.1], ['şöyle', false, kn[1] - 0.1], ['ilham', true, kn[2] - 0.1], ['edilmişti:', true, kn[3] - 0.1]],
	[['“…Rabbinin', false, h0(4)], ['sana', false, h0(5)], ['kolaylaştırdığı', false, h0(6)]],
	[['(yaylım)', true, h0(7)], ['yollarına', true, h0(8)], ['gir.”', false, h0(9)]],
];
const Yazilar: React.FC<{T: number}> = ({T}) => {
	const Y = [...(S.yazi as unknown as {ad: string; t1: number; satir: Kel[][]}[]), {ad: 'nahl', t1: SC.nahl[1] - 0.15, satir: NAHL}];
	const pay = (y: (typeof Y)[0], i: number) => {
		const a = y.satir[0][0][2];
		return (y.ad === 'kanca' ? 1 : ip(T, [a - 0.3, a + 0.12], [0, 1])) * ip(T, [y.t1 + (i ? 0 : 0.1), y.t1 + 0.35], [1, 0]);
	};
	const zemin = Math.max(...Y.map((y) => pay(y, 0)));
	return (
		<>
			<Kat s={{top: 1060, opacity: zemin, background: 'linear-gradient(transparent, rgba(10,7,6,0.60) 24%, rgba(10,7,6,0.70) 50%, rgba(10,7,6,0.62))'}} />
			{Y.map((y, j) => {
				const o = pay(y, 1);
				if (o < 0.01) return null;
				return (
					<div key={j} style={{position: 'absolute', left: 0, right: 0, top: [0, 1330, 1290, 1250][y.satir.length], opacity: o}}>
						{y.satir.map((k, i) => (y.ad === 'kanca' && i === 0 ? <Satir key={i} T={T + 1.0} k={k} /> : <Satir key={i} T={T} k={k} boy={y.ad === 'soru' ? 74 : y.ad === 'nahl' && i ? 60 : 58} />))}
						{y.ad === 'nahl' ? <div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.cream2, marginTop: 14, textShadow: shadowTxt, opacity: ip(T, [h0(9) + 0.2, h0(9) + 0.5], [0, 1])}}>(Nahl, 69)</div> : null}
					</div>
				);
			})}
		</>
	);
};
const Grain: React.FC = () => {
	const f = useCurrentFrame();
	return <Kat s={{opacity: 0.06, mixBlendMode: 'overlay', backgroundImage: `url(${staticFile('grain.png')})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 211) % 512}px`}} />;
};
/** ışıkta süzülen toz */
const Toz: React.FC<{T: number; renk: string; o: number}> = ({T, renk, o}) => (
	<svg width={W} height={H} style={{...TAM, opacity: o}}>
		{Array.from({length: 34}, (_, i) => <circle key={i} cx={mod(i * 379.3 + 26 * Math.sin(T * 0.5 + i) + T * (6 + (i % 5) * 3), W)} cy={mod(i * 613.7 - T * (9 + (i % 7) * 4), H)} r={1.2 + (i % 4) * 0.8} fill={renk} opacity={0.24 + 0.24 * Math.sin(T * 1.3 + i * 2.4)} />)}
	</svg>
);

/* ---------- kurgu ---------- */
export const BileneSor: React.FC = () => {
	const [h] = React.useState(() => delayRender('yazı tipleri'));
	React.useEffect(() => {
		Promise.all(['800 40px Montserrat', '900 40px Montserrat', '700 40px Montserrat', 'italic 700 40px "Playfair Display"'].map((x) => document.fonts.load(x, 'Aığşİç'))).then(() => continueRender(h));
	}, [h]);
	const T = useCurrentFrame() / 30;
	const a = (t0: number, s = 0.4) => ip(T, [t0, t0 + s], [0, 1]);
	const DB = SC.dugum[0], MB = SC.meal[0], KP = SC.kapanis[0], LG = SC.logo[0];
	const isilti = Math.exp(-(((T - TC) / 0.16) ** 2)); // kovandan ışığa çıkış
	return (
		<AbsoluteFill style={{background: '#0E0A07', overflow: 'hidden'}}>
			{T < KB + 0.3 ? <Kuru T={T} /> : null}
			{T > KB - 0.16 && T < TC ? <Kat s={{opacity: a(KB - 0.16, 0.42)}}><Kovan T={T} /><Kalkis T={T} /></Kat> : null}
			{T >= TC && T < NB + 0.3 ? <Bulur T={T} /> : null}
			{T > NB - 0.12 && T < DB + 0.3 ? <Kat s={{opacity: a(NB - 0.12)}}><Nahl T={T} /></Kat> : null}
			{T > DB - 0.12 && T < BB + 0.2 ? <Kat s={{opacity: a(DB - 0.12), transformOrigin: '540px 645px', transform: `translate(${-50 * a(BB - 0.4, 0.5)}px, ${105 * a(BB - 0.4, 0.5)}px) scale(${1 + 0.2 * a(BB - 0.42, 0.44)})`}}><Dugum T={T} /></Kat> : null}
			{T > T0 && T < LG + 0.4 && !(T > MB + 0.5 && T < KP - 0.4) ? <Kat s={{opacity: a(T0, 0.36)}}><Sokak T={T} /></Kat> : null}
			{T > MB - 0.12 && T < KP + 0.2 ? <Kat s={{opacity: a(MB - 0.12, 0.45) * (1 - a(KP - 0.28, 0.42))}}><Meal T={T} /></Kat> : null}
			{T < NB || (T > NB && T < BB) ? <Toz T={T} renk={T < TC ? '#FFE2A8' : '#FFE9F6'} o={0.75} /> : null}
			{isilti > 0.02 ? <Kat s={{background: 'linear-gradient(#FFE9C0, #FFD48A)', opacity: 0.6 * isilti}} /> : null}
			<Yazilar T={T} />
			{T > LG - 0.05 ? <Kat s={{opacity: a(LG - 0.05)}}><Logo T={T} /></Kat> : null}
			<Grain />
		</AbsoluteFill>
	);
};
