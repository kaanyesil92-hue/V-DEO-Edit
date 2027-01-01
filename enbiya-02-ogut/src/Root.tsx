import {Composition} from 'remotion';
import {Ogut, Ogut5, Ogut6, Ogut9} from './Ogut';
import score from './score.json';
import score9 from './v9/score.json';

export const RemotionRoot: React.FC = () => (
	<>
	<Composition id="Ogut" component={Ogut} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut5" component={Ogut5} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut6" component={Ogut6} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />
	<Composition id="Ogut9" component={Ogut9} durationInFrames={Math.round(score9.duration * score9.fps)} fps={score9.fps} width={1080} height={1920} />
	</>
);
