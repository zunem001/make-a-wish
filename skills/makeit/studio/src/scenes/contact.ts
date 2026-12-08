import {joints, toWorld, type Limb, type Pose} from '../engine/rig';
import {clamp, type Point} from './stage';

// Solve for the wrist at a world-space anchor. Reach is clamped to the rig's physical range.
export function rightHand(pose:Pose, target:Point):Limb {
  const {root,mid,end}=joints(pose).armR;
  const shoulder=toWorld(pose,root);
  const dx=target[0]-shoulder.x, dy=target[1]-shoulder.y;
  const upper=Math.hypot(mid.x-root.x,mid.y-root.y)*pose.scale;
  const lower=Math.hypot(end.x-mid.x,end.y-mid.y)*pose.scale;
  const reach=Math.min(upper+lower-.01,Math.max(Math.abs(upper-lower)+.01,Math.hypot(dx,dy)));
  const bend=-Math.acos(2*clamp(((reach*reach-upper*upper-lower*lower)/(2*upper*lower)+1)/2)-1);
  const shoulderAngle=Math.atan2(dx,dy)-Math.atan2(lower*Math.sin(bend),upper+lower*Math.cos(bend));
  return {a:shoulderAngle*180/Math.PI+pose.tilt+pose.spin,b:bend*180/Math.PI};
}
