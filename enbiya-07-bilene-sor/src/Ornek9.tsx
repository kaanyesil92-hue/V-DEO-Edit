import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Grain, Kare, Kat, Kel, Satir, Toz} from './BileneSor';
import {Mesaj} from './Mesaj';
import {C, FONT, shadowTxt} from './lib';

/** v9 örnek kareleri. Çizimler public/ornek9/ (blender/yakin.py, cikmaz.py) */
const s = (x: string): Kel[] => x.split(' ').map((w) => [w.replace('*', ''), w.startsWith('*'), -1]);
const Alt: React.FC<{y: number; l: string[]; boy?: number}> = ({y, l, boy}) => <div style={{position: 'absolute', left: 0, right: 0, top: y}}>{l.map((x) => <Satir key={x} T={1} k={s(x)} boy={boy} />)}</div>;
const R: React.FC<{f: string; st?: React.CSSProperties}> = ({f, st}) => <Img src={staticFile(`ornek9/${f}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 1080, ...st}} />;
const Band: React.FC<{y?: number}> = ({y = 1040}) => <Kat s={{top: y, background: 'linear-gradient(transparent, rgba(12,8,6,0.52) 26%, rgba(12,8,6,0.68) 55%, rgba(12,8,6,0.72))'}} />;
export const Ornek9: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#0E0A07', overflow: 'hidden'}}>
			{f === 0 ? <><Kare set="kuru_dur" k={20} s={{filter: 'blur(9px) saturate(0.9)', transform: 'scale(1.06)'}} /><R f="kuru"  /><Band /><Alt y={1300} l={['Bu arı yolu *ezbere biliyor.', 'Ama bahçesi *kurumuş.']} /></> : null}
			{f === 1 ? <><Kare set="mor_dongu" k={2} s={{filter: 'blur(1.5px)', transform: 'scale(1.03)'}} /><R f="polen" st={{width: 1180, left: -40, top: 150}} /><Toz T={3} renk="#FFD88A" o={0.8} /><Band /><Alt y={1300} l={['Hiç görmediği çiçeği *buldu.', 'Kovana *polenle döndü.']} /></> : null}
			{f === 2 ? <><R f="ara" /><Band /><Alt y={1300} l={['Hedefimize giderken', 'biz de bazen', '*çıkmaz *sokakta kalırız.']} /></> : null}
			{f === 3 ? <><R f="kapali" /><Band /><Alt y={1300} l={['*“Zaten *biliyorum” dedikçe', 'kapıyı kendimize *kapatırız.']} /></> : null}
			{f === 4 ? <><R f="acik" /><Band y={1270} />
				<div style={{position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: C.glow, textShadow: shadowTxt}}>ENBİYÂ SÛRESİ · 7. ÂYET</div>
				<Alt y={1456} boy={66} l={['“…Eğer bilmiyorsanız', '*ilim *sahiplerine *sorun.”']} /></> : null}
			{f === 5 ? <><Mesaj T={2} yazi={'Hocam, bunu\nbilmiyorum. Size\nsorabilir miyim?'} ok={1} klavye={0} k={44} satir={3} cubuk /><Alt y={430} boy={68} l={['Bizi sormaktan', '*alıkoyan *ne?']} /></> : null}
			<Grain />
		</AbsoluteFill>
	);
};
