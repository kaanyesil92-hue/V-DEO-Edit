import {Composition} from 'remotion';
import {Hic, SURE} from './Hic';
import {Ornek} from './Ornek';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Hic" component={Hic} durationInFrames={SURE * 30} fps={30} width={1080} height={1920} />
		<Composition id="Ornek" component={Ornek} durationInFrames={5} fps={30} width={1080} height={1920} />
	</>
);
