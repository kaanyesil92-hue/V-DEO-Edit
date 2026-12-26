import {Composition} from 'remotion';
import {BileneSor} from './BileneSor';
import {Ornek} from './Ornek';
import score from './score.json';

export const RemotionRoot: React.FC = () => (
	<>
	<Composition id="BileneSor" component={BileneSor} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ornek" component={Ornek} durationInFrames={4} fps={30} width={1080} height={1920} />
	</>
);
