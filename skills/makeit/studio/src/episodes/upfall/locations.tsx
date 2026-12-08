import React from 'react';
import {At, hash, type Location, type Look} from '../../scenes/stage';

function Skyline({look,id}: {look:Look;id:string}) {
  return <>
    <defs>
      <linearGradient id={id+'sky'} x2=".28" y2="1">
        <stop stopColor={look.sky}/><stop offset="1" stopColor={look.haze}/>
      </linearGradient>
    </defs>
    <rect width="1600" height="1000" fill={`url(#${id}sky)`}/>
    <circle cx="1160" cy="320" r="143" fill={look.accent} opacity=".84"/>
    {Array.from({length:42},(_,i)=><circle key={i} cx={hash(i)*1600}
      cy={35+hash(i+70)*460} r={hash(i+32)*1.8+.4} fill={look.type} opacity={.35}/>)}
    <path d="M0 398L153 440 250 402 385 481 552 392 672 466 883 431 977 486 1208 416 1364 456 1600 382V730H0Z"
      fill={look.mid} opacity=".68"/>
    {Array.from({length:42},(_,i)=>{
      const x=i*40-15, y=525-hash(i+103)*152, w=15+hash(i+23)*40;
      return <g key={i}>
        <path d={`M${x} 602V${y}h${w}v${602-y}Z`} fill={look.shadow} opacity={.88}/>
        {i%3===0 && <path d={`M${x+6} ${y+15}h6m-6 13h6m-6 13h6`} stroke={look.accent} opacity=".45"/>}
      </g>;
    })}
  </>;
}

const station = {
  name: 'East Floodgate',
  anchors: {wide: [800,552], puddle:[794,747], lever:[849,572], grip:[810,558], actor:[748,635], rail:[740,257]},
  art: ({look,p,id}) => <>
    <Skyline look={look} id={id}/>
    <path d="M0 630L1600 568V1000H0Z" fill={look.light} opacity=".52"/>
    {Array.from({length:27},(_,i)=><path key={i} d={`M${hash(i+92)*1600} ${566+i*14}h${34+hash(i)*160}`}
      stroke={i%4?look.light:look.accent} strokeWidth={2+i*.14} opacity={.22+hash(i+109)*.25}/>)}
    <path d="M0 665L1620 643V1000H0Z" fill={look.shadow}/>
    <path d="M0 665L1620 643 1600 677 0 699Z" fill={look.light}/>
    <path d="M0 708L1600 686V884H0Z" fill={look.mid}/>
    <path d="M0 878L1600 844V1000H0Z" fill={look.shadow}/>
    <path d="M0 164H579L650 229H960L1015 162H1600V221H1030L965 280H642L559 218H0Z"
      fill={look.shadow} stroke={look.light} strokeWidth="4"/>
    <path d="M691 271V655M920 273V651" stroke={look.shadow} strokeWidth="26"/>
    <path d="M691 277V651M920 276V648" stroke={look.light} strokeWidth="4" opacity=".7"/>
    <g transform="translate(987 325)">
      <path d="M0 0h210v320H0Z" fill={look.shadow} stroke={look.mid} strokeWidth="7"/>
      <text x="25" y="46" fill={look.accent} fontSize="18" fontFamily="monospace" letterSpacing="3">EAST FLOODGATE</text>
      <path d="M26 61h150M26 74h150" stroke={look.light} strokeWidth="2"/>
      <path d="M63 112h84v153H63Z" stroke={look.light} strokeWidth="3" fill={look.ink}/>
      {Array.from({length:7},(_,i)=><path key={i} d={`M68 ${132+i*19}h74`} stroke={look.mid} strokeWidth="5"/>)}
    </g>
    <path d="M35 800l67-12 57 9 44-12M1212 767l57-8 71 16 133-21M422 835l43-8 35 8" fill="none"
      stroke={look.ink} opacity=".7" strokeWidth="2"/>
    <path d="M689 753q49-18 83-8t62-6 68 8q-8 22-112 28t-101-22Z" fill={look.signal} opacity=".35"/>
    <ellipse cx="794" cy="752" rx={42+p*14} ry={5+p*2} fill="none" stroke={look.type} opacity=".40"/>
    <path d="M0 966L201 915l108-6 229 91H0Z M1094 1000l242-69 264-24v93Z" fill={look.ink}/>
  </>,
} satisfies Location;

const garden = {
  name: 'Glasshouse Above the Canal',
  anchors: {wide:[790,542], tree:[794,581], leaf:[826,380], leafClose:[852,337], inlet:[579,301], visitor:[650,680]},
  art: ({look,id}) => <>
    <Skyline look={look} id={id}/>
    <path d="M233 893V388L469 184 1128 180 1367 389V893Z" fill={look.mid} opacity=".87"/>
    <path d="M468 184L537 405H1077l51-225M233 389h1134M339 899 456 394M1262 899 1141 391"
      fill="none" stroke={look.light} strokeWidth="11"/>
    {Array.from({length:7},(_,i)=>{
      const x=347+i*152;
      return <path key={i} d={`M${x} 950V410l${(800-x)*.24} -228`} stroke={look.shadow} strokeWidth={i%2?7:13} opacity=".78"/>;
    })}
    <path d="M233 893V388L469 184 1128 180 1367 389V893" fill="none" stroke={look.shadow} strokeWidth="23"/>
    <path d="M538 404L458 879h678l-59-475Z" fill={look.accent} opacity=".14"/>
    <path d="M0 724L790 672 1600 721V1000H0Z" fill={look.shadow}/>
    <path d="M0 781L790 674 1600 779M67 1000l723-326 720 326M454 1000l336-326 352 326"
      stroke={look.mid} fill="none" strokeWidth="5"/>
    {Array.from({length:6},(_,i)=><g key={i} transform={`translate(${305+i*191} ${809+(i%2)*63})`}>
      <path d="M-42 -43h84l-10 49h-64Z" fill={look.mid} stroke={look.ink} strokeWidth="3"/>
      <path d="M0 -43l-11-46m11 46l30-69m-25 55 38-28m-46 15-34-22" fill="none" stroke={look.light} strokeWidth="4"/>
    </g>)}
    <path d="M333 307H576q40 0 44 31H579M333 307V103" fill="none" stroke={look.shadow} strokeWidth="19"/>
    <path d="M333 307H576q30 0 32 19" fill="none" stroke={look.light} strokeWidth="5"/>
    <path d="M677 676l36 65h161l33-65-110-34Z" fill={look.mid} stroke={look.light} strokeWidth="4"/>
    <ellipse cx="792" cy="674" rx="100" ry="24" fill={look.ink}/>
    <path d="M0 927l231-82 148 155H0Zm1600-24-248-54-97 151h345Z" fill={look.ink}/>
  </>,
} satisfies Location;

const flow = {
  name: 'Floodgate Cutaway',
  anchors: {wide:[800,510], inlet:[587,760], outlet:[1012,260]},
  art: ({look}) => <>
    <rect width="1600" height="1000" fill={look.sky}/>
    <defs><pattern id="flow-grid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M36 0H0V36" fill="none" stroke={look.light} strokeWidth="1.3" opacity=".32"/>
    </pattern></defs>
    <rect width="1600" height="1000" fill="url(#flow-grid)"/>
    <path d="M587 760H742Q805 760 805 697V323Q805 260 869 260H1012"
      fill="none" stroke={look.mid} strokeWidth="42" strokeLinecap="round"/>
    <path d="M587 760H742Q805 760 805 697V323Q805 260 869 260H1012"
      fill="none" stroke={look.light} strokeWidth="22" strokeDasharray="4 7" opacity=".8"/>
    <At point={[805,511]}><circle r="74" fill={look.sky} stroke={look.light} strokeWidth="3"/>
      <path d="M-45 0h90M0 -45v90" stroke={look.light} strokeWidth="4"/></At>
  </>,
} satisfies Location;

export const places = {station,garden,flow};
