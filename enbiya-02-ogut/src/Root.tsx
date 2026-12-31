import {Composition} from 'remotion';
import {Ogut, Ogut5, Ogut6, Ogut7} from './Ogut';
import score from './score.json';
import score7 from './v7/score.json';

export const RemotionRoot: React.FC = () => (
	<>
	<Composition id="Ogut" component={Ogut} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut5" component={Ogut5} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut6" component={Ogut6} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut7" component={Ogut7} durationInFrames={Math.round(score7.duration * score7.fps)} fps={score7.fps} width={1080} height={1920} />
	</>
);
