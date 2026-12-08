import React from 'react';
import {registerRoot} from 'remotion';
import {Upfall} from './episodes/upfall';
import {MidnightReturn} from './episodes/midnight-return';
import {GlassJar} from './episodes/glass-jar';

export const SceneRoot = () => <><Upfall.Compositions/><MidnightReturn.Compositions/><GlassJar.Compositions/></>;
registerRoot(SceneRoot);
