import {Composition} from 'remotion';
import {Anahtar} from './Anahtar';
import score from './score.json';

const N = Math.round(score.duration * score.fps);
export const RemotionRoot: React.FC = () => <Composition id="Anahtar" component={Anahtar} durationInFrames={N} fps={score.fps} width={1080} height={1920} defaultProps={{adim: 1, taslak: false}} />;
