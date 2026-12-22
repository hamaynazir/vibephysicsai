import * as T from '../../../vendor/three.module.js'
import {position} from './geometry.js'
const v=(...a)=>new T.Vector3(...a)
const smooth=t=>t*t*(3-2*t)
const clamp=x=>Math.min(1,Math.max(0,x))
const moving=['source','iso','position']

// Each anchor is on a mesh in the working bench. Lens framing is in world units.
export function operationRig(scene,objects,camera,host,fly,dirty){
 let cue,part,offset,radius,home,rest,startAngle,transfers=[],station,active=false
 const mark=new T.Group()
 for(const [r,color] of [[1.05,0xffffff],[1,0xffac14]]){
  const band=new T.Mesh(new T.RingGeometry(r-.065,r,72),new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,transparent:true}))
  band.renderOrder=1000+(r===1?1:0)
  band.raycast=()=>{}
  mark.add(band)
 }
 mark.visible=false;scene.add(mark)
 function reset(){
  // Replay or resize can interrupt a motion before its state is committed.
  if(active&&(cue.patch||part.userData.key)){
   part.position.copy(home);part.scale.copy(rest)
  }
  for(const transfer of transfers){
   transfer.o.position.copy(transfer.startPosition)
   transfer.o.quaternion.copy(transfer.startOrientation)
  }
  part=null;active=false;mark.visible=false;transfers=[]
  delete host.dataset.operation
 }
 function frame(point,width,height,tilt=.12,yaw=.025){
  const aspect=host.clientWidth/Math.max(host.clientHeight,1)
  const length=Math.max(3.15,2.03*Math.max(height,width/aspect))
  fly(point,point.clone().add(v(yaw,tilt,1).normalize().multiplyScalar(length)))
 }
 function aim(i,p,s){
  reset()
  if(!s)return false
  const id=s.id,k=s.value
  station=i;cue=s
  const nodes=[]
  objects.updateMatrixWorld(true)
  objects.traverse(o=>nodes.push(o))
  const pick=tag=>nodes.find(o=>o.name===tag&&o.userData.key)||nodes.find(o=>o.name===tag)
  function anchor(o,at=[0,0,.05],r=.27){
   part=o;radius=r;offset=v(...at)
   if(!o)return
   home=o.position.clone();rest=o.scale.clone();startAngle=o.rotation.z
   mark.position.copy(o.localToWorld(offset.clone()))
  }
  function close(w,h,dx=0,dy=0,tilt=.1){
   if(part)frame(mark.position.clone().add(v(dx,dy,0)),w,h,tilt)
  }
  if(s.patch){
   const lead=nodes.find(o=>o.userData.patch===s.patch)
   if(lead){
    anchor(lead,[lead.userData.mid,.56,1.18],i===3?.52:.31)
    if(i===3)close(3.9,3.4,0,.31,.94)
    else frame(mark.position.clone().add(v(0,.14,0)),2.55,2.17,-.042,.43)
   }
  }else if(id==='distance'||id==='angle'){
   if(i===5){
    anchor(nodes.find(o=>o.userData.shoe===1),[0,1.22,0],.42)
    frame(v(-2.69,.92,0),6.6,6.85,2.5)
   }else{
    anchor(pick('Source'),i===1?[0,0,0]:[0,1.43,0],.45)
    frame(v(-3.22,i===1?2.7:1.1,0),5.2,3.95,i===1?.04:.37)
   }
  }else if(moving.includes(id)){
   const target=id==='iso'?k:p.iso
   const bay=()=>i===2?v(-3.45,.262,1.79):v(i===5?1.68:i===3?-.612:.986,.467,i===5?2.08:i===3?1.56:1.92)
   function move(name,side,inward){
    const dock=bay()
    if(i!==2)dock.x+=(name==='Sr 1'||name==='Co-60'||name==='Sr-90')?-.5:.5
    const o=nodes.find(n=>inward?n.userData.stored===name:n.userData.capsule===side)
    if(!o)return
    const local=i===5&&!inward?v(.16,1.432,0):v()
    const from=o.localToWorld(local.clone())
    const to=inward?v(...position(i,p,side)):dock
    if(inward)to.add(v(-.09,0,0).applyAxisAngle(v(0,1,0),side*p.angle*Math.PI/180))
    const q=o.getWorldQuaternion(new T.Quaternion())
    const end=inward?new T.Quaternion().setFromEuler(new T.Euler(0,side*p.angle*Math.PI/180,-Math.PI/2,'YXZ')):new T.Quaternion().setFromAxisAngle(v(0,0,1),Math.PI/2)
    transfers.push({o,local,from,to,q,end,startPosition:o.position.clone(),startOrientation:o.quaternion.clone()})
   }
   if(i===5){
    for(const side of [-1,1]){
     const name=side<0?'Sr 1':'Sr 2',was=p.position==='Both'||p.position===name,next=k==='Both'||k===name
     if(was!==next)move(name,side,next)
    }
   }else{
    if(p.source==='Source on')move(p.iso,1,false)
    if(k!=='Background')move(target,1,true)
   }
   if(transfers.length)anchor(transfers[0].o,transfers[0].local.toArray(),.39)
   if(i===2)frame(v(-3.07,1.15,.75),4.8,4.7,.66)
   else frame(v(-1.56,1.12,.46),i===5?9.95:8.2,5.7,i===5?1.15:.65)
  }else if(s.view===1){
   anchor(pick(i===1?'GM tube B':'NaI(Tl) · PMT'),i===1?[0,0,0]:[-.71,1.43,0],.57)
   frame(v(-1.63,i===1?2.74:1.47,0),5.35,3.7,.18)
  }else if(s.view===2){
   anchor(pick(i===4?'probe':'signal'),undefined,i===4?.31:.76)
   if(i===4)frame(v(3.35,1.38,1.05),4.96,3.64,.07)
   else frame(v(3,.97,.12),5.45,4,.85)
  }else if(id==='bias'){
   anchor(pick('gmBias'),[0,0,.19],.3);close(3.7,2.7,.32,-.24,.4)
  }else if(id==='train'){
   anchor(k==='Periodic'?nodes.filter(o=>o.name==='train'&&o.userData.key).at(-1):pick('train'),undefined,.52)
   if(part)close(5.75,4.3,0,.53,.39)
  }else if(['primary','compare','time','scale','ca','cb'].includes(id)){
   anchor(pick(({primary:'probe',compare:'compare',ca:'cursor:ca',cb:'cursor:cb'})[id]||'tune:'+id),[0,0,['time','scale'].includes(id)?.24:.055],.235)
   frame(v(3.38,1.41,1.03),4.68,3.51,.045)
  }else if(id==='period'){
   anchor(pick('tune:period'),undefined,.38);close(3.32,2.35,.22,.16,.14)
  }else if(id==='kv'||id==='blv'){
   anchor(pick(i===2?'step:kv:-1':'tune:'+id),[0,0,i===2?.06:.25],i===2?.274:.21)
   if(i===2)close(3.44,2.56,.63,.4,.08)
   else close(2.92,2.65,id==='kv'?-.15:0,.06,id==='kv'?.62:.08)
  }else if(id==='gate'||id==='run'){
   const name=id==='run'?(i===1||i>=5?'AUTO':'START'):i>=5?'step:gate:1':'tune:gate'
   anchor(pick(name),undefined,i===1?.49:i>=5?.28:.32)
   if(i===1)frame(v(2.89,id==='run'?1.68:2.48,.24),5.96,id==='run'?5.65:4.25,.24)
   if(i===2)frame(id==='run'?v(2.86,1.37,.93):v(4.01,1.17,.93),id==='run'?5.68:2.8,3.51,.08)
   if(i===3||i===4)close(id==='run'?4.3:2.88,3.14,id==='run'?-1:-.28,id==='run'?0:.39,.075)
   if(i>=5)frame(v(i===5?3.07:2.77,1,.25),5.38,3.55,.82)
  }
  if(!part)return false
  active=mark.visible=true;host.dataset.operation=id
  dirty();return true
 }

 function animate(t){
  if(!active)return
  const n=smooth(t)
  if(transfers.length){
   for(const [j,{o,local,from,to,q,end}] of transfers.entries()){
    const x=smooth(clamp(t*transfers.length-j))
    const point=from.clone().lerp(to,x)
    point.y+=Math.sin(x*Math.PI)*1.18
    o.quaternion.copy(o.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q.clone().slerp(end,x)))
    o.position.copy(o.parent.worldToLocal(point)).sub(local.clone().applyQuaternion(o.quaternion))
    if(j===Math.min(transfers.length-1,Math.floor(t*transfers.length))){part=o;offset=local}
   }
  }else if(cue.patch){
   part.position.z=home.z*(1-n)
   part.position.y=home.y*(1-clamp(t*3))
  }else if(part.userData.angle){
   // Mechanical travel is continuous between discrete digital setpoints.
   part.rotation.z=startAngle+(part.userData.angle(cue.value)-startAngle)*n
  }else if(part.userData.key){
   const cycles=cue.id==='kv'?10:cue.id==='gate'&&station>=5?5:1
   const press=Math.sin(Math.PI*(t*cycles%1))
   part.position.z=home.z-.047*press
   part.scale.set(1-.045*press,1-.09*press,1-.12*press).multiply(rest)
  }
  dirty()
 }
 function update(){
  if(!active)return
  mark.position.copy(part.localToWorld(offset.clone()))
  mark.quaternion.copy(camera.quaternion)
  const px=mark.position.distanceTo(camera.position)*.5/host.clientHeight
  mark.scale.setScalar(Math.max(radius,px*17))
 }
 function touches(e){
  if(!active)return false
  const p=mark.position.clone().project(camera),b=host.getBoundingClientRect()
  const d=Math.hypot(e.clientX-b.left-(p.x+1)*b.width/2,e.clientY-b.top-(1-p.y)*b.height/2)
  return p.z<1&&d<=Math.max(23,mark.scale.x*2.1*b.height/mark.position.distanceTo(camera.position))
 }
 function dispose(){
  reset();scene.remove(mark)
  mark.children.forEach(m=>{m.material.dispose();m.geometry.dispose()})
 }
 return {aim,animate,touches,update,reset,dispose,get active(){return active}}
}
