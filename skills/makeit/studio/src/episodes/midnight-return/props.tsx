import React from 'react';
import {type AssetLibrary} from '../../scenes/assets';

export const props = {
  'return-token':{
    kind:'item',name:'Return Token',bounds:[-43,-43,86,86],
    forms:{carried:{ports:{center:[0,0]}}, read:{ports:{center:[0,0]}}},
    art:({look,form})=><>
      {form==='read'&&<circle r="37" fill="none" stroke={look.signal} opacity=".75" strokeWidth="1.4"/>}
      <circle cy="3" r="28" fill="#965a48" stroke={look.ink} strokeWidth="3"/>
      <circle r="27" fill="#f3b473" stroke={look.ink} strokeWidth="3"/>
      <circle r="20" fill="none" stroke="#99624b" strokeWidth="1.3"/>
      <path d="M4-13A14 14 0 1 0 13 8 12 12 0 0 1 4-13Z" fill={look.ink}/>
      <circle cx="12" cy="-10" r="2" fill={look.ink}/>
    </>,
  },
  'moon-stamp':{
    kind:'item',name:'Moon Stamp',bounds:[-50,-103,100,114],
    forms:{ready:{ports:{handle:[0,-76],pad:[0,0]}}, pressed:{ports:{handle:[0,-76],pad:[0,0]}}},
    art:({look,form})=><>
      <path d="M-28-29q22-7 18-21l-5-21h32l-7 21q-4 14 18 21v19h-56Z" fill="#aa685e" stroke={look.ink} strokeWidth="4"/>
      <path d="M-12-67h4l-1 24q-7 9-16 13" fill="none" stroke="#ffc98d" strokeWidth="3" opacity=".8"/>
      <ellipse cy="-76" rx="25" ry="14" fill="#7b5267" stroke={look.ink} strokeWidth="4"/>
      <ellipse cy="-16" rx="32" ry="11" fill="#ecc28c" stroke={look.ink} strokeWidth="4"/>
      <path d="M-30-13v7q6 10 30 9q20 1 30-9v-7q-27 11-60 0Z" fill={form==='pressed'?look.signal:'#78506c'}
        stroke={look.ink} strokeWidth="2"/>
    </>,
  },
} satisfies AssetLibrary;
