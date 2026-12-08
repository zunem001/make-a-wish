import React from 'react';
import {hash, type Location, type Look} from '../../scenes/stage';

function Horizon({look,p,id,dock}: {look:Look;p:number;id:string;dock:boolean}) {
  const day=look.sky==='#d5ba93';
  return <>
    <defs>
      <linearGradient id={id+'sky'} x2=".37" y2="1">
        <stop stopColor={look.sky}/><stop offset="1" stopColor={look.haze}/>
      </linearGradient>
      <linearGradient id={id+'sea'} x2=".18" y2="1">
        <stop stopColor={look.haze}/><stop offset=".7" stopColor={look.sky}/>
        <stop offset="1" stopColor={look.shadow}/>
      </linearGradient>
      <radialGradient id={id+'moon'}>
        <stop stopColor={look.accent} stopOpacity=".4"/><stop offset="1" stopColor={look.accent} stopOpacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1600" height="1000" fill={`url(#${id}sky)`}/>
    <circle cx="1096" cy={day?380:215} r="230" fill={`url(#${id}moon)`}/>
    <circle cx="1096" cy={day?380:215} r={day?92:72} fill={look.accent} opacity=".82"/>
    {Array.from({length:44},(_,i)=><circle key={i} cx={hash(i+92)*1600}
      cy={28+hash(i+35)*375} r={.7+hash(i)*1.17} fill={look.type} opacity={day?.1:.47}/>)}
    <path d="M0 413L161 361l222 96 181-52 191 68 266-90 178 29 401-73v255H0Z"
      fill={look.mid} opacity={day?.62:.5}/>
    <path d="M0 498C350 463 590 480 814 477c278-4 465-33 786-28v551H0Z" fill={`url(#${id}sea)`}/>
    {Array.from({length:83},(_,i)=>{
      const row=hash(i+77), x=hash(i+199)*1680-40, y=486+row**1.45*516;
      const dx=hash(i+107)*77+24, lift=Math.sin(i+p*Math.PI*2)*4;
      return <path key={i} d={`M${x+lift} ${y}q${dx*.45} ${-4-row*6} ${dx} 0t${dx*.8} 0`}
        fill="none" stroke={i%8===0?look.accent:look.signal} opacity={.10+hash(i)*.27}
        strokeWidth={.85+row*2.7} strokeLinecap="round"/>;
    })}
    {Array.from({length:18},(_,i)=><path key={i}
      d={`M${1096-(20+i*3)*hash(i+7)} ${498+i*12}h${(34+i*4)*hash(i+96)}`}
      stroke={look.accent} opacity={day?.25:.3} strokeWidth={1.6+i*.25}/>)}
    <path d="M0 550l227-25 116 5 61-42 85-7 58-43 92 28 20 57-42 42-236 14-148 45L0 640Z" fill={look.shadow}/>
    <path d="M408 493l90-17 55-32 84 26-21 25-119 23-81 12-84 29-165 6Z" fill={look.mid}/>
    <path d="M507 473l19-155h53l26 153Z" fill={look.light} stroke={look.ink} strokeWidth="5"/>
    <path d="M517 448h69m-66-25h61" stroke={look.accent} opacity=".37" strokeWidth="3"/>
    <path d="M515 323v-31h73v31Z" fill={look.shadow} stroke={look.ink} strokeWidth="4"/>
    <path d="M510 292l41-35 42 35Z" fill={look.shadow} stroke={look.ink} strokeWidth="4"/>
    <path d="M521 330h62M530 294v24m19-23v24m19-24v24" stroke={look.ink} strokeWidth="3" opacity=".8"/>
    <g transform={dock?undefined:'translate(-300 0)'}>
      <path d="M1311 682l48-141 28 48 59-76 109 92 45-29v424h-316Z" fill={look.shadow}/>
      <path d="M1311 682l48-141 28 48 59-76 20 45-77 108-57 43Z" fill={look.mid}/>
    </g>
    {dock && <>
      <path d="M0 763l724-128 784 70 92 111v184H0Z" fill={look.shadow}/>
      <path d="M0 813l732-154 719 85 149 101M170 1000l580-340m544 340-506-339" fill="none" stroke={look.light} opacity=".4" strokeWidth="5"/>
      {[184,388,654,956,1111,1355].map((x,i)=><g key={x}>
        <path d={`M${x} ${646+(i%2)*22}v117`} stroke={look.ink} strokeWidth={i%2?17:24}/>
        <path d={`M${x+3} ${647+(i%2)*22}v111`} stroke={look.light} strokeWidth="4" opacity=".65"/>
      </g>)}
      <path d="M184 656Q286 702 388 684T654 649Q805 678 956 675T1355 670" fill="none" stroke={look.mid} strokeWidth="5"/>
      <path d="M0 953l155-48 233 95H0Zm1600-105l-254 83-124 69h378Z" fill={look.ink}/>
    </>}
  </>;
}

const dock={
  name:'West Pier',
  anchors:{wide:[804,562], listen:[777,572], jar:[830,558], actor:[742,752], trackFrom:[650,788], trackTo:[883,747],
    hand:[819,615], release:[790,596], child:[921,748], dawn:[832,578]},
  art: props=><Horizon {...props} dock/>,
} satisfies Location;

const bay={
  name:'Fog Channel',
  anchors:{wide:[800,495], lighthouse:[553,304], vessel:[875,607], rock:[1040,660], course:[862,585]},
  art: props=><Horizon {...props} dock={false}/>,
} satisfies Location;

const below={
  name:'Below the Sounding Line',
  anchors:{wide:[805,554], bell:[817,631]},
  art:({look,id,p})=><>
    <defs><linearGradient id={id+'water'} x2=".40" y2="1">
      <stop stopColor={look.haze}/><stop offset="1" stopColor={look.shadow}/>
    </linearGradient></defs>
    <rect width="1600" height="1000" fill={`url(#${id}water)`}/>
    <path d="M426 0h143l366 861H802ZM723 0h104l252 822H995Zm240 0h220l-62 775h-117Z"
      fill={look.signal} opacity=".08"/>
    <path d="M0 614l282-77 173 116 173 2 152 58 180-62 263-25 377-166v540H0Z" fill={look.shadow}/>
    <path d="M0 702l271-77 192 88 159 3 163 78 185-70 210-43 420-135v454H0Z" fill={look.mid}/>
    <path d="M0 911l341-119 135 26 178 182H0Zm1600-192-268 36-172 144-92 101h532Z" fill={look.ink}/>
    {Array.from({length:61},(_,i)=><circle key={i} cx={hash(i+116)*1600} cy={(hash(i+71)*1000-p*(8+hash(i)*45)+1000)%1000}
      r={.9+hash(i+36)*2.8} fill={look.signal} opacity={.13+hash(i+18)*.31}/>)}
  </>,
} satisfies Location;

export const places={dock,bay,below};
