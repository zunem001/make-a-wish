import React from 'react';

export type Point = readonly [number, number];
export type Look = {
  sky: string; haze: string; shadow: string; mid: string; light: string;
  accent: string; signal: string; ink: string; type: string;
};

export const looks = {
  observatory: {
    sky: '#171e38', haze: '#9b5966', shadow: '#151b2d', mid: '#553b51', light: '#d79175',
    accent: '#ffd69b', signal: '#91f2d6', ink: '#211e35', type: '#fff2de',
  },
  paper: {
    sky: '#d5ba93', haze: '#f4dfb8', shadow: '#263c36', mid: '#496850', light: '#849a65',
    accent: '#f9da8e', signal: '#225a55', ink: '#202e29', type: '#fff4d8',
  },
  blueprint: {
    sky: '#0a2434', haze: '#174d61', shadow: '#081724', mid: '#194559', light: '#397185',
    accent: '#ffe69a', signal: '#79f6ee', ink: '#061722', type: '#defffc',
  },
  midnight: {
    sky: '#101428', haze: '#3b335a', shadow: '#151623', mid: '#342743', light: '#6f5674',
    accent: '#ffcb83', signal: '#a5e5d7', ink: '#1d1626', type: '#fff1d2',
  },
} satisfies Record<string, Look>;
export type LookName = keyof typeof looks;

export type Location = {
  name: string;
  anchors: Readonly<Record<string, Point>>;
  art: React.FC<{look: Look; p: number; frames: number; id: string}>;
};
export type Key = readonly [number, number];
export type Camera = {anchor: string; to?: string; zoom?: number; endZoom?: number;
  move?: 'glide' | 'snap' | 'hold'; rise?: number};
export type StageContext = {
  frame: number; frames: number; p: number; location: Location; look: Look; id: string;
};

export const WORLD = {w: 1600, h: 1000};
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b-a)*t;
export const glide = (x: number) => {
  const p = clamp(x);
  return p*p*p*(p*(6*p-15)+10);
};
export const cross = (a: Point, b: Point, p: number): Point => [lerp(a[0],b[0],p), lerp(a[1],b[1],p)];
export const cue = (f: number, from: number, to: number) => glide((f-from)/Math.max(1,to-from));
export const hash = (i: number) => {
  const v = Math.sin(i*37.27+12.57)*47291.141;
  return v-Math.floor(v);
};

export function cameraView(camera: Camera, location: Location, p: number, width: number, height: number) {
  const start = location.anchors[camera.anchor];
  const end = camera.to ? location.anchors[camera.to] : start;
  const t = camera.move === 'hold' ? 0
    : camera.move === 'snap' ? glide(p*4) + Math.sin(clamp(p*3)*Math.PI*2)*.035 : glide(p);
  const [x,y] = cross(start, end, t);
  const zoom = lerp(camera.zoom ?? 1, camera.endZoom ?? camera.zoom ?? 1, t);
  const aspect = width/height;
  const h = Math.min(WORLD.h, WORLD.w/aspect)/zoom;
  const w = h*aspect;
  return [Math.max(0,Math.min(WORLD.w-w,x-w/2)),
    Math.max(0,Math.min(WORLD.h-h,y-h/2-(camera.rise ?? 0)*t)), w,h] as const;
}

export function Stage({location, profile, camera, frame, frames, width, height, id, children}:
  {location:Location; profile:LookName; camera:Camera; frame:number; frames:number; width:number;
    height:number; id:string; children?:React.ReactNode}) {
  const p = frame/Math.max(1,frames-1);
  const Art = location.art;
  const look = looks[profile];
  return <svg width={width} height={height} viewBox={cameraView(camera,location,p,width,height).join(' ')}
    role="img" aria-label={location.name} style={{display:'block',background:look.sky}}>
    <Art look={look} p={p} frames={frames} id={id}/>
    {children}
    {profile==='paper' && <>
      <defs><pattern id={id+'grain'} width="37" height="31" patternUnits="userSpaceOnUse">
        <path d="M1 4h3m12 6h2m13 13h4M7 25h3m10-6h3M29 2h2" stroke={look.type} opacity=".35"/>
        <path d="M4 13h3m24-1h1m-15 18h3" stroke={look.ink} opacity=".5"/>
      </pattern></defs>
      <rect width={WORLD.w} height={WORLD.h} fill={`url(#${id}grain)`} opacity=".54" pointerEvents="none"/>
    </>}
  </svg>;
}

export function At({point, children}: {point: Point; children: React.ReactNode}) {
  return <g transform={`translate(${point[0]} ${point[1]})`}>{children}</g>;
}
