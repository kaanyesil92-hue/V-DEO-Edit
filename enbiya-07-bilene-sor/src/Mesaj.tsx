import React from 'react';
import {C, FONT, W} from './lib';
import {Kare, Kat} from './BileneSor';

/** izleyicinin kendi telefonu: mesaj ekranı bütün kareyi kaplar. yazi: o an kutuda duran metin; bas: basılan tuş; ok: gönder okunun parlaklığı (0-1) */
const SIRA = ['qwertyuıopğü', 'asdfghjklşi', 'zxcvbnmöç'];
const KY = 1150, KH = 142, AR = 10, KW = (W - 24 - 11 * AR) / 12;
const tusRenk = (b: boolean): React.CSSProperties => ({
	background: b ? 'linear-gradient(#FFF6DF, #F0DDB0)' : 'linear-gradient(rgba(255,255,255,0.235), rgba(255,255,255,0.155))',
	color: b ? '#2A1B33' : '#FBF6FF',
	boxShadow: b ? '0 0 34px rgba(255,214,140,0.55), 0 5px 0 rgba(0,0,0,0.35)' : 'inset 0 2px 0 rgba(255,255,255,0.22), 0 5px 0 rgba(12,6,20,0.45)',
});
const Tus: React.FC<{x: number; y: number; w: number; b?: boolean; boy?: number; soluk?: boolean; children?: React.ReactNode}> = ({x, y, w, b = false, boy = 50, soluk, children}) => (
	<div style={{position: 'absolute', left: x, top: y - (b ? 5 : 0), width: w, height: KH - 26, borderRadius: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: boy, transform: b ? 'scale(1.07)' : undefined, zIndex: b ? 2 : 1, ...tusRenk(b), ...(soluk && !b ? {background: 'rgba(20,10,32,0.42)'} : {})}}>{children}</div>
);
const Klavye: React.FC<{bas?: string}> = ({bas}) => {
	const sil = bas === 'sil', bs = (bas ?? '').toLocaleLowerCase('tr');
	return (
		<>
			{SIRA.map((s, r) => {
				const n = s.length, top = n * KW + (n - 1) * AR, x0 = (W - top) / 2;
				return [...s].map((h, i) => <Tus key={h} x={x0 + i * (KW + AR)} y={KY + r * KH} w={KW} b={bs === h}>{h}</Tus>);
			})}
			<Tus x={12} y={KY + 2 * KH} w={112} soluk>
				<svg width={50} height={50} viewBox="0 0 50 50"><path d="M25 6 L45 27 L34 27 L34 43 L16 43 L16 27 L5 27Z" fill="none" stroke="#FBF6FF" strokeWidth={4} strokeLinejoin="round" /></svg>
			</Tus>
			<Tus x={W - 124} y={KY + 2 * KH} w={112} soluk b={sil}>
				<svg width={66} height={50} viewBox="0 0 66 50"><path d="M20 6 L61 6 L61 44 L20 44 L4 25Z" fill="none" stroke={sil ? '#2A1B33' : '#FBF6FF'} strokeWidth={4.5} strokeLinejoin="round" /><path d="M31 17 L47 33 M47 17 L31 33" stroke={sil ? '#2A1B33' : '#FBF6FF'} strokeWidth={4.5} strokeLinecap="round" /></svg>
			</Tus>
			<Tus x={12} y={KY + 3 * KH} w={150} boy={38} soluk>123</Tus>
			<Tus x={172} y={KY + 3 * KH} w={86} b={bs === ','}>,</Tus>
			<Tus x={268} y={KY + 3 * KH} w={528} b={bs === ' '} boy={34}><span style={{opacity: 0.6}}>Türkçe</span></Tus>
			<Tus x={806} y={KY + 3 * KH} w={86} b={bs === '.'}>.</Tus>
			<Tus x={902} y={KY + 3 * KH} w={166} soluk>
				<svg width={60} height={44} viewBox="0 0 60 44"><path d="M54 5 L54 24 L10 24 M22 11 L9 24 L22 37" fill="none" stroke="#FBF6FF" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" /></svg>
			</Tus>
		</>
	);
};
/** kovandaki altın okun aynısı, gönder düğmesi olarak (zemin daire değil, köşeli tuş: tek göz kuralı) */
const GonderOk: React.FC<{ok: number; gir?: number}> = ({ok, gir = 1}) => (
	<div style={{position: 'absolute', left: 816, top: 846, width: 150, height: 186}}>
		<div style={{position: 'absolute', inset: 0, opacity: Math.max(0, gir * 2 - 1), borderRadius: 38, background: 'linear-gradient(#5A3580, #3A1D59)', boxShadow: `0 0 ${70 * ok}px rgba(255,196,96,${0.75 * ok}), inset 0 2px 0 rgba(255,255,255,0.25), 0 14px 36px rgba(8,2,16,0.5)`}} />
		{/* arının yolundaki altın ok küçülüp gönder okuna dönüşür */}
		<svg width={150} height={186} viewBox="-75 -93 150 186" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transform: `translate(${-351 * (1 - gir)}px, ${120 * (1 - gir)}px) scale(${1 + 1.5 * (1 - gir)})`, filter: `drop-shadow(0 0 ${18 * ok}px rgba(255,190,80,${0.9 * ok}))`}}>
			<polygon points="-11,60 -17,-10 -45,-10 0,-64 45,-10 17,-10 11,60" fill={ok > 0.02 ? '#FFE3A3' : '#C9BFD2'} opacity={0.4 + 0.6 * ok} />
		</svg>
	</div>
);
/** ekran açılmadan önce, arının yolunun üstünde duran altın ok (GonderOk'un ilk hâli) */
export const YolOku: React.FC<{o: number}> = ({o}) => (o <= 0 ? null : <div style={{position: 'absolute', inset: 0, opacity: o}}><GonderOk ok={1} gir={0} /></div>);
export const Mesaj: React.FC<{T: number; yazi: string; imlec?: boolean; bas?: string; ok?: number; k?: number; klavye?: number; gir?: number; satir?: number; cubuk?: boolean; zemin?: string; cevrim?: number}> = ({T, yazi, imlec = true, bas, ok = 0, k = 0, klavye = 1, gir = 1, satir = 2, cubuk = false, zemin = 'mor_dongu', cevrim}) => (
	<Kat s={{background: '#170D22'}}>
		<Kare set={zemin} k={k} s={{transform: `translateY(${-40 * gir}px) scale(${1 + 0.14 * gir + 0.004 * Math.min(T, 8) * gir})`, transformOrigin: '540px 620px', filter: gir > 0.02 ? `blur(${3 * gir}px) saturate(${1 + 0.12 * gir}) brightness(${1 + 0.02 * gir})` : undefined}} />
		<Kat s={{opacity: gir, background: 'linear-gradient(rgba(30,14,48,0.6) 0, rgba(46,20,60,0.34) 330px, rgba(46,20,60,0.40) 600px, rgba(30,14,48,0.10) 760px, rgba(30,14,48,0.12) 1920px)'}} />
		{/* üst çubuk: karşıdaki belli ve orada */}
		<Kat s={{transform: `translateY(${-340 * (1 - gir)}px)`}}>
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 330, background: 'linear-gradient(rgba(40,22,60,0.90), rgba(56,34,80,0.72))', boxShadow: '0 2px 0 rgba(255,255,255,0.10), 0 18px 40px rgba(10,4,18,0.35)'}} />
		<div style={{position: 'absolute', left: 54, top: 44, fontFamily: FONT, fontWeight: 700, fontSize: 38, color: 'rgba(251,246,255,0.85)'}}>21:47</div>
		<svg width={150} height={44} style={{position: 'absolute', right: 50, top: 46}}>
			{[12, 20, 28, 36].map((h, i) => <rect key={i} x={i * 13} y={40 - h} width={8} height={h} rx={2} fill="#FBF6FF" opacity={0.85} />)}
			<rect x={74} y={9} width={60} height={30} rx={8} fill="none" stroke="#FBF6FF" strokeWidth={3.5} opacity={0.85} /><rect x={80} y={15} width={36} height={18} rx={3} fill="#FBF6FF" opacity={0.85} /><rect x={137} y={18} width={5} height={12} rx={2} fill="#FBF6FF" opacity={0.85} />
		</svg>
		<svg width={40} height={64} style={{position: 'absolute', left: 54, top: 180}}><path d="M32 6 L8 32 L32 58" stroke="#FFE3A3" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
		<div style={{position: 'absolute', left: 132, top: 150, fontFamily: FONT, fontWeight: 800, fontSize: 66, color: C.cream, opacity: cevrim ? 0 : 1}}>Hocam</div>
		<div style={{position: 'absolute', left: 135, top: 236, fontFamily: FONT, fontWeight: 700, fontSize: 36, color: '#B9E6B4', opacity: cevrim === undefined ? 1 : cevrim ? 0 : 0.38}}>çevrimiçi</div>
		</Kat>
		{/* klavye kapanınca (klavye=0) tarla görünür, yalnız mesaj ve ok kalır */}
		<Kat s={{opacity: (1 - klavye) * gir, background: 'linear-gradient(transparent 780px, rgba(24,10,38,0.35) 1100px, rgba(18,8,30,0.80) 1920px)'}} />
		{/* yazı kutusu; cubuk: kutu ve gönder tuşu tek yazma çubuğunda, ortada (henüz gönderilmedi) */}
		<Kat s={{transform: cubuk ? 'translateX(27px)' : undefined}}>
		{cubuk ? <div style={{position: 'absolute', opacity: gir, left: 30, top: 770 - 88 * (satir - 2), width: 966, height: 292 + 88 * (satir - 2), borderRadius: 66, background: 'linear-gradient(rgba(62,38,92,0.96), rgba(40,22,62,0.97))', boxShadow: '0 20px 60px rgba(8,2,16,0.55), inset 0 2px 0 rgba(255,255,255,0.18)'}} /> : null}
		<div style={{opacity: Math.min(1, gir * 1.6), transform: `translateX(${-120 * (1 - gir)}px) scale(${0.94 + 0.06 * gir})`, position: 'absolute', left: 60, top: 800 - 88 * (satir - 2), width: 734, height: 232 + 88 * (satir - 2), borderRadius: 44, background: 'linear-gradient(#FFFDF8, #F3ECE2)', boxShadow: `0 0 ${50 * ok}px rgba(255,200,110,${0.4 * ok}), 0 16px 44px rgba(8,2,16,0.55), inset 0 -3px 0 rgba(120,90,60,0.12)`, boxSizing: 'border-box', padding: '26px 0 0 44px', fontFamily: FONT, fontWeight: 700, fontSize: 70, lineHeight: '88px', letterSpacing: -0.5, color: '#2A1B33', whiteSpace: 'pre'}}>
			{yazi}
			<span style={{display: 'inline-block', verticalAlign: 'middle', width: 7, height: 76, marginTop: -10, borderRadius: 3, marginLeft: 6, background: '#C98A1B', opacity: imlec ? 1 : 0}} />
			{yazi ? null : <span style={{color: 'rgba(42,27,51,0.38)', marginLeft: 12}}>Mesaj yaz</span>}
		</div>
		{zemin === 'tikali' ? <Kat s={{opacity: gir}}><GonderOk ok={ok} /></Kat> : <GonderOk ok={ok} gir={gir} />}
		</Kat>
		{klavye > 0.01 ? <Kat s={{transform: `translateY(${(1 - klavye) * 860}px) scale(0.9)`, transformOrigin: `540px ${KY}px`}}>
			<div style={{position: 'absolute', left: -80, right: -80, top: KY - 42, height: 1100, background: 'linear-gradient(rgba(36,19,56,0.88), rgba(20,10,32,0.96))', boxShadow: '0 -2px 0 rgba(255,255,255,0.10)'}} />
			<Klavye bas={bas} />
		</Kat> : null}
		{/* cam: pencereden vuran eğik yansıma, kenarlara doğru kararma */}
		<Kat s={{inset: -120, opacity: gir, background: 'linear-gradient(112deg, transparent 12%, rgba(255,240,215,0.10) 34%, transparent 56%)', transform: `translateX(${40 * Math.sin(T * 0.5)}px)`}} />
		<Kat s={{opacity: gir, background: 'radial-gradient(ellipse 90% 75% at 50% 48%, transparent 62%, rgba(8,3,14,0.42) 100%)'}} />
		{/* "yanı başımızda": ekran kararır, "Hocam · çevrimiçi" satırı büyüyüp aydınlanır */}
		{cevrim ? <>
			<Kat s={{opacity: 0.66 * cevrim, background: 'linear-gradient(transparent 300px, #0C0514 420px)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 330, opacity: cevrim, background: 'linear-gradient(#4A2C6C, #6A4592)', boxShadow: `0 0 ${90 * cevrim}px rgba(255,214,140,0.45)`}} />
			<div style={{position: 'absolute', left: 132, top: 150, transformOrigin: '0 60%', transform: `scale(${1 + 0.32 * cevrim}) translateY(${-18 * cevrim}px)`, whiteSpace: 'nowrap', fontFamily: FONT}}>
				<div style={{fontWeight: 800, fontSize: 66, lineHeight: 1.22, color: '#FFFDF6'}}>Hocam</div>
				<div style={{fontWeight: 800, fontSize: 40, opacity: 0.38 + 0.62 * cevrim, color: '#A8F59E', textShadow: '0 0 24px rgba(150,245,140,0.7)'}}>çevrimiçi</div>
			</div>
		</> : null}
	</Kat>
);
