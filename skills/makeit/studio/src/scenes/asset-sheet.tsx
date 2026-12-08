import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {Asset, type AssetLibrary} from './assets';
import {looks, type LookName} from './stage';

export function AssetSheet({library,title,style}:{library:AssetLibrary;title:string;style:LookName}) {
  const {width,height}=useVideoConfig(), look=looks[style];
  const entries=Object.entries(library).flatMap(([id,spec])=>
    Object.keys(spec.forms).map(form=>({id,spec,form})));
  const cols=width/height>.9?3:2, unit=Math.min(width,height);
  return <AbsoluteFill style={{background:look.sky,color:look.type,padding:unit*.042,
    fontFamily:'Georgia, serif',display:'flex',gap:unit*.023}}>
    <header style={{display:'flex',alignItems:'baseline',justifyContent:'space-between',gap:unit*.02}}>
      <div style={{fontSize:unit*.052,letterSpacing:'-.04em'}}>{title}</div>
      <div style={{font:`700 ${unit*.015}px monospace`,letterSpacing:'.16em',color:look.accent}}>CAST &amp; OBJECTS</div>
    </header>
    <div style={{flex:1,minHeight:0,display:'grid',gridTemplateColumns:`repeat(${cols},minmax(0,1fr))`,
      gridTemplateRows:`repeat(${Math.ceil(entries.length/cols)},minmax(0,1fr))`,gap:unit*.009}}>
      {entries.map(({id,spec,form})=><section key={id+'.'+form} style={{display:'flex',flexDirection:'column',
        minHeight:0,padding:unit*.009,background:look.mid,border:`1px solid ${look.light}`}}>
        <svg viewBox={spec.bounds.join(' ')} style={{width:'100%',flex:1,minHeight:0,display:'block'}}>
          <Asset instance={{at:[0,0],id,spec,form,phase:.77}} look={look} frame={16}/>
        </svg>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',gap:unit*.009,
          padding:unit*.007,background:look.shadow}}>
          <span style={{fontSize:unit*.021}}>{spec.name}</span>
          <span style={{font:`600 ${unit*.013}px monospace`,color:look.accent}}>{form.replaceAll('-',' ')}</span>
        </div>
      </section>)}
    </div>
  </AbsoluteFill>;
}
