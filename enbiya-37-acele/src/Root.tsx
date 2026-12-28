import {Composition} from 'remotion';
import {Ornek} from './Ornek';

export const RemotionRoot: React.FC = () => <Composition id="Ornek" component={Ornek} durationInFrames={5} fps={30} width={1080} height={1920} />;
