import {cameraView, looks, WORLD, type Camera, type Location, type LookName} from './stage';
import {bindAssets, validateLibrary, type AssetLibrary, type AssetUse} from './assets';
import {plateDuration, safePublicPath, type Plate} from './plates';

type CommonShot={id:string; frames:number; key:number; note:string; look?:LookName;
  caption?:string; titlePosition?:'top'|'bottom'; plates?:Plate[]};
export type Shot = CommonShot & (
  {picture?:'stage'; place:string; camera:Camera; needs?:string[]; visible?:string[]; assets?:AssetUse[]} |
  {picture:'plate'; plates:Plate[]; place?:never; camera?:never; needs?:never; visible?:never; assets?:never}
);
export type Plan = {id:string; title:string; fps:number; width:number; height:number; look:LookName;
  audio?:string; audioVariants?:Record<string,string>; shots:Shot[]; captions?:{from:number; to:number; text:string}[]};

const int = (v:number, min:number, max:number) => Number.isInteger(v) && v >= min && v <= max;
const named = (v:string) => typeof v==='string' && v.trim().length>0;
const has = (obj:object,key:string) => Object.prototype.hasOwnProperty.call(obj,key);
const assert = (ok:unknown, why:string) => {if (!ok) throw new Error('Scene plan: '+why);};

export function validate(plan: Plan, locations: Record<string,Location>, art: Record<string,unknown>, library:AssetLibrary={}) {
  assert(typeof plan.id==='string' && /^[A-Za-z][A-Za-z0-9-]*$/.test(plan.id), 'give the composition a valid id');
  assert(named(plan.title), 'give the episode a title');
  assert(int(plan.fps,1,120), 'fps must be 1–120');
  assert(int(plan.width,16,8192) && int(plan.height,16,8192) && plan.width%2===0 && plan.height%2===0,
    'use even dimensions between 16 and 8192');
  assert(has(looks,plan.look), 'unknown default look '+plan.look);
  assert(Array.isArray(plan.shots) && plan.shots.length>0, 'add at least one shot');
  validateLibrary(library);
  for (const [id, location] of Object.entries(locations)) {
    for (const [anchor,point] of Object.entries(location.anchors)) {
      assert(point.length===2 && Number.isFinite(point[0]) && Number.isFinite(point[1])
        && point[0]>=0 && point[0]<=WORLD.w && point[1]>=0 && point[1]<=WORLD.h,
      `${id}.${anchor} is outside the stage`);
    }
  }
  const ids = new Set<string>();
  const ranges = plan.shots.map(shot => {
    const tag = shot.id+': ';
    assert(/^[a-z][a-z0-9-]*$/.test(shot.id) && !ids.has(shot.id), tag+'invalid or duplicate shot id');
    assert(int(shot.frames,1,3600) && int(shot.key,0,shot.frames-1), tag+'invalid shot duration or storyboard frame');
    assert(named(shot.note), tag+'describe the visible action');
    assert(!shot.look || has(looks,shot.look), tag+'unknown look');
    assert(!shot.titlePosition||['top','bottom'].includes(shot.titlePosition), tag+'invalid title position');
    assert(shot.picture===undefined || ['stage','plate'].includes(shot.picture),tag+'unknown picture route');
    for (const plate of shot.plates??[]) {
      assert(safePublicPath(plate.src),tag+'invalid local plate path');
      assert(['image','video'].includes(plate.kind),tag+'invalid plate kind');
      const from=plate.from??0;
      assert(int(from,0,shot.frames-1) && int(plateDuration(plate,shot.frames),1,shot.frames-from),
        tag+'plate is outside the shot');
      assert(int(plate.trim??0,0,86400*plan.fps) && (plate.kind==='video'||!plate.trim),tag+'invalid source trim');
      assert(plate.opacity===undefined || (Number.isFinite(plate.opacity) && plate.opacity>=0 && plate.opacity<=1),
        tag+'invalid plate opacity');
      assert(plate.fit===undefined||['cover','contain'].includes(plate.fit),tag+'invalid plate fit');
      assert(plate.blend===undefined||['normal','screen','multiply'].includes(plate.blend),tag+'invalid plate blend');
    }
    ids.add(shot.id);
    if (shot.picture==='plate') {
      const base=shot.plates?.[0];
      assert(base && !(base.from??0) && plateDuration(base,shot.frames)===shot.frames
        && (base.opacity??1)>0 && (base.blend??'normal')==='normal',
        tag+'a media shot needs a full-length base plate');
      return shot.frames;
    }
    assert(has(art,shot.id), tag+'missing shot art');
    assert(has(locations,shot.place), tag+'unknown location '+shot.place);
    bindAssets(library,shot.assets??[],shot.id);
    const c = shot.camera;
    assert(c && named(c.anchor), tag+'give the camera a named anchor');
    const location = locations[shot.place];
    const anchors = location.anchors;
    for (const key of [c.anchor, c.to, ...(shot.needs ?? []), ...(shot.visible ?? [])]) {
      if (key !== undefined) assert(has(anchors,key), tag+'unknown anchor '+key+' in '+shot.place);
    }
    for (const zoom of [c.zoom,c.endZoom]) {
      if (zoom !== undefined) assert(Number.isFinite(zoom) && zoom>=1 && zoom<=10, tag+'zoom must be 1–10');
    }
    assert(c.move===undefined || ['glide','snap','hold'].includes(c.move), tag+'unknown camera move');
    assert(c.rise===undefined || (Number.isFinite(c.rise) && Math.abs(c.rise)<=1000),tag+'invalid camera rise');
    const [left,top,w,h]=cameraView(c,location,shot.key/Math.max(1,shot.frames-1),plan.width,plan.height);
    for (const key of shot.visible ?? []) {
      const [x,y]=anchors[key];
      assert(x>=left && x<=left+w && y>=top && y<=top+h, tag+key+' is outside the camera at the board frame');
    }
    return shot.frames;
  });
  const frames = ranges.reduce((sum,n)=>sum+n,0);
  let end = 0;
  for (const item of plan.captions ?? []) {
    assert(int(item.from,end,frames-1) && int(item.to,item.from+1,frames) && named(item.text),
      'caption ranges must be ordered, in bounds and non-overlapping');
    end = item.to;
  }
  if (plan.audio!==undefined) assert(safePublicPath(plan.audio),'use a local public audio path');
  for (const [name,path] of Object.entries(plan.audioVariants??{})) {
    assert(/^[a-z][a-z0-9-]*$/.test(name) && safePublicPath(path),'invalid audio variant '+name);
  }
  return frames;
}
