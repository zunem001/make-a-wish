import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage, clamp, looks, type Location, type LookName, type StageContext} from './stage';
import {validate, type Plan} from './validate';
import {bindAssets, type AssetLibrary} from './assets';
import {AssetSheet} from './asset-sheet';
import {Plates} from './plates';

export type DrawContext = StageContext & {asset:ReturnType<typeof bindAssets>};
export type DrawShot = React.FC<DrawContext>;
type Props = {style?:LookName; captions?:boolean; outputWidth?:number; outputHeight?:number; audioVariant?:string};

export function defineEpisode(plan:Plan, places:Record<string,Location>, actions:Record<string,DrawShot>, library:AssetLibrary={}) {
  const {id}=plan;
  const frames = validate(plan,places,actions,library);
  let start = 0;
  const shots = plan.shots.map(shot => {
    const interval={shot, start, end:start+shot.frames, asset:bindAssets(library,shot.assets??[],shot.id)};
    start+=shot.frames;
    return interval;
  });
  const boardFrames=shots.map(({shot,start})=>({id:shot.id, at:start+shot.key,
    place:shot.picture==='plate'?'Media plate':places[shot.place].name, note:shot.note, style:shot.look ?? plan.look}));
  const metadata=({props}:{props:Props})=>{
    const width=props.outputWidth ?? plan.width, height=props.outputHeight ?? plan.height;
    validate({...plan,width,height,look:props.style??plan.look},places,actions,library);
    if (props.audioVariant && !Object.prototype.hasOwnProperty.call(plan.audioVariants??{},props.audioVariant))
      throw new Error('Unknown audio variant '+props.audioVariant);
    return {width,height};
  };
  const sheetMetadata=({props}:{props:Props})=>{
    const style=props.style??plan.look;
    if (!Object.prototype.hasOwnProperty.call(looks,style)) throw new Error('Unknown asset sheet look '+style);
    const width=props.outputWidth??1440, height=props.outputHeight??1080;
    if (![width,height].every(x=>Number.isInteger(x)&&x>=16&&x<=8192))
      throw new Error('Use asset sheet dimensions from 16 to 8192');
    return {width,height};
  };
  const Picture:React.FC<Props & {board?:boolean}> = ({style,captions,board})=>{
    const current=useCurrentFrame();
    const {width,height}=useVideoConfig();
    const frame=board ? boardFrames[current].at : current;
    const {shot,start,asset}=shots.find(item=>frame<item.end)!;
    const local=frame-start;
    const profile=shot.look ?? style ?? plan.look, look=looks[profile];
    const location=shot.picture==='plate'?undefined:places[shot.place];
    const Action=actions[shot.id];
    const unit=Math.min(width,height);
    const ds = board ? undefined : plan.captions?.find(q=>frame>=q.from&&frame<q.to);
    const titleOpacity = clamp((local-2)/11);
    const bottomTitle = shot.titlePosition==='bottom';
    return <AbsoluteFill style={{background:look.sky,isolation:'isolate'}}>
      {shot.picture!=='plate' && location && <Stage location={location} profile={profile} camera={shot.camera} width={width} height={height}
        frame={local} frames={shot.frames} id={shot.id}>
        <Action frame={local} frames={shot.frames} p={local/Math.max(1,shot.frames-1)}
          location={location} look={look} id={shot.id} asset={asset}/>
      </Stage>}
      {shot.plates?.length ? <Plates plates={shot.plates} shotStart={start} shotFrames={shot.frames}
        frame={frame} board={Boolean(board)}/> : null}
      {shot.caption && <div style={{position:'absolute',
        ...(bottomTitle?{bottom:height*.09}:{top:height*.076}),left:'7%',right:'7%',
        opacity:titleOpacity,transform:`translateY(${(1-titleOpacity)*unit*.07}px)`,color:look.type,
        font:`700 ${unit*.095}px/.94 Georgia, serif`,letterSpacing:'-.057em',whiteSpace:'pre-line',
        textShadow:'0 2px 25px '+look.shadow,maxWidth:unit*.77}}>
        {shot.caption}
      </div>}
      {captions && ds && <div style={{position:'absolute',bottom:bottomTitle&&shot.caption?'3.5%':'9%',left:'8%',right:'8%',
        textAlign:'center',color:'white',font:`600 ${unit*.034}px/1.26 Arial, sans-serif`}}>
        <span style={{background:'#121318e8',padding:'.15em .42em',boxDecorationBreak:'clone'}}>{ds.text}</span>
      </div>}
    </AbsoluteFill>;
  };
  const Movie:React.FC<Props> = props => {
    const audio=props.audioVariant?plan.audioVariants?.[props.audioVariant]:plan.audio;
    return <><Picture {...props}/>{audio && <Audio src={staticFile(audio)}/>}</>;
  };
  const Board:React.FC<Props> = props => <Picture {...props} board/>;
  const Sheet:React.FC<Props> = ({style})=><AssetSheet library={library} title={plan.title} style={style??plan.look}/>;
  const Compositions=()=>{
    const shared={fps:plan.fps,width:plan.width,height:plan.height,calculateMetadata:metadata,defaultProps:{} as Props};
    return <>
      <Composition id={id} component={Movie} durationInFrames={frames} {...shared}/>
      <Composition id={id+'Board'} component={Board} durationInFrames={shots.length} {...shared}/>
      {Object.keys(library).length>0 && <Composition id={id+'Assets'} component={Sheet}
        width={1440} height={1080} fps={plan.fps} durationInFrames={1} defaultProps={{} as Props}
        calculateMetadata={sheetMetadata}/>}
    </>;
  };
  return {Compositions,plan,frames,boardFrames};
}
