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
import KV from './kovan9.json';
import SO from './sokak.json';
import {Mesaj} from './Mesaj';

const SC = S.scenes as unknown as Record<string, [number, number]>;
const L = S.L as unknown as Record<string, [number, number][]>;
const K = S.K as Record<string, number[]>;
const oq = Easing.out(Easing.cubic);
const lin1 = (n: number) => n;
const fr = (t: number) => Math.round(t * 30);
const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp = (a: number, b: number, x: number) => Math.min(b, Math.max(a, x));
const p3 = (n: number) => String(n).padStart(3, '0');
export const TAM: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: W, height: H};

export const Kat: React.FC<{s?: React.CSSProperties; children?: React.ReactNode}> = ({s, children}) => <div style={{position: 'absolute', inset: 0, ...s}}>{children}</div>;
export const Kare: React.FC<{set: string; k: number; s?: React.CSSProperties}> = ({set, k, s}) => <Img src={staticFile(`film/${set}/k${p3(k)}.jpg`)} style={{...TAM, ...s}} />;

/** uçan arı katmanı: 24 karelik döngü; yatış (don) ve süzülme burada */
export const Ari: React.FC<{T: number; set: 'kuru' | 'mor' | 'toz'; x: number; y: number; w: number; don?: number; o?: number; faz?: number; blur?: number}> = ({T, set, x, y, w, don = 0, o = 1, faz = 0, blur = 0}) => (
	<Img
		src={staticFile(`film/ari_${set}/a${String(mod(Math.floor(T * 30 + faz), 24)).padStart(2, '0')}.webp`)}
		style={{position: 'absolute', left: x - w / 2, top: y - (w * 9) / 22, width: w, height: (w * 9) / 11, transform: `rotate(${don}deg)`, opacity: o, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}
	/>
);
const sal = (T: number, a: number, h: number, f = 0) => a * (0.65 * Math.sin(T * h + f) + 0.35 * Math.sin(T * h * 1.73 + f * 2 + 1));

/* ---------- 1. kanca: ezbere bildiği çiçek kurumuş, konunca ufalanır; sonra bütün tarla ---------- */
const kat = (set: string, k: number) => staticFile(`film/${set}/a${String(k).padStart(2, '0')}.webp`);
const Sa: React.FC<{set: string; k: number; s?: React.CSSProperties}> = ({set, k, s}) => <Img src={kat(set, k)} style={{...TAM, ...s}} />;
const KON = 0.85, UF = K.kanca[5] - 0.12, KLK = K.kanca[7] + 0.52, GEN = K.kanca[8] - 0.12; // konar, ufalanır, kalkar, geniş plana kesme
const Yakin: React.FC<{T: number}> = ({T}) => {
	const gel = ip(T, [-0.12, KON], [0, 1], oq), git = ip(T, [KLK, GEN + 0.1], [0, 1], Easing.in(Easing.quad));
	const ucar = T < KON || T >= KLK, kr = Math.floor((T - UF) * 30), z = ip(T, [0, GEN], [1.05, 1.15], lin1);
	const agir = T > KON ? 0.55 * Math.exp(-(T - KON) * 3.2) * Math.sin((T - KON) * 15) : 0; // başak ağırlıkla yaylanır
	const sars = 0.35 * Math.exp(-(((T - UF - 0.15) / 0.22) ** 2)) * Math.sin(T * 60);
	const ux = T < KON ? 300 * (1 - gel) + sal(T, 16, 5) * (1 - gel) : 330 * git + 20 * Math.sin(git * 6), uy = T < KON ? -260 * (1 - gel) + sal(T, 12, 6, 1) * (1 - gel) : -900 * git;
	const us = T < KON ? 1 + 0.55 * (1 - gel) : 1 + 0.25 * git;
	return (
		<Kat s={{transform: `scale(${z})`, transformOrigin: '535px 640px'}}>
			<Kare set="kuru_dur" k={20} s={{filter: 'blur(9px) saturate(0.9)', transform: `scale(1.08) translate(${-10 * T}px, ${4 * T}px)`}} />
			<Kat s={{transform: `rotate(${agir + sars}deg)`, transformOrigin: '535px 1920px'}}>
				<Sa set="basak" k={0} />
				{ucar ? null : <Sa set="yakin_kon" k={mod(Math.floor(T * 20), 16)} />}
			</Kat>
			{kr >= 0 && kr < 54 ? <Sa set="kirinti" k={kr} /> : null}
			{ucar ? <Sa set="yakin_uc" k={mod(Math.floor(T * 30), 24)} s={{transform: `translate(${ux}px, ${uy}px) scale(${us}) rotate(${T < KON ? -9 * (1 - gel) : 14 * git}deg)`, transformOrigin: '535px 700px'}} /> : null}
		</Kat>
	);
};
const FD = fr(GEN) + 14; // geniş planda akış yavaşlar, tarla açılır
const INIS = SC.yorgun[0] + 1.55; // yorgun arı bir kuru başağa iner
const Tarla: React.FC<{T: number}> = ({T}) => {
	const f = fr(T), e = SC.yorgun[1], b = SC.yorgun[0], zi = ip(T, [GEN, e + 0.3], [1, 1.10], lin1);
	const git = ip(T, [GEN, GEN + 1.1], [0, 1], oq), yor = ip(T, [b - 0.3, INIS], [0, 1]); // yoruldukça alçalır, küçülür
	const ara = (1 - yor * 0.75) * git, X1 = 742, Y1 = 872;
	const x = (540 + 210 * Math.sin((T - GEN) * 1.75) * ara) * (1 - yor) + X1 * yor + sal(T, 13, 3.1), y = (560 - 420 * (1 - git) + 40 * Math.sin((T - GEN) * 3.1)) * (1 - yor) + (Y1 - 26) * yor + 46 * Math.sin(yor * Math.PI) + sal(T, 10, 4.3, 1);
	const w = 470 - 270 * yor, kon = T >= INIS;
	const O = 0.25;
	return (
		<Kat s={{transform: `scale(${zi})`, transformOrigin: '640px 700px'}}>
			{f >= FD ? <Kare set="kuru_dur" k={Math.min(47, f - FD)} /> : <Kare set="kuru_dongu" k={mod(f - FD, 54)} />}
			<Kat s={{opacity: ip(T, [GEN + 1.2, GEN + 2.0], [0, 1]), transform: `translate(${X1 - 535 * O}px, ${Y1 - 700 * O}px) scale(${O})`, transformOrigin: '0 0', filter: 'brightness(0.74) saturate(0.9)'}}>
				<Kat s={{width: W, height: H, clipPath: 'inset(0 420px 0 0)', maskImage: 'linear-gradient(black 1330px, transparent 1700px)', WebkitMaskImage: 'linear-gradient(black 1330px, transparent 1700px)', transform: `rotate(${kon ? 1.6 * Math.exp(-(T - INIS) * 2.6) * Math.sin((T - INIS) * 12) : 0}deg)`, transformOrigin: '535px 1700px'}}>
					<Sa set="basak" k={0} />
					{kon ? <Sa set="yakin_kon" k={mod(Math.floor(T * 9), 16)} /> : null}
				</Kat>
			</Kat>
			{kon ? null : <Ari T={T} set="kuru" x={x} y={y} w={w} don={16 * Math.cos((T - GEN) * 1.75) * ara + sal(T, 5 + 9 * yor, 5.1, 1.2)} />}
		</Kat>
	);
};

/* ---------- 2. kovan: dans ---------- */
const KB = SC.kovan[0];
const DN = K.kovan[9] - 0.75; // kâşif yerine varır, dans başlar
const KG: [number, number][] = [[KB - 0.12, 0], [KB + 1.08, 36], [K.kovan[4] - 0.05, 53], [DN, 90]]; // gelir, bekler, kâşif gelir
const SK = Math.round((K.kovan[19] - 0.05 - DN) * 30); // dans koşusu tam "süresi" derken yeniden başlar
const SN = Math.max(1, Math.round(SK / 84)); // o ana kadar kaç koşu
const TC = L.bulur[1][0] - 0.22; // kovandan mor tarlaya kesme
const G0 = L.bulur[0][1] + 0.05; // bizim arının kendi oku doğar, kamera ona dalar
const DZ = TC - 0.75; // dalış başı
const ZB = 1.55, YB = 830; // bizim arı büyür, ışık ona geçer
const [dx, dy] = YER.dans, [bx, by] = YER.bas, [ux, uy] = YER.uc, [zx, zy] = YER.biz;
const ACI = (Math.atan2(ux - bx, by - uy) * 180) / Math.PI; // okun dikten sapması
/** dansın gösterdiği altın ok (kovan karesinin koordinatlarında) */
export const Ok: React.FC<{boy: number; o: number; kon?: number}> = ({boy, o, kon = 0}) => {
	const l = Math.hypot(ux - bx, uy - by), ex = (ux - bx) / l, ey = (uy - by) / l, nx = -ey, ny = ex;
	const a = [bx + ex * 24, by + ey * 24], tip = [a[0] + ex * (l - 24) * boy, a[1] + ey * (l - 24) * boy], b = [tip[0] - ex * 46, tip[1] - ey * 46];
	const q = (p: number[], s: number) => `${p[0] + nx * s},${p[1] + ny * s}`;
	return (
		<svg width={W} height={H} style={{...TAM, opacity: o, filter: `brightness(${1 + 0.25 * kon})` + ' drop-shadow(0 0 14px rgba(255,190,80,0.8)) drop-shadow(0 4px 8px rgba(0,0,0,0.6))'}}>
			{boy > 0.12 ? <polygon points={`${q(a, 5)} ${q(b, 11)} ${q(b, 34)} ${tip[0]},${tip[1]} ${q(b, -34)} ${q(b, -11)} ${q(a, -5)}`} fill="#FFE3A3" /> : null}
		</svg>
	);
};
const ISIK = `radial-gradient(ellipse 270px 235px at ${zx + 5}px ${zy - 10}px, black 35%, rgba(0,0,0,0.55) 68%, transparent 100%)`;
const Kovan: React.FC<{T: number}> = ({T}) => {
	const g = kf(T, KG, lin1), d = Math.floor((T - DN) * 30 + 0.01), bek = d < 0;
	const k = bek ? 200 + clamp(0, 89, Math.floor(g)) : d < SK ? mod(Math.floor((d * 84 * SN) / SK), 84) : mod(d - SK, 84);
	const yon = K.kovan[17], sure = K.kovan[19], konum = K.kovan[23], bitis = SC.bulur[0] - 0.1, kas = K.kovan[4] - 0.05;
	// kamera: önce gelen bizim arı, sonra kâşif ve dansı; en son ışık yine izleyen (bizim) arıda
	const n = ip(T, [bitis, bitis + 1.0], [0, 1]);
	const z = kf(T, [[KB - 0.2, 1.32], [KB + 1.3, 1.20], [kas, 1.20], [DN, 1.04], [bitis, 1.1]]);
	const ox = kf(T, [[KB - 0.2, 120], [kas, 120], [DN, 540]]), oy = kf(T, [[KB - 0.2, 1150], [KB + 1.3, 860], [kas, 860], [DN, 700]]);
	const okx = zx + 62, oky = zy - 183; // kendi okunun ortası
	const g0 = ip(T, [DZ, TC], [0, 1], Easing.in(Easing.cubic)), g1 = Math.min(1, g0 * 1.35); // ok yukarı döner, kamera oka dalar
	const zb = z + (ZB + 0.05 * ip(T, [bitis, TC], [0, 1], lin1) - z) * n, zz = zb * Math.exp(Math.log(4 / 1.6) * g1);
	const tx = Math.min(0, ox * (1 - z) * (1 - n)), ty = oy * (1 - z) * (1 - n) + (YB - zy * zb) * n;
	const PX = okx, PY = oky, SX = (tx + okx * zb) * (1 - g1) + 540 * g1, SY = (ty + oky * zb) * (1 - g1) + 960 * g1;
	const yeni = ip(T, [G0, G0 + 0.4], [0, 1], oq);
	// ışık bizim arıyı, sonra kâşifi izler; dans başlayınca bütün kovan açılır
	const gi = clamp(0, 89, Math.round(g)), [b1, b2] = KV.biz[gi], [k1, k2] = KV.kasif[gi], gec = ip(T, [kas + 0.05, kas + 0.6], [0, 1]), acl = ip(T, [DN - 0.35, DN + 0.25], [1, 0]);
	const isik = (x: number, y: number) => `radial-gradient(ellipse 262px 262px at ${x}px ${y}px, black 34%, rgba(0,0,0,0.5) 68%, transparent 100%)`;
	const los = Math.max(0.7 * n, 0.52 * acl);
	const kon = Math.exp(-(((T - konum - 0.25) / 0.3) ** 2)); // "adresi" derken ok parlar
	const dolu = clamp(0, 1, (T - sure) / 1.6); // 48 kare = 1,6 sn'lik dans koşusu: ok koşuyla birlikte uzar
	const boy = 0.42 * ip(T, [yon - 0.08, yon + 0.42], [0, 1], oq) + 0.58 * dolu;
	const M = (x: number, y: number, o: number, p = 1.3) => (o > 0.01 ? <Kare set="kovan" k={k} s={{filter: `brightness(${p})`, opacity: o, maskImage: isik(x, y), WebkitMaskImage: isik(x, y)}} /> : null);
	return (
		<Kat s={{transform: `translate(${SX}px, ${SY}px) rotate(${-ACI * g0}deg) scale(${zz}) translate(${-PX}px, ${-PY}px)`, transformOrigin: '0 0', filter: g0 > 0.3 ? `blur(${1.4 * (g0 - 0.3)}px)` : undefined}}>
			<Kare set="kovan" k={k} s={los > 0 ? {filter: `brightness(${1 - los}) saturate(${1 - 0.28 * los})`} : undefined} />
			{bek ? M(b1, b2 - 20, acl * (1 - 0.6 * gec), 1.25 + 0.8 * ip(b2, [950, 1500], [0, 1], lin1)) : null}
			{bek ? M(k1, k2 - 20, acl * gec, 1.3 + 0.9 * ip(k2, [950, 1500], [0, 1], lin1)) : null}
			{n > 0 ? <Kare set="kovan" k={k} s={{filter: 'brightness(1.2)', opacity: n, maskImage: ISIK, WebkitMaskImage: ISIK}} /> : null}
			<Ok boy={boy} o={Math.max(0, 1 - 2 * n) * ip(T, [yon - 0.08, yon], [0, 1])} kon={kon} />
			<Kat s={{transform: `translate(${zx - 30 - bx}px, ${zy - 135 - by}px)`}}><Ok boy={0.52 * yeni * (1 + 1.2 * g0)} o={yeni} /></Kat>
			<Polen T={T} x={dx} y={dy} o={ip(T, [DN, DN + 0.5], [0, 1]) * ip(T, [yon - 0.4, yon + 0.2], [1, 0])} />
		</Kat>
	);
};
export const ETIKET: React.CSSProperties = {position: 'absolute', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 56, color: C.glow, textShadow: glowGold};
/** dansçının üstünden kalkan çiçek tozu */
export const Polen: React.FC<{T: number; x: number; y: number; o: number}> = ({T, x, y, o}) =>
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
	const u = ip(T, [DZ, TC], [0, 1], Easing.in(Easing.cubic)); // kovanın dönüşüyle aynı eğri: bizim arı yerinden kalkıyor gibi
	return u <= 0 ? null : <Ari T={T} set="mor" x={400 + 140 * u} y={880 + 120 * u} w={980 - 180 * u} don={ACI * (1 - u)} o={ip(T, [DZ + 0.12, DZ + 0.42], [0, 1])} blur={4 - u} />;
};
/** ok, tarlada yere yatmış yol gösterici */
const YerOku: React.FC<{T: number; t0?: number}> = ({T, t0 = TC}) => {
	const u = (T - t0) / 1.9;
	if (u < 0 || u > 1) return null;
	const oo = ip(u, [0.5, 0.72], [1, 0]), v = Easing.inOut(Easing.quad)(Math.min(1, u * 1.15)), H0 = 655;
	const yb = H0 + 1180 * (1 - v) + 30, yu = H0 + (420 - 380 * v); // dip ve uç ufka doğru akar
	const gen = (y: number) => (y - H0) * 0.115, ym = yu + (yb - yu) * 0.24, n = (y: number, s: number) => `${540 + s * gen(y)},${y}`;
	return (
		<svg width={W} height={H} style={{...TAM, opacity: 0.92 * oo, filter: 'drop-shadow(0 0 16px rgba(255,190,80,0.75))'}}>
			<polygon points={`${n(yb, -0.8)} ${n(ym, -0.8)} ${n(ym, -2.3)} 540,${yu} ${n(ym, 2.3)} ${n(ym, 0.8)} ${n(yb, 0.8)}`} fill="#FFE3A3" />
		</svg>
	);
};

/* ---------- 3. mor tarla: tek başına bulur, polenle döner ---------- */
const FC = fr(TC), PD = L.bulur[2][0] - 0.30, SB = SO.Y0 / 30; // polenli dönüş, sokağa geçiş başı
const morK = (f: number) => (f - FC < 26 ? {set: 'mor_giris', k: Math.max(0, f - FC)} : {set: 'mor_dongu', k: mod(f - FC - 26, 60)});
const Bulur: React.FC<{T: number}> = ({T}) => {
	const g = ip(T, [TC, TC + 1.15], [0, 1], oq), kon = ip(T, [PD - 0.75, PD + 0.2], [0, 1], Easing.in(Easing.quad)); // çiçeklere doğru alçalır
	return (
		<>
			<Kare {...morK(fr(T))} />
			<YerOku T={T} />
			<Ari T={T} set="mor" x={540 + sal(T, 32, 2.7) * g + 250 * kon} y={600 + sal(T, 15, 3.9, 1) * g + 400 * (1 - g) + 170 * kon} w={(620 + 180 * (1 - g)) * (1 - 0.6 * kon)} don={sal(T, 7, 2.7, 1.2) * g + 16 * kon} blur={3 * (1 - g)} />
		</>
	);
};
/** polen yüklü arı yolun üstünde uçar, kareden çıkar; yol sokağa döner */
const Donus: React.FC<{T: number}> = ({T}) => {
	const cik = ip(T, [SB - 0.62, SB + 0.22], [0, 1], Easing.in(Easing.quad)), gir = ip(T, [PD, PD + 0.55], [0, 1], oq);
	const w = 1120 * (1 - 0.22 * cik), x = 520 - 700 * (1 - gir) + sal(T, 14, 2.4) + 1150 * cik, y = 610 + 120 * (1 - gir) + sal(T, 12, 3.6, 1) - 330 * cik;
	return (
		<>
			<Kare set="mor_yol" k={mod(fr(T) - fr(PD), 60)} s={{filter: cik < 0.98 ? `blur(${2.2 * (1 - cik)}px)` : undefined, transform: 'scale(1.03)'}} />
			{cik < 1 ? <Img src={kat('ari_polen', mod(Math.floor(T * 30), 24))} style={{position: 'absolute', left: x - w / 2, top: y - (w * 11) / 26, width: w, height: (w * 11) / 13, transform: `rotate(${sal(T, 2.5, 2.4, 1) - 9 * cik}deg)`}} /> : null}
			<Toz T={T} renk="#FFD88A" o={0.8 * gir * (1 - cik)} />
		</>
	);
};

/* ---------- 4. çıkmaz sokak: tarla yolu taş sokağa döner, kapı kapanır, ok kapıya varır, kapı açılır ---------- */
const KP = K.kapi[6] + 0.02; // "kapatırız": kapı çarpar
const AC = K.meal[4] - 0.04; // "sorun": ok kapıya değer, kapı açılır
const OB = K.ok[2] - 0.12; // "tarifine": ok taşların üstünde belirir
const kyT = (T: number) => { const i = clamp(0, SO.ky.length - 1, T * 30 - SO.I0), a = Math.floor(i); return SO.ky[a] + ((SO.ky[a + 1] ?? SO.ky[a]) - SO.ky[a]) * (i - a); };
const HOR = 706.2, FO = 900; // ufuk satırı ve odak (piksel)
const yerPx = (x: number, y: number, z: number, ky: number) => { const D = y - ky; return [540 + (FO * x) / D, HOR + (FO * (1.55 - z)) / D, FO / D] as const; };
const OY = [2.05, 2.097, 2.146, 2.197, 2.25, 2.306, 2.363, 2.423, 2.485, 2.549, 2.615, 2.682, 2.751, 2.821, 2.892, 2.963, 3.034, 3.105, 3.173, 3.24, 3.304, 3.364, 3.42, 3.47, 3.514, 3.551, 3.581, 3.602, 3.616, 3.62, 3.667, 3.715, 3.763, 3.81, 3.857, 3.905, 3.953, 4.0]; // ok karelerinin ucu (blender/cikmaz_film.py ok)
/** taşların üstünde kayan altın ok: iki çizim arası perspektifle tamamlanır */
const TasOk: React.FC<{T: number}> = ({T}) => {
	if (T < OB) return null;
	const u = kf(T, [[OB, 2.05], [K.ok[5] - 0.05, 2.95], [K.meal[0] - 0.15, 3.70], [AC - 0.45, 3.72], [AC, 3.99]]);
	let i = 0;
	OY.forEach((y, j) => { if (Math.abs(y - u) < Math.abs(OY[i] - u)) i = j; });
	return <Sa set="ok" k={i} s={{transform: `scale(${(OY[i] - 0.9) / (u - 0.9)})`, transformOrigin: `540px ${HOR}px`, opacity: ip(T, [OB, OB + 0.25], [0, 1]), filter: `drop-shadow(0 0 ${10 + 14 * Math.exp(-(((T - AC) / 0.25) ** 2))}px rgba(255,190,80,0.45))`}} />;
};
/** kapının altından ve açılan kapıdan süzülen mor yapraklar (taşların üstünde, perspektifle) */
const Mor: React.FC<{T: number}> = ({T}) => (
	<svg width={W} height={H} style={TAM}>
		{Array.from({length: 46}, (_, i) => {
			const acik = i >= 16, r = (n: number) => mod(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453, 1);
			const t0 = acik ? AC + 0.25 + 1.5 * r(1) : K.yaprak[0] + 0.05 + (i / 16) * 2.3, q = T - t0;
			if (q < 0) return null;
			const yol = 1 - Math.exp(-q / (acik ? 1.3 : 1.7)), y = 4.08 - (0.5 + (acik ? 1.9 : 2.0) * r(2)) * yol, x = -0.05 + 0.86 * (r(3) - 0.5) + (r(4) - 0.5) * 1.5 * yol + 0.05 * Math.sin(q * 3 + i) * Math.exp(-q);
			const z = 0.03 + (acik ? 0.75 * r(5) : 0.10 * r(5)) * Math.exp(-q * 1.15) * Math.abs(Math.sin(q * 2.6 + i)), [px, py, s] = yerPx(x, y, z, kyT(T)), [gx, gy] = yerPx(x, y, 0.02, kyT(T)), b = (0.034 + 0.022 * r(6)) * s, d = r(7) * 360 + 160 * yol * (r(8) - 0.3), e = 0.42 + 0.35 * Math.abs(Math.sin(q * 3 + i)) * Math.exp(-q);
			return (
				<g key={i} opacity={Math.min(1, q * 6)}>
					<ellipse cx={gx + 2} cy={gy + 2} rx={b} ry={b * 0.36} fill="#1A1008" opacity={0.42} />
					<path transform={`translate(${px} ${py}) scale(1 ${e}) rotate(${d}) scale(${b / 10})`} d="M-10 0 C-8 -7 3 -8 10 -2 C6 6 -5 7 -10 0Z" fill={['#8A4FCB', '#A874E2', '#7038AE'][i % 3]} />
					<path transform={`translate(${px} ${py}) scale(1 ${e}) rotate(${d}) scale(${b / 10})`} d="M-9 0 C-3 -2 4 -2 9 -2" stroke="#D9BDF7" strokeWidth={1} fill="none" opacity={0.7} />
				</g>
			);
		})}
	</svg>
);
const QB = SC.soru[0];
const Sokak: React.FC<{T: number}> = ({T}) => {
	const f = fr(T), son = SO.Y1 - SO.Y0; // yürüyüşün son karesi
	const yi = f < SO.G0 ? clamp(0, son, f - SO.Y0) : clamp(son + 1, son + 1 + SO.G1 - SO.G0, f - SO.G0 + son + 1);
	const kap = clamp(-1, 11, Math.floor((T - KP) * 30) + 11), acn = clamp(-1, 29, Math.floor((T - AC) * 30));
	const ile = f >= SO.I0, y0 = L.sokak[1][0] + 0.55, sy = clamp(0, 1, (T - y0) / 0.25) * ip(T, [SC.kapi[0] - 0.45, SC.kapi[0] - 0.05], [1, 0]); // yerimizde sayarız: adım var, yol yok
	const a = (T - y0) * Math.PI * 2.15, vur = T > KP ? Math.exp(-(T - KP) * 9) * Math.sin((T - KP) * 70) : 0;
	const dal = ip(T, [QB - 0.30, QB + 0.35], [0, 1], Easing.in(Easing.quad)); // açılan kapıya yaklaşır
	const kr = ip(T, [KP + 0.1, KP + 0.5], [0, 1]);
	return (
		<Kat s={{transform: `translate(${9 * Math.sin(a) * sy}px, ${(-15 * Math.abs(Math.sin(a)) + 7) * sy + 5 * vur}px) scale(${1.0 + 0.022 * sy + 1.5 * dal})`, transformOrigin: dal > 0 ? '540px 985px' : '540px 960px'}}>
			{ile ? null : <Kare set="yuru" k={yi} />}
			{!ile && kap >= 0 ? <Sa set="kapanir" k={kap} /> : null}
			{ile || kr > 0 ? <Kare set="ileri" k={clamp(0, SO.I1 - SO.I0, f - SO.I0)} s={ile ? undefined : {opacity: kr}} /> : null}
			{acn >= 0 ? <Sa set="acilir" k={acn} /> : null}
			<Mor T={T} />
			<TasOk T={T} />
		</Kat>
	);
};
/** meal: açılan kapının önünde, yalnız âyet sözü */
const MEAL: [string, boolean][][] = [[['“…Eğer', false], ['bilmiyorsanız', false]], [['ilim', true], ['sahiplerine', true], ['sorun.”', true]]];
const Meal: React.FC<{T: number}> = ({T}) => {
	const [b, e] = SC.meal, o = ip(T, [b + 0.02, b + 0.35], [0, 1]) * ip(T, [e - 0.30, e - 0.02], [1, 0]);
	let i = 0;
	return o < 0.01 ? null : (
		<Kat s={{opacity: o}}>
			<Kat s={{top: 1270, background: 'linear-gradient(transparent, rgba(12,8,6,0.62) 24%, rgba(12,8,6,0.74) 55%, rgba(12,8,6,0.76))'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: C.glow, textShadow: shadowTxt}}>ENBİYÂ SÛRESİ · 7. ÂYET</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1456}}>{MEAL.map((l, j) => <Satir key={j} T={T} boy={66} k={l.map(([w, em]) => [w, em, K.meal[i++] - 0.1] as Kel)} />)}</div>
		</Kat>
	);
};

/* ---------- 5. son soru: mesaj yazılmış, gönderilmemiş; imleç yanıp söner ---------- */
const MG = QB + 0.12;
const Son: React.FC<{T: number}> = ({T}) => {
	const p = Math.exp(-(((T - K.soru[3] - 0.9) / 0.45) ** 2));
	return <><Mesaj T={T - MG} yazi={S.mesaj} imlec={mod(T - MG, 1.06) < 0.53} ok={0.62 + 0.38 * Math.max(p, 1 - ip(T, [MG + 0.5, MG + 1.2], [0, 1]))} k={44} klavye={0} gir={ip(T, [MG, MG + 0.6], [0, 1])} satir={3} cubuk /></>;
};

/* ---------- 7. logo ---------- */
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
export type Kel = [string, boolean, number];
export const Satir: React.FC<{T: number; k: Kel[]; boy?: number}> = ({T, k, boy = 58}) => (
	<div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: boy, lineHeight: 1.44, color: C.cream, textShadow: shadowTxt, whiteSpace: 'nowrap'}}>
		{k.map(([w, em, t0], i) => {
			const p = ip(T, [t0, t0 + 0.3], [0, 1], oq);
			return <span key={i} style={{display: 'inline-block', margin: '0 0.14em', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, ...(em ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: boy * 1.12, color: C.glow, textShadow: glowGold} : {})}}>{w}</span>;
		})}
	</div>
);
const Yazilar: React.FC<{T: number}> = ({T}) => {
	const Y = S.yazi as unknown as {ad: string; ust?: boolean; t1: number; satir: Kel[][]}[];
	const pay = (y: (typeof Y)[0], i: number) => {
		const a = y.satir[0][0][2];
		return (y === Y[0] ? 1 : ip(T, [a - 0.3, a + 0.12], [0, 1])) * ip(T, [y.t1 + (i ? 0 : 0.1), y.t1 + 0.35], [1, 0]);
	};
	const gok = (y: (typeof Y)[0]) => y.ad === 'ok'; // ok taşların üstünde kayarken yazı gökte durur
	const zemin = Math.max(...Y.map((y, j) => (y.ust || gok(y) ? 0 : pay(y, 0) * (j ? 1 : 0.62)))), hava = Math.max(...Y.map((y) => (gok(y) ? pay(y, 0) : 0)));
	const ust = Math.max(...Y.map((y) => (y.ust ? pay(y, 0) : 0)));
	return (
		<>
			<Kat s={{opacity: ust, background: 'linear-gradient(transparent 330px, rgba(26,10,40,0.55) 440px, rgba(26,10,40,0.62) 640px, transparent 790px)'}} />
			<Kat s={{top: 1060, opacity: zemin, background: 'linear-gradient(transparent, rgba(10,7,6,0.60) 24%, rgba(10,7,6,0.70) 50%, rgba(10,7,6,0.62))'}} />
			<Kat s={{opacity: hava, background: 'linear-gradient(rgba(14,12,20,0.66), rgba(14,12,20,0.58) 400px, transparent 700px)'}} />
			{Y.map((y, j) => {
				const o = pay(y, 1);
				if (o < 0.01) return null;
				return (
					<div key={j} style={{position: 'absolute', left: 0, right: 0, top: gok(y) ? 190 : y.ust ? 430 : [0, 1330, 1290, 1250, 1205][y.satir.length], opacity: o}}>
						{y.satir.map((k, i) => (j === 0 && i === 0 ? <Satir key={i} T={T + 1.0} k={k} /> : <Satir key={i} T={T} k={k} boy={y.ust ? 68 : 58} />))}
					</div>
				);
			})}
		</>
	);
};
export const Grain: React.FC = () => {
	const f = useCurrentFrame();
	return <Kat s={{opacity: 0.06, mixBlendMode: 'overlay', backgroundImage: `url(${staticFile('grain.png')})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 211) % 512}px`}} />;
};
/** ışıkta süzülen toz */
export const Toz: React.FC<{T: number; renk: string; o: number}> = ({T, renk, o}) => (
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
	const LG = SC.logo[0];
	const isilti = Math.exp(-(((T - TC) / 0.16) ** 2)); // kovandan ışığa çıkış
	const sg = ip(T, [SB, SB + 0.95], [2150, -260], Easing.inOut(Easing.quad)), sm = `linear-gradient(to bottom, transparent ${sg - 170}px, black ${sg + 170}px)`; // tarla yolu ayak ucundan ufka doğru taşa döner
	return (
		<AbsoluteFill style={{background: '#0E0A07', overflow: 'hidden'}}>
			{T < GEN ? <Yakin T={T} /> : null}
			{T >= GEN && T < KB + 0.3 ? <Tarla T={T} /> : null}
			{T > KB - 0.16 && T < TC ? <Kat s={{opacity: a(KB - 0.16, 0.42)}}><Kovan T={T} /><Kalkis T={T} /></Kat> : null}
			{T >= TC && T < PD + 0.3 ? <Bulur T={T} /> : null}
			{T > PD && T < SB + 1 ? <Kat s={{opacity: a(PD, 0.28)}}><Donus T={T} /></Kat> : null}
			{T >= SB && T < MG + 0.65 ? <Kat s={T < SB + 0.96 ? {maskImage: sm, WebkitMaskImage: sm} : undefined}><Sokak T={T} /></Kat> : null}
			{T >= MG && T < LG + 0.4 ? <Kat s={{opacity: a(MG, 0.4)}}><Son T={T} /></Kat> : null}
			{T < PD ? <Toz T={T} renk={T < TC ? '#FFE2A8' : '#FFE9F6'} o={0.75} /> : null}
			{isilti > 0.02 ? <Kat s={{background: 'linear-gradient(#FFE9C0, #FFD48A)', opacity: 0.6 * isilti}} /> : null}
			<Meal T={T} />
			<Yazilar T={T} />
			{T > LG - 0.05 ? <Kat s={{opacity: a(LG - 0.05)}}><Logo T={T} /></Kat> : null}
			<Grain />
		</AbsoluteFill>
	);
};
