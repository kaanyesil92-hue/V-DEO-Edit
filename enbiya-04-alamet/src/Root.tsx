import {Composition} from 'remotion';
import {Halka} from './Halka';
import score from './score.json';

export const RemotionRoot: React.FC = () => (
	<Composition id="Halka" component={Halka} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
);
