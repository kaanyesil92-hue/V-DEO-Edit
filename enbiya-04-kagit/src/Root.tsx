import {Composition} from 'remotion';
import {Kagit} from './Kagit';
import score from './score.json';

export const RemotionRoot: React.FC = () => (
	<Composition id="Kagit" component={Kagit} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
);
