import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-600.css';
import '@fontsource/montserrat/latin-ext-700.css';
import '@fontsource/montserrat/latin-ext-800.css';
import '@fontsource/playfair-display/latin-700-italic.css';
import '@fontsource/playfair-display/latin-ext-700-italic.css';
import {Buyuk, Cocuk, Gun, Ic} from './Balon';
import {C, FONT, Kinetic, ip, shadowTxt} from './lib';

export const SURE = 44;
const MEAL = 33.6, SORU = 37.7, LOGO = 41.4;

const Logo: React.FC<{T: number}> = ({T}) => {
	const l = ip(T, [LOGO + 0.5, LOGO + 0.9], [0, 1], Easing.out(Easing.cubic));
	return (
		<AbsoluteFill style={{opacity: ip(T, [LOGO, LOGO + 0.4], [0, 1]), background: `radial-gradient(ellipse at 50% 42%, #FFFCF2 0%, ${C.cream} 45%, ${C.cream2} 100%)`}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 78, color: C.green, opacity: ip(T, [LOGO + 0.35, LOGO + 0.65], [0, 1])}}>Devam edecek…</div>
			<div style={{position: 'absolute', left: 234, top: 729, width: 612, height: 612, borderRadius: 74, overflow: 'hidden', opacity: l, transform: `translateY(${30 * (1 - l)}px) scale(${0.97 + 0.03 * l + 0.01 * (T - LOGO)})`, boxShadow: '0 18px 40px rgba(23,54,46,0.28)'}}>
				<Img src={staticFile('logo.png')} style={{width: 628, margin: -8}} />
			</div>
		</AbsoluteFill>
	);
};

export const Hic: React.FC = () => {
	const [h] = React.useState(() => delayRender('yazı tipleri'));
	React.useEffect(() => {
		Promise.all(['800 40px Montserrat', '700 40px Montserrat', '600 40px Montserrat', 'italic 700 40px "Playfair Display"'].map((x) => document.fonts.load(x, 'Aığşİç'))).then(() => continueRender(h));
	}, [h]);
	const T = useCurrentFrame() / 30;
	return (
		<AbsoluteFill style={{background: '#0B1412', overflow: 'hidden'}}>
			<OffthreadVideo src={staticFile('zemin.mp4')} muted style={{width: 1080, height: 1920}} />
			{/* açılış: perşembe, ama henüz söylenmez */}
			<Buyuk T={T} a={-1} b={3.4} metin={'Bugün okulda\nne yaptın?'} />
			<Cocuk T={T} a={1} b={3.4} metin="Hiç." uc={[750, 1068]} sag={220} />
			<Gun T={T} a={3.5} b={5.3} metin="Üç gün önce" />
			{/* pazartesi */}
			<Gun T={T} a={5.35} b={11.1} metin="Pazartesi" />
			<Cocuk T={T} a={5.6} tam={6.5} b={9.0} metin={'Bugün okulda\nbir kuş bulduk,\nuçamıy…'} uc={[750, 1105]} kesik />
			<Buyuk T={T} a={9.0} b={11.0} metin={'Hadi,\nacelemiz var.'} acele />
			{/* salı */}
			<Gun T={T} a={11.25} b={16.1} metin="Salı" />
			<Cocuk T={T} a={11.55} tam={12.2} b={14.05} metin={'Kuşa yem\ngötürüyorum,\nbelki…'} uc={[770, 1045]} kesik />
			<Buyuk T={T} a={14.05} b={16.0} metin={'Çabuk ol,\nservis geldi.'} acele />
			{/* çarşamba */}
			<Gun T={T} a={16.25} b={21.9} metin="Çarşamba" />
			<Cocuk T={T} a={16.5} tam={16.9} b={18.45} metin="Kuş bugün…" uc={[740, 1165]} kesik />
			<Buyuk T={T} a={18.45} b={21.8} metin={'Sonra anlatırsın,\nçıkıyorum.'} acele />
			<Cocuk T={T} a={20.3} b={21.95} metin="Neyse." uc={[740, 1165]} soluk />
			{/* perşembe */}
			<Gun T={T} a={22.3} b={30.2} metin="Perşembe" />
			<Buyuk T={T} a={22.7} b={30.2} metin={'Bugün okulda\nne yaptın?'} />
			<Ic T={T} a={24.4} b={26.9} metin="Kuş dün uçtu." uc={[740, 1068]} sag={190} />
			<Cocuk T={T} a={27.9} b={30.2} metin="Hiç." uc={[750, 1068]} sag={220} />
			{/* meal */}
			{T > MEAL - 0.1 && T < SORU ? (
				<div style={{position: 'absolute', left: 90, right: 90, top: 560, opacity: ip(T, [37.2, 37.5], [1, 0])}}>
					<Kinetic t={T} t0={MEAL} step={0.07} text="“İnsan *çok_aceleci* (tez_canlı) yaratılmıştır.”" size={88} color={C.cream} emColor={C.glow} />
					<div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 52, color: C.cream, marginTop: 40, textShadow: shadowTxt, opacity: ip(T, [MEAL + 0.45, MEAL + 0.75], [0, 1])}}>Enbiyâ Sûresi, 37. âyet</div>
				</div>
			) : null}
			{/* soru: çocuğun balonu boş, bekliyor */}
			{T > SORU - 0.1 ? (
				<>
					<div style={{position: 'absolute', left: 90, right: 150, top: 330, opacity: ip(T, [41.0, 41.35], [1, 0])}}>
						<Kinetic t={T} t0={SORU} step={0.07} text="En_son_kimin" size={86} color={C.cream} emColor={C.glow} />
						<Kinetic t={T} t0={SORU + 0.15} step={0.09} text="sözü *yarım_kaldı?*" size={86} color={C.cream} emColor={C.glow} />
					</div>
					<Cocuk T={T} a={38.3} b={41.0} metin="          " uc={[750, 1068]} sag={190} />
				</>
			) : null}
			{T > LOGO - 0.05 ? <Logo T={T} /> : null}
		</AbsoluteFill>
	);
};
