import {defineEpisode} from '../../scenes/sequence';
import type {Plan} from '../../scenes/validate';
import {actions} from './action';
import {cast} from './cast';
import {places} from './locations';
import {props} from './props';
import plan from './plan.json';

export const MidnightReturn = defineEpisode(plan as Plan,places,actions,{...cast,...props});
