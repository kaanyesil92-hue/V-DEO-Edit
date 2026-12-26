import {Composition} from 'remotion';
import {Filiz, SURE} from './Filiz';

export const RemotionRoot: React.FC = () => (
	<Composition id="Filiz" component={Filiz} durationInFrames={Math.round(SURE * 30)} fps={30} width={1080} height={1920} />
);
