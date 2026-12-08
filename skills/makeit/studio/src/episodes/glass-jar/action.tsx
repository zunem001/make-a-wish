import React from 'react';
import {Asset, assetPoint, attachAsset, type AssetInstance} from '../../scenes/assets';
import type {DrawContext} from '../../scenes/sequence';
import {At, clamp, cross, cue, hash, lerp, type Point} from '../../scenes/stage';

const draw=(c:DrawContext,a:AssetInstance)=><Asset key={a.id} instance={a} look={c.look} frame={c.frame}/>;

function held(c:DrawContext, character:AssetInstance, form:string, angle=0, phase=0) {
  const [x,y]=assetPoint(character,'grip');
  return attachAsset(c.asset('jar',form,{at:[0,0],scale:character.scale??1,angle,phase}),'grip',[x,y]);
}

function Light({c, strength}:{c:DrawContext;strength:number}) {
  const [x,y]=c.location.anchors.lighthouse;
  return <At point={[x,y]}>
    <path d="M0-12l730-80 17 158L0 9Z" fill={c.look.accent} opacity={strength*.13}/>
    <path d="M0-7l749-34L0 3Z" fill={c.look.accent} opacity={strength*.29}/>
    <circle r="18" fill={c.look.accent} opacity={strength*.54}/>
    <circle r="9" fill={c.look.accent} opacity={strength}/>
  </At>;
}

const jar=(c:DrawContext)=>{
  const actor=c.asset('nell','listening',{at:[736,750],scale:.96,angle:lerp(-8,-3,c.p)});
  return <>{draw(c,actor)}{draw(c,held(c,actor,'warm',-13+2*Math.sin(c.p*Math.PI)))}</>;
};

const pier=(c:DrawContext)=>{
  const [x,y]=cross(c.location.anchors.trackFrom,c.location.anchors.trackTo,c.p);
  const stride=c.p*4.4;
  const actor=c.asset('nell','walking',{at:[x,y-Math.sin(stride*6.28)**2*5],scale:.79,phase:stride,angle:5});
  return <>{draw(c,actor)}{draw(c,held(c,actor,'warm',-12+Math.sin(stride*6.28)*5))}</>;
};

const rule=(c:DrawContext)=>{
  const [x,y]=c.location.anchors.jar;
  const vessel=c.asset('jar','warm',{at:[x,y+90],scale:1.55,angle:5*Math.sin(c.p*3)});
  return <>
    {[0,1,2].map(n=>{
      const t=clamp((c.p-n*.15)/.63);
      return <ellipse key={n} cx={x} cy={y+110} rx={20+t*156} ry={5+t*42}
        fill="none" stroke={c.look.accent} strokeWidth={2*(1-t)} opacity={(1-t)*.57}/>;
    })}
    {draw(c,vessel)}
  </>;
};

const dark=(c:DrawContext)=>{
  const power=1-cue(c.p,.29,.34);
  const pos:Point=[lerp(782,957,c.p),620+4*Math.sin(c.p*12)];
  const boat=c.asset('boat','running',{at:pos,scale:.72,angle:Math.sin(c.p*9)*1.8});
  return <>
    <Light c={c} strength={power}/>
    {draw(c,boat)}
    <path d="M690 595q339-39 678 30M563 558q304-27 574 14" stroke={c.look.type} strokeWidth="18" fill="none"
      opacity={.05+(1-power)*.052}/>
  </>;
};

const bell=(c:DrawContext)=>{
  const {bell}=c.location.anchors;
  return <>
    {draw(c,c.asset('bell','sunken',{at:bell,scale:1.36,angle:-12}))}
    <path d="M698 685l126-38 78 46 89-11" fill="none" stroke={c.look.light} strokeWidth="11" opacity=".53"/>
    {Array.from({length:9},(_,i)=><circle key={i} cx={bell[0]+(hash(i+8)-.5)*177}
      cy={bell[1]-22-(hash(i+40)+c.p*.43)%1*277} r={2+hash(i)*4}
      fill="none" stroke={c.look.signal} opacity=".35"/>)}
  </>;
};

const cost=(c:DrawContext)=>{
  const actor=c.asset('nell','holding',{at:c.location.anchors.actor,scale:1.01,angle:lerp(-6,3,c.p)});
  return <>{draw(c,actor)}{draw(c,held(c,actor,'warm',-3))}</>;
};

const open=(c:DrawContext)=>{
  const lift=cue(c.p,.25,.71);
  const actor=c.asset('nell','decided',{at:c.location.anchors.actor,scale:1.01,angle:lerp(3,5,lift)});
  const vessel=held(c,actor,'opening',-3,lift);
  const [x,y]=assetPoint(vessel,'lid');
  return <>
    {draw(c,actor)}{draw(c,vessel)}
    {Array.from({length:23},(_,i)=>{
      const d=clamp((lift-i*.013)/.67);
      const px=x+d*198+Math.sin(i+d*8)*d*21, py=y-114*d+Math.cos(i*13+d*9)*d*28;
      return <circle key={i} cx={px} cy={py} r={(2+hash(i+3)*5)*(1-d*.7)} fill={c.look.accent}
        opacity={Math.sin(Math.PI*d)*(.33+hash(i+41)*.46)}/>;
    })}
  </>;
};

const turn=(c:DrawContext)=>{
  const answer=clamp((c.p-.43)/.52), rotating=cue(c.p,.51,.84);
  const pos:Point=[lerp(946,754,rotating),lerp(627,604,rotating)];
  const boat=c.asset('boat',rotating>.42?'turned':'running',
    {at:pos,scale:.76-Math.sin(rotating*Math.PI)*.24,flip:rotating>.42,angle:-Math.sin(rotating*Math.PI)*14});
  return <>
    {[0,1,2].map(i=>{
      const t=clamp((answer-i*.13)/.68);
      return <ellipse key={i} cx="912" cy="618" rx={12+t*252} ry={6+t*74} fill="none"
        stroke={c.look.accent} opacity={Math.sin(t*Math.PI)*(.8-i*.15)} strokeWidth={3-t*2}/>;
    })}
    {draw(c,boat)}
  </>;
};

const dawn=(c:DrawContext)=>{
  const joy=cue(c.p,.54,.79);
  const actor=c.asset('nell','relieved',{at:[733,751],scale:.95,angle:lerp(-4,1,joy)});
  const child=c.asset('child','laughing',{at:[915,753],scale:.79,angle:lerp(9,-3,joy),phase:joy});
  const vessel=held(c,actor,c.p>.71?'lit':'empty',-4);
  const start=assetPoint(child,'mouth'), to=assetPoint(vessel,'lid');
  return <>
    {draw(c,actor)}{draw(c,child)}{draw(c,vessel)}
    {Array.from({length:7},(_,i)=>{
      const t=clamp((joy-i*.055)/.7);
      const [x,y]=cross(start,to,t);
      return <circle key={i} cx={x} cy={y-Math.sin(Math.PI*t)*24} r={2.2+i*.27}
        fill="#fff0b5" opacity={Math.sin(Math.PI*t)*.91}/>;
    })}
  </>;
};

export const actions={jar,pier,rule,dark,bell,cost,open,turn,dawn};
