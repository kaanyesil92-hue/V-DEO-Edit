import React from "react";
import {Composition} from 'remotion';
import {Anahtar} from './Anahtar';
import score from './score.json';

export const RemotionRoot: React.FC = () => <Composition id="Anahtar" component={Anahtar} durationInFrames={Math.round(score.duration * score.fps)} fps={score.fps} width={1080} height={1920} />;
