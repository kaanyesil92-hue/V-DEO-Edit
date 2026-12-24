import React from 'react';
import {Easing, Img, staticFile} from 'remotion';
import score from './score.json';
import {C, FONT, H, K, K_, Kam, OTUR, SERIF, Sayfa, W, cik, gir, ip, parcala, sal, url} from './lib';

type Z = [number, number];
const SC = score.scenes as unknown as Record<string, Z>;
const L = score.L as unknown as Record<string, Z[]>;
const YIL = score.yil;
const lin = (n: number) => n;

/* ---------- ağaç (1. ve son sahne) ---------- */
const KUME: [string, number, number, number][] = [['s1_y4', 545, 390, 0.42], ['s1_y2', 430, 500, 0.2], ['s1_y3', 665, 480, 0.28], ['s1_y0', 330, 620, 0.1], ['s1_y1', 760, 610, 0.16], ['s1_y7', 545, 640, 0.0], ['s1_y5', 430, 740, 0.06], ['s1_y6', 670, 740, 0.12]];
const Dusen: React.FC<{T: number; t0: number; n?: number}> = ({T, t0, n = 9}) => (
	<>
		{Array.from({length: n}).map((_, i) => {
			const p = 3.4 + (i % 4) * 0.5;
			const u = (((T - t0 - i * 0.47) % p) + p) % p / p;
			if (T < t0 + i * 0.2) return null;
			const x0 = 170 + ((i * 263) % 760);
			return <K key={i} ad={`yap${i % 4}`} x={x0 - 580 + 70 * Math.sin(u * 7 + i)} y={520 + ((i * 97) % 240) - 915 + u * 900} r={u * 300 * (i % 2 ? 1 : -1) + i * 50} s={0.62 + (i % 3) * 0.12} op={ip(u, [0, 0.08], [0, 1]) * ip(u, [0.86, 1], [1, 0])} />;
		})}
	</>
);
const Agac: React.FC<{T: number; t0: number; kur: boolean; oturan?: boolean}> = ({T, t0, kur, oturan}) => {
	const g = (d: number, s = 0.7) => (kur ? gir(T, t0 + d, s) : 1);
	const t = T - t0;
	return (
		<>
			<K ad="s1_gok" />
			<K ad="s1_b0" x={-700 * (1 - gir(T, t0 + 0.05, 1.1)) + t * 5} />
			<K ad="s1_b1" x={700 * (1 - gir(T, t0 + 0.12, 1.1)) - t * 6} />
			<K ad="s1_b2" x={650 * (1 - gir(T, t0 + 0.3, 1.1)) - t * 4} />
			<K ad="s1_b3" x={-520 * (1 - gir(T, t0 + 0.38, 1.1)) + t * 4} />
			<K ad="s1_dag" y={620 * (1 - g(0.05))} />
			<K ad="s1_tepe" y={520 * (1 - g(0.14))} />
			<K ad="s1_ova" y={480 * (1 - g(0.22))} />
			<K ad="s1_govde" y={1100 * (1 - g(0.24, 0.65))} />
			<K ad="s1_on" y={760 * (1 - g(0.18))} />
			{oturan ? <K ad="oturan" x={90} y={700 * (1 - gir(T, t0 + 0.55, 0.7)) - 8} r={sal(T, 3, 0.5)} o={[760, 1240]} /> : null}
			{KUME.map(([ad, x, y, d], i) => {
				const u = gir(T, t0 + (kur ? 0.45 : 0.05) + d, 0.6);
				return <K key={ad} ad={ad} s={u} r={(1 - u) * (i % 2 ? 40 : -40) + sal(T, i, 1.3)} o={[540 + (x - 540) * 0.35, y + 130]} x={sal(T, i + 4, 3)} op={u > 0.02 ? 1 : 0} />;
			})}
			<Dusen T={T} t0={t0 + 0.6} />
		</>
	);
};

/* ---------- 1–2 kanca + halkalar ---------- */
const GEN = [36, 36, 36, 36, 15, 15, 15, 15, 48, 48, 48, 48, 32, 32];
const RAD = GEN.map((_, i) => GEN.slice(0, i + 1).reduce((a, b) => a + b, 0));
const Etiket: React.FC<{ad: string; x: number; y: number; u: number; r?: number; s?: number; children: React.ReactNode}> = ({ad, x, y, u, r = 0, s = 1, children}) => {
	const [, , w, h] = K_[ad];
	return u > 0.01 ? (
		<K ad={ad} x={x - 540} y={y - 900 - (1 - u) * 130} r={r + (1 - u) * 16} s={s * (0.7 + 0.3 * u)} op={Math.min(1, u * 2.5)}>
			<div style={{position: 'absolute', left: 0, top: 0, width: w - 6, height: h - 8, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
		</K>
	) : null;
};
const ANA = {yirt: L.kanca[1][0] + 0.12};
const Kutuk: React.FC<{T: number}> = ({T}) => {
	const h0 = SC.halka[0];
	const n = YIL.filter((y) => T >= y).length;
	const v = n > 0 ? Math.exp(-(T - YIL[n - 1]) * 7) : 0;
	const s = ip(T, [ANA.yirt, SC.halka[1]], [1.06, 1], Easing.out(Easing.cubic));
	const kur = gir(T, L.halka[1][0], 0.6);
	const gur = gir(T, L.halka[2][0], 0.6);
	return (
		<Kam s={s} o={[540, 1190]}>
			<K ad="s2_gok" />
			<K ad="s2_orman" y={40} x={sal(T, 1, 3)} />
			<K ad="s2_dal" r={sal(T, 2, 1)} o={[130, 905]} />
			<K ad="s2_kabuk" />
			{RAD.map((_, j) => {
				const i = 13 - j;
				const kapan = ip(T, [h0 - 0.1 + j * 0.022, h0 + 0.14 + j * 0.022], [1, 0]);
				const ac = ip(T, [YIL[i] - 0.03, YIL[i] + 0.3], [0, 1], OTUR);
				const alt = i ? RAD[i - 1] / RAD[i] : 0.05;
				const q = T < YIL[i] - 0.03 ? kapan : alt + (1 - alt) * ac;
				const parla = T >= YIL[i] - 0.03 ? Math.exp(-Math.max(0, T - YIL[i]) * 3) : 0;
				return q > 0.03 ? <K key={i} ad={`s2_h${i}`} s={q} o={[540, 1190]} f={parla > 0.03 ? `brightness(${1 + 0.32 * parla})` : undefined} /> : null;
			})}
			<K ad="s2_catlak" op={T < h0 - 0.1 ? 1 : ip(T, [YIL[13] + 0.1, YIL[13] + 0.5], [0, 1])} />
			<K ad="s1_on" />
			{kur > 0.01 ? <Ip u={gir(T, YIL[7] - 0.15, 0.5)} a={[262, 640]} b={[540 - 130, 1190 - 128]} /> : null}
			{gur > 0.01 ? <Ip u={gur} a={[840, 600]} b={[540 + 208, 1190 - 236]} /> : null}
			<Etiket ad="kurak" x={250} y={610} u={kur} r={-4} s={1.05}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 52, color: '#FFF3DC'}}>kurak</span></Etiket>
			<Etiket ad="gur" x={832} y={572} u={gur} r={3} s={1.18}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 50, color: '#FFF9E4'}}>bereketli</span></Etiket>
			<Etiket ad="etiket" x={540} y={360} u={gir(T, h0 + 0.12, 0.55)} r={-2}>
				<span style={{fontFamily: FONT, fontWeight: 900, fontSize: 118, color: C.green, lineHeight: 1, transform: `scale(${1 + 0.12 * v})`, display: 'inline-block', minWidth: 90, textAlign: 'right'}}>{n}</span>
				<span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 60, color: C.kiremit, marginLeft: 16, marginTop: 26}}>yaş</span>
			</Etiket>
		</Kam>
	);
};
const Ip: React.FC<{u: number; a: Z; b: Z}> = ({u, a, b}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		<line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * u} y2={a[1] + (b[1] - a[1]) * u} stroke="#FFF6E0" strokeWidth={6} strokeLinecap="round" style={{filter: 'drop-shadow(3px 5px 4px rgba(0,0,0,0.5))'}} />
	</svg>
);
const Kanca: React.FC<{T: number}> = ({T}) => {
	const y = ANA.yirt;
	const z = ip(T, [y - 0.75, y + 0.02], [0, 1], Easing.in(Easing.cubic));
	const ac = ip(T, [y, y + 0.75], [0, 1], Easing.inOut(Easing.cubic));
	return (
		<>
			{T > y - 0.05 ? <Kutuk T={T} /> : <Kam s={ip(T, [0, 2.4], [1, 1.035], lin) + z * 8} o={[532, 985]}><Agac T={T} t0={0} kur={false} /></Kam>}
			{T > y - 0.22 && ac < 1 ? (
				<div style={{position: 'absolute', inset: 0, opacity: ip(T, [y - 0.22, y - 0.03], [0, 1], lin)}}>
					<K ad="s2_yirt_sag" x={-14 + ac * 900} r={ac * 9} o={[1100, 1900]} s={1 + 0.03 * z} />
					<K ad="s2_yirt_sol" x={14 - ac * 900} r={-ac * 9} o={[0, 1900]} s={1 + 0.03 * z} />
				</div>
			) : null}
		</>
	);
};

/* ---------- 3 bulut ---------- */
const Yagmur: React.FC<{T: number; ad: string; hiz: number; op: number}> = ({T, ad, hiz, op}) => {
	const d = (T * hiz) % 1900;
	return op > 0 ? <>{[0, -1900].map((o) => <K key={o} ad={ad} y={d + o} x={-(d + o) * 0.2} op={op} />)}</> : null;
};
const Bulut: React.FC<{T: number}> = ({T}) => {
	const t0 = SC.bulut[0];
	const [a, b, c] = L.bulut;
	const kara = gir(T, a[0] - 0.05, 1.1);
	const yag = ip(T, [a[0] + (a[1] - a[0]) * 0.62, a[1] + 0.3], [0, 1]);
	const ac = ip(T, [b[0] + 0.45, b[0] + 0.95], [0, 1], Easing.bezier(0.2, 1.5, 0.4, 1));
	const g = (d: number) => gir(T, t0 + d, 0.7);
	const isl = ip(T, [b[1] - 0.25, b[1] + 0.05], [0, 1]);
	const usu = ip(T, [c[0], c[0] + 0.3], [0, 1]);
	const kb = (i: number, yon: number, d: number) => ({x: yon * 900 * (1 - gir(T, a[0] + d, 1.0)) + sal(T, i, 7, 0.5)});
	return (
		<Kam s={ip(T, [t0, SC.bulut[1]], [1, 1.05], lin)} o={[540, 1000]}>
			<K ad="s3_gok" />
			<K ad="s3_kara" x={1500 * (1 - kara)} />
			<K ad="s3_b3" {...kb(3, -1, 0.1)} /><K ad="s3_b4" {...kb(4, 1, 0.16)} /><K ad="s3_b0" {...kb(0, -1, 0.2)} /><K ad="s3_b1" {...kb(1, 1, 0.28)} /><K ad="s3_b2" {...kb(2, 1, 0.4)} />
			<K ad="s3_arka" y={700 * (1 - g(0.08))} f={`brightness(${1 - 0.28 * kara})`} />
			<Yagmur T={T} ad="s3_yag0" hiz={1500} op={0.8 * yag} />
			<K ad="s3_ev" y={760 * (1 - g(0.18))} f={`brightness(${1 - 0.22 * kara})`} />
			<K ad="s3_yol" y={760 * (1 - g(0.2))} />
			<K ad={isl < 0.5 ? 's3_k2a' : 's3_k2'} y={900 * (1 - g(0.34)) + usu * 10 + 26 * Math.sin(Math.PI * isl)} x={usu * Math.sin(T * 34) * 2.2} />
			<K ad="s3_gazete" op={isl > 0.5 ? 1 : 0} y={usu * 14 - 70 * (1 - isl)} r={usu * (2 + Math.sin(T * 21) * 1.5)} x={usu * Math.sin(T * 34) * 2.2} />
			<K ad="s3_semsiye" y={900 * (1 - g(0.28))} sx={0.13 + 0.87 * ac} sy={0.92 + 0.08 * ac} o={[416, 756]} r={sal(T, 1, 0.8)} />
			<K ad="s3_k1" y={900 * (1 - g(0.28))} />
			<K ad="atki0" x={-272} y={-108 + 900 * (1 - g(0.28))} r={sal(T, 0, 7, 1.6)} sy={1 + 0.15 * sal(T, 2, 1, 2)} o={[540, 905]} s={0.8} />
			<K ad="atki1" x={-272} y={-108 + 900 * (1 - g(0.28))} r={sal(T, 1.2, 9, 1.6)} o={[540, 905]} s={0.8} />
			<div style={{position: 'absolute', inset: 0, clipPath: ac > 0.4 ? 'polygon(evenodd, -100px -100px, 1180px -100px, 1180px 2020px, -100px 2020px, -100px -100px, 158px 640px, 220px 540px, 410px 460px, 600px 540px, 672px 640px, 540px 1285px, 40px 1285px, 158px 640px, -100px -100px)' : undefined}}><Yagmur T={T} ad="s3_yag1" hiz={2100} op={0.95 * yag} /></div>
		</Kam>
	);
};

/* ---------- 4 dost ---------- */
const Balon: React.FC<{ad: string; yazi: string; renk: string; x?: number; y?: number; r?: number; s?: number; op?: number}> = ({ad, yazi, renk, x, y, r, s, op}) => {
	const [bx, by, w, h] = K_[ad];
	const m = `url(${url(ad)})`;
	return (
		<K ad={ad} x={x} y={y} r={r} s={s} op={op} o={[330, 640]}>
			<div style={{position: 'absolute', inset: 0, width: w, height: h, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: `${w}px ${h}px`, maskSize: `${w}px ${h}px`}}>
				<div style={{position: 'absolute', left: 300 - bx, top: 420 - by, width: 460, height: 214, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 88, color: renk, whiteSpace: 'nowrap'}}>{yazi}</div>
			</div>
		</K>
	);
};
const Dost: React.FC<{T: number}> = ({T}) => {
	const t0 = SC.dost[0];
	const [a, b] = L.dost;
	const g = (d: number) => gir(T, t0 + d, 0.7);
	const tel = gir(T, t0 + 0.12, 0.8);
	const bal = gir(T, a[0] + 0.1, 0.5);
	const ses = gir(T, a[1] - 0.05, 0.5);
	const yirt = b[0] + (b[1] - b[0]) * 0.36;
	const u = ip(T, [yirt, yirt + 0.8], [0, 1], Easing.in(Easing.quad));
	const sar = T > yirt - 0.25 && T < yirt ? Math.sin(T * 90) * 2.5 : 0;
	const dus = ip(T, [b[0] - 0.1, b[1]], [0, 1]);
	return (
		<Kam s={ip(T, [t0, SC.dost[1]], [1, 1.05], lin)} o={[540, 700]}>
			<K ad="s4_gok" />
			<K ad="s4_b0" x={-700 * (1 - g(0.05)) + (T - t0) * 8} /><K ad="s4_b1" x={700 * (1 - g(0.12)) - (T - t0) * 8} />
			<K ad="s4_t0" y={700 * (1 - g(0.05))} /><K ad="s4_t1" y={700 * (1 - g(0.14))} /><K ad="s4_t2" y={700 * (1 - g(0.22))} />
			<Kam y={1500 * (1 - tel)} s={1}>
				<div style={{position: 'absolute', inset: 0, transformOrigin: '540px 1200px', transform: `rotate(${-3 + (1 - tel) * 14 + sal(T, 1, 0.5)}deg)`}}>
					<K ad="s4_tel" />
					<div style={{position: 'absolute', left: 290, top: 262, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#F6EEDC'}}>Dostum</div>
					{u > 0 ? <Balon ad="s4_alt" yazi="değilim" renk="#FFF3DC" /> : null}
					{u <= 0 ? <Balon ad="s4_ust" yazi="iyiyim" renk={C.green} s={bal} op={bal > 0.02 ? 1 : 0} x={sar} /> : (
						<>
							<Balon ad="s4_ust_sag" yazi="iyiyim" renk={C.green} x={u * 420} y={u * u * 1300} r={u * 55} />
							<Balon ad="s4_ust_sol" yazi="iyiyim" renk={C.green} x={-u * 360} y={u * u * 1500} r={-u * 48} />
						</>
					)}
					<K ad="s4_ses" s={ses} o={[330, 940]} op={ses > 0.02 ? 1 : 0} />
					{Array.from({length: 13}).map((_, i) => {
						const canli = 0.35 + 0.65 * Math.abs(Math.sin(T * (7 + (i % 4)) + i * 1.3));
						const son = 0.62 * Math.exp(-i * 0.27) + 0.05;
						const boy = (0.75 * canli * (1 - dus) + son * dus) * ip(ses, [0.5, 1], [0, 1]);
						return boy > 0.01 ? <K key={i} ad={dus > 0.35 + i * 0.02 ? 'cubuk2' : 'cubuk0'} x={438 + i * 25.5 - 540} sx={0.72} sy={boy} /> : null;
					})}
				</div>
			</Kam>
		</Kam>
	);
};

/* ---------- 5 hekim ---------- */
const Hekim: React.FC<{T: number}> = ({T}) => {
	const t0 = SC.hekim[0];
	const [, b] = L.hekim;
	const g = (d: number, s = 0.7) => gir(T, t0 + d, s);
	const p = 0.86;
	const f = (((T - t0 - 0.75) % p) + p) % p;
	const v = T > t0 + 0.75 ? Math.exp(-f * 9) + 0.6 * (f > 0.19 ? Math.exp(-(f - 0.19) * 10) : 0) : 0;
	const soy = ip(T, [b[0] + (b[1] - b[0]) * 0.42, b[0] + (b[1] - b[0]) * 0.42 + 0.6], [0, 1], Easing.inOut(Easing.quad));
	const O: Z = [520, 860];
	return (
		<Kam s={ip(T, [t0, SC.hekim[1]], [1, 1.07], lin)} o={O}>
			<K ad="s5_gok" />
			<K ad="s5_onluk" y={1200 * (1 - g(0.03))} />
			<Nabiz T={T} t0={t0 + 0.35} />
			{[0, 1, 2].map((i) => <K key={i} ad={`s5_kalp${i}`} s={g(0.15 + i * 0.1, 0.55) * (1 + v * (0.035 + i * 0.012))} o={O} op={g(0.15 + i * 0.1) > 0.02 ? 1 : 0} />)}
			<Kam s={(1 + v * 0.059)} o={O}>
				{soy > 0 ? <K ad="s5_gizli" /> : null}
				<K ad="s5_parlak" op={g(0.4)} />
				{soy < 1 ? <K ad="s5_yama" op={g(0.4, 0.3) > 0.5 ? 1 : 0} r={soy * 70} x={soy * 90} y={soy * soy * 900} s={1 + 0.12 * Math.sin(Math.PI * Math.min(1, soy * 1.5))} o={[690, 800]} /> : null}
			</Kam>
			<K ad="s5_alet" x={620 * (1 - g(0.35, 0.8)) + v * 5} y={-420 * (1 - g(0.35, 0.8))} r={sal(T, 1, 0.5)} o={[760, -80]} />
		</Kam>
	);
};
const Nabiz: React.FC<{T: number; t0: number}> = ({T, t0}) => {
	const u = ip(T, [t0, t0 + 1.1], [0, 100], lin);
	return u > 0 ? <K ad="s5_nabiz" clip={`inset(-50px ${100 - u}% -50px 0)`} x={-((Math.max(0, T - t0 - 1.1) * 60) % 330) * 0} /> : null;
};

/* ---------- 6–7 pano ---------- */
const YER: Z[] = [[285, 420], [795, 400], [295, 925], [785, 945]];
const Pano: React.FC<{T: number}> = ({T}) => {
	const t0 = SC.alamet[0];
	const [a, b] = L.alamet;
	const [s1, s2] = L.sinir;
	const parlak = ip(T, [b[0], b[0] + 0.4], [0, 1]) * ip(T, [b[1] + 0.2, b[1] + 0.8], [1, 0]);
	const son = SC.sinir[1];
	const dus = [s1[0] + (s1[1] - s1[0]) * 0.75, son - 0.95, s1[1] + 0.12, s1[1] - 0.12];
	const buyu = ip(T, [s2[0] - 0.2, s2[0] + 0.45], [0, 1]);
	const ac = ip(T, [s2[0] + (s2[1] - s2[0]) * 0.35, s2[1]], [0, 1]);
	return (
		<Kam s={ip(T, [t0, son], [1, 1.03], lin)} o={[540, 680]}>
			<K ad="s6_gok" />
			<K ad="s6_cerceve" />
			{YER.map(([x, y], i) => {
				const ta = a[0] - 0.12 + (a[1] - a[0]) * [0, 0.3, 0.55, 0.78][i];
				const u = gir(T, ta, 0.5);
				if (u < 0.01) return null;
				const d = Math.max(0, T - dus[i]);
				const dy = d > 0 ? 2600 * d * d - 120 * d : 0;
				const m = i === 1 ? buyu : 0;
				const X = x + (540 - x) * m;
				const Y = y + (690 - y) * m;
				return dy < 1900 ? (
					<div key={i} style={{position: 'absolute', inset: 0, zIndex: i === 1 ? 5 : 1, transformOrigin: '540px 545px', transform: `translate(${X - 540}px, ${Y - 760 + dy - 260 * (1 - u)}px) rotate(${[-4, 3, 3.5, -3][i] * (1 - m) + sal(T, i, 0.7) + d * (i % 2 ? 80 : -70) + (1 - u) * 24}deg) scale(${(1.35 - 0.35 * u) * (0.98 + 0.42 * m) * (1 + 0.035 * parlak)})`, opacity: Math.min(1, u * 3)}}>
						<K ad={`kart${i}`} />
						{i === 1 ? (
							<div style={{position: 'absolute', inset: 0, clipPath: 'inset(552px 332px 952px 332px)'}}>
								<K ad="kart1_kara" op={1 - ac} />
								<K ad="kart1_gunes" y={60 * (1 - ac)} op={ac} />
								<K ad="kart1_yag" y={((T * 260) % 46) - 23} x={-(((T * 260) % 46) - 23) * 0.3} op={1 - ip(ac, [0, 0.4], [0, 1])} />
								<K ad="kart1_bulut" x={ac * 460} y={-14} s={0.86} />
							</div>
						) : null}
					</div>
				) : null;
			})}
		</Kam>
	);
};

/* ---------- 8 toprak ---------- */
const Toprak: React.FC<{T: number}> = ({T}) => {
	const t0 = SC.asil[0];
	const [, b, c] = L.asil;
	const g = (d: number) => gir(T, t0 + d, 0.75);
	const f0 = b[1] + 0.05;
	const sap = ip(T, [f0, f0 + 0.8], [0, 1], Easing.out(Easing.cubic));
	const X = -130;
	const kisi = gir(T, c[0] - 0.35, 0.7);
	const bal = gir(T, c[0] + (c[1] - c[0]) * 0.35, 0.55);
	return (
		<Kam s={ip(T, [t0, SC.asil[1]], [1, 1.05], lin)} o={[540, 860]}>
			<K ad="s8_gok" />
			<K ad="s8_tepe" y={600 * (1 - g(0.04))} /><K ad="s8_tepe2" y={600 * (1 - g(0.1))} />
			<K ad="s8_sap" x={X} sy={sap} sx={0.4 + 0.6 * sap} o={[540, 880]} op={sap > 0.01 ? 1 : 0} r={sal(T, 1, 1)} />
			{([[538, 760, 0.25], [542, 720, 0.32], [545, 645, 0.45], [543, 620, 0.52], [546, 535, 0.65], [546, 520, 0.72]] as [number, number, number][]).map(([x, y, d], i) => {
				const u = gir(T, f0 + d, 0.7);
				return u > 0.01 ? <K key={i} ad={`s8_y${i}`} x={X + sal(T, 1, 2)} s={u} r={(1 - u) * (i % 2 ? -60 : 60) + sal(T, i, 2.2)} o={[x, y]} /> : null;
			})}
			<K ad="s8_t0" y={1100 * (1 - g(0.12))} />
			<K ad="s8_t1" y={1000 * (1 - g(0.2))} /><K ad="s8_t2" y={900 * (1 - g(0.28))} />
			<K ad="s8_kok" x={X} clip={`inset(0 0 ${100 - 100 * ip(T, [f0, f0 + 1.1], [0, 1])}% 0)`} op={T > f0 ? 1 : 0} />
			<K ad="s8_t3" y={700 * (1 - g(0.36))} />
			<K ad="s8_kisi" x={520 * (1 - kisi)} y={-3} r={sal(T, 2, 0.5)} o={[860, 884]} />
			<K ad="atki0" x={300} y={-280} s={0.44} r={sal(T, 0, 7, 1.6)} o={[540, 905]} op={kisi > 0.98 ? 1 : 0} />
			<K ad="s8_balon" x={12} y={-6 + sal(T, 5, 4)} s={bal} o={[842, 548]} op={bal > 0.02 ? 1 : 0} />
		</Kam>
	);
};

/* ---------- 9 meal ---------- */
const M: {s: string; i: number; a: number; b: number}[] = [
	{s: 'Peygamber, onlara dedi ki:', i: 0, a: 0, b: 1},
	{s: '“Rabbim yerdeki ve gökteki', i: 1, a: 0, b: 0.62},
	{s: '*her sözü* bilir. O, hakkıyla', i: 1, a: 0.62, b: 1.35},
	{s: '*işitendir,* hakkıyla *bilendir.”*', i: 2, a: 0.36, b: 1},
];
const Meal: React.FC<{T: number}> = ({T}) => {
	const t0 = SC.meal[0];
	const g = (d: number) => gir(T, t0 + d, 0.8);
	const e = ip(T, [t0 + 0.35, t0 + 0.75], [0, 1]);
	return (
		<>
			<K ad="s9_gok" />
			<K ad="s9_ust0" y={-420 * (1 - g(0.08))} /><K ad="s9_ust1" y={-420 * (1 - g(0.16))} /><K ad="s9_b" x={500 * (1 - g(0.25)) - (T - t0) * 6} />
			<K ad="s9_alt0" y={600 * (1 - g(0.08))} /><K ad="s9_alt1" y={600 * (1 - g(0.16))} /><K ad="s9_alt2" y={600 * (1 - g(0.24))} />
			<K ad="s9_dal" x={460 * (1 - g(0.3))} r={sal(T, 1, 1.4)} o={[1130, 250]} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 5, color: C.gold, opacity: e}}>ENBİYÂ SÛRESİ · 4. ÂYET</div>
			<div style={{position: 'absolute', left: 540 - 95 * e, width: 190 * e, top: 656, height: 4, background: '#C98A2A'}} />
			{M.map((m, j) => {
				const [a, b] = L.meal[m.i];
				const t = m.i === 2 ? a : a + (b - a) * m.a;
				const son = a + (b - a) * m.b;
				const tk: {w: string; em: boolean}[] = [];
				parcala(m.s).forEach((p) => p.w.trim().split(' ').forEach((w) => tk.push({w, em: p.em})));
				return (
					<div key={j} style={{position: 'absolute', left: 0, right: 0, top: 720 + j * 118, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 800, fontSize: 60, color: C.green}}>
						{tk.map((k, i) => {
							// "O, hakkıyla" üçüncü kaydın başında söylenir
							const uc = m.i === 1 && j === 2 && i >= 3;
							const z = uc ? L.meal[2][0] + (i - 3) * 0.35 : m.i === 2 ? a + (b - a) * (0.36 + (0.64 * i) / tk.length) : t + ((j === 2 ? b : son) - t) * (i / (j === 2 ? 3 : tk.length));
							const u = ip(T, [z - 0.1, z + 0.22], [0, 1], Easing.out(Easing.cubic));
							return <span key={i} style={{display: 'inline-block', marginRight: 17, opacity: u, transform: `translateY(${18 * (1 - u)}px)`, ...(k.em ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 70, color: C.kiremit} : {})}}>{k.w}</span>;
						})}
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 0, right: 0, top: 1222, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#566B61', opacity: ip(T, [L.meal[2][1], L.meal[2][1] + 0.4], [0, 1])}}>(Enbiyâ, 4)</div>
		</>
	);
};

/* ---------- 10 kapanış + logo ---------- */
const Logo: React.FC<{T: number}> = ({T}) => {
	const t0 = SC.logo[0];
	const D = score.duration;
	const u = ip(T, [t0 - 0.1, t0 + 0.6], [0, 1], Easing.bezier(0.3, 0, 0.12, 1));
	const c = ip(T, [D - 0.55, D - 0.03], [0, 1], Easing.in(Easing.cubic));
	const l = gir(T, t0 + 0.55, 0.6);
	return T > t0 - 0.1 ? (
		<div style={{position: 'absolute', inset: 0, transform: `translateY(${2100 * (1 - u) + 2150 * c}px)`}}>
			<K ad="son_kagit" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green, opacity: ip(T, [t0 + 0.35, t0 + 0.7], [0, 1])}}>Devam edecek…</div>
			<div style={{position: 'absolute', left: 540 - 306, top: 735, width: 612, height: 612, borderRadius: 74, overflow: 'hidden', opacity: Math.min(1, l * 2), transform: `scale(${0.86 + 0.14 * l})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}><Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} /></div>
		</div>
	) : null;
};
export const Film: React.FC<{T: number; yazi: (ad: string) => React.ReactNode}> = ({T, yazi}) => {
	const v = (a: string, once = 0.2, sonra = 0.6) => T > SC[a][0] - once && T < SC[a][1] + sonra;
	const D = score.duration;
	return (
		<>
			{T < SC.halka[1] + 0.6 ? <><Kanca T={T} />{yazi('kanca')}{yazi('halka')}</> : null}
			{v('bulut') ? <Sayfa T={T} t0={SC.bulut[0]} yon="sag"><Bulut T={T} />{yazi('bulut')}</Sayfa> : null}
			{v('dost') ? <Sayfa T={T} t0={SC.dost[0]}><Dost T={T} />{yazi('dost')}</Sayfa> : null}
			{v('hekim') ? <Sayfa T={T} t0={SC.hekim[0]} yon="sag"><Hekim T={T} />{yazi('hekim')}</Sayfa> : null}
			{T > SC.alamet[0] - 0.2 && T < SC.sinir[1] + 0.6 ? <Sayfa T={T} t0={SC.alamet[0]}><Pano T={T} />{yazi('alamet')}{yazi('sinir')}</Sayfa> : null}
			{v('asil') ? <Sayfa T={T} t0={SC.asil[0]}><Toprak T={T} />{yazi('asil')}</Sayfa> : null}
			{v('meal') ? <Sayfa T={T} t0={SC.meal[0]} yon="sag"><Meal T={T} /></Sayfa> : null}
			{v('son', 0.2, 0.9) ? <Sayfa T={T} t0={SC.son[0]}><Kam s={ip(T, [SC.son[0], SC.logo[0]], [1, 1.04], lin)} o={[540, 900]}><Agac T={T} t0={SC.son[0]} kur oturan /></Kam>{yazi('son')}</Sayfa> : null}
			{T > D - 0.6 ? <div style={{position: 'absolute', inset: 0}}><Agac T={0} t0={0} kur={false} /></div> : null}
			<Logo T={T} />
		</>
	);
};
export {cik};
