import {efficiency,signal,voltage} from './physics.js'

// A stationary, out-of-focus room plate. All apparatus, lights and interaction targets are rendered separately.
let roomBackground
export function daylight(host){
 if(roomBackground){host.style.background=roomBackground;return}
 const c=document.createElement('canvas'),a=c.getContext('2d')
 c.width=1680;c.height=900
 let seed=710
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rect=(x,y,w,h,color)=>{a.fillStyle=color;a.fillRect(x,y,w,h)}
 function grad(x,y,w,h,f,across=false){
  let g=a.createLinearGradient(x,y,across?x+w:x,across?y:y+h)
  f.forEach((v,j)=>g.addColorStop(j/(f.length-1),v))
  rect(x,y,w,h,g)
 }
 grad(0,0,1680,900,['#eff5fc','#b9c2d0','#edf1f2','#b9c2ce'],true)
 grad(0,0,565,346,['#e4f7ff','#b5d7ed','#829caa'])
 for(let j=0;j<3800;j++){
  let x=rand()*570,y=rand()*290+55*Math.sin(x/110)+49
  a.beginPath();a.arc(x,y,rand()*17+3,0,Math.PI*2)
  a.fillStyle=['#99bb7180','#6a8b5780','#355c5485','#e3e998b0','#f0faebac','#436f7140'][Math.floor(rand()*6)];a.fill()
 }
 for(let x of [5,148,401,541])grad(x,0,37,340,['#86a3be','#eff7ff','#d4e2ef','#9aabbf'],true)
 for(let y of [61,303])grad(0,y,577,23,['#8ba3ba','#ebf4ff','#71859a'])
 grad(556,0,55,350,['#8598b0','#ffffff','#b4c4d6'],true)
 for(let x of [1040,1345,1650]){
  grad(x,0,300,235,['#fcfdff','#c6ced6'])
  rect(x+260,153,9,55,'#8a98a5')
  rect(x,235,300,14,'#9facb8')
  rect(x,249,300,10,'#edf4fa')
 }
 for(let x of [315,345,401,1245,1310,1348,1540]){
  let y=273+rand()*19
  rect(x,y,28,333-y,'#f2fafbca');rect(x+5,y-13,18,13,'#628fa6');rect(x,y+17,28,12,'#6aafa9')
 }
 for(let j=0;j<20;j++){
  a.fillStyle=j%2?'#356e4f':'#638950';a.beginPath();a.ellipse(95+rand()*75,244+rand()*43,14,39,rand()*3,0,Math.PI*2);a.fill()
 }
 grad(98,270,75,69,['#596573','#abc3cd','#516278'],true)
 grad(0,330,1680,36,['#f8fdff','#bdc7cf','#737f90'])
 for(let x=-50;x<1700;x+=285){grad(x,366,281,225,['#a0a9b5','#ccd4df','#c3cfdb']);rect(x+81,397,105,10,'#788693')}
 a.filter='blur(8px)';a.drawImage(c,-14,-7,1708,914);a.filter='none'
 a.save();a.beginPath();a.moveTo(-300,540);a.lineTo(398,310);a.lineTo(1680,310);a.lineTo(1680,900);a.lineTo(-300,900);a.clip()
 grad(0,310,1680,590,['#939ca8','#c3ccd5','#edeff1','#d2d5dc','#bdc6d0'])
 grad(0,310,1680,590,['#ffffff00','#ffffff89','#ffffff33','#79849233','#ffffff20','#8999ab33'],true)
 for(let j=0;j<17500;j++)rect(rand()*1800-160,310+rand()*590,rand()*260,.55,rand()<.5?'#2638500b':'#ffffff30')
 a.restore()
 host.style.background=roomBackground='center / 100% 100% url('+c.toDataURL('image/jpeg',.92)+')'
}
export function studioMap(a,w,h){
 a.fillStyle='#677481';a.fillRect(0,0,w,h)
 for(let [y,hh,c] of [[0,60,'#f8fdff'],[85,55,'#ebf9ff'],[158,38,'#222732'],[198,36,'#afb9be'],[235,21,'#edf1fa']]){
  a.fillStyle=c;a.fillRect(0,y,w,hh)
 }
 for(let x of [20,68,190,278,338,400,451]){
  a.fillStyle='#ffffff';a.fillRect(x,64,34,91);a.fillStyle='#354456';a.fillRect(x+34,65,4,92)
 }
}
export function insetGraphic(i,{q,n}){
 const gm=[1,5,6].includes(i),eff=i===6?efficiency(q):null
 const gain=gm?1:voltage(q.kv,q.threshold).gain
 const title=eff?'Incident · '+eff.incident.toFixed(1)+' /s':gm?'GM tube · cutaway':'NaI(Tl) · cutaway'
 const elements=gm?'<path stroke="#dc790d" stroke-width="2" d="M12 26H150"/><path stroke="#007dbe" fill="none" d="M39 12l7 5 2-4 6 8-3-1 2 5m-5 14 6-10m8 8-2-9"/><text x="81" y="19">Gas</text>':'<rect x="12" y="8" width="43" height="36" rx="4" fill="url(#flash)"/><rect x="55" y="8" width="4" height="36" fill="#5fb9ea"/>'+Array.from({length:8},(_,j)=>'<rect x="'+(63+9*j)+'" y="'+(j%2?12:35)+'" width="7" height="4" fill="#ffc06a"/>').join('')+'<path d="M55 26 L66 36 75 16 84 36 93 16 102 36 111 16 120 36 129 16 143 26" fill="none" stroke="#fff2cc"/>'
 return '<strong>'+title+'</strong><svg viewBox="0 0 215 61" aria-hidden="true"><defs><linearGradient id="shell" x2="0" y2="1"><stop stop-color="#536579"/><stop offset=".22" stop-color="white"/><stop offset=".8" stop-color="#606872"/><stop offset="1" stop-color="#d7deeb"/></linearGradient><radialGradient id="flash"><stop stop-color="white"/><stop offset="1" stop-color="#5757d9"/></radialGradient></defs><rect x="3" y="3" width="154" height="46" rx="13" fill="url(#shell)"/><rect x="10" y="8" width="138" height="36" rx="6" fill="'+(gm?'#d3edff':'#432f1e')+'"/>'+elements+'<path stroke="#175fe9" fill="none" stroke-width="2.2" d="M165 43H175Q178 '+(40-Math.min(40,34*gain))+' 182 '+(40-Math.min(40,34*gain))+'C187 '+(40-Math.min(40,34*gain))+' 185 43 205 43H214"/><text x="14" y="60">'+(gm?'Window':'Crystal')+'</text><text x="83" y="60">'+(gm?'Anode':'PMT')+'</text><text x="164" y="60">Pulse</text></svg>'
}
