import React from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';

export type Plate = {
  kind:'image'|'video';
  src:string;
  from?:number;
  frames?:number;
  trim?:number;
  opacity?:number;
  fit?:'cover'|'contain';
  blend?:'normal'|'screen'|'multiply';
};

export const safePublicPath=(path:string)=>typeof path==='string' && /^[\w ./-]+$/.test(path) &&
  !path.startsWith('/') && !path.split('/').includes('..') && path.trim().length>0;

export function plateDuration(plate:Plate, shotFrames:number) {
  return plate.frames??shotFrames-(plate.from??0);
}

export function Plates({plates,shotStart,shotFrames,frame,board}: {
  plates:Plate[];shotStart:number;shotFrames:number;frame:number;board:boolean;
}) {
  return <>{plates.map((p,i)=>{
    const start=shotStart+(p.from??0);
    const duration=plateDuration(p,shotFrames);
    if (frame<start||frame>=start+duration) return null;
    const style:React.CSSProperties={width:'100%',height:'100%',objectFit:p.fit??'cover'};
    const trim=(p.trim??0)+(board?frame-start:0);
    const content=(
      <AbsoluteFill style={{opacity:p.opacity??1,mixBlendMode:p.blend??'normal'}}>
        {p.kind==='image'?<Img src={staticFile(p.src)} style={style}/>:
          <OffthreadVideo src={staticFile(p.src)} trimBefore={trim} muted style={style}/>}
      </AbsoluteFill>
    );
    if (board) return <Freeze key={i} frame={0}>{content}</Freeze>;
    return <Sequence key={i} name={p.src} from={start} durationInFrames={duration}>{content}</Sequence>;
  })}</>;
}
