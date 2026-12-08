import React from 'react';
import type {Look, Point} from './stage';

type Bounds = readonly [number, number, number, number];
type Form = {ports?: Readonly<Record<string, Point>>};
export type Pose2D = {
  at: Point;
  scale?: number;
  angle?: number;
  flip?: boolean;
  phase?: number;
};
export type AssetSpec = {
  kind: 'character' | 'item';
  name: string;
  bounds: Bounds;
  forms: Readonly<Record<string, Form>>;
  art: React.FC<{look: Look; form: string; phase: number; frame: number}>;
};
export type AssetLibrary = Readonly<Record<string, AssetSpec>>;
export type AssetUse = {id:string; forms:readonly string[]};
export type AssetInstance = Pose2D & {id:string; spec:AssetSpec; form:string};

const own = (o:object, k:string) => Object.prototype.hasOwnProperty.call(o,k);
const point = (p:Point) => p?.length===2 && Number.isFinite(p[0]) && Number.isFinite(p[1]);
const slug = (id:string) => typeof id==='string' && /^[a-z][a-z0-9-]*$/.test(id);
const fail = (why:string):never => {throw new Error('Scene assets: '+why);};

export function validateLibrary(library:AssetLibrary) {
  for (const [id,spec] of Object.entries(library)) {
    const [x,y,w,h]=spec.bounds;
    if (!slug(id) || !spec.name?.trim() || !['character','item'].includes(spec.kind) ||
      ![x,y,w,h].every(Number.isFinite) || w<=0 || h<=0 || typeof spec.art!=='function')
      fail('invalid asset '+id);
    if (!Object.keys(spec.forms).length) fail(id+' needs at least one named form');
    for (const [form,shape] of Object.entries(spec.forms)) {
      if (!slug(form)) fail(id+' has an invalid form '+form);
      for (const [key,p] of Object.entries(shape.ports ?? {})) {
        if (!slug(key) || !point(p) || p[0]<x || p[0]>x+w || p[1]<y || p[1]>y+h)
          fail(id+'.'+form+' has a port outside its bounds: '+key);
      }
    }
  }
}

export function bindAssets(library:AssetLibrary, uses:readonly AssetUse[], shot:string) {
  const states = new Map<string, Set<string>>();
  for (const {id,forms} of uses) {
    if (!own(library,id) || states.has(id)) fail(shot+' has an unknown or duplicate asset '+id);
    if (!Array.isArray(forms) || !forms.length || new Set(forms).size!==forms.length ||
        forms.some(form=>!own(library[id].forms,form))) fail(shot+' has an invalid form list for '+id);
    states.set(id,new Set(forms));
  }
  return (id:string,form:string,pose:Pose2D):AssetInstance=>{
    if (!states.get(id)?.has(form)) fail(shot+' uses an undeclared asset form '+id+'.'+form);
    if (!point(pose.at) || !Number.isFinite(pose.angle ?? 0) || !Number.isFinite(pose.phase ?? 0) ||
        !Number.isFinite(pose.scale ?? 1) || (pose.scale ?? 1)<=0) fail(shot+' has an invalid pose for '+id);
    return {...pose,id,form,spec:library[id]};
  };
}

function localOffset(instance:AssetInstance, port:string):Point {
  const raw=instance.spec.forms[instance.form].ports?.[port];
  if (!raw) return fail(instance.id+'.'+instance.form+' has no port '+port);
  const k=instance.scale ?? 1, r=(instance.angle ?? 0)*Math.PI/180;
  const x=raw[0]*k*(instance.flip?-1:1), y=raw[1]*k;
  return [x*Math.cos(r)-y*Math.sin(r), x*Math.sin(r)+y*Math.cos(r)];
}

export function assetPoint(instance:AssetInstance,port:string):Point {
  const [x,y]=localOffset(instance,port);
  return [instance.at[0]+x,instance.at[1]+y];
}

export function attachAsset(instance:AssetInstance,port:string,target:Point):AssetInstance {
  const [x,y]=localOffset(instance,port);
  if (!point(target)) return fail(instance.id+' cannot attach to an invalid target');
  return {...instance,at:[target[0]-x,target[1]-y]};
}

export function Asset({instance, look, frame}: {instance:AssetInstance;look:Look;frame:number}) {
  const {at,scale=1,angle=0,flip=false,phase=0,spec,form}=instance;
  const Art=spec.art;
  return <g transform={`translate(${at.join(' ')}) rotate(${angle}) scale(${flip?-scale:scale} ${scale})`}
    role="img" aria-label={spec.name}>
    <Art look={look} form={form} phase={phase} frame={frame}/>
  </g>;
}
