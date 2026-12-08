import React from 'react';
import {At, hash, type Location, type Look} from '../../scenes/stage';

function PaperGrain({id,look}: {id:string;look:Look}) {
  return <>
    <defs>
      <pattern id={id+'stock'} width="37" height="31" patternUnits="userSpaceOnUse">
        <path d="M1 7h3m8 11h3m17-10h2M4 28h3m20-5h3" stroke={look.type} opacity=".31"/>
        <path d="M6 17h3m16-13h2m4 23h3" stroke={look.ink} opacity=".46"/>
      </pattern>
    </defs>
    <rect width="1600" height="1000" fill={`url(#${id}stock)`} opacity=".59"/>
  </>;
}

const exterior = {
  name:'Night Returns on Oriole Lane',
  anchors:{wide:[800,575], waking:[750,619], step:[728,752], runFrom:[622,784], runTo:[924,758],
    arrival:[805,727], slot:[900,548], latch:[882,605], latchWide:[848,605]},
  art:({look,id,p})=><>
    <defs>
      <linearGradient id={id+'brick'} x2=".22" y2="1">
        <stop stopColor={look.sky}/><stop offset="1" stopColor={look.mid}/>
      </linearGradient>
      <radialGradient id={id+'spill'}>
        <stop stopColor={look.accent} stopOpacity=".33"/><stop offset="1" stopColor={look.accent} stopOpacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1600" height="1000" fill={`url(#${id}brick)`}/>
    <path d="M0 258L215 172 628 217l37 293H0ZM1026 219l395-55 179 78V583h-580Z"
      fill={look.shadow}/>
    <path d="M397 250H1200v480H397Z" fill={look.mid} stroke={look.ink} strokeWidth="14"/>
    {Array.from({length:16},(_,i)=><path key={i} d={`M399 ${271+i*29}h798m-${170+i%2*45} 0v28m-${386-i%2*80} -28v28`}
      fill="none" stroke={look.light} strokeWidth="1.6" opacity=".29"/>)}
    <path d="M646 695V438Q650 329 800 301q144 28 150 137v257Z" fill={look.light} stroke={look.ink} strokeWidth="14"/>
    <path d="M675 694V447Q675 353 800 329q121 26 122 118v247Z" fill={look.sky} stroke={look.ink} strokeWidth="7"/>
    <path d="M690 690V461q6-75 110-103q94 25 105 102v231Z" fill={look.shadow}/>
    <path d="M699 489h200M699 666h200M752 419v261M839 419v261" fill="none" stroke={look.light} strokeWidth="3" opacity=".55"/>
    <rect x="751" y="505" width="172" height="126" rx="8" fill={look.mid} stroke={look.ink} strokeWidth="6"/>
    <rect x="770" y="566" width="119" height="35" rx="5" fill={look.ink} stroke={look.light} strokeWidth="4"/>
    <rect x="786" y="573" width="87" height="7" fill={look.accent} opacity=".62"/>
    <circle cx="900" cy="548" r="28" fill={look.shadow} stroke={look.light} strokeWidth="4"/>
    <path d="M904 532a16 16 0 1 0 11 22 15 15 0 0 1-11-22Z" fill={look.accent} opacity=".78"/>
    <g transform="translate(799 382)">
      <circle r="40" fill={look.ink} stroke={look.accent} strokeWidth="4"/>
      <circle r="29" fill={look.accent} opacity=".54"/>
      <path d="M0-23V1m2-18v16" fill="none" stroke={look.ink} strokeWidth="3.2" strokeLinecap="round"/>
      <circle r="3.8" fill={look.ink}/>
    </g>
    <path d="M695 446H901" stroke={look.light} strokeWidth="2"/>
    <text x="800" y="472" textAnchor="middle" fill={look.accent} fontSize="18" fontFamily="Georgia, serif"
      letterSpacing="4">NIGHT RETURNS</text>
    {[563,1053].map(x=><At point={[x,426]} key={x}>
      <ellipse rx="163" ry="176" cy="54" fill={`url(#${id}spill)`}/>
      <path d="M-23-8H23l-7 52h-32ZM-27-8q8-24 27-23 23 0 27 23Z" fill={look.accent} stroke={look.ink} strokeWidth="5"/>
      <path d="M0-35v-19M0-8v48" stroke={look.ink} strokeWidth="4"/>
    </At>)}
    <path d="M0 790L615 704h364l621 90v206H0Z" fill={look.shadow}/>
    <path d="M0 816L618 708h359l623 114M205 1000l460-286m747 286-462-286M558 1000l201-282m309 282-202-282"
      fill="none" stroke={look.light} strokeWidth="3" opacity=".49"/>
    <path d="M587 722h424l29 18H560Zm-42 30h509l25 16H515Z" fill={look.mid} stroke={look.ink} strokeWidth="4"/>
    {Array.from({length:26},(_,i)=>{
      const x=hash(i+55)*1600,y=805+hash(i+2)*185;
      return <path key={i} d={`M${x} ${y}h${7+hash(i+81)*33}`} stroke={i%4?look.light:look.signal}
        strokeWidth={i%4?2:3} opacity={(i%4?.24:.35)*(1+.25*Math.sin(i+p*9))}/>;
    })}
    <path d="M0 943l250-53 162 110H0ZM1600 913l-248 11-126 76h374Z" fill={look.ink}/>
    <PaperGrain id={id} look={look}/>
  </>,
} satisfies Location;

const archive = {
  name:'The Lantern Archive',
  anchors:{wide:[817,565], book:[753,710], desk:[809,645], stamp:[804,562], keeper:[882,605],
    returning:[813,668], shelf:[796,626], shelfWide:[805,545]},
  art:({look,id})=><>
    <defs>
      <radialGradient id={id+'pool'} cx=".5" cy=".43" r=".55">
        <stop stopColor={look.light}/><stop offset="1" stopColor={look.sky}/>
      </radialGradient>
    </defs>
    <rect width="1600" height="1000" fill={`url(#${id}pool)`}/>
    <path d="M0 110L479 269H1119L1600 117v677L1119 704H482L0 798Z" fill={look.shadow} opacity=".82"/>
    <path d="M0 137l479 142h640l481-142M479 279v428m640-428v428M0 846l479-139h640l481 139"
      fill="none" stroke={look.light} strokeWidth="7"/>
    {[[153,369],[1122,1328]].map(([x,end],bank)=><g key={x}>
      <path d={`M${x} 288L${end} 352v320l-${end-x} 44Z`} fill={look.sky} stroke={look.ink} strokeWidth="5"/>
      {[0,1,2,3].map(i=><path key={i} d={`M${x} ${339+i*106}L${end} ${382+i*84}`} stroke={look.light} strokeWidth="6"/>)}
      {Array.from({length:29},(_,i)=>{
        const row=Math.floor(i/10), col=i%10, q=hash(i+bank*30);
        const j=x+9+col*20, y=324+row*97+col*3+q*10;
        return <path key={i} d={`M${j} ${y}h${10+q*7}v${35-q*10}h-${10+q*7}Z`}
          fill={i%4===0?look.accent:i%4===1?look.signal:look.light} opacity={.35+q*.42}/>;
      })}
    </g>)}
    <circle cx="785" cy="395" r="89" fill={look.accent} opacity=".09"/>
    <path d="M785 230v107m-64 70h128l-37-64h-54Z" fill={look.accent} stroke={look.ink} strokeWidth="6"/>
    <path d="M722 406h126l94 356H624Z" fill={look.accent} opacity=".11"/>
    <path d="M0 894l481-187h638l481 186v107H0Z" fill={look.ink}/>
    <path d="M540 756h518l172 244H366Z" fill={look.mid} stroke={look.light} strokeWidth="3"/>
    <path d="M641 705h369l93 58H605Z" fill={look.light} stroke={look.ink} strokeWidth="6"/>
    <path d="M605 759h498v42H605Z" fill={look.mid} stroke={look.ink} strokeWidth="4"/>
    <path d="M678 805v195m358-195v195" stroke={look.shadow} strokeWidth="21"/>
    <path d="M655 731h122l21 13H647Z" fill={look.accent} opacity=".45"/>
    <PaperGrain id={id} look={look}/>
  </>,
} satisfies Location;

const shelf = {
  name:'The Last Gap on Shelf Twelve',
  anchors:{shelf:[800,575], opening:[789,667], enter:[639,704]},
  art:({look,id})=><>
    <rect width="1600" height="1000" fill={look.sky}/>
    <path d="M124 229H1480v668H124Z" fill={look.mid} stroke={look.ink} strokeWidth="16"/>
    {[404,668,860].map(y=><path key={y} d={`M165 ${y}H1434l48 46H121Z`}
      fill={look.light} stroke={look.ink} strokeWidth="7"/>)}
    {[230,536,914,1260].map(x=><path key={x} d={`M${x} 235v664`} stroke={look.ink} strokeWidth="17"/>)}
    {Array.from({length:25},(_,i)=>{
      const x=i<12?160+i*42:885+(i-12)*43,y=482+hash(i)*74;
      return <g key={i}>
        <path d={`M${x} ${y}q15-9 31 0v${664-y}h-31Z`} stroke={look.ink} strokeWidth="4"
          fill={i%5===0?look.accent:i%5===1?look.signal:look.light} opacity=".86"/>
        <path d={`M${x+5} ${y+24}h20m-20 9h20`} stroke={look.ink} strokeWidth="2" opacity=".7"/>
      </g>;
    })}
    <path d="M714 483q78-27 150 0v184H714Z" fill={look.sky} stroke={look.accent} strokeWidth="3"
      strokeDasharray="9 10" opacity=".81"/>
    <path d="M714 710h150" stroke={look.accent} strokeWidth="3" opacity=".53"/>
    <text x="791" y="749" textAnchor="middle" fill={look.type} fontSize="17" fontFamily="Georgia, serif"
      letterSpacing="4">SHELF TWELVE</text>
    <PaperGrain id={id} look={look}/>
  </>,
} satisfies Location;

export const places = {exterior,archive,shelf};
