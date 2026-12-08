import React from 'react';
import {type AssetLibrary} from '../../scenes/assets';
import {clamp} from '../../scenes/stage';

const amber='#ffd696', teal='#335e6a', ink='#1c2936', cream='#f7cfa9';
const hand=[74,-142] as const;
const highHand=[58,-209] as const;
const jarPorts={base:[0,0], grip:[-32,-60], lid:[0,-112]} as const;

export const pieces = {
  nell:{
    name:'Nell', kind:'character', bounds:[-139,-303,276,320],
    forms:{walking:{ports:{grip:highHand}}, listening:{ports:{grip:highHand}},
      holding:{ports:{grip:hand}}, decided:{ports:{grip:hand}}, relieved:{ports:{grip:hand}}},
    art:({form,phase,look,frame})=>{
      const walk=form==='walking', high=walk||form==='listening', relaxed=form==='relieved';
      const grip=high?highHand:hand;
      const bob=walk?Math.sin(phase*Math.PI*2):0;
      return <>
        <ellipse cy="3" rx="74" ry="12" fill={look.ink} opacity=".42"/>
        {[-1,1].map(side=><g key={side} transform={`translate(${bob*18*side} ${-Math.max(0,bob*side)*9})`}>
          <path d={`M${side*23} -92l${side*7} 90h22v-93Z`} fill="#243646" stroke={ink} strokeWidth="5"/>
          <path d={`M${side*26-14} -17q24-9 37 8l-1 12h-43Z`} fill="#956451" stroke={ink} strokeWidth="4"/>
        </g>)}
        <path d="M-50-179Q-71-124-88-51q86 25 162-4q-9-67-36-125Z" fill={teal} stroke={ink} strokeWidth="6"/>
        <path d="M-50-174Q-57-102-56-53q49 18 105-.5q-9-37-23-104Z" fill="#45747d"/>
        <path d="M-7-153l2 99m-39-55-23 23m89-23 19 24" fill="none" stroke="#1b3746" strokeWidth="4" opacity=".8"/>
        <path d="M-46-166Q-77-128-99-120" fill="none" stroke={ink} strokeWidth="22" strokeLinecap="round"/>
        <path d="M-46-166Q-77-128-99-120" fill="none" stroke={teal} strokeWidth="13" strokeLinecap="round"/>
        <circle cx="-99" cy="-119" r="8" fill={cream} stroke={ink} strokeWidth="2"/>
        <path d="M-68-219q-3-69 63-75q64-8 83 53q14 55-32 84l-86-7q-35-9-28-55Z"
          fill={teal} stroke={ink} strokeWidth="6"/>
        <path d="M-50-247q19-39 62-34q32 4 46 36l10 36q-10 33-55 38q-41 0-58-32Z" fill="#df997c" stroke={ink} strokeWidth="3"/>
        <path d="M-33-248q29-32 61-16q32 18 28 57q-3 32-35 33q-29 1-51-26Z" fill={cream}/>
        <path d="M-37-239q5-34 34-32q18-1 37 17q-20 1-36 19q-17 1-35-4Z" fill="#594052" stroke={ink} strokeWidth="2"/>
        <path d="M18-221h.1m23-4h.1" stroke={ink} strokeWidth={frame%142>138?2:6} strokeLinecap="round"/>
        <path d={relaxed?'M25-203q9 7 15-2':'M26-200q6-2 12-1'} stroke={ink} strokeWidth="2.8" fill="none" strokeLinecap="round"/>
        <path d="M-57-170q51 12 111-9l7 19q-66 23-123 10Z" fill="#ba695d" stroke={ink} strokeWidth="4"/>
        <path d="M-46-158Q-75-146-114-166l-15 19q50 29 85-1" fill="#bd655d" stroke={ink} strokeWidth="3"
          transform={`rotate(${bob*9} -46 -158)`}/>
        <path d={`M33-153Q${high?68:54} ${high?-163:-119} ${grip.join(' ')}`}
          fill="none" stroke={ink} strokeWidth="22" strokeLinecap="round"/>
        <path d={`M33-153Q${high?68:54} ${high?-163:-119} ${grip.join(' ')}`}
          fill="none" stroke={teal} strokeWidth="15" strokeLinecap="round"/>
        <circle cx={grip[0]} cy={grip[1]} r="10" fill={cream} stroke={ink} strokeWidth="2"/>
      </>;
    },
  },
  jar:{
    name:'Sound Jar',kind:'item',bounds:[-97,-162,194,182],
    forms:{warm:{ports:jarPorts}, opening:{ports:jarPorts}, empty:{ports:jarPorts}, lit:{ports:jarPorts}},
    art:({form,phase,look,frame})=>{
      const open=form!=='warm';
      const shine=form==='empty'?0:form==='opening'?1-clamp(phase):.84+.13*Math.cos(frame*.18);
      return <>
        <circle cy="-61" r={53+shine*24} fill={amber} opacity={shine*.12}/>
        <path d="M-31-104H31v18q15 9 15 24v43q0 17-17 19h-58q-17-1-17-19v-43q0-15 15-24Z"
          fill={look.sky} fillOpacity=".70" stroke={look.signal} strokeWidth="3.5"/>
        <path d="M-35-65v43q0 11 11 12M29-73q11 7 10 23" fill="none" stroke={look.type} strokeOpacity=".62" strokeWidth="3"/>
        <path d="M-33-104q29-7 66 0m-65 6h64" fill="none" stroke={look.signal} strokeWidth="2"/>
        {!open && <path d="M-36-115q36-9 72 0v12q-37 12-72 0Z" fill="#aa7955" stroke={ink} strokeWidth="3"/>}
        {open && form==='opening' && <g transform={`translate(${phase*64} ${-phase*33}) rotate(${phase*32} 0 -115)`}>
          <path d="M-36-115q36-9 72 0v12q-37 12-72 0Z" fill="#aa7955" stroke={ink} strokeWidth="3"/>
        </g>}
        <ellipse cy="-19" rx="33" ry="7" stroke={amber} fill="none" strokeWidth="1.5" opacity={shine*.62}/>
        <circle cx={Math.sin(frame*.21)*9} cy={-56+Math.cos(frame*.17)*8} r={8+shine*3} fill={amber} opacity={shine}/>
        <circle cx={Math.sin(frame*.16)*17} cy={-35+Math.cos(frame*.12)*14} r="3" fill="#fff9cd" opacity={shine}/>
      </>;
    },
  },
  boat:{
    name:'Fishing Boat',kind:'item',bounds:[-142,-154,284,190],
    forms:{running:{ports:{keel:[0,0]}}, turned:{ports:{keel:[0,0]}}},
    art:({form,look})=><>
      <path d="M-107 8Q-28 25 56 13M-125 24Q-36 41 59 29" fill="none" stroke={look.signal} opacity=".53" strokeWidth="4"/>
      <path d="M-127-42l237-6q-18 17-35 51H-88q-21-26-39-45Z" fill="#805456" stroke={ink} strokeWidth="7"/>
      <path d="M-101-24H88l-9 13H-92Z" fill="#c58665"/>
      <path d="M-63-45l17-49h95l28 47Z" fill="#ac846c" stroke={ink} strokeWidth="5"/>
      <path d="M-31-80h28v26h-41Zm43 0h24l21 27H11Z" fill={amber} stroke={ink} strokeWidth="3"/>
      <path d="M-25-95v-44m-27 21h54m12 26 52-45" stroke={ink} fill="none" strokeWidth="5"/>
      <circle cx={form==='turned'?-112:110} cy="-43" r="8" fill={amber}/>
    </>,
  },
  bell:{
    name:'Lost Harbor Bell',kind:'item',bounds:[-144,-193,285,225],
    forms:{sunken:{ports:{crown:[0,-159]}}, ringing:{ports:{crown:[0,-159]}}},
    art:({look,form,frame})=><>
      <path d="M-18-130q-15-26 16-33q37 1 24 30" fill="none" stroke={look.accent} strokeWidth="8"/>
      <path d="M-28-134q-39 17-51 93q-6 28-37 51Q-1 44 118 10 88-10 81-39q-13-77-51-96Z"
        fill={form==='ringing'?look.accent:look.light} stroke={ink} strokeWidth="8"/>
      <path d="M-63-41Q-51-103-27-116M-90-4q87 31 182 0" fill="none" stroke={look.accent} opacity=".7" strokeWidth="4"/>
      <ellipse cy="13" rx="111" ry="21" fill={look.shadow} stroke={look.light} strokeWidth="3"/>
      <circle cx={form==='ringing'?Math.sin(frame*.43)*19:0} cy="16" r="10" fill={look.accent}/>
    </>,
  },
  child:{
    name:'Child at the Pier',kind:'character',bounds:[-95,-251,190,268],
    forms:{laughing:{ports:{mouth:[-26,-172]}}},
    art:({phase,look,frame})=><g transform={`rotate(${Math.sin(frame*.08)*3} 0 -150)`}>
      <ellipse cy="1" rx="60" ry="11" fill={look.ink} opacity=".20"/>
      <path d="M-40-77l-9 69h36l9-35 13 34h35l-14-68Z" fill={ink}/>
      <path d="M-45-148q-22 60-29 93q74 34 140-3q-10-60-42-90Z" fill="#c6934e" stroke={ink} strokeWidth="5"/>
      <path d="M-43-151q-38-33-24-65q20-48 59-33q50 9 59 42q11 48-45 65q-28 5-49-9Z" fill="#c59357" stroke={ink} strokeWidth="5"/>
      <path d="M-53-201q14-26 48-17q35 12 33 37q-11 38-42 32q-26-4-39-33Z" fill={cream}/>
      <path d="M-42-184q7-7 12 1m11-4q7-7 14 2" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round"/>
      <ellipse cx="-26" cy="-172" rx="8" ry={4+phase*3} fill={ink}/>
      <path d="M-44-133Q-72-114-84-120" stroke={ink} strokeWidth="13" strokeLinecap="round" fill="none"/>
      <path d="M-44-133Q-72-114-84-120" stroke="#c6934e" strokeWidth="8" strokeLinecap="round" fill="none"/>
    </g>,
  },
} satisfies AssetLibrary;
