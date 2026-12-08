import {defineEpisode} from '../../scenes/sequence';
import type {Plan} from '../../scenes/validate';
import {actions} from './action';
import {places} from './locations';
import plan from './plan.json';

export const Upfall = defineEpisode(plan as Plan, places, actions);
