import {Composition} from 'remotion';
import {Ogut, Ogut5, Ogut6, Ogut8} from './Ogut';
import score from './score.json';
import score8 from './v8/score.json';

export const RemotionRoot: React.FC = () => (
	<>
	<Composition id="Ogut" component={Ogut} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut5" component={Ogut5} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut6" component={Ogut6} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut8" component={Ogut8} durationInFrames={Math.round(score8.duration * score8.fps)} fps={score8.fps} width={1080} height={1920} />
	</>
);
