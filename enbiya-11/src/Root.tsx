import {Composition} from 'remotion';
import {Enbiya11} from './Enbiya11';
import score from './score.json';

export const RemotionRoot: React.FC = () => {
	return (
		<Composition id="Enbiya11" component={Enbiya11} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	);
};
