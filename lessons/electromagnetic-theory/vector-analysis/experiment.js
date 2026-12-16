import {evaluate,norm,dot,cross,sub,scale,add,gradient,RAD} from './math.js?v=lab5';

const f=x=>Math.abs(x)<1e-12?'0':String(+x.toPrecision(5));
const vec=a=>'('+a.map(f).join(', ')+')';
const fieldIds=['divergence','curl','classification'];
const components=['overview','vectors','components'];
export const spatial=[...components,'addition','dot','cross','cube','direction','position','coordinates','spherical','cylindrical','elements','spherical-elements','cylindrical-elements'];

export function parameters(id){
 if(id==='cross')return [['cx','C along x',0,-2,2,.1],['cy','C along y',0,-2,2,.1],['cz','C along z',1,-2,2,.1]];
 if(id==='gradient')return [['stepSize','Step h (m)',.5,.01,1,.01]];
 if(id==='summary')return [['windowSize','Integration half-width (m)',.5,.05,2,.05]];
 if(id.endsWith('elements'))return [['face','Face index',1,1,3,1]];
 return [];
}
export function trials(id){
 if(components.includes(id))return [['Unit x',{ax:1,ay:0,az:0}],['Zero',{ax:0,ay:0,az:0}]];
 if(['dot','cross','addition'].includes(id))return [
  ['Parallel',{ax:1,ay:0,az:0,bx:2,by:0,bz:0}],
  ['Opposite',{ax:1,ay:0,az:0,bx:-1,by:0,bz:0}],
  ['Perpendicular',{ax:1,ay:0,az:0,bx:0,by:1,bz:0}]];
 if(fieldIds.includes(id)||id==='gauss')return [
  ['Source',{a:1,b:id==='gauss'?1:0,c:1}],['Sink',{a:-1,b:id==='gauss'?-1:0,c:-1}],
  id==='gauss'?['No field',{a:0,b:0,c:0}]:['Pure spin',{a:0,b:1,c:0}],...(id==='gauss'?[]:[['Balanced flow',{a:1,b:0,c:-2}]])];
 if(id==='summary')return [['Narrow pulse',{width:.1}],['Wide pulse',{width:2}]];
 if(id==='position')return [['At O',{x:0,y:0,z:0,origin:0}]];
 if(id==='direction')return [['Coincident points',{x:1,y:1,z:1,bx:1,by:1,bz:1}]];
 if(id==='coordinates')return [['On axis',{x:0,y:0,z:2}],['Origin',{x:0,y:0,z:0}]];
 if(id==='gradient')return [['Along x',{heading:0}],['Along y',{heading:90}]];
 if(id==='stokes')return [['Clockwise path',{orientation:-1}],['Reverse field',{b:-1}],['Zero curl',{b:0}]];
 if(id==='cube')return [['Face diagonals',{diagonal:0}]];
 if(id==='spherical-elements')return [['South pole',{theta:180}],['Equator',{theta:90}]];
 return [];
}
export function feedback(id,s){
 const r=evaluate(id,s);
 const {a,b,c}=s;
 if(components.includes(id))return [
  'Length squared',r.A.map(x=>'('+f(x)+')²').join(' + ')+' = '+f(dot(r.A,r.A)),
  r.unit?'Divide each component by '+f(r.magnitude)+' to obtain '+vec(r.unit)+'. Reversing a component preserves length.':'The zero vector has no direction. Division by its length is undefined.'];
 if(id==='addition')return ['Difference A − B',vec(r.A)+' − '+vec(r.B)+' = '+vec(sub(r.A,r.B)),'The dashed arrow runs from the tip of B to the tip of A. The gold arrow gives the sum. Both use the input units.'];
 if(id==='dot')return ['Component products',r.A.map((x,i)=>f(x*r.B[i])).join(' + ')+' = '+f(r.dot),r.angle===null?'A zero input leaves the angle undefined.':(Math.abs(r.dot)<1e-12?'The vectors are perpendicular.':r.dot>0?'The projection points along B.':'The projection points against B.')+' For a constant force and displacement in SI units, the product gives work in joules.'];
 if(id==='cross'){
  const C=[s.cx,s.cy,s.cz],volume=dot(r.cross,C);
  return ['Signed volume · Griffiths §1.1.3','(A × B) · C = '+vec(r.cross)+' · '+vec(C)+' = '+f(volume),
   'Change C in the precision controls. '+(Math.abs(volume)<1e-12?'The three vectors are linearly dependent.':'The volume is '+f(Math.abs(volume))+' cubic units. The sign records orientation.')+' The vector triple product A × (B × C) = B(A · C) − C(A · B) = '+vec(cross(r.A,cross(r.B,C)))+'. The magnetic force q(v × B) is perpendicular to both inputs.'];
 }
 if(id==='cube')return ['Angle from the dot product','cos θ = 1 / '+(s.diagonal?3:2)+' → θ = '+f(r.angle)+'°','Reverse one arrow and the angle becomes '+f(r.supplement)+'°. The two lines themselves stay fixed.'];
 if(id==='position')return ['Radial direction','P − O = '+vec(r.position),r.radial?'Divide by '+f(norm(r.position))+' to get r̂ = '+vec(r.radial)+'. The direction changes when the origin moves off the original line.':'P coincides with O. A vector of length zero cannot be normalized.'];
 if(r.P)return ['Separation vector','Q − P = '+vec(r.Q)+' − '+vec(r.P)+' = '+vec(r.displacement),r.distance?'From a positive charge at P, the field at Q points along '+vec(scale(r.displacement,1/r.distance))+'. Its magnitude scales as 1/d².':'At zero separation the point-charge field is singular.'];
 if(id.endsWith('elements')){
  const i=s.face-1,edges=r.lengths||r.displacement;
  const names=id==='elements'?['x','y','z']:id==='spherical-elements'?['r','θ','φ']:['ρ','φ','z'];
  return ['Shaded face · fixed '+names[i],edges.filter((_,j)=>j!==i).map(f).join(' × ')+' = '+f(r.areas[i])+' m²',
   'For lengths in metres, multiply by the remaining edge ('+f(edges[i])+' m) to obtain '+f(r.volume)+' m³. Angular steps use radians internally.'];
 }
 if(id==='gradient'){
  const u=Math.cos(s.heading*RAD),v=Math.sin(s.heading*RAD),h=s.stepSize;
  const rate=r.directional+h*(a*u*u+b*v*v);
  return ['Secant and tangent · Griffiths §1.2.1–3','ΔT/h = '+f(rate)+' K/m     dT/ds = '+f(r.directional)+' K/m',
   'Reduce h in the precision controls. Along the gold line the secant slope approaches the ordinary derivative along this path as the secant step shrinks. At 0° this slope is ∂T/∂x. The Laplacian is 2(a + b + c) = '+f(2*(a+b+c))+' K/m².'];
 }
 if(fieldIds.includes(id))return ['Flux and circulation density','2a + c = '+f(2*a)+' + ('+f(c)+') = '+f(r.divergence)+'     2b = '+f(2*b),
  (Math.abs(r.divergence)<1e-12?'Net flux balances. ':r.divergence>0?'Net flux is outward. ':'Net flux is inward. ')+(b===0?'No local rotation.':b>0?'Positive circulation about z.':'Negative circulation about z.')+' Both derivatives have field units per metre. In vacuum ∇·E = ρ/ε₀ and ∇×E = −∂B/∂t.'];
 if(id==='identities')return ['Double curl',vec(r.gradDiv)+' − '+vec(r.lapV)+' = '+vec(r.curlCurl),'The z component cancels because both second derivatives of z² give 2. Change x or y to see the remaining components.'];
 if(id==='gradient-theorem'){
  const first=a*s.bendX**2+b*s.bendY**2-a;
  return ['Two segments · one potential difference',f(first)+' + ('+f(r.delta-first)+') = '+f(r.delta),'The potential at the bend enters once with each sign. For electrostatic potential in volts, the work per unit charge is '+f(-r.delta)+' J/C.'];
 }
 if(id==='gauss')return ['Flux through the sphere',f(r.div)+' × '+f(r.volume)+' = '+f(r.flux),'Doubling R multiplies the volume and flux by eight for this linear field. For E in V/m, flux has units V m and equals enclosed charge divided by ε₀.'];
 if(id==='stokes')return ['Signed circulation',f(r.curlZ)+' × '+f(r.area)+' = '+f(r.flux),'The signed normal component multiplies the area. For a magnetostatic field B in vacuum, circulation in T m equals μ₀ times the enclosed current.'];
 if(id==='coordinates')return ['Two radii','ρ = '+f(r.rho)+'     r = √(ρ² + z²) = '+f(r.r),r.phi===null?'On the axis the azimuth is undefined.':'The horizontal projection determines φ. Changing z alone leaves φ fixed.'];
 if(r.basis)return ['Change of basis','|A| = '+f(norm([s.ax,s.ay,s.az]))+'     |A local| = '+f(norm(r.components)),'Project A onto each moving axis. Orthogonality preserves length. The circular guide follows a change in azimuth at fixed height.'];
 const q=Math.min(1,s.windowSize/s.width);
 return ['Area inside the shaded interval','∫ p(x) dx = '+f(2*q-q*q),'The limits are ±'+f(s.windowSize)+' m. Reduce w until the entire triangle lies inside. Its area stays at one. The limiting delta is a distribution.'];
}
