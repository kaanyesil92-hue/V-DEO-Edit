/** v8 "Elin hâlâ o duvarda mı?" (SENARYO-v8.md): baloncuk ve sınav kartı yok. Bütün zamanlar plan8.py -> score.json. */
import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, Cover, FONT, Kinetic, SERIF, ip} from '../lib';
import {Ayet5, Polen} from '../v5/Film5';
import {Kare, Klip, Kopru6, Perde, SICAK, Sis, Telefon, YAKIN} from '../v6/Film6';
import sc5 from '../score.json';
import score from './score.json';

const Z = score.cek;
const fr = (x: number) => Math.round(x * 30);
const TAM: React.CSSProperties = {position: 'absolute', inset: 0, width: 1080, height: 1920};
const GEC = 6;
const KAY = 7;
const uz = (a: number, b: number) => fr(b) - fr(a);

/* ---------------- görüntüler: sırayla, her biri öncekinin üstüne açılır ---------------- */
type Gir = 'yok' | 'dal' | 'yuksel' | 'kay';
type Cek = {ad: string; a: number; b: number; gir: Gir; ciz: (f: number) => React.ReactNode};
const OYUN0 = 58; // kalabalık klibinin başladığı kare
const el = (a: number, b: number, son = 152) => {
	const n = uz(a, b) + GEC + 2;
	return (f: number) => <Klip ad="ogut" f={Math.round((f * Math.min(son, n)) / n)} />;
};
/** telefon titreşimi: görüntü de hafifçe titrer */
const tit = (t: number) => (t > score.bzz && t < score.bzz + 0.5 ? Math.sin(t * 190) : 0);
const soruF = (f: number) => Math.round((f * 76) / (uz(Z.soru, Z.son) + 12));
/** elin düşüşü: başı ve sonrası ağır çekim (cek), hızlı anı klibin kendi kareleri (ara kare elde bozuluyor) */
const Dusus: React.FC<{f: number}> = ({f}) => (f < 12 ? <Klip ad="cek" f={f} /> : f < 32 ? <Klip ad="telefon7" f={22 + f} /> : <Klip ad="cek" f={f + 20} />);
/** telefon klibi: el düştükten sonra telefon görünene dek boş yol 1,8 kat hızlı */
const tf = (f: number) => Math.round(f < 48 ? f : f < 66 ? 48 + ((f - 48) * 32) / 18 : f + 14);
/** kalabalık: girişin sağındaki duvar hâlâ aydınlık; kimse dokunmaz, "geçip gider" derken söner */
const altin = (f: number) => ip(f / 30 + Z.oyun, [score.gecip, score.gecip + 0.9], [0.8, 0]);
const CEKIM: Cek[] = [
	{ad: 'kanca', a: 0, b: Z.genis, gir: 'yok', ciz: (f) => <Klip ad="kanca" f={f} />},
	{ad: 'genis', a: Z.genis, b: Z.ogut, gir: 'kay', ciz: (f) => (<><div style={SICAK}><Kare ad="genis" s={1.02 + 0.0011 * f} y={-0.35 * f} o="50% 70%" /></div><Sis t={f / 30} y={900} o={0.5} /></>)},
	{ad: 'ogut', a: Z.ogut, b: Z.telefon, gir: 'dal', ciz: el(Z.ogut, Z.telefon)},
	{ad: 'telefon', a: Z.telefon, b: Z.dalgin, gir: 'dal', ciz: (f) => <Klip ad="telefon7" f={tf(f)} />},
	{ad: 'dalgin', a: Z.dalgin, b: Z.cek, gir: 'yuksel', ciz: (f) => (<><Kare ad="dalgin7" s={1.04 + 0.0016 * f} o="52% 42%" /><Sis t={f / 30} y={760} o={0.3} /></>)},
	{ad: 'cek', a: Z.cek, b: Z.kopru, gir: 'dal', ciz: (f) => <Dusus f={f} />},
	{ad: 'kopru', a: Z.kopru, b: Z.oyun, gir: 'dal', ciz: (f) => <Kopru6 t={f / 30} son={Z.oyun - Z.kopru + 0.3} duvar={score.duvar} />},
	{ad: 'oyun', a: Z.oyun, b: Z.ayet, gir: 'yuksel', ciz: (f) => <div style={{...TAM, ...SICAK, transform: `scale(${YAKIN})`, transformOrigin: '540px 1920px'}}><Klip ad="oyun" f={OYUN0 + f} />{altin(f) > 0 ? <div style={{...TAM, opacity: altin(f)}}><Klip ad="oyun-altin" f={OYUN0 + f} /></div> : null}</div>},
	{ad: 'kosu', a: Z.kosu, b: Z.el, gir: 'yok', ciz: (f) => <Klip ad="kanca" f={f} />},
	{ad: 'el', a: Z.el, b: Z.soru, gir: 'dal', ciz: el(Z.el, Z.soru)},
	// telefon sahnesinin ilk anı, ağır çekim ve ele yakın: el kalkacak mı, görülmeden biter
	{ad: 'soru', a: Z.soru, b: Z.son, gir: 'yuksel', ciz: (f) => <div style={{...TAM, transform: `scale(${1.42 + 0.0022 * f}) translate(${tit(f / 30 + Z.soru) * 7}px, ${tit(f / 30 + Z.soru + 0.01) * 4}px)`, transformOrigin: '72% 56%'}}><Klip ad="soru" f={soruF(f)} />{soruF(f) >= 20 ? <div style={{...TAM, opacity: ip(f / 30 + Z.soru, [score.duvarda, score.duvarda + 0.7], [0, 0.85])}}><Klip ad="soru-altin" f={soruF(f)} /></div> : null}</div>},
];
const Cekimler: React.FC<{f: number}> = ({f}) => (
	<>
		{CEKIM.map((c, i) => {
			const [a, b, son] = [fr(c.a), fr(c.b), CEKIM[i + 1]];
			const bitisik = son && fr(son.a) === b;
			if (f < a - (c.gir === 'kay' ? KAY : 0) || f >= b + (bitisik ? GEC : 12)) return null;
			if (c.gir === 'kay' || son?.gir === 'kay') {
				const m = c.gir === 'kay' ? a : b;
				const k = (x: number) => ip(x - m, [-KAY, KAY], [0, 1], Easing.inOut(Easing.cubic));
				if (f >= m - KAY && k(f) < 1) {
					return (
						<div key={c.ad} style={{...TAM, overflow: 'hidden', transform: `translateY(${(c.gir === 'kay' ? k(f) - 1 : k(f)) * 1918}px)`, filter: 'url(#kay8)'}}>
							<svg width={0} height={0} style={{position: 'absolute'}}><filter id="kay8" x="0" y="-0.1" width="1" height="1.2"><feGaussianBlur stdDeviation={`0 ${Math.abs(k(f + 1) - k(f)) * 422}`} edgeMode="duplicate" /></filter></svg>
							{c.ciz(Math.max(0, f - a))}
						</div>
					);
				}
				if (f >= m && son?.gir === 'kay') return null;
			}
			const g = c.gir === 'yok' || c.gir === 'kay' ? 1 : ip(f - a, [0, GEC], [0, 1], Easing.inOut(Easing.quad));
			const c_ = bitisik ? ip(f - b, [-5, GEC], [0, 1], Easing.in(Easing.quad)) : 0;
			const dal = son?.gir === 'dal';
			const s = (1 + (c.gir === 'dal' ? 0 : 0.1) * (1 - g)) * (1 + (dal ? 0.3 : 0.05) * c_);
			const bl = 9 * (1 - g) + 12 * c_;
			return (
				<div key={c.ad} style={{...TAM, overflow: 'hidden', opacity: g, transform: s !== 1 ? `scale(${s})` : undefined, transformOrigin: '50% 58%', filter: bl > 0.2 ? `blur(${bl}px)` : undefined}}>
					{c.ciz(f - a)}
				</div>
			);
		})}
	</>
);

/* ---------------- yazılar: yeni cümle gelince önceki küçülüp yukarı çıkar, okunacak kadar kalır ---------------- */
const Yazilar: React.FC<{t: number}> = ({t}) => (
	<>
		{score.captions.map((c, i) => {
			if (t < c.t0 || t > c.t1) return null;
			const sonra = score.captions[i + 1];
			const ust = sonra && sonra.t0 < c.t1 ? ip(t, [sonra.t0 - 0.12, sonra.t0 + 0.25], [0, 1], Easing.inOut(Easing.cubic)) : 0;
			return (
				<div key={i} style={{position: 'absolute', left: 30, right: 30, top: 236 - 142 * ust, opacity: ip(t, [c.t1 - 0.25, c.t1], [1, 0]) * (1 - 0.22 * ust), transform: `scale(${1 - (1 - 42 / c.size) * ust})`, transformOrigin: '50% 0%'}}>
					<Kinetic t={t} text={c.text} t0={c.t0} k={c.t0 === 0 ? c.k.map((x, j) => (j < 2 ? -1 : x)) : c.k} size={c.size} />
				</div>
			);
		})}
	</>
);

/* ---------------- âyet açıklaması: mealin son üç satırı yerinde kalır, yukarı çıkar; karşılığı söylenince o söz parlar ---------------- */
const SATIR: {w: string; em?: number}[][] = [[{w: 'onu'}, {w: 'alaya alarak,', em: 3}], [{w: 'kalpleri'}, {w: 'de'}, {w: 'gaflette', em: 6}], [{w: 'olarak'}, {w: 'dinlemesinler.'}]];
const Acikla8: React.FC<{t: number}> = ({t}) => {
	const V = sc5.ayet.vurguT;
	const {v1, v2: k} = score;
	const y = ip(t, [V + 0.05, V + 0.62], [890, 520], Easing.inOut(Easing.cubic));
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 6, color: C.gold, opacity: ip(t, [V + 0.5, V + 0.9], [0, 1])}}>
				ENBİYÂ SÛRESİ · 2-3. ÂYET
				<div style={{width: 160, height: 4, background: C.gold, margin: '16px auto 0', borderRadius: 2}} />
			</div>
			{SATIR.map((s, i) => (
				<div key={i} style={{position: 'absolute', left: 40, right: 40, top: y + i * 90, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: '90px', color: C.green}}>
					{i === 0 ? <span style={{position: 'absolute', transform: 'translateX(-52px)', opacity: ip(t, [V + 0.3, V + 0.8], [0, 1])}}>…</span> : null}
					{s.map((q) => {
						const u = q.em ? ip(t, [k[q.em - 1] - 0.1, k[q.em - 1] + 0.4], [0, 1], Easing.out(Easing.cubic)) : 0;
						const em = q.em || q.w === 'dinlemesinler.';
						return (
							<span key={q.w} style={{position: 'relative', display: 'inline-block', margin: '0 10px', ...(em ? {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 64, color: C.gold} : {})}}>
								{q.w}
								{u > 0 ? <span style={{position: 'absolute', left: 0, bottom: 4, height: 5, borderRadius: 3, width: `${100 * u}%`, background: C.gold2}} /> : null}
							</span>
						);
					})}
				</div>
			))}
			<div style={{position: 'absolute', left: 50, right: 50, top: 900}}>
				<Kinetic t={t} text="Dinlemiyorlar *demiyor.*" t0={V + 1} k={v1} size={66} color={C.green} emColor={C.gold} light />
			</div>
			<div style={{position: 'absolute', left: 50, right: 50, top: 1040}}>
				<Kinetic t={t} text="*Dinliyorlar…* ama |*alay ederek,* |kalpleri *başka yerde.*" t0={V + 2.5} k={k} size={66} color={C.green} emColor={C.gold} light />
			</div>
		</>
	);
};

/* ---------------- kapanış: kamera elden uzaklaşır, soru açık kalır ---------------- */
const Son8: React.FC<{t: number}> = ({t}) => {
	const T = 'Devam edecek…';
	const [a, b] = score.end.devam;
	const n = Math.round(ip(t, [a, b + 0.4], [0, T.length], (x) => x));
	const l = ip(t, [0.6, 1.15], [0, 1], Easing.out(Easing.cubic));
	return (
		<>
			<div style={{...TAM, filter: `blur(${ip(t, [0, 0.6], [0, 16])}px)`, transform: `scale(${1.64 + 0.02 * t + ip(t, [0, 0.9], [0, 0.3], Easing.inOut(Easing.cubic))})`, transformOrigin: `${ip(t, [0, 0.9], [72, 0], Easing.inOut(Easing.cubic))}% 56%`}}><Klip ad="soru-altin" f={76} /></div>
			<Perde o={ip(t, [0, 0.8], [0.95, 0.3])} />
			<Cover color="#0A1020" o={ip(t, [0, 0.6], [0, 0.55])} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 80, color: C.cream, textShadow: '0 3px 16px rgba(0,0,0,0.6)'}}>
				{T.slice(0, n)}
				<span style={{opacity: 0}}>{T.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 750, display: 'flex', justifyContent: 'center', opacity: l}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `translateY(${(1 - l) * 40}px)`, borderRadius: 64, boxShadow: '0 24px 50px rgba(20,20,10,0.35)'}} />
			</div>
		</>
	);
};

export const Film8: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const ara = (a: number, b: number) => f >= fr(a) && f < fr(b);
	const ay = ara(Z.ayet, Z.kosu + 0.4);
	// âyet sahnesi: mealden sonraki bekleyişte küçük atlama (hareketsiz an)
	const ta0 = t - Z.ayet + score.ayetKay;
	const ta = ta0 + ip(ta0, [9.2, 9.9], [0, score.ayetAtla], Easing.linear);
	const son = f >= fr(Z.son);
	const gun = !ara(Z.ayet, Z.kosu) && !son;
	return (
		<AbsoluteFill style={{background: C.cream}}>
			<Cekimler f={f} />
			{gun ? <Polen t={t} o={ara(Z.kopru, Z.oyun) ? 0.25 : 0.55} /> : null}
			{gun ? <Perde o={0.95} /> : null}
			{ara(Z.telefon, Z.dalgin) ? <Telefon balon={false} t={(tf(f - fr(Z.telefon)) + 510) / 30} /> : null}
			<Yazilar t={t} />
			{ara(Z.ayet - 0.4, Z.ayet) ? <Cover color="#EFE4CB" o={ip(t, [Z.ayet - 0.35, Z.ayet - 0.02], [0, 1])} /> : null}
			{ay ? <AbsoluteFill style={{opacity: ip(t, [Z.kosu, Z.kosu + 0.35], [1, 0])}}><Ayet5 t={Math.min(ta, 16.9)} vurgu={<Acikla8 t={ta} />} /></AbsoluteFill> : null}
			{son ? <Son8 t={t - Z.son} /> : null}
		</AbsoluteFill>
	);
};
