import {Composition} from 'remotion';
import {Halka} from './Halka';
import score from './score.json';
import {Alamet} from './v4/Alamet';
import score4 from './v4/score.json';

export const RemotionRoot: React.FC = () => (
	<>
	<Composition id="Halka" component={Halka} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Alamet" component={Alamet} durationInFrames={Math.round(score4.duration * score4.fps)} fps={score4.fps} width={1080} height={1920} />
	</>
);
