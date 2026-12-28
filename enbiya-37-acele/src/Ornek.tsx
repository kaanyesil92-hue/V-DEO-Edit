import React from 'react';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-ext-600.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-ext-800.css';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {Buyuk, Cocuk, Gun, Ic} from './Balon';

/** Örnek kareler: 0 pazartesi, 1 salı, 2 çarşamba, 3 perşembe, 4 açılış */
export const Ornek: React.FC = () => {
	const i = useCurrentFrame();
	const [h] = React.useState(() => delayRender());
	React.useEffect(() => {
		Promise.all(['800', '600'].map((w) => document.fonts.load(`${w} 40px Montserrat`, 'Aığşİç'))).then(() => continueRender(h));
	}, [h]);
	const v = {T: 1, a: 0, b: 9};
	return (
		<AbsoluteFill>
			<Img src={staticFile(`ornek-${['pzt', 'sal', 'car', 'per', 'per'][i]}.png`)} style={{width: '100%'}} />
			{i < 4 ? <Gun {...v} metin={['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe'][i]} /> : null}
			{i === 0 ? <Cocuk {...v} metin={'Bugün okulda\nbir kuş bulduk,\nuçamıy…'} uc={[760, 1150]} /> : null}
			{i === 1 ? <Buyuk {...v} metin={'Çabuk ol,\nservis geldi.'} acele /> : null}
			{i === 2 ? (<><Buyuk {...v} metin={'Sonra anlatırsın,\nçıkıyorum.'} acele /><Cocuk {...v} metin="Neyse." uc={[740, 1165]} soluk /></>) : null}
			{i === 3 ? (<><Buyuk {...v} metin={'Bugün okulda\nne yaptın?'} /><Ic {...v} metin="Kuş dün uçtu." uc={[740, 1068]} sag={190} /></>) : null}
			{i === 4 ? (<><Buyuk {...v} metin={'Bugün okulda\nne yaptın?'} /><Cocuk {...v} metin="Hiç." uc={[750, 1068]} sag={220} /></>) : null}
		</AbsoluteFill>
	);
};
