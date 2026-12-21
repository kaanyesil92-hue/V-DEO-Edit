import {Composition} from 'remotion';
import {Fisilti} from './Fisilti';
import score from './score.json';

export const RemotionRoot: React.FC = () => (
	<Composition id="Fisilti" component={Fisilti} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
);
