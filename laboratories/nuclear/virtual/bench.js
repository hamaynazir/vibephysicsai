import {operationRig} from './operation.js'
import {fixture,center,position,span,dragGeometry} from './geometry.js'
import {daylight,studioMap} from './studio.js'
import {instruments} from './instruments.js'
import * as T from '../../../vendor/three.module.js'
import {OrbitControls} from '../../../vendor/OrbitControls.js'
import {signal,voltage} from './physics.js'
const navy=0x1c2b42,blue=0x1852bf,black=0x121c28,white=0xe6edf6,steel=0x98a8bf,orange=0xff9b16
const vec=(...x)=>new T.Vector3(...x)
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
export function bench(host,click,onMove,gl,onFailure){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,100)
 const renderer=new T.WebGLRenderer({canvas:gl.canvas,context:gl,alpha:true,antialias:true})
 const info=gl.getExtension('WEBGL_debug_renderer_info')
 const software=info&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
 const compact=software||navigator.hardwareConcurrency<=4
 let firstDraw=true,retired=false,queued=0,visible=true,signature='',width=0,height=0,ratio=0
 function invalidate(){
  dirty=true
  if(!retired&&!queued&&visible&&!document.hidden&&host.style.visibility!=='hidden')queued=requestAnimationFrame(loop)
 }
 daylight(host)
 const env=texture(512,256,studioMap)
 env.mapping=T.EquirectangularReflectionMapping
 if(!software)scene.environment=env;scene.environmentIntensity=.94
 let canvas=renderer.domElement
 canvas.tabIndex=0
 canvas.setAttribute('aria-label','3D apparatus. Arrow keys rotate, plus and minus zoom, Home resets. Use Instrument controls below to operate equipment.')
 const defaultLabel=canvas.getAttribute('aria-label')
 canvas.onkeydown=e=>{
  if(director.active&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&['Enter',' '].includes(e.key)){
   e.preventDefault();click('operateCourse');return
  }
  if(e.altKey||e.ctrlKey||e.metaKey||!['Home','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return
  e.preventDefault()
  if(e.key==='Home'){document.getElementById('home')?.click();return}
  eye=null
  const offset=new T.Spherical().setFromVector3(cam.position.clone().sub(controls.target))
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')offset.theta+=e.key==='ArrowLeft'?.12:-.12
  else if(e.key.startsWith('Arrow'))offset.phi+=e.key==='ArrowUp'?-.09:.09
  else offset.radius*=e.key==='-'?1.15:.86
  cam.position.setFromSpherical(offset).add(controls.target)
  controls.update();invalidate()
 }
 host.prepend(canvas)
 canvas.addEventListener('webglcontextlost',failed)
 function failed(){if(!retired)onFailure()}
 function resume(){if(!document.hidden)invalidate()}
 document.addEventListener('visibilitychange',resume)
 const viewport=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible)invalidate()
 })
 viewport?.observe(host)
 const controls=new OrbitControls(cam,canvas)
 controls.enablePan=false;controls.enableDamping=!software&&!matchMedia('(prefers-reduced-motion: reduce)').matches;controls.minDistance=3;controls.maxDistance=32
 controls.maxPolarAngle=Math.PI*.494;controls.minPolarAngle=.25
 const light=(x,y,z,k,c=0xffffff)=>{let l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l);return l}
 scene.add(new T.HemisphereLight(0xf6faff,0xc5d0e0,.75));light(4,5,7,.94);light(-6,4,-4,1.9,0xdaedff)
 const key=light(-5,10,4,1.68,0xfff8eb)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 key.castShadow=true
 const res=compact||host.clientWidth<650?512:1024
 key.shadow.mapSize.set(res,res)
 Object.assign(key.shadow.camera,{left:-7,right:7,bottom:-6,top:6,near:1,far:25})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.00025;key.shadow.normalBias=.018;key.shadow.radius=3
 const floor=new T.Mesh(new T.PlaneGeometry(17,12),new T.ShadowMaterial({color:0x1c273a,opacity:.27,depthWrite:false}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.005;floor.receiveShadow=true;floor.renderOrder=-1;scene.add(floor)
 const alloy=texture(512,256,a=>{
  for(let j=0;j<256;j++){
   let v=231+Math.round(6*Math.sin(j*82.61)+3*Math.cos(j*23.9))
   a.fillStyle='rgb('+v+','+v+','+v+')';a.fillRect(0,j,512,1)
  }
 })
 alloy.wrapS=alloy.wrapT=T.RepeatWrapping
 const geometries=new Map()
 function shared(key,create){
  if(!geometries.has(key))geometries.set(key,create())
  return geometries.get(key)
 }
 let shadowKey=''
 let objects=new T.Group();scene.add(objects)
 let emptyHolder,mounts=[],overhead=false,drag=null
 let cut=null,labels=[],moving=[],rig,idx,state,mode='Bench',focus='',target,eye,run=false,flashes=[],dirty=true,last=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function group(parent,x=0,y=0,z=0,name=''){
  let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.name=name;return g
 }
 function mesh(g,geo,m,x,y,z){
  const brushed=[steel,0xa2b1c2].includes(m)
  const mat=m.isMaterial?m:software?new T.MeshPhongMaterial({color:m,map:brushed?alloy:null,shininess:brushed?45:12}):new T.MeshStandardMaterial(brushed?{color:0xe0e1e2,map:alloy,metalness:.81,roughness:.2}:{color:m,metalness:.14,roughness:.49})
  let o=new T.Mesh(geo,mat);o.position.set(x,y,z);g.add(o)
  if((mat.isMeshStandardMaterial||mat.isMeshPhongMaterial)&&!mat.transparent){o.receiveShadow=true;o.castShadow=true}
  return o
 }
 function box(g,x,y,z,w,h,d,c,r=0){
  const geo=shared('box:'+ [w,h,d,r].join(),()=>{
  if(r){
   r=Math.min(w/2,h/2,d/2,r)
   let s=new T.Shape(),u=w/2-r,v=h/2-r
   s.moveTo(-u,-v);s.lineTo(u,-v);s.lineTo(u,v);s.lineTo(-u,v);s.closePath()
   const shape=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelThickness:r,bevelSize:r,bevelSegments:compact?3:5});shape.center();return shape
  }return new T.BoxGeometry(w,h,d)
  })
  return mesh(g,geo,c,x,y,z)
 }
 function cyl(g,x,y,z,r,h,c,axis='y',arc=Math.PI*2){
  let o=mesh(g,shared('cyl:'+ [r,h,arc].join(),()=>new T.CylinderGeometry(r,r,h,r<.045?12:compact?32:48,1,false,0,arc)),c,x,y,z)
  if(axis==='x')o.rotation.z=Math.PI/2
  if(axis==='z')o.rotation.x=Math.PI/2
  return o
 }
 function cable(g,pts,r,c){
  let path=new T.CatmullRomCurve3(pts.map(a=>vec(...a)))
  mesh(g,new T.TubeGeometry(path,66,r,12,false),c,0,0,0);return path
 }
 function panel(g,x,y,z,w,h,paint,top=false){
  let width=w<1.5?384:1024,map=texture(width,Math.max(80,Math.round(width*h/w)),paint)
  let o=mesh(g,shared('plane:'+ [w,h].join(),()=>new T.PlaneGeometry(w,h)),new T.MeshBasicMaterial({map,transparent:true}),x,y,z)
  if(top)o.rotation.x=-Math.PI/2
  return o
 }
 function text(g,x,y,z,w,h,str,color='#152742',top=false){
  return panel(g,x,y,z,w,h,(a,W,H)=>{a.fillStyle=color;a.textAlign='center';a.textBaseline='middle';a.font='bold '+H*.88+'px Arial';a.fillText(str,W/2,H/2,W)},top)
 }
 function shadow(g,x,z,w,d,opacity=.5){
  let map=texture(128,128,a=>{let f=a.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#172442');f.addColorStop(.55,'#24395e88');f.addColorStop(1,'#33476200');a.fillStyle=f;a.fillRect(0,0,128,128)})
  let o=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false}),x,.001,z);o.rotation.x=-Math.PI/2
 }
 function label(name,x,y,z,side=0){
  const el=document.createElement('button');el.className='pin';el.textContent=name;el.onclick=()=>click(name);host.append(el)
  const pin={el,pos:vec(x,y,z),side};labels.push(pin);return pin
 }
 function socket(g,x,y,z,c=navy){
  cyl(g,x,y,z,.145,.07,c,'z')
  cyl(g,x,y,z+.075,.112,.133,steel,'z')
  for(let k=0;k<4;k++)cyl(g,x,y,z+.066+k*.025,.12,.011,k%2?steel:0x555f69,'z')
  cyl(g,x,y,z+.16,.083,.03,black,'z')
  cyl(g,x,y,z+.18,.034,.016,0xb88a43,'z')
 }
 function knob(g,x,y,z,r){
  cyl(g,x,y,z,r*1.1,.05,steel,'z');cyl(g,x,y,z+.11,r,.22,navy,'z')
  for(let j=0;j<32;j++){let t=j*Math.PI/16
   cyl(g,x+r*Math.cos(t),y+r*Math.sin(t),z+.117,r*.042,.16,black,'z')
   if(j%2===0)cyl(g,x+r*1.32*Math.cos(t),y+r*1.32*Math.sin(t),z,.012,.022,navy,'z')}
  cyl(g,x,y,z+.224,r*.82,.012,black,'z')
  box(g,x,y+r*.63,z+.24,.028,r*.6,.012,white)
 }
 function screen(g,x,y,z,w,h,initial){
  let o=panel(g,x,y,z,w,h,()=>{}),map=o.material.map,a=map.image.getContext('2d')
  function draw(str){
   let W=map.image.width,H=map.image.height
   a.fillStyle='#111923';a.fillRect(0,0,W,H)
   let len=Math.max(str.length,5),cw=W/(len+.45)
   for(let i=0;i<len;i++){
    let ch=str.padStart(len,' ')[i],segments=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgcde','abc','abcdefg','abcdfg'][+ch]||''
    a.save();a.translate((i+.26)*cw,H*.14);a.scale(cw/100,H*.72/160)
    a.transform(1,0,-.055,1,7,0)
    ;[[13,0,61,12],[75,8,12,65],[75,86,12,65],[13,148,61,12],[1,86,12,65],[1,8,12,65],[13,74,61,12]].forEach((q,j)=>{
     let active=ch!==' '&&segments.includes('abcdefg'[j]);a.shadowColor='#ff3821';a.shadowBlur=active?18:0;a.fillStyle=active?'#ff6049':'#39232a';a.fillRect(...q)})
    a.restore()
   }map.needsUpdate=true;invalidate()
  }draw(initial);return draw
 }
 function source(x,z,name,side=1){
  let g=group(objects,x,0,z,name)
  rig.carrier(g,name,side)
  let geo=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(3*49),3)
  let faces=[]
  for(let j=0;j<48;j++)faces.push(0,j+1,(j+1)%48+1)
  geo.setIndex(faces);geo.setAttribute('position',points)
  let cone=mesh(objects,geo,new T.MeshBasicMaterial({color:side<0?0x16b899:0x2187f5,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}),0,0,0)
  cone.frustumCulled=false;cone.raycast=()=>{}
  const line=new T.Line(new T.BufferGeometry().setFromPoints([vec(0,0,0),vec(-2.345,1.432,0)]),new T.LineDashedMaterial({color:side<0?0x008875:0x1264d9,dashSize:.068,gapSize:.04}))
  line.frustumCulled=false;line.raycast=()=>{};objects.add(line)
  const pin=label(idx===5?name:idx===1?'β source':state.iso,x,1.87,z)
  mounts.push({g,side,points,pin,line})
 }
 const visual=span
 function reposition(q){
  if(mode!=='Bench')return
  const stamp=[idx,q.iso,q.source,q.position,q.angle,q.distance,focus].join('|')
  if(stamp!==shadowKey){renderer.shadowMap.needsUpdate=true;shadowKey=stamp}
  rig?.place(q)
  if(emptyHolder){
   const [x,,z]=position(idx,q),a=q.angle*Math.PI/180
   emptyHolder.position.set(x-.254*Math.cos(a),0,z+.254*Math.sin(a))
   emptyHolder.rotation.y=a
  }
  document.getElementById('dimension').textContent=q.distance+' cm'
  
  for(let {g,side,points,pin,line} of mounts){
   let a=side*q.angle*Math.PI/180
   const c=center(fixture(idx,q)),v=position(idx,q,side),[x,y,z]=v
   g.position.set(...v)
   if([1,7].includes(fixture(idx,q)))g.rotation.z=a
   else {g.position.y=0;g.rotation.y=a;g.position.x-=.254*Math.cos(a);g.position.z+=.254*Math.sin(a)}
   pin?.pos.set(x,y+(idx===5&&side<0?.23:.42),z)
   const r=[1,5,6].includes(idx)?.187*q.radius/.675:.43
   points.setXYZ(0,...v)
   for(let j=0;j<48;j++){
    const u=r*Math.cos(j*Math.PI/24),w=r*Math.sin(j*Math.PI/24)
    points.setXYZ(j+1,c[0]+(fixture(idx,q)===7?u:0),c[1]+(fixture(idx,q)===7?0:u),w)
   }
   line.geometry.attributes.position.setXYZ(0,...v)
   line.geometry.attributes.position.setXYZ(1,...c)
   points.needsUpdate=true
   line.geometry.attributes.position.needsUpdate=true;line.computeLineDistances()
  }
  invalidate()
 }
 let courseShot=null,grip=false,flight
 const director=operationRig(scene,objects,cam,host,(to,from)=>{
  focus='';overhead=false;target=to;eye=from;flight={at:performance.now(),start:cam.position.clone(),look:controls.target.clone(),duration:Math.min(860,320+52*Math.max(cam.position.distanceTo(from),controls.target.distanceTo(to)))};rig?.focus('')
  if(reduced){cam.position.copy(eye);controls.target.copy(target);eye=null}
 },invalidate)
 function aim(s){
  courseShot=s;director.reset();invalidate()
  canvas.setAttribute('aria-label',s?s.title+'. Use Enter or Space in practice to operate the marked component. Arrow keys rotate.':defaultLabel)
  if(mode==='Bench'&&s)return director.aim(idx,state,s)
  return false
 }
 function apparatus(){
  rig=instruments({training:document.body.classList.contains('inCourse'),objects,group,box,cyl,cable,panel,text,shadow,label,knob,socket,screen,visual},idx,state)
  if(idx===5){
   if(['Both','Sr 1'].includes(state.position))source(-4,-.69,'Sr 1',-1)
   if(['Both','Sr 2'].includes(state.position))source(-4,.69,'Sr 2',1)
  }else if(state.source==='Source on'&&!(idx===4&&state.train==='Periodic'))source(-4,0,'Source')
  if([2,3,6].includes(idx)&&state.source!=='Source on'&&document.body.classList.contains('inCourse')){
   emptyHolder=group(objects,0,0,0,'Source')
   rig.carrier(emptyHolder,'Source',1)
  }
  plane.set([1,7].includes(fixture(idx,state))?vec(0,0,1):vec(0,1,0),[1,7].includes(fixture(idx,state))?0:-1.432);rig.init();rig.focus(focus);reposition(state);if(courseShot)aim(courseShot)
  if(!reduced&&mounts.length){
   const sparks=Array.from({length:6},()=>{
    const o=mesh(objects,new T.SphereGeometry(.066,10,8),new T.MeshBasicMaterial({color:0xffca34}),0,0,0)
    o.visible=false;o.raycast=()=>{}
    return o
   })
   moving.push(()=>{
    const now=performance.now()
    sparks.forEach((o,j)=>{
     const event=flashes[j],u=event?(now-event.start)/190:1
     o.visible=!!(run&&!focus&&u>=0&&u<1)
     if(!o.visible)return
     const m=mounts[event.slot%mounts.length]
     o.material.color.set(event.lost?0xf55b24:0xffca34)
     o.position.fromBufferAttribute(m.points,0).lerp(vec(...center(fixture(idx,state))),u)
    })
   })
  }
 }
 function inside(){
  const gm=[1,5,6].includes(idx),g=group(objects,0,1.3,0,'Detector')
  shadow(objects,0,0,10,2.8,.3)
  let shell=cyl(g,0,0,0,.995,7.2,steel,'x',Math.PI);shell.rotation.x=-Math.PI*.5;shell.material.side=T.DoubleSide;shell.name=gm?'Cathode':'PMT housing'
  for(let y of [-.97,.97])box(g,0,y,0,7.11,.071,.076,navy,.017)
  for(let j=0;j<5;j++)cyl(g,3.77+j*.064,0,0,.35-j*.04,.066,j<2?steel:black,'x')
  for(let x of [-3.59,3.59])cyl(g,x,0,0,1,.13,navy,'x')
  if(gm){
   cyl(g,0,0,0,.04,7.2,orange,'x').name='Anode wire'
   cyl(g,-3.452,0,0,.867,.047,0xe4c28f,'x').name='Window'
   for(let x of [-3.31,3.31])cyl(g,x,0,0,.19,.397,white,'x')
   label('Window',-3.43,1.54,0);label('Anode wire',1.78,1.37,0);label('Gas volume',-1.38,1.74,0)
   label('Cathode',3.01,1.69,0)
   for(let j=0;j<65;j++){
    const x=2.97*Math.sin(j*2.17),y=.78*Math.cos(j*33.23)
    mesh(g,new T.SphereGeometry(.022,8,8),new T.MeshBasicMaterial({color:0x77dbff}),x,y,Math.sin(j)*.316).name='Gas volume'
   }
  }else{
   cyl(g,-2.62,0,0,.88,1.74,new T.MeshPhysicalMaterial({color:0x64ddfa,transparent:true,opacity:.53,roughness:.1}),'x').name='NaI(Tl)'
   cyl(g,-1.695,0,0,.866,.072,blue,'x').name='Photocathode'
   cyl(g,3.297,0,0,.56,.083,orange,'x').name='Anode'
   label('Photocathode',-1.69,1.652,0)
   let dynodes=group(g,0,0,0,'Dynodes')
   for(let i=0;i<8;i++)box(dynodes,-1.36+i*.617,i%2?.46:-.46,0,.39,.09,.93,0xe6bd78,.03).rotation.z=(i%2?1:-1)*.31
   label('NaI(Tl)',-2.65,1.99,0);label('Dynodes',.72,1.99,0);label('Anode',3.32,1.81,0)
  }
  const track=group(g,0,0,0)
  const particles=Array.from({length:50},(_,j)=>{
   const o=mesh(track,new T.SphereGeometry(.044,9,8),new T.MeshBasicMaterial({color:j%2?0x0077ef:orange}),0,0,0)
   o.raycast=()=>{}
   return o
  })
  cut=t=>{
   track.visible=!state.offline&&!(idx===4&&state.train==='Periodic')
   const gain=gm||idx===4?1:voltage(state.kv,state.threshold,idx===2?state.amp:state.amplification).gain
   particles.forEach((o,j)=>{
    const a=j*2.4
    if(gm){
     const ion=j%2===0
     const u=Math.max(0,Math.min(1,(t-.16-j*.002)/(ion?.65:.29)))
     const r=ion?.25+.59*u:.68*(1-u)+.05
     o.visible=t>.16+j*.002&&u<1
     o.position.set(-1.6+Math.sin(j)*.36,r*Math.cos(a),r*Math.sin(a))
    }else{
     const light=t<.28
     const u=Math.max(0,Math.min(1,(t-.28-j*.001)/.67))
     const x=light?-2.78+t/.28*1.08:-1.69+u*4.99
     o.material.color.set(light?0x009886:0x1566df)
     o.position.set(x,light?.54*Math.cos(a)*t/.28:-.39*Math.cos(Math.PI*(x+1.36)/.617)+.07*Math.cos(a),.28*Math.sin(a))
     o.visible=light||u<1&&j<1+gain*49*u*u
    }
   })
   leader.visible=t<.18&&gm
   leader.position.x=-3.46+1.86*t/.18
   invalidate()
  }
  const leader=mesh(track,new T.SphereGeometry(.087,12,9),new T.MeshBasicMaterial({color:orange}),0,0,0)
  leader.raycast=()=>{}
  cut(.4)
 }
 function clear(){
  director.reset()
  renderer.shadowMap.needsUpdate=true;emptyHolder=null;mounts=[]
  const used=new Set()
  objects.traverse(o=>{if(o.geometry)used.add(o.geometry);if(o.material?.map!==alloy)o.material?.map?.dispose();o.material?.dispose()});objects.clear()
  used.forEach(g=>g.dispose());geometries.clear()
  labels.forEach(x=>x.el.remove());labels=[];moving=[];cut=null;rig=null
 }
 function frame(name=''){
  flight=null
  renderer.shadowMap.needsUpdate=true;focus=name;rig?.focus(name)
  let aspect=host.clientWidth/host.clientHeight,dist=Math.max(mode==='Bench'?12.1:8.85, (mode==='Bench'?11.92:10.1)/(.495*aspect))
  let a=labels.find(q=>q.el.textContent===name)
  if(overhead)dist=Math.max(dist,14)
  target=a?a.pos.clone():mode==='Bench'&&!overhead?idx===3&&state.mode==='SCA'?vec(.03,1.3,-.42):vec(.14,1.12,.08):vec(0,1.13,0);if(a)target.y=name==="NIM rack"?1.68:name==="Count logger"?1.48:1.24
  eye=target.clone().add((mode==='Bench'?(overhead?vec(0,14,3.75):a?vec(.42,name==='GM counter'?9:2,13):idx===3&&state.mode==='SCA'?vec(.6,5.65,13):vec(idx===4?1.45:2.6,idx===4?4.9:5.3,13)):vec(.55,1.1,14)).normalize().multiplyScalar(a?Math.max(name==='NIM rack'?9.5:8.4,(name==='NIM rack'&&idx===3?16.2:10.6)/aspect):dist))
  if(mode==='Bench'&&!a&&!overhead&&idx){
   let [x,y,z,dx,dy,dz]=[[],[-.14,2.43,0,1,2.1,15.3],[0,1.45,0,3,5.5,13.3],[0,1.35,-.4,.8,5.9,13.6],[0,1.8,0,1.2,4.2,13.9],[-.2,1.01,0,3.2,9.7,11.5],[0,1.04,.08,2.9,8.6,11.8],[0,2.44,0,2,3.1,15.9]][fixture(idx,state)]
   target=vec(x,y,z);eye=target.clone().add(vec(dx,dy,dz).normalize().multiplyScalar(Math.max(Math.hypot(dx,dy,dz),23.7/aspect)))
  }
  if(mode==='Bench'&&overhead&&[1,7].includes(fixture(idx,state))){target=vec(-2.33,2.7,0);eye=target.clone().add(vec(0,0,Math.max(13.6,14/aspect)))}
  if(a&&[1,7].includes(fixture(idx,state))){eye.y+=a.pos.y-target.y;target.y=a.pos.y}
  if(reduced||!cam.position.z||software){cam.position.copy(eye);controls.target.copy(target);eye=null}
  invalidate()
 }
 controls.addEventListener('start',()=>{eye=null});controls.addEventListener('change',()=>{invalidate();if(host.parentNode.querySelector('#physicsLayer'))host.dispatchEvent(new Event('benchcamera'))})
 function size(reset=true){
  const w=host.clientWidth,h=host.clientHeight
  if(w*h===0)return
  const scale=Math.min(devicePixelRatio,software?(mode==='Cutaway'?.65:.9):compact||w<520?1.2:1.8,Math.sqrt(2400000/(w*h)))
  const resized=w!==width||h!==height||scale!==ratio
  if(resized){
   width=w;height=h;ratio=scale
   cam.aspect=w/h;cam.updateProjectionMatrix()
   renderer.setDrawingBufferSize(w,h,scale)
  }
  if(reset||resized){if(!courseShot||mode!=='Bench')frame(focus);else aim(courseShot)}
 }
 const observer=new ResizeObserver(()=>size(false))
 observer.observe(host)
 let start,turn,hoverTime=-Infinity
 const ray=new T.Raycaster(),plane=new T.Plane(vec(0,1,0),-1.43)
 function pointer(e){
  let b=canvas.getBoundingClientRect()
  ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam)
 }
 function hit(e,reading=false){
  pointer(e)
  function visible(o){return !o||o.visible&&visible(o.parent)}
  let o=ray.intersectObjects(objects.children,true).find(q=>q.object.type==='Mesh'&&q.object.material.depthWrite&&visible(q.object))?.object
  if(reading){
   let detail=''
   for(;o&&o!==objects;o=o.parent){
    const d=o.userData
    if(d.display)detail='Display · read the current value and units on the panel.'
    if(d.connector)detail='Connector · check the matched cable and terminal before use.'
    if(d.stored)return {key:d.stored==='Sr 1'||d.stored==='Sr 2'?d.stored:idx===1?'Source':d.stored}
    if(d.part)return {key:d.part==='Source'?'Source':'inspect:'+d.part,detail}
    if(o.name)return {key:o.name,detail}
   }
   return null
  }
  while(o&&!o.name)o=o.parent
  return o
 }
 canvas.addEventListener('pointerdown',e=>{
  if(host.dataset.inspect){start=null;grip=false;return}
  start=[e.clientX,e.clientY]
  if(!e.isPrimary||e.button!==0)return
  grip=director.touches(e)
  const obj=hit(e)
  if(obj?.name.startsWith('tune:')){
   const adjust=click('dial:'+obj.name.slice(5))
   if(adjust){
    controls.enabled=false;turn={adjust,id:e.pointerId,y:e.clientY};canvas.setPointerCapture(e.pointerId);return
   }
  }
  if(!mounts.length||!onMove())return
  let item=mounts.find(m=>m.g===obj)
  if(!item||focus)return
  let at=ray.ray.intersectPlane(plane,new T.Vector3())
  if(!at)return
  controls.enabled=false;eye=null
  drag={side:item.side,offset:new T.Vector3().fromBufferAttribute(item.points,0).sub(at),id:e.pointerId}
  canvas.setPointerCapture(e.pointerId)
 },true)
 canvas.addEventListener('pointermove',e=>{
  if(turn&&turn.id===e.pointerId){
   const dy=turn.y-e.clientY
   if(turn.moved||Math.abs(dy)>=4){turn.moved=true;turn.adjust(dy,false)}
   return
  }
  if(host.dataset.inspect&&!drag)return
  if(!drag&&e.pointerType==='mouse'&&!e.buttons){
   if(e.timeStamp-hoverTime<30)return
   hoverTime=e.timeStamp
   const n=hit(e)?.name
   canvas.style.cursor=n?'pointer':'grab'
   const tuneName={blv:'Baseline',threshold:'Discriminator threshold',upper:'Upper threshold',lower:'Lower threshold',gate:'Gate duration',window:'Window width',pulse:'Preamp peak',shape:'Shaping time',scale:'Voltage scale',time:'Time base',amp:'Linear gain',trigger:'Trigger level',gain:'Gain',period:'Pulse period',res:'Energy resolution'}
   const [action,key,sign]=(n||'').split(':')
   const hint=action==='tune'?tuneName[key]:action==='step'?(+sign>0?'Increase ':'Decrease ')+(key==='kv'?'bias':'gate'):action==='wire'?'Connect or disconnect '+[state.train==='Periodic'?'Pulser → preamp':'PMT → preamp','Preamp → amplifier','Amplifier → SCA','SCA → counter'][key]:action==='sr'?'Insert or remove Sr '+key:action==='isotope'?'Select '+key:null
   canvas.title=(action==='tune'?'Drag vertically or tap · '+(hint||key):hint)||(n?({'expose':'Switch source / background','signal':'Open trace','probe':'Next channel 1 probe','compare':'Next channel 2 probe','patch':'Open patch panel','mode':'Switch analyzer','power':'Toggle NIM power','swap':'Swap isotope'}[n]||n.replaceAll(':',' · ')):'Drag to orbit')
  }
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.moved&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<4)return
  drag.moved=true;pointer(e)
  let at=ray.ray.intersectPlane(plane,new T.Vector3())
  if(!at)return
  at.add(drag.offset)
  drag.value=dragGeometry(fixture(idx,state),at.toArray(),drag.side)
  onMove(drag.value,false)
 })
 function release(e){
  if(turn&&e.pointerId===turn.id){
   const t=turn;turn=null;controls.enabled=true
   if(t.moved){start=null;t.adjust(0,true,e.type==='pointercancel')}
   if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
   return
  }
  if(!drag||e.pointerId!==drag.id)return
  let item=drag;drag=null;controls.enabled=true
  if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
  if(item.moved){start=null;if(e.type==='pointercancel')onMove(null,false,true);else if(item.value)onMove(item.value,true)}
 }
 canvas.addEventListener('pointercancel',release)
 canvas.onpointerup=e=>{
  release(e)
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return
  if(grip&&director.active){grip=false;click('operateCourse');return}
  let o=hit(e)
  if(o)click(o.name)
 }
 function loop(ms){
  queued=0
  if(retired||!visible||!idx||host.style.visibility==='hidden'||document.hidden)return
  if(ms-last< (eye?15:31)){invalidate();return}
  try{paint(ms)}catch(error){console.warn('WebGL frame failed',error);failed()}
 }
 function paint(ms){
  const dt=Math.max(1,Math.min(80,ms-last))
  last=ms
  const blend=1-Math.pow(.8,dt/16.67)
  if(eye&&flight){
   const u=Math.min(1,Math.max(0,(ms-flight.at)/flight.duration)),t=u*u*(3-2*u)
   cam.position.lerpVectors(flight.start,eye,t);controls.target.lerpVectors(flight.look,target,t)
   if(u===1){eye=null;flight=null}
   invalidate()
  }else if(eye){cam.position.lerp(eye,blend);controls.target.lerp(target,blend);if(cam.position.distanceTo(eye)<.004){cam.position.copy(eye);controls.target.copy(target);eye=null};invalidate()}
  controls.update()
  if(moving.length&&!reduced&&(run||dirty))moving.forEach(f=>f(ms*.00041))
  if(!dirty)return
  if(focus&&mode==='Bench')document.getElementById('dragHint').hidden=true
  cam.updateMatrixWorld();director.update();floor.visible=mode==='Bench'&&!focus;renderer.render(scene,cam);dirty=false
  if(firstDraw){firstDraw=false;host.querySelector('.previousRig')?.remove()}
  if(eye)invalidate()
  const distance=document.getElementById('dimension')
  const m=mounts[0]
  distance.hidden=director.active||mode!=='Bench'||focus!==''||!m||[1,7].includes(fixture(idx,state))||host.clientWidth<600||overhead
  if(!distance.hidden){
   const project=x=>(x+1)*host.clientWidth/2
   const a=vec(m.points.getX(0),1.85,m.points.getZ(0)).project(cam),b=vec(-2.348,1.85,0).project(cam)
   let w=project(b.x)-project(a.x)
   distance.hidden=w<76||Math.abs(m.g.position.z)>.1||Math.abs(cam.position.x)>5
   distance.style.left=project(a.x)+'px';distance.style.width=w+'px'
   distance.style.top=((1-b.y)*host.clientHeight/2-15)+'px'
  }
  if(director.active){for(const q of labels)q.el.hidden=true;return}
  let taken=[]
  for(let {el,pos} of [...labels].sort((a,b)=>a.pos.x-b.pos.x)){
   let p=pos.clone().project(cam),x=(p.x+1)*host.clientWidth/2,y=(1-p.y)*host.clientHeight/2
   const compact=idx===5&&mode==='Bench'&&host.clientWidth<490&&/^Sr [12]$/.test(el.textContent)
   el.classList.toggle('samplePin',compact)
   if(compact){
    el.style.left=x+'px';el.style.top=y+'px'
    el.hidden=!!focus||y<62||y>host.clientHeight-45||x<28||x>host.clientWidth-28
    if(!el.hidden)taken.push([x,y+25,el.offsetWidth])
    continue
   }
   el.style.left=x+'px';el.style.top=y+'px';el.hidden=!!focus||mode==='Bench'&&['NaI(Tl) · PMT'].includes(el.textContent)&&[3,4].includes(idx)||x<36||x>host.clientWidth-36||y<(idx===5&&x>170&&x<host.clientWidth-310?91:107)||y>host.clientHeight-20||taken.some(([u,v,w])=>Math.abs(u-x)<(w+el.offsetWidth)/2+6&&Math.abs(v-y)<57)
   if(!el.hidden)taken.push([x,y,el.offsetWidth])
  }
 }
 function dispose(){
  retired=true
  cancelAnimationFrame(queued)
  observer.disconnect();viewport?.disconnect()
  canvas.removeEventListener('webglcontextlost',failed)
  document.removeEventListener('visibilitychange',resume)
  director.dispose();controls.dispose();clear();floor.geometry.dispose();floor.material.dispose()
  key.shadow.dispose();env.dispose();alloy.dispose()
  renderer.dispose()
  if(!gl.isContextLost())renderer.forceContextLoss()
  canvas.remove()
 }
 // Project the actual source positions and rack faces into the bench overlay.
 function route(){
  const pt=(...xyz)=>{const a=vec(...xyz).project(cam);return [(1+a.x)/2,(1-a.y)/2]}
  const up=fixture(idx,state)===7,h=idx===1?2.74:1.432
  const face=pt(...center(fixture(idx,state))),rear=up?pt(-2.33,5.46,0):pt(.24,h,0)
  const rack=objects.getObjectByName('NIM rack'),steps=[]
  if(rack)for(const part of ['pre','amp','window','count']){
   const m=rack.children.find(o=>o.userData.part===part)
   if(m)steps.push(pt(...m.localToWorld(vec(0,1.35,1.1)).toArray()))
  }
  const tail=idx===1?[pt(2.86,.6,1.05)]:idx===2?[pt(1.64,2.26,1),pt(4,1.25,1)]:idx===3&&state.mode==='MCA'?[pt(1.53,.85,.8),pt(3.7,1.38,0)]:idx>=5?[pt(idx===5?1.1:.82,.86,.05)]:steps
  return {sources:mounts.filter(m=>m.g.visible).map(m=>pt(m.points.getX(0),m.points.getY(0),m.points.getZ(0))),face,rear,tail,pulser:pt(-2.79,.734,.848),scope:pt(3.44,1.41,.41)}
 }
 return {dispose,aim,route,pick:e=>hit(e,true),animateStep(t,q){
   if(q&&mode==='Bench'){
    if(courseShot?.id==='angle'||courseShot?.id==='distance')reposition(q)
    rig?.feed({q,records:[],n:null,running:false,elapsed:0})
   }
   director.animate(t)
  },phase(t){cut?.(t)},set(i,p,m='Bench'){// The display feed and source transforms own these live values.
   const {gate,distance,angle,seed,...assembly}=p
   const stamp=JSON.stringify([i,assembly,m,document.body.classList.contains('inCourse')])
   if(!courseShot&&signature===stamp&&idx===i&&mode===m&&state?.source===p.source&&state?.iso===p.iso&&state?.position===p.position){state={...p};invalidate();return}
   signature=stamp
   let next=idx!==i||mode!==m||p.mount!==state?.mount;if(next){overhead=false;focus=''};idx=i;state={...p};mode=m;host.classList.toggle('internal',m!=='Bench');clear();if(m==='Bench'){apparatus();if(focus&&!labels.some(l=>l.el.textContent===focus))frame()}else inside();size(next);invalidate()},reposition,top(){overhead=!overhead;frame();return overhead},
 feed(v){
   if(!rig){state=v.q;return}
   flashes=v.flashes||[]
   run=v.running
   const q=v.q
   if(q.source!==state.source||q.iso!==state.iso||q.position!==state.position){
    state={...q};clear();apparatus()
   }
   reposition(q);rig.feed(v);invalidate()
  },frame(name){overhead=false;frame(name)},zoom(f){eye=null;cam.position.sub(controls.target).multiplyScalar(f).add(controls.target);invalidate()}}
}
