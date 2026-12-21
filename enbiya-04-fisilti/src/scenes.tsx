import React from 'react';
import {Easing, Img, staticFile} from 'remotion';
import {C, Cover, FONT, H, Kinetic, OX, OY, SERIF, W, glowGold, ip, kf} from './lib';
import score from './score.json';

const mixHex = (a: string, b: string, k: number) => {
	const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const [x, y] = [p(a), p(b)];
	return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`;
};
const L: React.FC<{name: string; style?: React.CSSProperties}> = ({name, style}) => (
	<Img src={staticFile(`layers/${name}.png`)} style={{position: 'absolute', left: -OX, top: -OY, width: W + 2 * OX, height: H + 2 * OY, ...style}} />
);
type Cam = {x: number; y: number; z: number};
const camT = (c: Cam) => `translate(${W / 2}px,${H / 2}px) scale(${c.z}) translate(${-c.x}px,${-c.y}px)`;
const WorldBox: React.FC<{cam: Cam; children: React.ReactNode; style?: React.CSSProperties}> = ({cam, children, style}) => (
	<div style={{position: 'absolute', inset: 0, overflow: 'hidden', ...style}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: camT(cam)}}>{children}</div>
	</div>
);

export const WHISPER = 'Bu da ancak sizin gibi bir insan…';

/* ---------------- fısıltı baloncuğu ---------------- */
export const Bubble: React.FC<{text?: string; blur?: number; w?: number; size?: number; glow?: number; dots?: boolean; style?: React.CSSProperties}> = ({
	text = WHISPER,
	blur = 0,
	w = 760,
	size = 58,
	glow = 0.6,
	dots = false,
	style,
}) => (
	<div style={{width: w, ...style}}>
		<div
			style={{
				background: 'linear-gradient(180deg,#FFFBF0,#F3E7CC)',
				border: `5px solid ${C.gold2}`,
				borderRadius: 60,
				padding: dots ? '18px 30px' : '44px 52px',
				boxShadow: `0 0 ${50 * glow}px rgba(255,200,100,${0.55 * glow}), 0 18px 40px rgba(0,0,0,0.45)`,
				textAlign: 'center',
			}}
		>
			<div style={{fontFamily: dots ? FONT : SERIF, fontStyle: dots ? undefined : 'italic', fontWeight: dots ? 900 : 700, fontSize: size, lineHeight: 1.22, color: C.green, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, letterSpacing: dots ? 10 : undefined}}>
				{dots ? '•••' : text}
			</div>
		</div>
		<div style={{width: 0, height: 0, margin: '-3px auto 0', borderLeft: '26px solid transparent', borderRight: '26px solid transparent', borderTop: `34px solid ${C.gold2}`}} />
	</div>
);

/* ---------------- tepeden 4 baş (yüzsüz) ---------------- */
const HC = [540, 1180];
const HEADS = [
	{a: -2.2, cloth: '#3B3F4A', hair: '#1E1B19'},
	{a: -0.9, cloth: '#4A3A30', hair: '#2A211B'},
	{a: 0.5, cloth: '#2F3B36', hair: '#191715'},
	{a: 2.0, cloth: '#45404A', hair: '#231E1C'},
];
const Huddle: React.FC<{t: number; lean?: number}> = ({t, lean = 1}) => (
	<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
		<defs>
			<radialGradient id="moonglow" cx="50%" cy="50%" r="50%">
				<stop offset="0" stopColor="#C9D6F0" stopOpacity={0.18} />
				<stop offset="1" stopColor="#C9D6F0" stopOpacity={0} />
			</radialGradient>
		</defs>
		<circle cx={HC[0]} cy={HC[1]} r={300} fill="url(#moonglow)" />
		<g transform={`translate(${HC[0]},${HC[1]}) scale(1.4) translate(${-HC[0]},${-HC[1]})`}>
		{HEADS.map((h, i) => {
			const r = 74 - 8 * lean + Math.sin(t * 1.3 + i) * 2;
			const x = HC[0] + Math.cos(h.a) * r;
			const y = HC[1] + Math.sin(h.a) * r;
			const rot = (h.a * 180) / Math.PI + 90;
			return (
				<g key={i}>
					<ellipse cx={x + 16} cy={y + 12} rx={38} ry={24} transform={`rotate(${rot} ${x + 16} ${y + 12})`} fill="#05070C" opacity={0.45} />
					<g transform={`translate(${x},${y}) rotate(${rot})`}>
						<ellipse cx={0} cy={6} rx={34} ry={19} fill={h.cloth} />
						<ellipse cx={-6} cy={2} rx={22} ry={9} fill="#9FB0D0" opacity={0.12} />
						<ellipse cx={-15} cy={-10} rx={8} ry={12} fill={h.cloth} transform="rotate(30 -15 -10)" />
						<ellipse cx={15} cy={-10} rx={8} ry={12} fill={h.cloth} transform="rotate(-30 15 -10)" />
						<circle cx={0} cy={-4} r={15} fill={h.hair} />
						<ellipse cx={-4} cy={-9} rx={7} ry={4} fill="#B8C6E4" opacity={0.18} />
					</g>
				</g>
			);
		})}
		</g>
	</svg>
);
const NightGrade: React.FC = () => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
		<defs>
			<radialGradient id="nv" cx="50%" cy="55%" r="72%">
				<stop offset="0.45" stopColor="#000" stopOpacity={0} />
				<stop offset="1" stopColor="#02040A" stopOpacity={0.75} />
			</radialGradient>
		</defs>
		<rect width={W} height={H} fill="#1C2850" opacity={0.18} style={{mixBlendMode: 'soft-light'}} />
		<rect width={W} height={H} fill="url(#nv)" />
	</svg>
);

/* =========================================================
   KANCA + GECE (0–9 sn, tek kesintisiz plan)
   ========================================================= */
export const Night: React.FC<{T: number}> = ({T}) => {
	const cam = {x: 540, y: kf(T, [[0, 1150], [3, 1160], [6.5, 1100]]), z: kf(T, [[0, 1.75], [3, 1.62], [6.5, 1.0]])};
	const blur = T < 3 ? ip(T, [1.45, 2.7], [13, 0], Easing.out(Easing.cubic)) : ip(T, [3.2, 5.5], [0, 7]);
	// baloncuk ekran konumu: kancada büyük, gecede başların üstünde küçülür; sonra yükselir
	const sc = kf(T, [[0, 1.0], [3, 1.0], [6.5, 0.62], [7.2, 0.62], [8.6, 0.3]]);
	const by = kf(T, [[0, 640], [3, 640], [6.5, 780], [7.2, 780], [8.6, -120]], Easing.in(Easing.cubic));
	const gl = 0.6 + ip(T, [1.45, 2.4], [0, 0.6]) - ip(T, [2.6, 3.6], [0, 0.5]) + ip(T, [7.0, 8.0], [0, 0.8]);
	const trail = ip(T, [7.2, 8.6], [0, 1]);
	return (
		<>
			<WorldBox cam={cam} style={{background: '#0A0D14'}}>
				<L name="st_ground" />
				<Huddle t={T} lean={ip(T, [0, 6], [1, 0.6])} />
			</WorldBox>
			<NightGrade />
			{trail > 0 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<path d={`M540,1100 C 560,${900 - 200 * trail} 500,${600 - 300 * trail} 540,${by + 120}`} stroke="#FFD27A" strokeWidth={6} fill="none" opacity={0.7 * (1 - ip(T, [8.4, 9], [0, 1]))} style={{filter: 'drop-shadow(0 0 10px #FFB040)'}} strokeLinecap="round" />
				</svg>
			) : null}
			<div style={{position: 'absolute', left: 0, right: 0, top: by, display: 'flex', justifyContent: 'center', transform: `scale(${sc})`, transformOrigin: '50% 50%'}}>
				<Bubble blur={blur} glow={gl} />
			</div>
			<Cover color="#000" o={ip(T, [8.55, 9.0], [0, 1])} />
		</>
	);
};
export const Kanca: React.FC<{t: number}> = ({t}) => <Night T={t} />;
export const Gece: React.FC<{t: number}> = ({t}) => <Night T={t + 3} />;

/* =========================================================
   YOLCULUK (9–20): parşömen → sayfalar/yıllar → basılı sayfa → telefon → bu video
   ========================================================= */
const AR3 = [
	['لَاهِيَةً', 'قُلُوبُهُمْۜ', 'وَاَسَرُّوا', 'النَّجْوٰىۗ'],
	['اَلَّذ۪ينَ', 'ظَلَمُواۗ', 'هَلْ', 'هٰذَٓا', 'اِلَّا', 'بَشَرٌ', 'مِثْلُكُمْۚ'],
	['اَفَتَأْتُونَ', 'السِّحْرَ', 'وَاَنْتُمْ', 'تُبْصِرُونَ'],
];
const AR2 = 'مَا يَأْت۪يهِمْ مِنْ ذِكْرٍ مِنْ رَبِّهِمْ مُحْدَثٍ اِلَّا اسْتَمَعُوهُ وَهُمْ يَلْعَبُونَۙ';
const AR4 = 'قَالَ رَبّ۪ي يَعْلَمُ الْقَوْلَ فِي السَّمَٓاءِ وَالْاَرْضِۘ وَهُوَ السَّم۪يعُ الْعَل۪يمُ';
const isKey = (li: number, wi: number) => li === 0 && (wi === 2 || wi === 3);

/** el yazması: satırlar sağdan sola mürekkeple yazılır */
const Manuscript: React.FC<{t: number}> = ({t}) => {
	const g = ip(t, [1.55, 2.3], [0, 1]);
	return (
		<div style={{position: 'absolute', left: 150, right: 150, top: 560, direction: 'rtl', textAlign: 'center', fontFamily: 'Amiri, serif', fontSize: 64, lineHeight: '150px', color: '#3A2412'}}>
			{AR3.map((ws, li) => {
				const p = ip(t, [0.15 + li * 0.45, 0.6 + li * 0.45], [0, 1], (x) => x);
				return (
					<div key={li} style={{clipPath: `inset(0 0 0 ${(1 - p) * 100}%)`, opacity: 0.92}}>
						{ws.map((w, wi) => (
							<span
								key={wi}
								style={
									isKey(li, wi)
										? {color: mixHex('#3A2412', '#B07A12', g), textShadow: g > 0 ? `0 0 ${22 * g}px rgba(255,190,80,${0.8 * g})` : undefined}
										: {opacity: 1 - 0.4 * g}
								}
							>
								{w}{' '}
							</span>
						))}
					</div>
				);
			})}
			<div style={{direction: 'ltr', fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: '#7A5A2A', marginTop: 30, opacity: g}}>"gizlice konuştular"</div>
		</div>
	);
};
const Printed: React.FC<{hl: number}> = ({hl}) => (
	<div style={{position: 'absolute', left: 170, right: 170, top: 430, direction: 'rtl', textAlign: 'justify', textAlignLast: 'center', fontFamily: 'Amiri, serif', fontSize: 50, lineHeight: '112px', color: '#1B1A16'}}>
		<div style={{direction: 'ltr', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 26, letterSpacing: 6, color: '#8A6420', marginBottom: 26}}>ENBİYÂ SÛRESİ</div>
		<span style={{opacity: 0.55}}>{AR2} </span>
		<Marker n="٢" />{' '}
		{AR3.map((ws, li) =>
			ws.map((w, wi) => (
				<span key={`${li}-${wi}`} style={isKey(li, wi) ? {color: mixHex('#1B1A16', '#B07A12', hl), background: `rgba(255,214,120,${0.35 * hl})`, borderRadius: 10} : {opacity: 1 - 0.3 * hl}}>
					{w}{' '}
				</span>
			)),
		)}
		<Marker n="٣" />{' '}
		<span style={{opacity: 0.55}}>{AR4} </span>
		<Marker n="٤" />
	</div>
);
const Marker: React.FC<{n: string}> = ({n}) => (
	<span style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 58, height: 58, borderRadius: 29, border: '3px solid #A07830', fontSize: 30, lineHeight: 1, color: '#7A5A20', verticalAlign: 'middle', margin: '0 6px'}}>{n}</span>
);
/** telefon ekranındaki Türkçe meal (3. âyet, Diyanet) */
const MealScreen: React.FC<{hl: number}> = ({hl}) => (
	<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#FBF6EA,#EFE5CF)'}}>
		<div style={{position: 'absolute', left: 90, right: 90, top: 520, fontFamily: FONT, color: C.green}}>
			<div style={{fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.gold, marginBottom: 40}}>ENBİYÂ · 3</div>
			<div style={{fontWeight: 700, fontSize: 58, lineHeight: 1.35}}>
				O zulmedenler{' '}
				<span style={{background: `rgba(255,205,110,${0.6 * hl})`, borderRadius: 12, padding: '0 6px', color: mixHex(C.green, '#8A5A00', hl)}}>gizlice şöyle konuştular:</span> "Bu da ancak sizin gibi bir insan. Şimdi siz göz göre göre sihre mi kapılacaksınız?"
			</div>
		</div>
	</div>
);
/** bu videonun ilk karesi (telefon içinde) */
const MetaScreen: React.FC = () => (
	<div style={{position: 'absolute', inset: 0, background: '#0A0D14', overflow: 'hidden'}}>
		<Night T={2.9} />
		<div style={{position: 'absolute', left: 40, right: 40, top: 250}}>
			<Kinetic t={10} text="Şu an *sen* okuyorsun." t0={0} size={68} />
		</div>
		{/* platform arayüzü (genel, markasız) */}
		<div style={{position: 'absolute', right: 40, top: 1120, display: 'flex', flexDirection: 'column', gap: 46, alignItems: 'center'}}>
			{[0, 1, 2].map((i) => (
				<div key={i} style={{width: 74, height: 74, borderRadius: 37, border: '6px solid rgba(255,255,255,0.85)'}} />
			))}
		</div>
		<div style={{position: 'absolute', left: 50, bottom: 140, width: 520, height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.55)'}} />
		<div style={{position: 'absolute', left: 50, bottom: 96, width: 360, height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.35)'}} />
	</div>
);

export const Yolculuk: React.FC<{t: number}> = ({t}) => {
	// 0–3.5 parşömen · 3.5–5.6 sayfalar + yıl sayacı · 5.6–8.3 basılı sayfa · 8.3–11 telefon
	const flipP = ip(t, [3.5, 5.6], [0, 1], (x) => x);
	const nFlip = 5;
	const fk = Math.min(nFlip - 1, Math.floor(flipP * nFlip));
	const fl = flipP * nFlip - fk;
	const years = Math.round(ip(t, [3.5, 5.5], [0, 1400], Easing.inOut(Easing.quad)) / 50) * 50;
	const phoneK = ip(t, [8.2, 9.0], [0, 1], Easing.inOut(Easing.cubic));
	const zoomIn = ip(t, [10.2, 11.0], [0, 1], Easing.in(Easing.cubic));
	const s = 1 - 0.36 * phoneK + 0.36 * zoomIn * 1.02;
	const screenMode = t < 9.0 ? 'page' : t < 9.95 ? 'meal' : 'meta';
	const pageLayer = t < 3.5 ? 'parch' : t < 5.6 ? (fk % 2 ? 'paper' : 'parch') : 'paper';
	const hlP = ip(t, [6.4, 7.2], [0, 1]);
	const content = (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#140C07'}}>
			<L name="desk" />
			{screenMode === 'page' ? (
				<>
					{t >= 3.5 && t < 5.6 ? (
						<div style={{position: 'absolute', inset: 0}}>
							<L name={fk % 2 ? 'parch' : 'paper'} />
						</div>
					) : null}
					<div style={{position: 'absolute', inset: 0, transformOrigin: '9% 50%', transform: t >= 3.5 && t < 5.6 ? `perspective(2400px) rotateY(${-fl * 95}deg)` : undefined, filter: t >= 3.5 && t < 5.6 ? `brightness(${1 - fl * 0.4})` : undefined}}>
						<L name={pageLayer} />
						{t < 3.5 ? <Manuscript t={t} /> : null}
						{t >= 5.6 ? <Printed hl={hlP} /> : null}
					</div>
				</>
			) : screenMode === 'meal' ? (
				<MealScreen hl={ip(t, [9.2, 9.7], [0, 1])} />
			) : (
				<MetaScreen />
			)}
			<Cover color="#000" o={ip(t, [0, 0.45], [1, 0])} />
		</div>
	);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
				<L name="desk" style={{filter: 'blur(6px) brightness(0.55)'}} />
			</div>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '50% 50%'}}>
				{phoneK > 0 && zoomIn < 1 ? (
					<div style={{position: 'absolute', left: -34, top: -40, right: -34, bottom: -40, borderRadius: 120, background: 'linear-gradient(135deg,#2A2E36,#0B0C10 40%,#1A1C22)', boxShadow: `0 40px 90px rgba(0,0,0,${0.7 * phoneK})`, opacity: phoneK}} />
				) : null}
				<div style={{position: 'absolute', inset: 0, borderRadius: 90 * phoneK * (1 - zoomIn), overflow: 'hidden'}}>
					{content}
					{phoneK > 0 ? <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 35%)', opacity: phoneK * (1 - zoomIn)}} /> : null}
				</div>
			</div>
			{/* yıl sayacı */}
			{t > 3.4 && t < 5.9 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: Math.min(ip(t, [3.4, 3.7], [0, 1]), ip(t, [5.5, 5.9], [1, 0]))}}>
					<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 96, color: C.glow, textShadow: glowGold}}>≈ {years}</div>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 10, color: C.cream}}>YIL</div>
				</div>
			) : null}
		</>
	);
};

/* =========================================================
   SORU (20–23)
   ========================================================= */
export const Soru: React.FC<{t: number}> = ({t}) => (
	<>
		<div style={{position: 'absolute', inset: 0, background: '#07090E'}} />
		<div style={{position: 'absolute', inset: 0, opacity: 0.35}}>
			<L name="st_ground" style={{filter: 'blur(18px) brightness(0.5)'}} />
		</div>
		<div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', transform: `scale(${ip(t, [0, 0.5], [0.6, 0.55], Easing.out(Easing.back(2)))})`}}>
			<Bubble dots w={300} size={80} glow={0.4} />
		</div>
		<Cover color="#000" o={ip(t, [0, 0.3], [1, 0])} />
		<Cover color={C.cream} o={ip(t, [2.6, 3.0], [0, 1])} />
	</>
);

/* =========================================================
   ÂYET 21/4
   ========================================================= */
const A = score.ayet;
const EMPH = new Set<number>();
let _i = 0;
const MEAL: {w: string}[][] = A.meal.map((ln) => {
	let em = false;
	return ln.map((raw) => {
		let w = raw;
		if (w.startsWith('*')) {
			em = true;
			w = w.slice(1);
		}
		const e = w.endsWith('*');
		w = w.replace('*', '');
		if (em) EMPH.add(_i);
		_i++;
		if (e) em = false;
		return {w};
	});
});
export const AyetBg: React.FC<{t: number}> = ({t}) => (
	<>
		<div style={{position: 'absolute', inset: 0, transform: `scale(${1.08 + t * 0.002})`}}>
			<L name="desk" style={{filter: 'blur(20px)'}} />
			<L name="parch" style={{filter: 'blur(20px)'}} />
		</div>
		<div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg,${C.cream},${C.cream2})`, opacity: 0.88}} />
	</>
);
export const Ayet: React.FC<{t: number}> = ({t}) => {
	let k = 0;
	let idx = 0;
	const nAr = A.arT.length;
	return (
		<>
			<AyetBg t={t} />
			<div style={{position: 'absolute', left: 80, right: 80, top: 430, textAlign: 'center', opacity: ip(t, [0, 0.5], [0.4, 1])}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.gold}}>ENBİYÂ SÛRESİ · 4. ÂYET</div>
				<div style={{width: 160, height: 4, background: C.gold, margin: '16px auto 0', borderRadius: 2}} />
			</div>
			<div style={{position: 'absolute', left: 50, right: 50, top: 550, textAlign: 'center', direction: 'rtl', fontFamily: 'Amiri, serif', fontSize: 66, lineHeight: '150px', color: C.green}}>
				{A.arLines.map((l, li) => (
					<div key={li}>
						{l.split(' ').map((w, wi) => {
							const i = k++;
							const w0 = A.arT[i];
							const w1 = i + 1 < nAr ? A.arT[i + 1] : A.tilEnd - 0.4;
							const op = ip(t, [w0 - 0.3, w0 + 0.1], [0.13, 1]);
							const hot = ip(t, [w0 - 0.1, w0 + 0.1], [0, 1]) * ip(t, [w1 - 0.1, w1 + 0.3], [1, 0]);
							return (
								<span key={wi} style={{opacity: op, color: hot > 0.01 ? mixHex(C.green, '#B07A12', hot) : C.green, textShadow: hot > 0.01 ? `0 0 ${24 * hot}px rgba(255,200,90,${0.55 * hot})` : undefined}}>
									{w}{' '}
								</span>
							);
						})}
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 340, right: 340, top: 880, height: 2, background: C.gold2, opacity: ip(t, [A.mealT[0] - 1.0, A.mealT[0] - 0.3], [0, 0.6])}} />
			{MEAL.map((ln, li) => (
				<div key={li} style={{position: 'absolute', left: 40, right: 40, top: 930 + li * 80, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: '80px', color: C.green}}>
					{ln.map((tk, wi) => {
						const i = idx++;
						const t0 = A.mealT[i] - 0.12;
						const op = ip(t, [t0, t0 + 0.6], [0, 1]);
						const em = EMPH.has(i);
						const u = em ? ip(t, [t0 + 0.4, t0 + 1.4], [0, 1]) : 0;
						return (
							<span
								key={wi}
								style={{
									display: 'inline-block',
									margin: '0 10px',
									opacity: op,
									transform: `translateY(${(1 - op) * 10}px)`,
									color: em ? mixHex(C.green, C.gold, u) : C.green,
									fontFamily: em ? SERIF : undefined,
									fontStyle: em ? 'italic' : undefined,
									fontWeight: em ? 700 : undefined,
									fontSize: em ? 58 : undefined,
								}}
							>
								{tk.w}
							</span>
						);
					})}
				</div>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: 930 + MEAL.length * 80 + 18, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.sub, opacity: ip(t, [A.refT, A.refT + 0.8], [0, 1])}}>{A.ref}</div>
			<Cover color={C.cream} o={ip(t, [18.6, 19], [0, 1])} />
		</>
	);
};

/* =========================================================
   KANIT (az önce okudun) + iki isim
   ========================================================= */
const Name: React.FC<{ar: string; tr: string; p: number}> = ({ar, tr, p}) => (
	<div style={{width: 400, padding: '22px 10px', borderRadius: 34, background: '#FFFDF6', border: `3px solid ${C.gold2}`, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 30}px)`, boxShadow: '0 10px 26px rgba(23,54,46,0.12)'}}>
		<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 60, color: C.gold}}>{ar}</div>
		<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.green, marginTop: 4}}>{tr}</div>
	</div>
);
export const Kanit: React.FC<{t: number}> = ({t}) => {
	const b = ip(t, [0, 0.5], [0, 1], Easing.out(Easing.back(1.6)));
	return (
		<>
			<AyetBg t={19 + t} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center', transform: `scale(${0.8 * b})`, opacity: Math.min(1, b)}}>
				<Bubble glow={0.5} />
			</div>
			<div style={{position: 'absolute', left: 50, right: 50, top: 820}}>
				<Kinetic t={t} text="Bu cevabı görmek için *uzağa* bakmana gerek yok." t0={0.3} step={0.11} size={60} color={C.green} emColor={C.gold} light />
			</div>
			<div style={{position: 'absolute', left: 40, right: 40, top: 1030}}>
				<Kinetic t={t} text="*Az önce okudun.*" t0={2.3} size={92} color={C.green} emColor={C.gold} light />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1250, display: 'flex', justifyContent: 'center', gap: 40}}>
				<Name ar="es-Semî'" tr="hakkıyla işiten" p={ip(t, [3.2, 3.7], [0, 1])} />
				<Name ar="el-Alîm" tr="hakkıyla bilen" p={ip(t, [3.5, 4.0], [0, 1])} />
			</div>
			<Cover color={C.cream} o={ip(t, [0, 0.3], [1, 0])} />
		</>
	);
};

export const Kisisel: React.FC<{t: number}> = ({t}) => (
	<>
		<AyetBg t={24 + t} />
		<div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: ip(t, [0.1, 0.5], [0, 0.9]), transform: `scale(${ip(t, [0.1, 0.5], [0.3, 0.42], Easing.out(Easing.back(2)))})`}}>
			<Bubble dots w={300} size={80} glow={0.3} />
		</div>
		<div style={{position: 'absolute', left: 50, right: 50, top: 860}}>
			<Kinetic t={t} text="Bizim de *kimse duymaz* sandığımız sözlerimiz var." t0={0.3} step={0.12} size={66} color={C.green} emColor={C.gold} light />
		</div>
	</>
);

export const Yorum: React.FC<{t: number}> = ({t}) => {
	const card = (txt: string, sub: string, p: number) => (
		<div style={{width: 410, padding: '30px 10px', borderRadius: 36, background: '#FFFDF6', border: `4px solid ${C.gold2}`, textAlign: 'center', opacity: p, transform: `scale(${0.85 + 0.15 * p})`, boxShadow: '0 10px 26px rgba(23,54,46,0.14)'}}>
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.green}}>{txt}</div>
			<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 36, color: C.gold}}>{sub}</div>
		</div>
	);
	return (
		<>
			<AyetBg t={27 + t} />
			<div style={{position: 'absolute', left: 50, right: 50, top: 560}}>
				<Kinetic t={t} text="Senin için hangisi daha *etkileyici?*" t0={0.1} size={68} color={C.green} emColor={C.gold} light />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', justifyContent: 'center', gap: 36}}>
				{card('işitmesi', 'es-Semî\'', ip(t, [0.9, 1.3], [0, 1], Easing.out(Easing.back(1.6))))}
				{card('bilmesi', 'el-Alîm', ip(t, [1.15, 1.55], [0, 1], Easing.out(Easing.back(1.6))))}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.sub, opacity: ip(t, [1.5, 1.9], [0, 1])}}>Cevabını yorumlara yaz.</div>
			<Cover color="#000" o={ip(t, [2.3, 2.6], [0, 1])} />
		</>
	);
};

/* köprü: gece, fısıltılar bir baştan ötekine atlar */
export const Kopru: React.FC<{t: number}> = ({t}) => {
	const cam = {x: 540, y: 1160, z: kf(t, [[0, 1.3], [2.2, 1.45]])};
	const hop = Math.floor(t / 0.42);
	const h = HEADS[hop % 4];
	const k = (t % 0.42) / 0.42;
	const sx = 540 + Math.cos(h.a) * 95 * cam.z;
	const sy = 960 + (1180 + Math.sin(h.a) * 95 - 1160) * cam.z - 60;
	return (
		<>
			<WorldBox cam={cam} style={{background: '#0A0D14'}}>
				<L name="st_ground" />
				<Huddle t={t} lean={0.6} />
			</WorldBox>
			<NightGrade />
			<div style={{position: 'absolute', left: sx, top: sy, transform: `translate(-50%,-100%) scale(${0.62 * Math.sin(Math.PI * Math.min(1, k * 1.4))})`}}>
				<Bubble dots w={300} size={80} glow={0.5} />
			</div>
			<Cover color="#000" o={ip(t, [0, 0.3], [1, 0])} />
			<Cover color={C.cream} o={ip(t, [1.85, 2.2], [0, 1])} />
		</>
	);
};

const DEVAM_TXT = 'Devam edecek…';
export const End: React.FC<{t: number}> = ({t}) => {
	const n = Math.round(ip(t, [0.8, 1.4], [0, DEVAM_TXT.length], (x) => x));
	const logo = ip(t, [1.6, 2.2], [0, 1], Easing.out(Easing.back(1.4)));
	const loop = ip(t, [3.1, 3.6], [0, 1]);
	return (
		<>
			<AyetBg t={30 + t} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 74, color: C.green}}>
				{DEVAM_TXT.slice(0, n)}
				<span style={{opacity: 0}}>{DEVAM_TXT.slice(n)}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center', opacity: Math.min(1, logo)}}>
				<Img src={staticFile('logo.png')} style={{width: 600, transform: `scale(${0.8 + 0.2 * logo})`, filter: 'drop-shadow(0 18px 30px rgba(23,54,46,0.25))'}} />
			</div>
			<Cover color={C.cream} o={ip(t, [0, 0.4], [1, 0])} />
			{loop > 0 ? (
				<div style={{position: 'absolute', inset: 0, opacity: loop}}>
					<Night T={0} />
				</div>
			) : null}
		</>
	);
};
