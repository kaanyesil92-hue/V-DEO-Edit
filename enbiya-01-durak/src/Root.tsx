import {Composition} from 'remotion';
import {Durak} from './Durak';
import score from './score.json';

export const RemotionRoot: React.FC = () => <Composition id="Durak" component={Durak} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />;
