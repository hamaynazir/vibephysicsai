import {evaluate,norm} from './math.js?v=editorial-3';

// Each trace varies a single independent coordinate. Other controls stay fixed.
const length=['ax','|A|',r=>r.magnitude];
const volume=['dr','dτ',r=>r.volume];
const divergence=['c','∇·F',r=>r.divergence];
const traces={
 overview:length, vectors:length, components:length,
 addition:['factor','|αA|',r=>norm(r.scaled)],
 dot:['bx','A·B',r=>r.dot],
 cross:['bx','|A×B|',r=>norm(r.cross)],
 direction:['origin','|Q−P|',r=>r.distance],
 position:['origin','|P−O|',r=>norm(r.position)],
 elements:['dx','dτ',r=>r.volume],
 gradient:['heading','Directional derivative',r=>r.directional],
 divergence, classification:divergence,
 curl:['b','Curl along k',r=>r.curl[2]],
 identities:['x','|curl curl V|',r=>norm(r.curlCurl)],
 'gradient-theorem':['bendY','Bent path integral',r=>r.bent],
 gauss:['radius','Outward flux',r=>r.flux],
 stokes:['radius','Circulation',r=>r.circulation],
 coordinates:['z','r',r=>r.r],
 spherical:['theta','z',r=>r.point[2]],
 'spherical-elements':['theta','dτ',r=>r.volume],
 cylindrical:['phi','x',r=>r.point[0]],
 'cylindrical-elements':volume,
 summary:['width','Peak (m⁻¹)',r=>r.peak]
};
const number=x=>Number(x.toPrecision(4));

export function plotResponse(container,section,state){
 const trace=traces[section.id];
 container.hidden=!trace;
 if(!trace)return;
 const [key,label,measure]=trace;
 const {min,max,label:axis}=section.controls.find(c=>c.key===key);
 container.querySelector('summary').textContent=label+' vs '+axis;
 if(!container.open)return;
 const sample=x=>measure(evaluate(section.id,{...state,[key]:x}));
 const values=Array.from({length:121},(_,i)=>sample(min+i*(max-min)/120));
 const low=Math.min(0,...values),high=Math.max(0,...values);
 const y=v=>148-120*(v-low)/(high-low||1);
 const x=v=>90+370*(v-min)/(max-min);
 const points=values.map((v,i)=>[90+i*370/120,y(v)].join(',')).join(' ');
 const current=sample(state[key]);
 const readout=axis+' = '+number(state[key])+'  ·  '+label+' = '+number(current);
 container.querySelector('div').innerHTML=`
  <svg viewBox="0 0 500 190" role="img" aria-label="${readout}">
   <path d="M90 28V148 M90 ${y(0)}H460" stroke="currentColor" fill="none"/>
   <polyline points="${points}" stroke="var(--aqua)" stroke-width="3" fill="none"/>
   <circle cx="${x(state[key])}" cy="${y(current)}" r="6" fill="var(--violet)"/>
   <g fill="currentColor" font-size="17">
    <text x="80" y="152" text-anchor="end">${number(low)}</text>
    <text x="80" y="33" text-anchor="end">${high===low?'':number(high)}</text>
    <text x="90" y="177">${min}</text><text x="460" y="177" text-anchor="end">${max}</text>
   </g>
  </svg><p>${readout}</p>`;
}
