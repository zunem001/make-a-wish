import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, isAbsolute, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const studio = fileURLToPath(new URL('../',import.meta.url));
const run = (binary,args) => execFileSync(binary,args,{encoding:'utf8',stdio:['ignore','pipe','pipe']});
const write = (path,value) => writeFileSync(path,JSON.stringify(value,null,2)+'\n');

function probeMedia(plan) {
  const pub=realpathSync(join(studio,'public'));
  const durations=new Map();
  for (const shot of plan.shots) {
    for (const plate of shot.plates??[]) {
      const path=typeof plate.src==='string'?join(pub,plate.src):'';
      if (!path||!existsSync(path)||!statSync(path).isFile()) throw new Error('Missing local plate '+plate.src);
      const local=relative(pub,realpathSync(path));
      if (local==='..'||local.startsWith('../')||local.startsWith('..\\')||isAbsolute(local))
        throw new Error('Plate must resolve inside public/: '+plate.src);
      if (plate.kind==='video'&&!durations.has(path)) {
        const info=JSON.parse(run('ffprobe',['-v','error','-select_streams','v:0','-show_entries',
          'stream=duration:format=duration','-of','json',path]));
        if (!info.streams?.length) throw new Error('Plate has no video stream: '+plate.src);
        durations.set(path,Number(info.streams[0].duration??info.format?.duration));
      }
      if (plate.kind==='video') {
        const length=plate.frames??shot.frames-(plate.from??0);
        const last=((plate.trim??0)+length-1)/plan.fps;
        const clip=durations.get(path);
        if (!Number.isFinite(clip)||last>=clip+.002)
          throw new Error('Source trim exceeds measured plate duration: '+plate.src);
      }
    }
  }
}

function stamp(frame,fps) {
  const ms=Math.round(frame*1000/fps);
  const date=new Date(ms).toISOString();
  return date.slice(11,23).replace('.',',');
}

function subtitles(plan,first,last) {
  const items = (plan.captions ?? []).filter(({from,to}) => from < last && to > first);
  return items.map(({from,to,text},i)=>`${i+1}\n${stamp(Math.max(from,first)-first,plan.fps)} --> `+
    `${stamp(Math.min(to,last)-first,plan.fps)}\n${text}\n`).join('\n');
}

function verify(out, config, first, last, audioExpected) {
  run('ffmpeg',['-v','error','-xerror','-i',out,'-f','null','-']);
  const probe=JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',out]));
  const video=probe.streams.find(s=>s.codec_type==='video');
  const audio=probe.streams.find(s=>s.codec_type==='audio');
  const [n,d]=video.avg_frame_rate.split('/').map(Number);
  const frames=last-first;
  if ([video.width,video.height,+video.nb_frames,n/d].some((v,i)=>v!==[config.width,config.height,frames,config.fps][i]))
    throw new Error('Encoded frame size, count or clock differs from the requested range');
  if (audioExpected && (!audio || +audio.sample_rate!==48000)) throw new Error('Expected 48 kHz audio');
  let meter={};
  if (audio) {
    const raw=spawnSync('ffmpeg',['-hide_banner','-i',out,'-vn','-af','loudnorm=print_format=json',
      '-f','null','-'],{encoding:'utf8'});
    const match=raw.stderr?.match(/\{\s*"input_i"[\s\S]*?\}/);
    if (raw.status!==0 || !match) throw new Error('Final audio could not be measured');
    const parsed=JSON.parse(match[0]);
    meter={integratedLufs:parsed.input_i,truePeakDbtp:parsed.input_tp};
  }
  return {composition:config.id,width:video.width,height:video.height,fps:n/d,frames,
    seconds:frames/config.fps,start:first,video:video.codec_name,audio:audio?.codec_name??null,decode:'passed',...meter};
}

async function main() {
  const {positionals:[mode],values:v}=parseArgs({allowPositionals:true,options:{
    id:{type:'string'}, episode:{type:'string',default:'upfall'}, out:{type:'string'},
    size:{type:'string'}, look:{type:'string'}, start:{type:'string',default:'0'}, frames:{type:'string'},
    workers:{type:'string',default:'3'}, browser:{type:'string'}, captions:{type:'boolean'}, audio:{type:'string'}, help:{type:'boolean'},
  }});
  if (v.help || !mode) {
    console.log('node scripts/scenes.mjs board|assets|proof|render --out DIR [--episode upfall] [--size 1080x1920]\n'+
      '  --look observatory|paper|blueprint|midnight   --captions   --audio VARIANT   --start FRAME --frames COUNT (proof)   --browser PATH');
    return;
  }
  if (!['board','assets','proof','render'].includes(mode) || !v.out || !/^[a-z][a-z0-9-]*$/.test(v.episode))
    throw new Error('Select a mode, an episode slug and --out DIR');
  const dest=resolve(v.out);
  if (existsSync(dest)) throw new Error('Output already exists: '+dest);
  const plan=JSON.parse(readFileSync(join(studio,'src/episodes',v.episode,'plan.json'),'utf8'));
  if (typeof plan.id!=='string' || !/^[A-Za-z][A-Za-z0-9-]*$/.test(plan.id) || (v.id && v.id!==plan.id))
    throw new Error('Composition id does not match the episode plan');
  if (v.audio && !Object.prototype.hasOwnProperty.call(plan.audioVariants??{},v.audio))
    throw new Error('Unknown audio variant '+v.audio);
  const audio=v.audio?plan.audioVariants[v.audio]:plan.audio;
  if (mode!=='assets') probeMedia(plan);
  if ((mode==='render'||mode==='proof') && audio && !existsSync(join(studio,'public',audio)))
    throw new Error('Missing local audio '+audio);
  const size=v.size?.match(/^(\d+)[x×](\d+)$/);
  if (v.size && !size) throw new Error('Use --size WIDTHxHEIGHT');
  const inputProps={style:v.look, captions:v.captions, audioVariant:v.audio,
    outputWidth:size?+size[1]:undefined, outputHeight:size?+size[2]:undefined};
  const workers=+v.workers;
  if (!Number.isInteger(workers) || workers<1 || workers>16) throw new Error('Use --workers 1..16');
  const browsers=[v.browser, process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
  const browserExecutable=browsers.filter(Boolean).find(existsSync);
  if (v.browser && !existsSync(v.browser)) throw new Error('No browser at '+v.browser);
  const bundleDir=mkdtempSync(join(tmpdir(),'what-if-scenes-'));
  mkdirSync(dirname(dest),{recursive:true});
  const output=mkdtempSync(join(dirname(dest),'.what-if-export-'));
  let browser;
  try {
    const serveUrl=await bundle({entryPoint:join(studio,'src/scene-index.tsx'),outDir:bundleDir,
      publicDir:join(studio,'public'),enableCaching:false,onProgress:()=>{}});
    browser=await openBrowser('chrome',{browserExecutable,logLevel:'error'});
    const common={serveUrl,inputProps,puppeteerInstance:browser,logLevel:'error'};
    const id=plan.id+({board:'Board',assets:'Assets'}[mode]??'');
    const composition=await selectComposition({...common,id});
    if (mode==='assets') {
      await renderStill({...common,composition,frame:0,imageFormat:'png',output:join(output,'assets.png')});
    } else if (mode==='board') {
      let start=0;
      const entries=[];
      for (let frame=0;frame<composition.durationInFrames;frame++) {
        const shot=plan.shots[frame];
        const image=`shot-${String(frame+1).padStart(3,'0')}.jpg`;
        await renderStill({...common,composition,frame,imageFormat:'jpeg',jpegQuality:92,output:join(output,image)});
        entries.push({image,shot:shot.id,frame:start+shot.key,place:shot.place??'Media plate',look:shot.look??v.look??plan.look,
          note:shot.note,...(shot.assets ? {assets:shot.assets} : {})});
        start+=shot.frames;
      }
      const cols=Math.min(4,Math.ceil(Math.sqrt(entries.length)));
      const ratio=composition.width/composition.height;
      const w=Math.max(2,2*Math.round(Math.min(460,460*ratio)/2));
      const h=Math.max(2,2*Math.round(Math.min(460,460/ratio)/2));
      run('ffmpeg',['-v','error','-start_number','1','-i',join(output,'shot-%03d.jpg'),
        '-vf',`scale=${w}:${h},tile=${cols}x${Math.ceil(entries.length/cols)}:padding=5:color=0x1b2533`,
        '-frames:v','1','-q:v','2',join(output,'storyboard.jpg')]);
      write(join(output,'shots.json'),entries);
    } else {
      const first=mode==='proof'?+v.start:0;
      const end=mode==='proof'?first+(v.frames===undefined?Math.min(composition.fps*10,composition.durationInFrames-first):+v.frames):composition.durationInFrames;
      if (!Number.isInteger(first)||!Number.isInteger(end)||first<0||end<=first||end>composition.durationInFrames)
        throw new Error('Proof range is outside the episode');
      const outputLocation=join(output,'film.mp4');
      await renderMedia({...common,composition,outputLocation,codec:'h264',imageFormat:'jpeg',
        audioBitrate:'256k',sampleRate:48000,crf:17,concurrency:workers,frameRange:[first,end-1]});
      const report=verify(outputLocation,composition,first,end,Boolean(audio));
      write(join(output,'report.json'),{...report,title:plan.title,style:v.look??plan.look,
        ...(v.audio?{audioVariant:v.audio}:{})});
      const srt=subtitles(plan,first,end);
      if (srt) writeFileSync(join(output,'captions.srt'),srt);
    }
    renameSync(output,dest);
    console.log(dest);
  } finally {
    if (browser) await browser.close({silent:true});
    rmSync(bundleDir,{recursive:true,force:true});
    rmSync(output,{recursive:true,force:true});
  }
}

main().catch(error=>{console.error(error.stderr?.toString() || error.message);process.exitCode=1;});
