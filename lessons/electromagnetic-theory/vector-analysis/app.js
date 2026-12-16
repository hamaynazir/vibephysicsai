import {feedback as explain,parameters,trials,spatial} from './experiment.js';
import {formatFormula,mathMarkup} from '../../../formula-notation.js';
import {plotResponse} from './response.js?v=3';
import {lessons} from './seminar.js?v=3';
let pinned=null;
import {createScrollReader} from '../../../scrolling-reader.js';
import {installLectureReview} from '../../../lecture-review.js?v=math-1';
import {lesson,sections,pageSections,defaults,guide,challenges,sources,sectionDefaults} from './content.js?v=lab5';
import {metricEntries} from './math.js?v=lab5';
import {draw,moving} from './visuals.js?v=lab5';
import {StudyMotion} from '../../../study-motion.js?v=speed-4';
import {installReaderNavigation} from '../../../reader-navigation.js?v=materials-3';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=n=>n===null?'Not defined':typeof n==='number'?Number(n.toPrecision(5)).toString():String(n);
const storage={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}};
let memory={records:{},notes:{},guide:0};try{const m=JSON.parse(storage.get(lesson.learningKey));if(m&&typeof m==='object'){if(m.records&&typeof m.records==='object'&&!Array.isArray(m.records))memory.records=m.records;if(m.notes&&typeof m.notes==='object'&&!Array.isArray(m.notes))memory.notes=m.notes;if(Number.isInteger(m.guide))memory.guide=Math.min(guide.length-1,Math.max(0,m.guide));}}catch{}
let current=sections[0],state={...defaults,...sectionDefaults.overview},page=1,mode='explore',sync=true,guideActive=false;
const states=new Map();
$('#app').innerHTML=`<a class="skip" href="#companion">Skip to interactive lesson</a><header><div><a href="../../../#subject=electromagnetic-theory">← Library</a><strong>Vector Analysis</strong></div><div class="header-buttons"><button id="sections-button">Sections</button><button id="theme" aria-label="Switch color theme">☾</button><button id="help" aria-label="Help">?</button></div></header><div class="mobile-tabs" role="group" aria-label="View panel"><button data-panel="manual" aria-pressed="false">Lecture</button><button data-panel="lab" aria-pressed="true">Simulation</button></div><nav class="navigation visual-navigation" data-lesson="emt-vector-analysis" aria-label="Subject, chapter and visualization navigation"><label class="visual-section-field">Section<select id="visual-section" aria-label="Choose visualization section">${sections.map(s=>`<option value="${s.id}">${s.title}</option>`).join('')}</select></label><div class="visual-section-arrows"><button id="visual-previous" aria-label="Previous section">←</button><button id="visual-next" aria-label="Next section">→</button></div></nav><main class="workspace" data-panel="lab"><section class="manual-panel" aria-label="Original lecture PDF"><div class="pdf-toolbar"><button id="prev-page" aria-label="Previous lecture page">←</button><label>Page <input id="page-input" aria-label="PDF page" type="number" min="1" max="36" value="1"></label><span>/ 36</span><button id="next-page" aria-label="Next lecture page">→</button><button id="sync" aria-pressed="true">Sync on</button></div><div class="pdf-scroll"><p id="pdf-status" role="status">Opening your original lecture…</p></div></section><section class="companion" id="companion" tabindex="-1"><p class="section-context">Electromagnetic Theory · Chapter 1: Vector Analysis</p><div class="eyebrow" id="section-label"></div><div id="prompt-title"></div><h1 id="title"></h1><p class="credit">Lecturer: ${lesson.lecturer}</p><p class="description" id="description"></p><label class="mode">Learn<select id="learning-mode" aria-label="Choose learning mode"><option value="explore">Explore the diagram</option><option value="explain">Explain this diagram</option><option value="practice">Practice a calculation</option><option value="predict">Predict, then reveal</option><option value="guide">Guided study</option><option value="review">Review missed questions</option><option value="notes">Lecture and personal notes</option><option value="question">Chapter question</option></select></label><p id="review-count" class="review-count"></p><section id="activity" hidden></section><div id="model"><div class="controls" id="controls"></div><div class="stage" id="stage"><canvas id="scene" role="img" aria-label="Vector analysis teaching diagram"></canvas><div class="scene-caption">Mathematical teaching models · projection can distort apparent angles; components use full 3D values.</div></div><button id="diagram-size" class="diagram-zoom" aria-pressed="false">Enlarge diagram</button><div class="metrics" id="metrics"></div><p class="equation" id="formula"></p><div id="model-notes"></div></div><details class="sources-panel"><summary>Lecture, scientific clarifications & sources</summary><p class="note">The reader displays all 36 original slides by Taha Yasin Ahmed. The numerical examples use idealized fields.</p><ul>${sources.map(([label,url])=>!url?`<li>${label} · in this reader</li>`:`<li><a href="${url}" target="_blank" rel="noopener">${label}</a></li>`).join('')}</ul><p class="note">The supplied lecture retains its ownership and is excluded from the website code’s MIT license. No live AI tutor, tracking or account is required.</p></details><p id="saved-status" class="note">Progress and notes stay in this browser; they are not a mastery score.</p><div class="bottom-links"><a href="../../../#subject=electromagnetic-theory">← Electromagnetic Theory</a><a href="../../../about.html">About & contact →</a></div></section></main><dialog id="sections-dialog" class="chapter-dialog"><button data-close="sections-dialog">Close</button><h2>Chapter sections</h2>${sections.map(s=>`<a href="#page=${s.page}&topic=${s.id}" data-topic="${s.id}">${s.title}</a>`).join('')}</dialog><dialog id="help-dialog" class="chapter-dialog"><button data-close="help-dialog">Close</button><h2>Using the lecture</h2><p>Use Contents to choose a section. With Sync on, the diagram follows the page you are reading. On a phone, switch between Lecture and Simulation.</p><p>Choose Compare to save the current readings, then move a slider. Reset restores the starting values. For a closer look, enlarge the diagram and scroll sideways.</p><p>Study tools contains the guided course, practice questions and personal notes. This browser saves your place and answers. Use the left and right arrow keys to turn pages when a control is not selected.</p></dialog>`;
installReaderNavigation($('.visual-navigation'));
const motion=new StudyMotion($('#stage'),()=>redraw());
let dragging=null;
let savedFrame=null;
const scene=$('#scene');
function fieldPoint(event){
 const box=scene.getBoundingClientRect();
 const scale=Math.min(box.width/760,box.height/440);
 return [(event.clientX-box.left-box.width/2)/scale/46,(2-(event.clientY-box.top-box.height/2)/scale)/46];
}
scene.onpointerdown=e=>{
 if(current.id==='gradient'){
  dragging={keys:['x','y'],limit:3};
 }else if(current.id==='gradient-theorem'){
  const [x,y]=fieldPoint(e);
  const near=(a,b)=>Math.hypot((x-a)*46,(y-b)*46);
  const endDistance=near(state.x,state.y),bendDistance=near(state.bendX,state.bendY);
  if(Math.min(endDistance,bendDistance)>36)return;
  dragging={keys:endDistance<bendDistance?['x','y']:['bendX','bendY']};
 }else if(!rotatable())return;
 else {
  const [x,y]=fieldPoint(e);
  const hit=scene.handles?.find(h=>Math.hypot(h.x-380-x*46,h.y-222+y*46)<24);
  dragging={x:e.clientX,y:e.clientY,hit};
 }
 scene.setPointerCapture(e.pointerId);motion.clock.paused=true;motion.changed();
};
scene.onpointermove=e=>{
 if(!dragging)return;
 if(dragging.hit){
  const {keys,initial,k,yaw,pitch}=dragging.hit;
  const rect=scene.getBoundingClientRect();
  const pixels=k*Math.min(rect.width/760,rect.height/440);
  const dx=(e.clientX-dragging.x)/pixels,dy=(dragging.y-e.clientY)/pixels;
  const along=Math.abs(Math.sin(pitch))>.55;
  const lateral=along?dy/Math.sin(pitch):0;
  const delta=[dx*Math.cos(yaw)-lateral*Math.sin(yaw),dx*Math.sin(yaw)+lateral*Math.cos(yaw),along?0:dy/Math.cos(pitch)];
  keys.forEach((key,i)=>{
   const input=$('#control-'+key);
   input.value=initial[i]+delta[i];
   state[key]=+input.value;
   refreshSlider(key);
  });
  metrics();return;
 }
 if(dragging.keys){
  fieldPoint(e).forEach((v,i)=>{
   const key=dragging.keys[i];state[key]=Math.round(10*Math.max(-(dragging.limit||2),Math.min(dragging.limit||2,v)))/10;
   $('#control-'+key).value=state[key];refreshSlider(key);
  });metrics();return;
 }
 state.viewYaw=(state.viewYaw??-30)+(e.clientX-dragging.x)*.4;
 state.viewPitch=Math.max(-80,Math.min(80,(state.viewPitch??30)+(e.clientY-dragging.y)*.4));
 dragging={x:e.clientX,y:e.clientY};redraw();
};
scene.onpointerup=scene.onpointercancel=()=>{dragging=null;};
function redraw(){draw($('#scene'),current.mode,state,motion.clock.time);}
const unresolved=()=>Object.entries(memory.records).filter(([,r])=>r&&r.correct===false);
function save(){const ok=storage.set(lesson.learningKey,JSON.stringify(memory));$('#saved-status').textContent=ok?'Notes and answer history saved in this browser only.':'Browser storage unavailable; progress lasts only for this session.';$('#review-count').textContent=unresolved().length?`${unresolved().length} item(s) to revisit`:'';}
function record(id,correct){memory.records[id]={correct,attempts:(Number(memory.records[id]?.attempts)||0)+1};save();progress();}
installLectureReview(sections, topic => memory.records['quiz:'+topic.id]?.correct,
  (topic, correct) => record('quiz:'+topic.id, correct));
function entries(){return metricEntries(current.mode,state);}
function metrics(){$('#metrics').innerHTML=entries().map(([value,label])=>`<div class="metric"><strong>${esc(fmt(value))}</strong><span>${label}</span></div>`).join('');updateLive();redraw();}
function selectSection(id){pinned=null;savedFrame=null;dragging=null;states.set(current.id,{...state});current=sections.find(s=>s.id===id)||sections[0];state=states.get(id)||{...defaults,...sectionDefaults[id]};$('#visual-section').value=current.id;$('#section-label').textContent=current.title;$('#title').textContent=current.title.replace(/^\d+\. /,'');$('#description').textContent=current.description;displayEquation($('#formula'),current);$('#visual-previous').disabled=current===sections[0];$('#visual-next').disabled=current===sections.at(-1);$('#controls').innerHTML=current.controls.map(c=>`<label>${esc(c.label)}<output id="output-${c.key}" for="control-${c.key}">${sliderText(c.key,state[c.key])}</output><input id="control-${c.key}" aria-valuetext="${sliderText(c.key,state[c.key])}" data-key="${c.key}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${state[c.key]}"></label>`).join('');$('#model-notes').innerHTML=current.ideas.map(([a,b])=>`<div class="idea-block"><h3>${a}</h3><p>${b}</p></div>`).join('');motion.configure(current.id,moving.has(current.id),'The markers trace the construction.');motion.restart();teach();metrics();$('.companion').scrollTop=0;renderMode();}
function updateHash(){history.replaceState(null,'',`#page=${page}&topic=${current.id}`);}
function go(id){
 if($('.mobile-tabs').offsetWidth && $('.workspace').dataset.panel==='manual'){
  $('.mobile-tabs button[data-panel=lab]').click();
 }
 mode='explore';guideActive=false;$('#learning-mode').value=mode;const next=sections.find(s=>s.id===id);if(!next)return;selectSection(id);setPage(next.id==='cube'&&state.diagonal===1?12:next.page,false);}
function setPage(n,follow=sync,jump=true){page=Math.min(36,Math.max(1,Math.floor(Number(n)||1)));$('#page-input').value=page;$('#prev-page').disabled=page===1;$('#next-page').disabled=page===36;storage.set(lesson.pageKey,String(page));storage.set('study-library-last-lesson',lesson.id);if(follow&&pageSections[page-1]!==current.id)selectSection(pageSections[page-1]);if(current.id==='cube' && (page===11||page===12) && (follow||jump) && state.diagonal!==page-11){
   applyState({...state,diagonal:page-11});
 }
 updateHash();if(jump)reading.go(page);}
function renderQuestion(predict=false){const q=current.quiz;$('#activity').innerHTML=`<h2>${predict?'Predict before looking':'Chapter question'}</h2><p>${q.question}</p><details><summary>Hint</summary><p>${lessons[current.id][6]}</p></details><div class="question-options">${q.options.map((o,i)=>`<button data-answer="${i}">${esc(o)}</button>`).join('')}</div><p class="feedback" id="feedback" hidden></p>${predict?'<button id="reveal-model" hidden>Show diagram</button>':''}`;}
function practice(selected){const exercise=challenges.find(c=>c.id===selected)||challenges.find(c=>c.section===current.id)||challenges[0];$('#activity').innerHTML=`<h2>Calculation practice</h2><label>Exercise<select class="practice-select" id="exercise-select">${challenges.map(c=>`<option value="${c.id}" ${c===exercise?'selected':''}>${c.id}: ${c.question}</option>`).join('')}</select></label><p>${exercise.question}</p><details><summary>Hint</summary><p>${sections.find(t=>t.id===exercise.section).formula}</p></details><label>Your answer (${exercise.unit}) <input id="numeric" class="practice-input" type="number" step="any"></label><div class="data-actions"><button id="check">Check answer</button><button id="worked">Show worked solution</button><button id="explore-exercise">Explore related diagram →</button></div><p class="feedback" id="calculation-feedback" hidden></p>`;$('#exercise-select').onchange=e=>practice(e.target.value);$('#check').onclick=()=>{const raw=$('#numeric').value;if(raw===''){feedback('Enter a number first.');return;}const value=Number(raw),correct=Number.isFinite(value)&&Math.abs(value-exercise.answer)<=Math.max(Math.abs(exercise.answer)*.02,1e-10);record('exercise:'+exercise.id,correct);feedback((correct?'Correct within 2% rounding tolerance. ':'Not yet. Check the units and stated assumptions. ')+(correct?exercise.working:''));};$('#worked').onclick=()=>feedback(`${exercise.working} Result: ${fmt(exercise.answer)} ${exercise.unit}.`);$('#explore-exercise').onclick=()=>go(exercise.section);}
function feedback(text){$('#calculation-feedback').hidden=false;$('#calculation-feedback').textContent=text;}
function renderMode(){mode=$('#learning-mode').value;const show=['explore','explain','guide'].includes(mode);$('#model').hidden=!show;$('#activity').hidden=mode==='explore'||mode==='explain';$('#activity').innerHTML='';
 if(mode==='explain'){$('#activity').hidden=false;$('#activity').innerHTML=`<h2>Interpreting the diagram</h2><p class="note">${lessons[current.id][3]}</p>`;}
 if(mode==='predict'||mode==='question')renderQuestion(mode==='predict');
 if(mode==='practice')practice();
 if(mode==='notes'){$('#activity').innerHTML=`<h2>Lecture notes</h2><p class="equation"></p>${current.ideas.map(([a,b])=>`<div class="idea-block"><h3>${a}</h3><p>${b}</p></div>`).join('')}<div class="notes-box"><h2>My notes</h2><textarea aria-label="My section notes" placeholder="Write your explanation, units, questions or exam reminders…"></textarea></div>`;displayEquation($('#activity .equation'),current);$('#activity textarea').value=typeof memory.notes[current.id]==='string'?memory.notes[current.id]:'';$('#activity textarea').oninput=e=>{memory.notes[current.id]=e.target.value;save();};}
 if(mode==='guide'){$('#activity').hidden=false;$('#activity').innerHTML=`<h2>From components to fields</h2><p id="guide-status">Step ${memory.guide+1} of ${guide.length}: ${sections.find(s=>s.id===guide[memory.guide]).title}</p><div class="guide-actions"><button id="guide-prev" ${memory.guide===0?'disabled':''}>← Previous</button><button id="guide-open">Explore this step</button><button id="guide-next" ${memory.guide===guide.length-1?'disabled':''}>Next →</button></div><p class="note">You can return to this sequence at any time.</p>`;$('#guide-prev').onclick=()=>advanceGuide(-1);$('#guide-next').onclick=()=>advanceGuide(1);$('#guide-open').onclick=()=>{guideActive=true;selectSection(guide[memory.guide]);setPage(current.page,false);};}
 if(mode==='review'){const weak=unresolved();$('#activity').innerHTML=`<h2>Review missed questions</h2><p class="note">Incorrect answers saved in this browser—not a measure of mastery. A correct retry resolves an item.</p><div class="review-list">${weak.length?weak.map(([id])=>{const item=id.startsWith('exercise:')?challenges.find(c=>c.id===id.slice(9)):sections.find(s=>s.id===id.slice(5));return item?`<button data-review="${id}">${esc(item.question||item.title)}</button>`:'';}).join(''):'No unresolved incorrect answers recorded.'}</div>`;}
 $('#review-count').textContent=unresolved().length?`${unresolved().length} item(s) to revisit`:'';
}
function advanceGuide(delta){memory.guide=Math.max(0,Math.min(guide.length-1,memory.guide+delta));save();guideActive=true;selectSection(guide[memory.guide]);setPage(current.page,false);}
$('#activity').onclick=e=>{const answer=e.target.closest('[data-answer]');if(answer){const correct=+answer.dataset.answer===current.quiz.answer;record('quiz:'+current.id,correct);$('#feedback').hidden=false;$('#feedback').textContent=(correct?'Correct. ':'Not quite. ')+current.quiz.explanation;if($('#reveal-model'))$('#reveal-model').hidden=false;}if(e.target.id==='reveal-model')$('#model').hidden=false;if(e.target.id==='reveal-model')$('#stage').scrollIntoView({block:'center'});const review=e.target.closest('[data-review]');if(review){const id=review.dataset.review;if(id.startsWith('exercise:')){mode='practice';$('#learning-mode').value=mode;renderMode();practice(id.slice(9));}else{const sectionId=id.slice(5);go(sectionId);$('#learning-mode').value='question';renderMode();}}};
$('#learning-mode').onchange=()=>{guideActive=false;renderMode();};$('#controls').oninput=e=>{const key=e.target.dataset.key;if(!key)return;state[key]=+e.target.value;refreshSlider(key);
 if(key==='diagonal'&&sync)setPage(11+state.diagonal,false);
 metrics();};
$('#visual-section').onchange=e=>go(e.target.value);$('#visual-previous').onclick=()=>go(sections[sections.indexOf(current)-1]?.id);$('#visual-next').onclick=()=>go(sections[sections.indexOf(current)+1]?.id);
$('#prev-page').onclick=()=>setPage(page-1);$('#next-page').onclick=()=>setPage(page+1);$('#page-input').onchange=e=>setPage(e.target.value);$('#sync').onclick=()=>{sync=!sync;$('#sync').textContent=sync?'Sync on':'Sync off';$('#sync').setAttribute('aria-pressed',String(sync));if(sync)setPage(page);};
$('#diagram-size').onclick=()=>{const large=$('#stage').classList.toggle('enlarged');$('#diagram-size').textContent=large?'Fit diagram to panel':'Enlarge diagram';$('#diagram-size').setAttribute('aria-pressed',String(large));};
document.querySelectorAll('.mobile-tabs button').forEach(b=>b.onclick=()=>{$('.workspace').dataset.panel=b.dataset.panel;document.querySelectorAll('.mobile-tabs button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
window.addEventListener('vibe-theme-change',()=>redraw());
$('#sections-button').onclick=()=>$('#sections-dialog').showModal();$('#help').onclick=()=>$('#help-dialog').showModal();document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).close());$('#sections-dialog').onclick=e=>{const link=e.target.closest('[data-topic]');if(link){e.preventDefault();go(link.dataset.topic);$('#sections-dialog').close();}};
document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT','BUTTON'].includes(document.activeElement?.tagName)||document.querySelector('dialog[open]'))return;if(e.key==='ArrowRight'){e.preventDefault();setPage(page+1);}if(e.key==='ArrowLeft'){e.preventDefault();setPage(page-1);}});
function readRoute(){const p=new URLSearchParams(location.hash.slice(1)),n=Math.max(1,Math.min(36,Number(p.get('page'))||Number(storage.get(lesson.pageKey))||1)),section=sections.find(s=>s.id===p.get('topic'))||sections.find(s=>s.id===pageSections[Math.floor(n)-1]);page=Math.floor(n);selectSection(section.id);setPage(page,false);}
const reading = createScrollReader(lesson.pages, n=>setPage(n,sync,false));
installStudio();
 readRoute();window.addEventListener('hashchange',readRoute);let resize;window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{redraw();},120);});
function frame(now){if(!motion.active||motion.clock.paused){requestAnimationFrame(frame);return;}const rect=$('#scene').getBoundingClientRect(),visible=!document.hidden&&!$('#model').hidden&&rect.width>0&&rect.bottom>0&&rect.top<innerHeight;if(motion.tick(now,visible))redraw();requestAnimationFrame(frame);}requestAnimationFrame(frame);

// Guided exploration shares the same state as the reader and exercise modes.
function installStudio(){
 const panel = $('#model');
 $('#stage').insertAdjacentHTML('afterend',`
  <section id="instruments">
   <div id="observation" aria-live="polite"></div>
   <details id="bench"><summary>Precision controls and experiments</summary>
    <div id="trials"></div><div id="tuning"></div>
    <button id="sample">Record reading</button> <button id="erase">Clear readings</button>
    <ol id="samples"></ol>
   </details>
  </section>`);
 $('#stage').insertAdjacentHTML('afterbegin','<img id="snapshot" alt="Saved diagram" hidden>');
 $('#sample').onclick=()=>{
  const item=document.createElement('li');
  item.textContent=allInputs().map(c=>c.key+'='+fmt(state[c.key])).join(', ')+' → '+$('#observation strong').textContent;
  $('#samples').append(item);
 };
 $('#erase').onclick=()=>$('#samples').replaceChildren();
 panel.insertAdjacentHTML('beforebegin', `
  <div class="dock">

   <button id="sheet">Formulas</button>
   <button id="predict">Quick check</button>
   <select id="level" aria-label="Explanation depth">
    <option>Beginner</option><option selected>University</option><option>Advanced</option>
   </select>
   <small id="score"></small>
  </div>`);
 panel.insertAdjacentHTML('afterbegin',`
  <div class="labbar">
   <button id="preset"></button><button id="reset">Reset</button>
   <button id="pin">Compare</button><button id="rotate">Turn 30°</button>
  </div>`);
 $('#stage').insertAdjacentHTML('afterend','<div id="live"><div id="expression"></div><output id="reading"></output></div>');
 $('#metrics').insertAdjacentHTML('afterend',`
  <details id="response"><summary></summary><div></div></details><article id="tutorial"></article>
  <div class="dock"><button id="test">Check understanding</button>
   <button id="calculate">Practice</button><button id="forward">Next topic →</button></div>`);
 $('#response').ontoggle=()=>plotResponse($('#response'),current,state);
 document.fonts.ready.then(redraw);
 $('#level').value=storage.get('vector-depth')||'University';
 $('#level').onchange=()=>{storage.set('vector-depth',$('#level').value);teach();};
 $('#sections-button').textContent='Contents';
 $('#sections-button').onclick=()=>openIndex(false);
 $('#sheet').onclick=()=>openIndex(true);
 $('#reset').onclick=()=>applyState({...defaults,...sectionDefaults[current.id],diagonal:page===12?1:0});
 $('#preset').onclick=()=>{
  const values=lessons[current.id][2].split(' ').map(entry=>{
   const [key,value]=entry.split(':');
   return [key,Number(value)];
  });
  applyState({...state,...Object.fromEntries(values)});
 };
 $('#rotate').onclick=()=>{state.viewYaw=(state.viewYaw??-30)+30;redraw();};
 $('#pin').onclick=()=>{
  pinned=pinned?null:entries();
  savedFrame=pinned?scene.toDataURL():null;
  metrics();
 };
 $('#forward').onclick=()=>go((sections[sections.indexOf(current)+1]||sections[0]).id);
 function launch(value){
  $('.lecture-tools').open=true;
  $('.lecture-practice').open=true;
  $('#learning-mode').value=value;
  $('#learning-mode').dispatchEvent(new Event('change'));
  $('#learning-mode').focus();
 }
 $('#predict').onclick=()=>launch('predict');
 $('#test').onclick=()=>launch('question');
 $('#calculate').onclick=()=>launch('practice');
 $('#activity').setAttribute('aria-live','polite');
}

function openIndex(formulas){
 const dialog=$('#sections-dialog');
 const groups={0:'Direction & products',6:'Geometry & displacement',10:'Local derivatives',14:'From fields to boundaries',17:'Coordinate systems',22:'Fields & revision'};
 dialog.querySelector('h2').textContent=formulas?'Exam formulas':'Chapter map';
 dialog.querySelectorAll('a,h3').forEach(el=>el.remove());
 sections.forEach((topic,i)=>{
  if(groups[i])dialog.insertAdjacentHTML('beforeend','<h3>'+groups[i]+'</h3>');
  const link=document.createElement('a');
  link.href='#page='+topic.page+'&topic='+topic.id;
  link.dataset.topic=topic.id;
  link.textContent=topic.title+'  ·  p. '+topic.page+(memory.records['quiz:'+topic.id]?.correct?'  ✓':'');
  if(formulas){
   const eq=document.createElement('div');
   displayEquation(eq,topic);
   eq.classList.add('formula');
   link.append(eq);
  }
  dialog.append(link);
 });
 dialog.showModal();
}
function applyState(next){
 state=next;
 for(const [key,,value] of parameters(current.id))state[key]??=value;
 state.zoom??=1;
 $('#grid').checked=!state.hideGrid;
 $('#labels').checked=!state.hideLabels;
 for(const {key} of current.controls){
  $('#control-'+key).value=state[key];
  refreshSlider(key);
 }
 if(sync&&current.id==='cube'&&page!==11+state.diagonal)setPage(11+state.diagonal,false);
 motion.restart();
 metrics();
}
function progress(){
 if(!$('#score'))return;
 const count=sections.filter(s=>memory.records['quiz:'+s.id]?.correct).length;
 const done=challenges.filter(c=>memory.records['exercise:'+c.id]?.correct).length;
 $('#score').textContent=count+'/24 concepts · '+done+'/16 calculations';
}
function teach(){
 configureBench();
 const [ref,preset,,intuition,example,extension,memoryTip]=lessons[current.id];
 const level=$('#level').value;
 const pageReference=current.id==='cross'?'pp. 6, 9':current.page===current.end?'p. '+current.page:'pp. '+current.page+'–'+current.end;
 displayEquation($('#expression'),current);
 $('#preset').textContent=preset;
 $('#prompt-title').textContent=current.id==='summary'?'Further reading':('Section '+(sections.indexOf(current)+1)+' of '+sections.length);
 $('#scene').dataset.view=rotatable()?'orbit':'plane';
 $('#forward').textContent=current===sections.at(-1)?'Back to overview':'Next topic →';
 $('#rotate').hidden=!rotatable();
 $('#scene').style.touchAction=rotatable()||current.id.startsWith('gradient')?'none':'pan-y';
 const captions={
  summary:'Violet marks the integral inside the selected interval. The vertical scale expands above 2 m⁻¹. Compare peak values using the axis labels.',
  gradient:'Deeper teal indicates a higher temperature. The gold arrow shows the chosen direction and the violet arrow shows the horizontal gradient.',
  gauss:'In this equatorial slice, violet arrows point outward and teal arrows show the field.',
  stokes:'Teal arrows follow F. The gold marker follows the chosen path. Change the normal to reverse the path.',
  'gradient-theorem':'Drag End or Bend. Gold follows the direct path. Violet follows the detour.',
  identities:'Subtract the second row from the first, one component at a time.'
 };
 $('.scene-caption').textContent=captions[current.id]||(rotatable()&&!['overview','vectors','components','dot','addition','cross','direction','position','coordinates'].includes(current.id)?'Drag to rotate the view. Use Scale in the precision controls to zoom.':rotatable()?'Drag the background to rotate. Drag a marked tip to adjust its components. The values below use true 3D lengths.':'Teal arrows show the xy field at z = 0 with compressed lengths. Violet markers illustrate spreading and rotation.');
 $('#tutorial').innerHTML=`
  <p class="ref">Lecture ${pageReference} · Griffiths, 4th ed., §${ref}</p>
  <p class="intuition">${intuition}</p>
  <details ${level==='Beginner'?'':'open'}><summary>Worked example and explanation</summary>
  <p>${example}</p>${current.ideas.map(([label,body])=>'<h3>'+label+'</h3><p>'+body+'</p>').join('')}</details>
  <details ${level==='Advanced'?'open':''}><summary>Further reading and applications</summary><p>${extension}</p></details>
  <p class="recall">${memoryTip}</p>`;
 progress();
}
function rotatable(){
 return spatial.includes(current.id);
}
function updateLive(){
 const [name,value,why]=explain(current.id,state);
 $('#observation').innerHTML='<span>'+name+'</span><strong>'+value+'</strong><p>'+why+'</p>';
 const picture=$('#snapshot');
 picture.hidden=!savedFrame;
 if(savedFrame&&picture.src!==savedFrame)picture.src=savedFrame;
 $('#stage').classList.toggle('paired',!!savedFrame);
 for(const input of document.querySelectorAll('#tuning input[data-param]')){
  if(document.activeElement!==input)input.value=state[input.dataset.param];
  if(input.type==='range')input.parentElement.firstChild.textContent=input.dataset.label+' '+fmt(state[input.dataset.param]);
 }

 plotResponse($('#response'),current,state);
 const rows=entries();
 const output=$('#reading');
 const metricIndex={
  overview:1,vectors:1,components:1,addition:1,cross:1,gradient:1,divergence:1,curl:2,
  classification:1,identities:3,gauss:2,stokes:2,coordinates:2,summary:0,elements:1,
  'spherical-elements':1,'cylindrical-elements':1,cube:2,direction:1,position:4
 };
 const [readingValue,label]=rows[metricIndex[current.id]??0];
 output.textContent=label+' = '+readingValue;
 $('#pin').textContent=pinned?'Clear comparison':'Compare';
 $('#pin').setAttribute('aria-pressed',String(Boolean(pinned)));
 if(pinned)$('#metrics').querySelectorAll('.metric').forEach((el,i)=>{
  const before=document.createElement('small');
  before.textContent='Saved  '+pinned[i][0];
  el.append(before);
 });
 $('#scene').setAttribute('aria-label',current.title+'. '+rows.map(([value,label])=>label+' '+value).join('. '));
}


function displayEquation(node,topic){
 const special={
  'gradient-theorem':String.raw`\int_P^Q\nabla T\cdot d\boldsymbol\ell=T(Q)-T(P)`,
  overview:String.raw`|\mathbf A|=\sqrt{A_x^2+A_y^2+A_z^2}`,
  summary:String.raw`p(x)=\frac{1}{w}\max\left(0,1-\frac{|x|}{w}\right)`,
  coordinates:String.raw`\theta=\arccos(z/r),\quad \phi=\operatorname{atan2}(y,x)\bmod 2\pi`
 };
 node.classList.add('model-math');
 if(special[topic.id]){
  node.innerHTML=mathMarkup(special[topic.id]);
 }else{
  node.textContent=topic.formula;
  formatFormula(node);
 }
}
function sliderText(key,value){
 if(key==='diagonal')return value===1?'Body':'Face';
 if(key==='orientation')return value===1?'+z':'−z';
 return fmt(value);
}
function refreshSlider(key){
 const text=sliderText(key,state[key]);
 $('#output-'+key).textContent=text;
 $('#control-'+key).setAttribute('aria-valuetext',text);
}

function allInputs(){
 const extra=parameters(current.id).map(([key,label,value,min,max,step])=>({key,label,value,min,max,step}));
 if(rotatable())extra.push({key:'zoom',label:'Scale',value:1,min:.5,max:1.05,step:.05});
 return [...current.controls,...extra];
}
function configureBench(){
 const trialsBox=$('#trials');
 trialsBox.replaceChildren();
 for(const [label,values] of trials(current.id)){
  const button=document.createElement('button');
  button.textContent=label;
  button.onclick=()=>applyState({...state,...values});
  trialsBox.append(button);
 }
 const tuning=$('#tuning');
 tuning.replaceChildren();
 for(const {key,label,value,min,max,step} of allInputs()){
  state[key]??=value;
  const field=document.createElement('label');
  field.textContent=label;
  const input=document.createElement('input');
  const primary=$('#control-'+key);
  Object.assign(input,{type:primary?'number':'range',min,max,step,value:state[key]});
  input.dataset.param=key;input.dataset.label=label;
  input.oninput=()=>{
   if(!input.validity.valid||input.value==='')return;
   state[key]=+input.value;
   if(primary){
    primary.value=input.value;
    primary.dispatchEvent(new Event('input',{bubbles:true}));
   }else{
    field.firstChild.textContent=label+' '+fmt(state[key]);
    metrics();
   }
  };
  input.onblur=()=>input.value=state[key];
  if(!primary)field.firstChild.textContent=label+' '+fmt(state[key]);
  field.append(input);
  tuning.append(field);
 }
 for(const id of ['grid','labels']){
  const field=document.createElement('label');
  const input=document.createElement('input');
  const key=id==='grid'?'hideGrid':'hideLabels';
  Object.assign(input,{id,type:'checkbox',checked:!state[key]});
  input.onchange=()=>{state[key]=!input.checked;redraw();};
  field.append(input,id==='grid'?' Grid':' Labels');
  tuning.append(field);
 }
 if($('#samples').dataset.topic!==current.id){$('#samples').replaceChildren();$('#samples').dataset.topic=current.id;}
}
