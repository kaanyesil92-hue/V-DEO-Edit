import {Composition} from 'remotion';
import {Katmanlar} from './Katmanlar';
import score from './score.json';

export const RemotionRoot: React.FC = () => {
	return (
		<Composition id="Katmanlar" component={Katmanlar} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	);
};
