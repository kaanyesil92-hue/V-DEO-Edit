import {Composition} from 'remotion';
import {BileneSor} from './BileneSor';
import {Ornek} from './Ornek';
import {Ornek9} from './Ornek9';
import score from './score.json';

export const RemotionRoot: React.FC = () => (
	<>
	<Composition id="BileneSor" component={BileneSor} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ornek" component={Ornek} durationInFrames={4} fps={30} width={1080} height={1920} />
	<Composition id="Ornek9" component={Ornek9} durationInFrames={6} fps={30} width={1080} height={1920} />
	</>
);
