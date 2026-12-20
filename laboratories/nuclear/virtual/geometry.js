// Detector frame in cm. Normal points out of the sensitive face.
export const fixture=(i,p)=>i===6&&p.mount==='Upright'?7:i
export function geometryState(i,p,side=1){
 i=fixture(i,p)
 const a=side*p.angle*Math.PI/180,d=p.distance
 const normal=i===7?[0,-1,0]:[-1,0,0],lateral=i===7?[1,0,0]:i===1?[0,-1,0]:[0,0,1]
 const source=normal.map((v,k)=>d*(v*Math.cos(a)+lateral[k]*Math.sin(a)))
 return {normal,lateral,source,radius:[1,5,6,7].includes(i)?p.radius:1.9,distance:d,angle:side*p.angle}
}
// Schematics preserve angle, compress the radial scale to leave room for housings.
export const span=d=>.76+1.79*Math.log1p(d)/Math.log(16)
export const center=i=>i===7?[-2.33,3.13,0]:i===1?[-2.348,2.74,0]:[-2.348,1.432,0]
export function position(i,p,side=1){
 const g=geometryState(i,p,side),c=center(fixture(i,p))
 return c.map((x,j)=>x+g.source[j]*span(g.distance)/g.distance)
}
export function dragGeometry(i,v,side=1){
 const g=geometryState(i,{angle:0,distance:1},side),c=center(i)
 const dot=u=>u.reduce((n,x,j)=>n+x*(v[j]-c[j]),0)
 const x=Math.max(.01,dot(g.normal)),y=dot(g.lateral)
 return {distance:Math.expm1((Math.hypot(x,y)-.76)*Math.log(16)/1.79),angle:side*Math.atan2(y,x)*180/Math.PI}
}
