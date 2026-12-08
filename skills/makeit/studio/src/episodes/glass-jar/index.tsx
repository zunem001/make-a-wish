import {defineEpisode} from '../../scenes/sequence';
import type {Plan} from '../../scenes/validate';
import {actions} from './action';
import {pieces} from './assets';
import {places} from './locations';
import plan from './plan.json';

export const GlassJar=defineEpisode(plan as Plan,places,actions,pieces);
