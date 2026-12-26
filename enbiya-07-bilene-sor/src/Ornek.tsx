import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ETIKET, Grain, Kare, Kat, Kel, Ok, Satir, Toz} from './BileneSor';
import {Mesaj} from './Mesaj';
import YER from './yer.json';

const s = (x: string): Kel[] => x.split(' ').map((w) => [w.replace('*', ''), w.startsWith('*'), -1]);
const Alt: React.FC<{y: number; l: string[]; boy?: number}> = ({y, l, boy}) => <div style={{position: 'absolute', left: 0, right: 0, top: y}}>{l.map((x) => <Satir key={x} T={1} k={s(x)} boy={boy} />)}</div>;
const [zx, zy] = YER.biz, [bx, by] = YER.bas;
/** ışık dansçıdan bizim arıya geçer, ok onun önünden çıkar */
const Z = 1.55, SY = 830 - zy * Z; // karenin sol kenarı ekranın sol kenarında: bizim arı kanatlarıyla tam görünür
const Izler: React.FC = () => {
	const m = `radial-gradient(ellipse 270px 235px at ${zx + 5}px ${zy - 10}px, black 35%, rgba(0,0,0,0.55) 68%, transparent 100%)`;
	return (
		<>
			<Kat s={{transform: `translate(0px, ${SY}px) scale(${Z})`, transformOrigin: '0 0'}}>
				<Kare set="kovan" k={20} s={{filter: 'brightness(0.3) saturate(0.8)'}} />
				<Kare set="kovan" k={20} s={{filter: 'brightness(1.2)', maskImage: m, WebkitMaskImage: m}} />
				<Kat s={{transform: `translate(${zx - 30 - bx}px, ${zy - 135 - by}px)`}}><Ok boy={0.52} o={1} /></Kat>
			</Kat>
			<Kat s={{top: 1060, background: 'linear-gradient(transparent, rgba(10,7,6,0.60) 24%, rgba(10,7,6,0.70) 50%, rgba(10,7,6,0.62))'}} />
			<div style={{...ETIKET, fontSize: 68, left: zx * Z + 185, top: zy * Z + SY + 40}}>bizim arı</div>
			<Alt y={1290} l={['Bizim arı bu dansı', 'kovanda *izledi.']} />
		</>
	);
};
const M = 'Hocam, bir şey\nsoracaktım.';
export const Ornek: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#0E0A07', overflow: 'hidden'}}>
			{f === 0 ? <Izler /> : null}
			{f === 1 ? <><Mesaj T={1} yazi={M} ok={0.55} k={12} /><Alt y={430} boy={68} l={['Peki biz', '*danışıyor *muyuz?']} /></> : null}
			{f === 2 ? <><Mesaj T={1.6} yazi={M.slice(0, 18)} bas="sil" k={30} /><Alt y={430} boy={68} l={['Yoksa *her *şeyi', 'biliyor muyuz?']} /></> : null}
			{f === 3 ? <><Mesaj T={2} yazi={M} ok={1} klavye={0} k={44} /><Alt y={430} boy={62} l={['Bizi bir bilene danışmaktan', '*alıkoyan *ne?']} /></> : null}
			{f === 0 ? <Toz T={3} renk="#FFE2A8" o={0.75} /> : null}
			<Grain />
		</AbsoluteFill>
	);
};
