import React from 'react';
import {type AssetLibrary} from '../../scenes/assets';
import {clamp, type Point} from '../../scenes/stage';

const bookSkin = '#227d77', bookShade = '#153f43', brass = '#ffc67c', parchment = '#f6dfaa';
const bookPorts = {feet:[0,0], token:[63,-100], seal:[0,-112]} as const;
const keeperGrip = [-99,-96] as const;

const folio:AssetLibrary[string] = {
  kind:'character',name:'Folio',bounds:[-106,-189,220,207],
  forms:{asleep:{ports:bookPorts}, walking:{ports:bookPorts}, offered:{ports:bookPorts},
    verified:{ports:bookPorts}, returning:{ports:bookPorts}, returned:{ports:bookPorts}},
  art:({look,form,phase,frame})=>{
    const walking=form==='walking'||form==='returning', sleeping=form==='asleep';
    const stamped=form==='verified'||form==='returning'||form==='returned';
    const step=phase*Math.PI*2;
    const lift=sleeping||form==='returned'?0:walking?1:clamp(phase*1.6);
    const foot=(side:number):Point=>[side*34+(walking?Math.cos(step)*14*side:0),
      -(walking?Math.max(0,side*Math.sin(step))*24:0)];
    return <>
      <ellipse cx="0" cy="3" rx="72" ry="12" fill={look.ink} opacity=".38"/>
      {lift>0 && [-1,1].map(side=>{
        const [x,y]=foot(side);
        const from=side*30;
        return <g key={side} opacity={lift}>
          <path d={`M${from} -49Q${x+side*7} -28 ${x} ${y-7}`} fill="none" stroke={bookShade}
            strokeWidth="13" strokeLinecap="round"/>
          <path d={`M${from} -48Q${x+side*7} -28 ${x} ${y-7}`} fill="none" stroke={brass}
            strokeWidth="6" strokeLinecap="round"/>
          <ellipse cx={x+3} cy={y-4} rx="13" ry="6" fill={bookShade} stroke={brass} strokeWidth="2"/>
        </g>;
      })}
      <path d="M56-145q25-24 47-7q-17 10-3 27q-17 8-44-11Z" fill="#ad556f"
        transform={`rotate(${(walking?Math.sin(step)*17:Math.sin(frame*.08)*3)} 57 -144)`} stroke={look.ink} strokeWidth="3"/>
      <path d="M-65-162L45-166Q67-157 75-144L74-55 51-43-67-49Z" fill={parchment} stroke={look.ink} strokeWidth="5"/>
      <path d="M52-142L70-147M53-132L72-139M55-120L72-126M54-104L72-112M53-95L72-104M54-84L72-91M52-67L72-77"
        stroke="#9e795c" fill="none" opacity=".8" strokeWidth="2"/>
      <path d="M-64-165q12-9 24-7h88q8 0 11 9v107q0 11-11 13l-108-4q-12-2-12-13v-93q0-9 8-12Z"
        fill={bookSkin} stroke={look.ink} strokeWidth="5"/>
      <path d="M-60-163Q-71-157-69-139V-60q0 10 13 10h10v-116Z" fill={bookShade}/>
      <path d="M-40-158H45Q51-158 51-150v87Q51-55 42-55h-82Z" fill="none" stroke={brass} strokeWidth="1.7" opacity=".78"/>
      {[[45,-159],[45,-56],[-44,-158],[-44,-58]].map(([x,y],i)=><path key={i}
        d={`M${x} ${y-7}l6 7-6 7-6-7Z`} fill={brass}/>)}
      {stamped?<g transform="translate(0 -112)">
        <circle r="23" fill={parchment} stroke={brass} strokeWidth="2"/>
        <path d="M6-13A14 14 0 1 0 13 9 12 12 0 0 1 6-13Z" fill={bookShade}/>
      </g>:sleeping
        ?<path d="M-23-111q8 5 15 0m17 0q8 5 15 0" fill="none" stroke={parchment} strokeWidth="3.5" strokeLinecap="round"/>
        :<>
          <ellipse cx="-17" cy="-113" rx="7" ry="10" fill={parchment}/>
          <ellipse cx="18" cy="-113" rx="7" ry="10" fill={parchment}/>
          <circle cx="-15" cy="-112" r="3" fill={bookShade}/><circle cx="20" cy="-112" r="3" fill={bookShade}/>
          <path d={form==='offered'?'M-6-95q7-8 15 0':'M-6-94q7 8 15 0'}
            fill="none" stroke={parchment} strokeWidth="2.8" strokeLinecap="round"/>
        </>}
    </>;
  },
};

const Moth:AssetLibrary[string] = {
  kind:'character',name:'The Moth Keeper',bounds:[-166,-260,324,280],
  forms:{watching:{ports:{grip:keeperGrip}}, stamping:{ports:{grip:keeperGrip}}},
  art:({form,phase,look,frame})=>{
    const poised=form==='stamping';
    const wing=(side:number)=><g transform={`scale(${side} 1) rotate(${Math.sin(frame*.083+phase)*1.6})`}>
      <path d="M4-100Q-53-198-147-165q11 69 70 116q-22 8-40 24q71 34 113-19Z"
        fill={look.light} stroke={look.ink} strokeWidth="5"/>
      <path d="M-12-102Q-70-163-132-156q18 48 59 78q-17 15-27 47q75-1 88-38Z"
        fill="#9273a0" stroke={look.shadow} strokeWidth="2.7"/>
      <path d="M-9-98Q-71-124-124-148m59 41-29 46m38-28-15 58" stroke={parchment} strokeWidth="1.5" fill="none" opacity=".58"/>
      <circle cx="-92" cy="-119" r="19" fill={look.shadow} stroke={brass} strokeWidth="2.4"/>
      <path d="M-88-130a12 12 0 1 0 5 17 10 10 0 0 1-5-17Z" fill={brass}/>
    </g>;
    return <>
      <ellipse cy="4" rx="64" ry="12" fill={look.ink} opacity=".52"/>
      {wing(-1)}{wing(1)}
      <path d="M-44-136q39-28 85 1l17 121Q2 14-57-14Z" fill="#37375d" stroke={look.ink} strokeWidth="5"/>
      <path d="M0-108V-4M-32-37l32 18 31-18" fill="none" stroke={look.light} strokeWidth="3"/>
      <path d="M-38-142q23 55 38 54 28-12 44-50q-10-28-42-25-37-3-40 21Z"
        fill="#d29567" stroke={look.ink} strokeWidth="4"/>
      <path d="M-23-190Q-64-231-73-234M22-190Q61-227 76-230" fill="none" stroke={brass} strokeWidth="5" strokeLinecap="round"/>
      <circle cx="-74" cy="-235" r="6" fill={parchment}/><circle cx="76" cy="-230" r="6" fill={parchment}/>
      <path d="M-50-177q11-38 50-37q49 1 56 41q-2 42-50 47q-44 4-56-51Z"
        fill={parchment} stroke={look.ink} strokeWidth="5"/>
      <path d="M-9-201q9-14 16-10l13 17-11 10Z" fill={brass}/>
      <g transform={`translate(${poised?-6:0} ${poised?3:0})`}>
        <ellipse cx="-18" cy="-163" rx="7" ry={Math.abs(Math.sin(frame*.015+.8))>.996?1:12} fill={look.ink}/>
        <ellipse cx="15" cy="-163" rx="7" ry={Math.abs(Math.sin(frame*.015+.8))>.996?1:12} fill={look.ink}/>
        <path d="M-8-145q9 7 15-2" stroke={look.ink} strokeWidth="3" fill="none" strokeLinecap="round"/>
      </g>
      {poised && <g>
        <path d={`M-39-105Q-65-81 ${keeperGrip.join(' ')}`} fill="none" stroke={look.ink} strokeWidth="15" strokeLinecap="round"/>
        <path d={`M-39-105Q-65-81 ${keeperGrip.join(' ')}`} fill="none" stroke={brass} strokeWidth="7" strokeLinecap="round"/>
        <circle cx={keeperGrip[0]} cy={keeperGrip[1]} r="10" fill={parchment} stroke={look.ink} strokeWidth="2"/>
      </g>}
    </>;
  },
};

export const cast = {folio, keeper:Moth} satisfies AssetLibrary;
