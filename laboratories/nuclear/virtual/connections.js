import {inventory} from './inventory.js'
import {btn,modal,$,close} from './ui.js'

// A station has a prescribed loom. A socket cannot accept an arbitrary output.
const patchIds=['in','shape','disc','logic']
export function routes(i,p){
 const names={
  loggerData:['Scaler data','Logger input'],gmlead:['Tube coax','GM input'],hvlead:['Bias out','PMT bias'],
  in:[p.train==='Periodic'&&i===4?'Pulser out':'PMT signal','PRE in'],
  shape:['PRE out','AMP in'],disc:['AMP out',i===2?'Discriminator':'SCA in'],
  logic:['SCA logic','Scaler in'],bnc:['Detector out','MCA pulse'],
  usb:['MCA data','Computer USB'],ch1:['Monitor A','Scope CH 1'],ch2:['Monitor B','Scope CH 2']
 }
 return inventory(i,p).filter(x=>['signal','bias','power','data'].includes(x.shape)).map(x=>{
  const [from,to]=names[x.id]||['Supply '+(1+Number(x.id.slice(-1))),x.name.replace(' power lead','')]
  const patch=i===4?patchIds.indexOf(x.id):-1
  const connected=patch>=0?p.wires[patch]:!p.unplugged?.includes(x.id)
  return {...x,from,to,patch,connected}
 })
}
export function connect(p,x,on){
 if(x.patch>=0)p.wires[x.patch]=on
 else p.unplugged=[...(p.unplugged||[]).filter(id=>id!==x.id),...on?[]:[x.id]]
}
export function sockets(i,p,refresh,inspect,locked){
 let selected
 modal('Connections','<p>Choose an output, then its matching input. Press a connected input to unplug it.</p><div id="ports"></div><p role="status" id="portStatus"></p><div class="modalActions" id="portTools"></div>')
 function paint(message=''){
  const links=routes(i,p)
  $('ports').replaceChildren(...links.map(x=>{
   const row=document.createElement('div')
   row.className='socketRow'+(x.connected?'':' detached')
   const left=btn('src-'+x.id,x.from,()=>{
    selected=selected===x.id?null:x.id
    paint(selected?x.name+' · '+x.link:'Selection cleared')
    $(left.id).focus()
   },'',selected===x.id?'main':'soft')
   left.setAttribute('aria-pressed',selected===x.id)
   const lead=btn('lead-'+x.id,x.connected?'Linked':'Open',()=>{close();inspect(x.id)})
   lead.title=x.name+' · Inspect'
   const right=btn('dst-'+x.id,x.to,()=>{
    if(selected&&selected!==x.id){
     $('portStatus').textContent='Incompatible connection. '+links.find(l=>l.id===selected).from+' requires '+links.find(l=>l.id===selected).to+'.'
     return
    }
    if(!selected&&!x.connected){$('portStatus').textContent='Select '+x.from+' first.';return}
    connect(p,x,!!selected)
    selected=null;refresh()
    paint(x.name+(!x.connected?' connected.':routes(i,p).find(l=>l.id===x.id).connected?' already connected.':' disconnected.'))
    $(right.id).focus()
   },'','outline')
   right.disabled=left.disabled=locked
   row.append(left,lead,right)
   return row
  }))
  $('portStatus').textContent=message||links.filter(x=>x.connected).length+' of '+links.length+' leads connected'
 }
 const all=btn('restoreLinks','Connect all leads',()=>{for(const x of routes(i,p))connect(p,x,true);selected=null;refresh();paint()},'','soft')
 all.disabled=locked
 $('portTools').append(all,btn('inspectLinks','Equipment',()=>{close();inspect(routes(i,p)[0].id)},'','outline'),btn('donePorts','Done',close,'','main'))
 paint()
}
