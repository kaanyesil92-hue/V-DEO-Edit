import {Composition} from 'remotion';
import {Ogut, Ogut5, Ogut6} from './Ogut';
import score from './score.json';

export const RemotionRoot: React.FC = () => (
	<>
	<Composition id="Ogut" component={Ogut} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut5" component={Ogut5} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut6" component={Ogut6} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	</>
);
