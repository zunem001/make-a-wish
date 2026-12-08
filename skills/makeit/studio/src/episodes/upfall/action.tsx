import React from 'react';
import {Hero, poseAt, type Look as Wardrobe} from '../../engine/rig';
import {rightHand} from '../../scenes/contact';
import {At, clamp, cross, cue, glide, hash, lerp, type Point, type StageContext} from '../../scenes/stage';

const coat:Wardrobe = {
  skin:'#ffdec3', skinShade:'#be8269', hand:'#edd8aa', jacket:'#ba5741', jacketShade:'#753d38',
  accent:'#ffd864', limb:'#6f524d', line:'#261f2f', shoe:'#596348', face:'#2b2235', hair:'#432c39', extra:'hood',
};

function Drop({lit, fill, size=1, turn=0}: {lit:string;fill:string;size?:number;turn?:number}) {
  return <g transform={`rotate(${turn}) scale(${size})`}>
    <path d="M0 -26C7-10 15-1 15 9A15 15 0 0 1-15 9C-15-1-7-10 0-26Z" fill={fill}/>
    <path d="M-5-7q-8 9-5 15" fill="none" stroke={lit} strokeWidth="2.8" strokeLinecap="round"/>
  </g>;
}

function Rise({fill,x,y,power}: {fill:string;x:number;y:number;power:number}) {
  return <>{Array.from({length:52},(_,i)=>{
    const phase=(hash(i)+power*(.5+hash(i+81)*.52))%1;
    const px=x+(hash(i+211)-.5)*835+Math.sin(phase*6+i)*18;
    const py=y-phase*650;
    return <path key={i} d={`M${px} ${py}l${3+hash(i+17)*9} -${11+hash(i+98)*43}`}
      stroke={fill} strokeWidth={1+hash(i+91)*4} opacity={(Math.sin(phase*Math.PI)*(.25+.55*hash(i+22)))} strokeLinecap="round"/>;
  })}</>;
}

function Tree({point, growth, bark, leaf, shade}: {point:Point;growth:number;bark:string;leaf:string;shade:string}) {
  const branches:[number,number,number][] = [[-117,-177,-38],[-84,-236,-24],[-14,-288,-8],[96,-232,32],[114,-140,65],[34,-201,16]];
  return <At point={point}>
    <path d="M-23 89Q7 46-4-7Q-12-123 10-223Q7-131 25-8Q18 53 24 89Z" fill={bark}/>
    {branches.map(([x,y,a],i)=>{
      const p=glide((growth-i*.074)/.48);
      return <g key={i}>
        <path d={`M7 ${y*.37}Q${x*.38} ${y*.72} ${x} ${y}`} stroke={bark} fill="none" strokeWidth={13-i%3*3} strokeLinecap="round"/>
        <path d={`M${x*.64} ${y+15}l${x*.36} -15 12 -23`} stroke={bark} strokeWidth="4" fill="none"/>
        <g transform={`translate(${x} ${y}) rotate(${a}) scale(${p})`}>
          <path d="M1 0Q-2-29 34-51Q56-40 24-12Z" fill={i%2?shade:leaf} opacity=".82"/>
          <path d="M-1 0Q-27 4-52-26Q-48-50-12-19Z" fill={leaf} opacity=".77"/>
          <path d="M0 0C-43-13-59-52-54-80C-19-83 19-58 20-30Q19-9 0 0Z" fill={i%2?leaf:shade}/>
          <path d="M1 0Q-5-38-37-64" stroke={bark} strokeWidth="2" fill="none" opacity=".8"/>
        </g>
      </g>;
    })}
  </At>;
}

function Attendant({ctx, working}: {ctx:StageContext;working:boolean}) {
  const {p,location} = ctx;
  const target=location.anchors.lever;
  const [x,y]=location.anchors.actor;
  const blink=Math.max(0,1-Math.abs(p-.62)*33);
  const pose=poseAt(p*100,[
    {f:0,p:{x,y,scale:.98,look:-.25,headTilt:7,yaw:.29,expr:'worried',tilt:-4}},
    {f:14,p:{look:.75,headTilt:-9}},
    {f:43,p:{tilt:working?12:2,headTilt:-17,expr:'shock'}},
    {f:73,p:{tilt:working?7:-7,expr:'neutral',headTilt:working?0:-22}},
    {f:100,p:{tilt:0,expr:'happy',headTilt:working?1:-14}},
  ]);
  const angle=leverAngle(p)*Math.PI/180;
  const hand:Point=[target[0]+Math.sin(angle)*64,target[1]-Math.cos(angle)*64];
  const grip=working?cue(p,.04,.27):0;
  const arm=grip>0?rightHand(pose,hand):pose.armR;
  return <Hero pose={{...pose,blink,sway:Math.sin(p*8)*3,
    armR:{a:lerp(pose.armR.a,arm.a,grip),b:lerp(pose.armR.b,arm.b,grip)}}} look={coat}/>;
}

const leverAngle = (p:number) => lerp(-38,49,cue(p,.28,.8));

const firstDrop = ({frame,frames,look,location}:StageContext) => {
  const [x,y]=location.anchors.puddle;
  const p=cue(frame,12,frames-4);
  return <>
    <ellipse cx={x} cy={y+6} rx={14+p*73} ry={4+p*12} fill="none" stroke={look.type} opacity={.88*(1-p)}/>
    <At point={[x+10*Math.sin(p*2),y-p*280]}><Drop lit={look.type} fill={look.signal} size={.55+p*.18}/></At>
  </>;
};

const rainRises = (ctx:StageContext) => <>
  <Rise fill={ctx.look.signal} x={805} y={915} power={ctx.p*1.52}/>
  <Attendant ctx={ctx} working={false}/>
</>;

const dryTree = ({location,look}:StageContext) =>
  <Tree point={location.anchors.tree} growth={0} bark={look.ink} leaf={look.signal} shade={look.light}/>;

const openGate = (ctx:StageContext) => {
  const {location,look,p}=ctx;
  const q=cue(p,.28,.8);
  return <>
    <At point={location.anchors.lever}>
      <path d="M-31 114h84L42-29H-7Z" fill={look.ink} stroke={look.light} strokeWidth="3"/>
      <path d="M2-22h17v106H2Z" fill={look.light} opacity=".35"/>
      <g transform={`rotate(${leverAngle(p)})`}>
        <path d="M0 17V-65" stroke={look.accent} strokeWidth="13" strokeLinecap="round"/>
        <path d="M-24-64h48" stroke={look.signal} strokeWidth="16" strokeLinecap="round"/>
      </g>
      <circle r="13" fill={look.mid} stroke={look.accent} strokeWidth="3"/>
      <circle cy="53" r="8" fill={q>.74?look.signal:look.haze}/>
    </At>
    <Attendant ctx={ctx} working/>
  </>;
};

const waterRoute = ({look,p,location}:StageContext) => {
  const a=location.anchors.inlet, b=location.anchors.outlet;
  const route=`M${a.join(' ')}H742Q805 760 805 697V323Q805 260 869 260H${b[0]}`;
  return <>
    <path d={route} fill="none" stroke={look.signal} opacity=".25" strokeWidth="29" pathLength="1"
      strokeDasharray="1" strokeDashoffset={1-glide(p)} strokeLinecap="round"/>
    <path d={route} fill="none" stroke={look.signal} strokeWidth="7" pathLength="1"
      strokeDasharray="1" strokeDashoffset={1-glide(p)} strokeLinecap="round"/>
    <path d="M975 240l33 20-33 20" fill="none" stroke={look.accent} strokeWidth="6" opacity={cue(p,.76,1)}/>
    <text x="800" y="156" textAnchor="middle" fill={look.type} fontSize="30" fontFamily="monospace" letterSpacing="3">DIVERT UP</text>
  </>;
};

const bloom = ({look,p,location}:StageContext) => <>
  <path d="M579 315Q639 353 696 582Q741 660 792 669" stroke={look.signal} fill="none" strokeWidth="9"
    opacity={.25+cue(p,.04,.5)*.51} pathLength="1" strokeDasharray="1" strokeDashoffset={1-cue(p,.02,.6)}/>
  <Tree point={location.anchors.tree} growth={cue(p,.32,.88)} bark={look.ink} leaf={look.signal} shade={look.light}/>
  {Array.from({length:18},(_,i)=>{
    const s=(hash(i+15)+p*1.1)%1;
    const [x,y]=cross([585,318],[790,638],s);
    return <circle key={i} cx={x+Math.sin(i+s*12)*18} cy={y} r={2+hash(i)*4}
      fill={look.type} opacity={Math.sin(s*Math.PI)*cue(p,.03,.2)*.75}/>;
  })}
</>;

const lastDrop = ({look,p,location}:StageContext) => {
  const point=location.anchors.leaf;
  return <At point={point}>
    <path d="M-78 93Q39-18 134 34Q82 135-78 93Z" fill={look.signal} stroke={look.ink} strokeWidth="4"/>
    <path d="M-72 92Q-7 69 102 49M10 73L36 45M51 62l32 11" fill="none" stroke={look.ink} strokeWidth="3" opacity=".8"/>
    <At point={[22+glide(p)*13,32-glide(p)*182]}><Drop fill={look.accent} lit={look.type} size={.66}/></At>
  </At>;
};

export const actions = {'first-drop':firstDrop,'rain-rises':rainRises,'dry-tree':dryTree,'open-gate':openGate,
  'water-route':waterRoute,bloom,'last-drop':lastDrop};
