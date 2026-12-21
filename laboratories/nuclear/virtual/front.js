import {taskFor} from './survey.js'

// Select the latest gate matching the current controls. Never substitute the
// last background gate for an unmeasured source or a different voltage.
export function displayState(i,p,records,running=false){
 const q={...p},row=records.at(-1)?.row
 if(running&&row){
  if(i===2)q.kv=row[0]
  if(i===3){q.iso=row[0];q.blv=row[1]}
  if(i===5)q.position=row[0]
  if(i===6)q.distance=row[0]
  if([2,3,6].includes(i))q.source=row.at(-2)==='gross'?'Source on':'Background'
 }
 const task=taskFor(i,q)
 const last=records.findLast(({row})=>task.every((key,j)=>typeof key==='number'?Math.abs(row[j]-key)<1e-7:row[j]===key))
 return {q,records,last,n:last?.row.at(-1)}
}

export function shortcuts(i,p){
 const src=[p.source==='Source on'?'Remove source':'Insert source','expose']
 const cut=['Inside detector','inside']
 const common=[['Gate time','tune:gate'],cut]
 switch(i){
  case 1:return [['Count logger','Count logger'],src,['Source rate','tune:rate'],...common]
  case 2:return [['HV supply','HV supply'],['−10 V','step:kv:-1'],['+10 V','step:kv:1'],src,['Threshold','tune:threshold'],cut]
  case 3:return [[p.mode==='SCA'?'NIM rack':'MCA',p.mode==='SCA'?'NIM rack':'MCA'],['Swap isotope','swap'],src,...(p.mode==='SCA'?[['BLV','tune:blv'],['Window','tune:window']]:[]),[p.mode==='SCA'?'Compare MCA':'Return to SCA','mode']]
  case 4:return [['Oscilloscope','Oscilloscope'],[p.train==='Periodic'?(p.pulserOff?'Enable pulser':'Disable pulser'):(p.detectorOff?'Enable bias':'Disable bias'),p.train==='Periodic'?'pulser':'detectorBias'],[p.probe==='Unipolar'?'CH 1 → bipolar':'CH 1 → unipolar','polarity'],['NIM rack','NIM rack'],['Patch leads','patch'],['CH 1 · '+p.probe,'probe'],['CH 2 · '+p.compare,'compare'],['Scope','signal'],['Save scope grid','paper']]
  case 5:return [['GM counter','GM counter'],...['Sr 1','Sr 2'].map((s,j)=>[(p.position===s||p.position==='Both'?'Remove ':'Insert ')+s,'sr:'+(j+1)]),['Dead time','tune:tau'],['Events','signal']]
  case 6:return [['GM counter','GM counter'],['Swap isotope','swap'],src,['Activity','tune:activity'],['Window radius','tune:radius'],['Scan rail','distanceScan']]
 }
}
