import React from 'react';
import {Asset, assetPoint, attachAsset, type AssetInstance} from '../../scenes/assets';
import type {DrawContext} from '../../scenes/sequence';
import {At, clamp, cross, cue, hash, lerp, type Point} from '../../scenes/stage';

const draw = (context:DrawContext, instance:AssetInstance) =>
  <Asset key={instance.id} instance={instance} look={context.look} frame={context.frame}/>;

const wake = (c:DrawContext)=>{
  const [x,y]=c.location.anchors.step;
  const stands=cue(c.frame,19,51);
  const form=c.frame<20?'asleep':c.frame<54?'offered':'walking';
  return draw(c,c.asset('folio',form,{at:[x,y+43*(1-stands)],scale:1.04,angle:lerp(-8,0,stands),phase:stands}));
};

const run = (c:DrawContext)=>{
  const a=c.location.anchors;
  const step=c.p*6;
  const [x,y]=cross(a.runFrom,a.runTo,c.p);
  const bob=Math.abs(Math.sin(step*Math.PI*2))*7;
  const underFoot:Point=[x-20,y];
  return <>
    <At point={underFoot}>
      {[0,1,2].map(n=><path key={n} d={`M${-n*16-7} ${n*6}h-${12+n*6}`}
        stroke={c.look.accent} strokeWidth="2" opacity={(1-n*.25)*bob/14} strokeLinecap="round"/>)}
    </At>
    {draw(c,c.asset('folio','walking',{at:[x,y-bob],angle:Math.sin(step*Math.PI)*6+5,phase:step}))}
  </>;
};

const token = (c:DrawContext)=>{
  const {slot,arrival,latch}=c.location.anchors;
  const q=cue(c.frame,18,50), open=cue(c.frame,53,85);
  const book=c.asset('folio','offered',{at:arrival,angle:-5+q*7,phase:1});
  const from=assetPoint(book,'token'), pos=cross(from,slot,q);
  const piece=attachAsset(c.asset('return-token',q>.97?'read':'carried',
    {at:[0,0],scale:.72+q*.17,angle:-30+q*30}),'center',[pos[0],pos[1]-Math.sin(q*Math.PI)*26]);
  return <>
    <At point={latch}>
      <path d="M-112-40h107v31h-107Z" fill={c.look.signal} opacity={open*.8}/>
      <path d={`M-112-40h107v${31*(1-open)}h-107Z`} fill={c.look.mid} stroke={c.look.ink} strokeWidth="2"/>
      {open>.05 && <path d="M-103-36h87" stroke={c.look.accent} opacity={open}/>}
    </At>
    {draw(c,book)}
    {draw(c,piece)}
    <At point={slot}><circle r={30+open*22} fill="none" stroke={c.look.signal} opacity={open*(1-open)}/></At>
  </>;
};

const meet = (c:DrawContext)=>{
  const {book,keeper}=c.location.anchors;
  const q=cue(c.frame,2,47), look=cue(c.frame,12,52);
  const [x,y]=cross([book[0]-144,book[1]+18],book,q);
  return <>
    <ellipse cx={keeper[0]} cy={keeper[1]-91} rx={91*look} ry={133*look} fill={c.look.accent} opacity=".08"/>
    {draw(c,c.asset('keeper','watching',{at:[keeper[0]+37*(1-look),keeper[1]+35],scale:.83,angle:lerp(11,0,look),phase:c.p}))}
    {draw(c,c.asset('folio',q<.98?'walking':'offered',{at:[x,y],phase:q<.98?q*4:1,scale:.91}))}
  </>;
};

const stamp = (c:DrawContext)=>{
  const {book}=c.location.anchors;
  const press=cue(c.frame,20,50), release=cue(c.frame,63,97);
  const hit=c.frame>=50, down=press-release;
  const folio=c.asset('folio',hit?'verified':'offered',{at:[book[0]+3,book[1]],scale:1.04,phase:1});
  const [sealX,sealY]=assetPoint(folio,'seal');
  const pad:Point=[sealX+29*(1-press)+19*release,sealY-36*(1-down)-45*release];
  const stamper=attachAsset(c.asset('moon-stamp',hit&&c.frame<64?'pressed':'ready',
    {at:[0,0],angle:-12*(1-down)}),'pad',pad);
  const holder=attachAsset(c.asset('keeper','stamping',{at:[0,0],scale:.89,phase:c.p}),
    'grip',assetPoint(stamper,'handle'));
  const ping=clamp((c.frame-50)/33);
  return <>
    {draw(c,folio)}
    {draw(c,holder)}
    {draw(c,stamper)}
    {hit && c.frame<83 && <At point={[sealX,sealY]}>
      <circle r={15+ping*47} fill="none" stroke={c.look.accent} strokeWidth={2.2*(1-ping)} opacity={1-ping}/>
      {Array.from({length:11},(_,i)=>{
        const a=i/11*Math.PI*2,r=14+ping*(40+hash(i)*28);
        return <circle key={i} cx={Math.cos(a)*r} cy={Math.sin(a)*r} r={1.6+(1-ping)*2.1} fill={c.look.accent} opacity={1-ping}/>;
      })}
    </At>}
  </>;
};

const home = (c:DrawContext)=>{
  const {opening,enter}=c.location.anchors;
  const q=cue(c.frame,4,50), nest=cue(c.frame,46,62);
  const [x,y]=cross(enter,opening,q);
  const room=cue(c.frame,48,72);
  return <>
    <At point={opening}><path d="M-76-186q80-22 150 0v186H-76Z"
      fill={c.look.accent} opacity={room*.26}/></At>
    {draw(c,c.asset('folio',c.frame<54?'returning':'returned',
      {at:[x,y+44*nest],scale:1.02,angle:(1-q)*12,phase:q*4}))}
  </>;
};

export const actions = {wake,run,token,meet,stamp,home};
