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
import {YolOku} from './Mesaj';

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

/* ---------- 1. kanca: ezbere bildiği yeşil bahçe, ufuktan bize doğru kurur; arı bir sağa bir sola bakar, boş döner ---------- */
const kat = (set: string, k: number) => staticFile(`film/${set}/a${String(k).padStart(2, '0')}.webp`);
const KR = K.kanca[10] - 0.1, KS = K.kanca[13] + 0.3; // kuruma başı ve sonu ("gittiği" … "kurumuş")
const FD = fr(KS) - 6; // tarla kuruyunca akış yavaşlar, arı havada kalakalır
const AR0 = K.kanca[14] - 0.1, AR1 = K.kanca[17] + 0.75; // arama: "Nereye baktıysa" … "bulamamış"
const Kuru: React.FC<{T: number}> = ({T}) => {
	const f = fr(T), e = SC.kanca[1], zi = ip(T, [AR0, e + 0.4], [1, 1.09], lin1);
	const y0 = ip(T, [KR, KS], [560, 2250], Easing.in(Easing.quad)), m = `linear-gradient(to bottom, black ${y0 - 330}px, transparent ${y0}px)`; // ufuktan ayak ucumuza
	const gir = ip(T, [0, 0.7], [0, 1], oq), dur = Math.exp(-(((T - KS) / 0.45) ** 2));
	const u = clamp(0, 1, (T - AR0) / (AR1 - AR0)), ara = Math.sin(u * 2 * Math.PI) * (u < 0.5 ? 1 : 0.92), egim = Math.cos(u * 2 * Math.PI) * (u > 0 && u < 1 ? 1 : 0), yor = ip(T, [AR0 + 0.5 * (AR1 - AR0), AR1 + 0.3], [0, 1]);
	const x = 540 + sal(T, 26, 3.1) * (1 - 0.6 * dur) + 300 * ara, y = 610 + 170 * (1 - gir) - 45 * dur - 60 * Math.abs(ara) + 135 * yor + sal(T, 14, 4.3, 1);
	const w = (560 + 380 * (1 - gir)) * (1 + 0.07 * dur) * (1 - 0.16 * Math.abs(ara)) * (1 - 0.18 * yor), don = sal(T, 6 + 4 * yor, 3.1, 1.2) - 9 * dur + 17 * egim * (1 - 0.3 * yor);
	const kuru = ip(T, [KR + 0.55 * (KS - KR), KS], [0, 1]);
	return (
		<Kat s={{transform: `scale(${zi})`, transformOrigin: '540px 640px'}}>
			{T < KS + 0.05 ? <Kare set="tom_yol" k={mod(f, 60)} /> : null}
			{T > KR ? <Kat s={T < KS + 0.05 ? {maskImage: m, WebkitMaskImage: m} : undefined}>{f >= FD ? <Kare set="kuru_dur" k={Math.min(47, f - FD)} /> : <Kare set="kuru_dongu" k={mod(f - FD, 54)} />}</Kat> : null}
			{kuru < 1 ? <Ari T={T} set="mor" x={x} y={y} w={w} don={don} /> : null}
			{kuru > 0 ? <Ari T={T} set="kuru" x={x} y={y} w={w} don={don} o={kuru} /> : null}
			<Yaprak T={T} t0={KS - 0.1} />
		</Kat>
	);
};
/** tek kuru yaprak: süzülerek düşer */
const Yaprak: React.FC<{T: number; t0: number}> = ({T, t0}) => {
	const u = (T - t0) / 3.6;
	if (u < 0 || u > 1) return null;
	const q = u * 3.6;
	const x = 215 + 95 * Math.sin(q * 2.0) + 50 * u, y = -90 + 1560 * u ** 1.12, r = 38 * Math.cos(q * 2.0) + 40 * u, eg = 0.45 + 0.5 * Math.abs(Math.cos(q * 1.5));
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
const DN = K.kovan[10] - 0.75; // kâşif yerine varır, dans başlar
const KG: [number, number][] = [[KB - 0.12, 0], [KB + 1.08, 36], [K.kovan[5] - 0.05, 53], [DN, 90]]; // gelir, bekler, kâşif gelir
const SK = Math.round((K.kovan[20] - 0.05 - DN) * 30); // dans koşusu tam "süresi" derken yeniden başlar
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
	const yon = K.kovan[18], sure = K.kovan[20], konum = K.kovan[24], bitis = SC.bulur[0] - 0.1, kas = K.kovan[5] - 0.05;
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
	const os = ip(T, [sure - 0.1, sure + 0.2], [0, 1]) * ip(T, [bitis - 0.5, bitis - 0.1], [1, 0]), km = Math.max(0, (dolu * 1.6 - 0.17) / 1.38), metre = dolu >= 1 ? '≈ 1 km' : `${Math.round((km * 1000) / 50) * 50} m`; // Schürch ve ark. 2019: süre = 0,17 + 1,38 × km
	const M = (x: number, y: number, o: number, p = 1.3) => (o > 0.01 ? <Kare set="kovan" k={k} s={{filter: `brightness(${p})`, opacity: o, maskImage: isik(x, y), WebkitMaskImage: isik(x, y)}} /> : null);
	return (
		<Kat s={{transform: `translate(${SX}px, ${SY}px) rotate(${-ACI * g0}deg) scale(${zz}) translate(${-PX}px, ${-PY}px)`, transformOrigin: '0 0', filter: g0 > 0.3 ? `blur(${1.4 * (g0 - 0.3)}px)` : undefined}}>
			<Kare set="kovan" k={k} s={los > 0 ? {filter: `brightness(${1 - los}) saturate(${1 - 0.28 * los})`} : undefined} />
			{bek ? M(b1, b2 - 20, acl * (1 - 0.6 * gec), 1.25 + 0.8 * ip(b2, [950, 1500], [0, 1], lin1)) : null}
			{bek ? M(k1, k2 - 20, acl * gec, 1.3 + 0.9 * ip(k2, [950, 1500], [0, 1], lin1)) : null}
			{n > 0 ? <Kare set="kovan" k={k} s={{filter: 'brightness(1.2)', opacity: n, maskImage: ISIK, WebkitMaskImage: ISIK}} /> : null}
			<Ok boy={boy} o={Math.max(0, 1 - 2 * n) * ip(T, [yon - 0.08, yon], [0, 1])} kon={kon} />
			<Kat s={{transform: `translate(${zx - 30 - bx}px, ${zy - 135 - by}px)`}}><Ok boy={0.52 * yeni * (1 + 1.2 * g0)} o={yeni} /></Kat>
			<div style={{...ETIKET, left: ux - 196, top: uy - 62, opacity: ip(T, [bitis - 0.5, bitis - 0.1], [1, 0]) * ip(T, [yon + 0.1, yon + 0.4], [0, 1])}}>yön</div>
			<div style={{...ETIKET, left: dx + 216, top: dy + 96, opacity: os}}>uzaklık</div>
			<div style={{position: 'absolute', left: dx + 218, top: dy + 200, width: 205, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 900, fontSize: 54, color: C.cream, textShadow: '0 3px 14px rgba(0,0,0,0.85)', opacity: os, transform: `scale(${1 + 0.16 * kon})`}}>{metre}</div>
			<div style={{position: 'absolute', left: dx + 218, top: dy + 176, width: 205, height: 20, borderRadius: 10, background: 'rgba(20,8,0,0.8)', outline: '3px solid rgba(255,227,163,0.55)', opacity: os}}>
				<div style={{width: `${100 * dolu}%`, height: 20, borderRadius: 10, background: '#FFE3A3', boxShadow: '0 0 16px rgba(255,190,80,0.8)'}} />
			</div>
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
const FC = fr(TC), PD = L.bulur[2][0] - 0.30, SB = L.bulur[2][1] + 0.6, CB = SC.cikmaz[0]; // polenli dönüş, arının kareden çıkışı, kuru yola geçiş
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
/** polen yüklü arı gidişin tersine, sola uçar, kareden çıkar; yol boş kalır: "Ya biz?" */
const Donus: React.FC<{T: number}> = ({T}) => {
	const cik = ip(T, [SB - 0.65, SB + 0.2], [0, 1], Easing.in(Easing.quad)), gir = ip(T, [PD, PD + 0.55], [0, 1], oq);
	const w = 1080 * (1 - 0.2 * cik), x = 560 + 720 * (1 - gir) + sal(T, 14, 2.4) - 1200 * cik, y = 610 + 110 * (1 - gir) + sal(T, 12, 3.6, 1) - 300 * cik;
	return (
		<>
			<Kare set="mor_yol" k={mod(fr(T) - fr(PD), 60)} s={{filter: cik < 0.98 ? `blur(${2.2 * (1 - cik)}px)` : undefined, transform: 'scale(1.03)'}} />
			{cik < 1 ? <Img src={kat('ari_polen', mod(Math.floor(T * 30), 24))} style={{position: 'absolute', left: x - w / 2, top: y - (w * 11) / 26, width: w, height: (w * 11) / 13, transform: `scaleX(-1) rotate(${sal(T, 2.5, 2.4, 1) - 9 * cik}deg)`}} /> : null}
			<Toz T={T} renk="#FFD88A" o={0.8 * gir * (1 - cik)} />
		</>
	);
};

/* ---------- 4. yol ayrımı (Kling çekimi): araç durur; önce sol, sonra sağ sinyal ---------- */
const BB = SC.biz[0], MB = SC.meal[0], UB = SC.soru[0], UK = UB + 0.2, QB = UB + 1.75; // UB: arı mor yolda, sözsüz; QB: araba içi, çiftçi gider
const KL = 150; // Kling çekimlerinin kare sayısı (5 sn)
const klK = (T: number, t0: number, hiz = 1) => clamp(0, KL - 1, Math.floor((T - t0) * 30 * hiz));
const yanar = (T: number, t0: number, n: number) => { const u = (T - t0) / 0.68, i = Math.floor(u); return u < 0 || i >= n ? 0 : Math.min(ip(u - i, [0, 0.12], [0, 1]), ip(u - i, [0.5, 0.64], [1, 0])); };
const Sinyal: React.FC<{x: number; o: number}> = ({x, o}) =>
	o > 0.01 ? (
		<>
			<div style={{position: 'absolute', left: x - 190, top: 832, width: 380, height: 380, opacity: 0.95 * o, mixBlendMode: 'screen', background: 'radial-gradient(closest-side, rgba(255,150,30,0.85), rgba(255,120,10,0.25) 45%, transparent)'}} />
			<div style={{position: 'absolute', left: x - 15, top: 1003, width: 30, height: 36, borderRadius: 6, opacity: o, background: '#FFD27A', boxShadow: '0 0 26px 12px rgba(255,150,30,0.8)'}} />
		</>
	) : null;
const Ayrim: React.FC<{T: number}> = ({T}) => {
	const s = K.cikmaz[0] + 0.1; // sol iki, sağ iki, yine sol: kararsızlık sahne kesilene kadar sürer
	return <><Kare set="kl_yol" k={klK(T, CB - 0.3, 0.92)} /><Sinyal x={333} o={yanar(T, s, 2) + yanar(T, s + 3, 2)} /><Sinyal x={741} o={yanar(T, s + 1.5, 2)} /></>;
};

/* ---------- 5. biz (Kling): cam "kapatırız" derken kapanır, sonra netlik çiftçiye geçer ---------- */
const NT = K.biz[6] - 0.45; // "Oysa…": netlik çekimi başlar (ilk karesi kapalı camın son karesi)
const PUS = 'radial-gradient(ellipse 560px 520px at 640px 840px, #000 45%, transparent 100%)'; // yalnız çiftçi ve mor kasalar; camın üstündeki lekeler durur
const PusAc = () => ( // camın tozlu perdesini geri alır; sayılar açık cam (kl_cam/k000) ile kapalı cam (kl_net) karşılaştırılarak ölçüldü
	<svg width={0} height={0} style={{position: 'absolute'}}><filter id="pusac" colorInterpolationFilters="sRGB"><feComponentTransfer>
		<feFuncR type="linear" slope={1.526} intercept={-0.329} /><feFuncG type="linear" slope={1.541} intercept={-0.253} /><feFuncB type="linear" slope={1.529} intercept={-0.17} />
	</feComponentTransfer></filter></svg>
);
const Cam: React.FC<{T: number}> = ({T}) => {
	const ac = ip(T, [K.biz[8] - 0.3, K.biz[8] + 1.1], [0, 1]), k = klK(T, NT); // "daha iyi bilen": pus aralanır, bilen belirginleşir
	return (
		<Kat s={{transform: `scale(${ip(T, [NT, UK + 0.2], [1, 1.09], Easing.inOut(Easing.quad))})`, transformOrigin: '700px 860px'}}>
			<PusAc />
			<Kare set="kl_cam" k={klK(T, BB + 0.22)} />
			{T > NT ? <Kat s={{opacity: ip(T, [NT, NT + 0.3], [0, 1])}}><Kare set="kl_net" k={k} />{ac > 0 ? <Kare set="kl_net" k={k} s={{opacity: ac, filter: 'url(#pusac)', clipPath: 'inset(300px 0 612px 150px)', maskImage: PUS, WebkitMaskImage: PUS}} /> : null}</Kat> : null}
		</Kat>
	);
};

/* ---------- 7. arı tarife uydu; biz hâlâ sormadık, bilen uzaklaşıyor ---------- */
const Uydu: React.FC<{T: number}> = ({T}) => (
	<>
		<Kare {...morK(fr(T))} />
		<Ari T={T} set="mor" x={540 + sal(T, 26, 2.5)} y={600 + sal(T, 14, 3.7, 1)} w={600} don={sal(T, 6, 2.5, 1.2)} />
		<YolOku o={ip(T, [UK + 0.15, UK + 0.45], [0, 1])} />
	</>
);
const BILEN = 'radial-gradient(ellipse 420px 420px at 790px 740px, rgba(0,0,0,0.78), #000 100%)'; // çok hafif: çiftçinin çevresinde hâle gibi ışık OLUŞMASIN
const Gider: React.FC<{T: number}> = ({T}) => (
	<>
		<Kare set="kl_git" k={klK(T, QB - 0.1)} s={{filter: 'brightness(0.9) contrast(1.05)'}} />
		<Kat s={{mixBlendMode: 'soft-light', background: 'radial-gradient(ellipse 85px 150px at 665px 985px, rgba(255,236,215,0.34) 20%, transparent 100%)'}} />
		<Kat s={{mixBlendMode: 'multiply', background: 'linear-gradient(#A98FC0 250px, #D6A3A6 560px, #C795A0 800px, #B78FA2 1300px, #B79AA8 1500px)', opacity: 0.72, maskImage: BILEN, WebkitMaskImage: BILEN}} />
	</>
); // akşam olmuş: vakit geçti, hâlâ sormadık

/* ---------- 6. meal kartı ---------- */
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

/* ---------- 8. logo ---------- */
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
	const Y = S.yazi as unknown as {ad: string; gok?: boolean; ust?: boolean; t1: number; satir: Kel[][]}[];
	const pay = (y: (typeof Y)[0], i: number) => {
		const a = y.satir[0][0][2];
		return (y === Y[0] ? 1 : ip(T, [a - 0.3, a + 0.12], [0, 1])) * ip(T, [y.t1 + (i ? 0 : 0.1), y.t1 + 0.35], [1, 0]);
	};
	const gok = (y: (typeof Y)[0]) => !!y.gok; // boş yolun üstünde, gökte büyük soru
	const zemin = Math.max(...Y.map((y, j) => (y.ust || gok(y) ? 0 : pay(y, 0) * (j ? 1 : 0.62)))), hava = Math.max(...Y.map((y) => (gok(y) ? pay(y, 0) : 0)));
	const ust = Math.max(...Y.map((y) => (y.ust ? pay(y, 0) : 0)));
	return (
		<>
			<Kat s={{opacity: ust, background: 'linear-gradient(transparent 1290px, rgba(10,7,6,0.55) 1370px, rgba(10,7,6,0.55) 1480px, transparent 1600px)'}} />
			<Kat s={{top: 1060, opacity: zemin, background: 'linear-gradient(transparent, rgba(10,7,6,0.60) 24%, rgba(10,7,6,0.70) 50%, rgba(10,7,6,0.62))'}} />
			<Kat s={{opacity: hava, background: 'linear-gradient(rgba(14,12,20,0.66), rgba(14,12,20,0.58) 400px, transparent 700px)'}} />
			{Y.map((y, j) => {
				const o = pay(y, 1);
				if (o < 0.01) return null;
				return (
					<div key={j} style={{position: 'absolute', left: 0, right: 0, top: gok(y) ? 330 : y.ust ? (y.ad === 'biz' ? 1352 : 1338) : [0, 1330, 1290, 1250, 1205][y.satir.length], opacity: o}}>
						{y.satir.map((k, i) => (j === 0 && i === 0 ? <Satir key={i} T={T + 1.0} k={k} /> : <Satir key={i} T={T} k={k} boy={gok(y) ? 150 : y.ad === 'soru' && i ? 76 : y.ust ? 56 : 58} />))}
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
	return (
		<AbsoluteFill style={{background: '#0E0A07', overflow: 'hidden'}}>
			{T < KB + 0.3 ? <Kuru T={T} /> : null}
			{T > KB - 0.16 && T < TC ? <Kat s={{opacity: a(KB - 0.16, 0.42)}}><Kovan T={T} /><Kalkis T={T} /></Kat> : null}
			{T >= TC && T < PD + 0.3 ? <Bulur T={T} /> : null}
			{T > PD && T < MB + 0.36 ? <Kat s={{opacity: a(PD, 0.28)}}><Donus T={T} /></Kat> : null}
			{T > CB - 0.3 && T < BB + 0.5 ? <Ayrim T={T} /> : null}
			{T >= BB - 0.1 && T < UK ? <Kat s={{opacity: a(BB - 0.1, 0.35)}}><Cam T={T} /></Kat> : null}
			{T >= UK && T < QB + 0.3 ? <Uydu T={T} /> : null}
			{T >= QB - 0.1 && T < LG + 0.4 ? <Kat s={{opacity: a(QB - 0.1, 0.35)}}><Gider T={T} /></Kat> : null}
			{T > MB - 0.12 && T < CB + 0.2 ? <Kat s={{opacity: a(MB - 0.12, 0.45) * (1 - a(CB - 0.28, 0.42))}}><Meal T={T} /></Kat> : null}
			{T < PD ? <Toz T={T} renk={T < TC ? '#FFE2A8' : '#FFE9F6'} o={0.75} /> : null}
			{isilti > 0.02 ? <Kat s={{background: 'linear-gradient(#FFE9C0, #FFD48A)', opacity: 0.6 * isilti}} /> : null}
			<Yazilar T={T} />
			{T > LG - 0.05 ? <Kat s={{opacity: a(LG - 0.05)}}><Logo T={T} /></Kat> : null}
			<Grain />
		</AbsoluteFill>
	);
};
