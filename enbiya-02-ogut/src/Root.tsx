import {Composition} from 'remotion';
import {Ogut} from './Ogut';
import score from './score.json';

export const RemotionRoot: React.FC = () => (
	<Composition id="Ogut" component={Ogut} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
);
