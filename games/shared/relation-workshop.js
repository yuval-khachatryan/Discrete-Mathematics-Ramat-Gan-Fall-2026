import {parseObject,key,display,checkSetAnswer,readable} from './sets.js';
import {attachSetAnswerInput} from './set-answer-input.js';
import {answerPanel,answerReveal,fillAnswer} from './answer-panel.js';

const pairKey=([a,b])=>JSON.stringify([a,b]);
const labels={reflexive:'רפלקסיבי',symmetric:'סימטרי',transitive:'טרנזיטיבי',antisymmetric:'אנטי־סימטרי',identity:'יחס הזהות',equivalence:'יחס שקילות','partial-order':'יחס סדר חלקי'};
export function readPairs(source){
 const object=parseObject(source);
 if(object.type!=='set'||object.items.some(p=>p.type!=='pair'))throw Error('כתבו קבוצה של זוגות סדורים, למשל {(1,2),(2,3)}.');
 return [...new Map(object.items.map(p=>[key(p),p.items.map(display)])).values()];
}
export function relationViolation(vertices,pairs,property){
 const edges=new Set(pairs.map(pairKey)),has=(a,b)=>edges.has(pairKey([a,b]));
 for(const [a,b]of pairs)if(!vertices.includes(a)||!vertices.includes(b))return `הזוג (${a},${b}) מכיל רכיב שאינו בקבוצה הנתונה.`;
 if(property==='equivalence'||property==='partial-order'){
  for(const p of property==='equivalence'?['reflexive','symmetric','transitive']:['reflexive','antisymmetric','transitive']){
   const violation=relationViolation(vertices,pairs,p);if(violation)return `${labels[p]}: ${violation}`;
  }return null;
 }
 if(property==='reflexive'||property==='identity')for(const a of vertices)if(!has(a,a))return `חסר הזוג (${a},${a}). הרפלקסיביות דורשת לולאה לכל איבר בקבוצה.`;
 if(property==='identity')for(const [a,b]of pairs)if(a!==b)return `הזוג (${a},${b}) אינו שייך ליחס הזהות: הרכיבים שונים.`;
 if(property==='symmetric')for(const [a,b]of pairs)if(!has(b,a))return `הזוג (${a},${b}) נמצא ביחס, אך הזוג (${b},${a}) חסר.`;
 if(property==='antisymmetric')for(const [a,b]of pairs)if(a!==b&&has(b,a))return `שני הזוגות (${a},${b}) ו־(${b},${a}) נמצאים ביחס, אף שהאיברים שונים.`;
 if(property==='transitive')for(const a of vertices)for(const b of vertices)for(const c of vertices)if(has(a,b)&&has(b,c)&&!has(a,c))return `הזוגות (${a},${b}) ו־(${b},${c}) נמצאים ביחס, אך (${a},${c}) חסר. גם כשחלק מהאיברים שווים צריך לבדוק את התנאי.`;
 if(!Object.hasOwn(labels,property))throw Error('Unknown relation property: '+property);
 return null;
}
export function checkRelationConstruction(vertices,pairs,{properties=[],required=[],forbidden=[],target=null,right=vertices}={}){
 for(const [a,b]of pairs)if(!vertices.includes(a)||!right.includes(b))return {ok:false,message:`הזוג (${a},${b}) אינו במכפלה הנתונה. בדקו את התחום של כל רכיב.`};
 const edges=new Set(pairs.map(pairKey));
 for(const p of required)if(!edges.has(pairKey(p)))return {ok:false,message:`התרגיל דורש לכלול את הזוג (${p.join(',')}).`};
 for(const p of forbidden)if(edges.has(pairKey(p)))return {ok:false,message:`התרגיל דורש שלא לכלול את הזוג (${p.join(',')}).`};
 for(const prop of properties){const error=relationViolation(vertices,pairs,prop);if(error)return {ok:false,message:error};}
 if(target){
  const expected=new Set(target.map(pairKey));
  for(const p of pairs)if(!expected.has(pairKey(p)))return {ok:false,message:`הזוג (${p.join(',')}) אינו ביחס המבוקש.`};
  for(const p of target)if(!edges.has(pairKey(p)))return {ok:false,message:`חסר הזוג (${p.join(',')}).`};
 }
 return {ok:true,message:'נכון. היחס שבניתם מקיים את כל הדרישות בתרגיל.'};
}
export function hasseCovers(vertices,order){
 const error=relationViolation(vertices,order,'partial-order');if(error)throw Error('Invalid partial order: '+error);
 const edges=new Set(order.map(pairKey)),has=(a,b)=>edges.has(pairKey([a,b]));
 return order.filter(([a,b])=>a!==b&&!vertices.some(c=>c!==a&&c!==b&&has(a,c)&&has(c,b)));
}
export function checkProofStep(steps,accepted,id,reason){
 const step=steps.find(s=>s.id===id);
 if(!step)return {ok:false,message:'בחרו שורה להוספה להוכחה.'};
 if(accepted.includes(id))return {ok:false,message:'השורה הזאת כבר נמצאת בהוכחה.'};
 if(step.invalid)return {ok:false,message:step.feedback||'השורה אינה נובעת מהנתונים. בדקו את הכיוון ואת התנאים.'};
 if(step.requires.some(p=>!accepted.includes(p)))return {ok:false,message:'עדיין חסר ביסוס לשורה הזאת. בחרו תחילה את האיברים או ההנחות הנחוצים, והסיקו את טענות הביניים שעליהן היא נשענת.'};
 if(reason!==step.reason)return {ok:false,message:'השורה מתאימה, אבל הנימוק שנבחר אינו מצדיק אותה. בדקו איזו הגדרה או תכונה משמשת במעבר הזה.'};
 return {ok:true,message:'השורה והנימוק מתאימים.'};
}
export function validateProofSteps(steps){
 const ids=new Set(steps.map(s=>s.id));
 if(!steps.length||ids.size!==steps.length||steps.some(s=>!s.id||!s.reason||s.requires.some(r=>!ids.has(r)||steps.find(t=>t.id===r).invalid)))throw Error('Invalid proof prerequisites');
 const done=new Set(),valid=steps.filter(s=>!s.invalid);
 while(done.size<valid.length){const next=valid.find(s=>!done.has(s.id)&&s.requires.every(r=>done.has(r)));if(!next)throw Error('Cyclic proof prerequisites');done.add(next.id);}
 return true;
}
export function checkRelationAnswer(kind,actual,expected){
 try{
  if(kind==='set')return checkSetAnswer(actual,expected);
  const a=parseObject(actual),b=parseObject(expected);
  if(kind==='number'&&(a.type!=='atom'||!/^\d+$/.test(a.value)))return {ok:false,message:'כתבו מספר שלם שאינו שלילי.'};
  if(kind==='pair'&&a.type!=='pair')return {ok:false,message:'כתבו זוג סדור בסוגריים עגולים.'};
  return {ok:key(a)===key(b),message:key(a)===key(b)?'נכון.':'התשובה אינה מתאימה. בדקו את התנאי ואת כל האיברים שבתחום.'};
 }catch(e){return {ok:false,message:e.message};}
}
const el=(tag,attrs={},children=[])=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(attrs))if(k==='text')n.textContent=readable(v);else n.setAttribute(k,v);n.append(...children);return n;};
const button=(text,action)=>{const b=el('button',{type:'button',class:'bk-btn',text});b.addEventListener('click',action);return b;};
const say=(n,result)=>{n.textContent=readable(result.message);n.className='bk-msg '+(result.ok?'bk-good':'bk-bad');};
const typeset=n=>window.MathJax?.typesetPromise?.([n]).catch(()=>{});
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let serial=0;
export function initRelationAnswer(box){
 if(box.dataset.ready)return;box.dataset.ready='true';
 const field=el('input',{class:'bk-input',dir:'ltr',type:'text','aria-label':box.dataset.prompt||'תשובה',maxlength:'1500'}),feedback=el('p',{'aria-live':'polite'});
 const form=el('form');const check=()=>say(feedback,checkRelationAnswer(box.dataset.answerKind,field.value,box.dataset.answer));
 form.addEventListener('submit',e=>{e.preventDefault();check();});
 form.append(field,button('בדיקה',check),button('איפוס',()=>{field.value='';feedback.textContent='';}),feedback,answerReveal(readable(box.dataset.answer),()=>fillAnswer(field,box.dataset.answer)));
 field.addEventListener('input',()=>{feedback.textContent='';});box.append(answerPanel(form));attachSetAnswerInput(field);
}

// On three elements the loops are mandatory. Each switch controls both
// directions of one of the three remaining links, leaving only transitivity.
export function initEquivalenceCollection(box){
 if(box.dataset.ready)return;
 const vertices=box.dataset.universe.split(',').map(s=>s.trim());
 if(vertices.length!==3||new Set(vertices).size!==3||vertices.includes(''))throw Error('Expected three distinct elements');
 const links=vertices.flatMap((a,i)=>vertices.slice(i+1).map(b=>[a,b]));
 const choices=el('div',{class:'choice-buttons',role:'group','aria-label':'קשרים דו־כיווניים בין איברים שונים'});
 const roster=el('span');
 const current=el('p',{dir:'ltr',class:'relation-current'},['R = ',roster]);
 const feedback=el('p',{'aria-live':'polite'});
 const found=el('ol',{'aria-label':'יחסי השקילות שמצאתם'});
 const history=el('div',{},[el('strong',{text:'יחסי השקילות שמצאתם'}),found]);
 const saved=new Set();
 const switches=links.map(([a,b])=>{
  const toggle=button(a+' ↔ '+b,()=>{
   toggle.setAttribute('aria-pressed',String(!selected(toggle)));
   draw();
  });
  toggle.setAttribute('dir','ltr');
  toggle.setAttribute('aria-pressed','false');
  toggle.setAttribute('aria-label','קשר בין '+a+' ל־'+b+' בשני הכיוונים');
  return toggle;
 });
 function selected(toggle){return toggle.getAttribute('aria-pressed')==='true';}
 function draw(){
  const pairs=vertices.map(x=>[x,x]);
  links.forEach(([a,b],i)=>{if(selected(switches[i]))pairs.push([a,b],[b,a]);});
  roster.textContent='{'+pairs.map(([a,b])=>'('+a+','+b+')').join(', ')+'}';
  feedback.textContent='';
  history.hidden=!saved.size;
 }
 function check(){
  const chosen=links.filter((_,i)=>selected(switches[i]));
  if(chosen.length===2){
   const [a,c]=links.find((_,i)=>!selected(switches[i]));
   const b=vertices.find(x=>x!==a&&x!==c);
   say(feedback,{ok:false,message:`הזוגות (${a},${b}) ו־(${b},${c}) שייכים ליחס, אבל (${a},${c}) חסר. לכן היחס אינו טרנזיטיבי.`});
   return;
  }
  const key=JSON.stringify(chosen);
  if(saved.has(key)){
   say(feedback,{ok:true,message:'זהו יחס שקילות שכבר מצאתם. הוא מופיע ברשימה פעם אחת.'});
   return;
  }
  saved.add(key);
  found.append(el('li',{dir:'ltr',class:'relation-current'},[roster.textContent]));
  history.hidden=false;
  say(feedback,{ok:true,message:saved.size===5?'מצאתם את כל חמשת יחסי השקילות!':'מצאתם יחס שקילות חדש. שנו את הבחירה וחפשו יחס נוסף.'});
 }
 function reset(){
  switches.forEach(toggle=>toggle.setAttribute('aria-pressed','false'));
  saved.clear();found.replaceChildren();draw();
 }
 choices.append(...switches);
 const actions=el('div',{class:'bk-bar'},[button('בדיקה והוספה לרשימה',check),button('איפוס הכול',reset)]);
 box.append(answerPanel(choices,current,actions,feedback,history));
 box.dataset.ready='true';
 draw();
}

export function initRelationProof(box){
 if(box.dataset.ready)return;box.dataset.ready='true';
 const original=[...box.querySelectorAll(':scope > .proof-step')];
 const steps=original.map(n=>({id:n.dataset.step,requires:(n.dataset.requires||'').split(',').filter(Boolean),reason:n.dataset.reason,invalid:n.dataset.invalid==='true',feedback:n.dataset.feedback,html:n.innerHTML}));
 validateProofSteps(steps);
 let accepted=[],chosen=null,reason='';
 const bank=el('div',{class:'relation-proof-bank',role:'group','aria-label':'בחירת השורה הבאה'}),written=el('ol',{class:'relation-proof-written'}),feedback=el('p',{'aria-live':'polite'});
 // A stable permutation prevents the displayed bank from supplying the proof order.
 const choices=steps.filter((_,i)=>i%2).reverse().concat(steps.filter((_,i)=>!(i%2)));
 const buttons=choices.map(s=>{const b=button('',()=>{chosen=s.id;buttons.forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.step===chosen)));feedback.textContent='';});b.dataset.step=s.id;b.innerHTML=s.html;b.setAttribute('aria-pressed','false');bank.append(b);return b;});
 const reasons=[...new Set(steps.map(s=>s.reason))].sort((a,b)=>a.localeCompare(b,'he'));
 const reasonControl=el(reasons.length<=4?'div':'select',{'aria-label':'נימוק לשורה'});
 if(reasons.length<=4){
  reasonControl.setAttribute('role','group');
  for(const r of reasons){const b=button(r,()=>{reason=r;for(const n of reasonControl.children)n.setAttribute('aria-pressed',String(n.textContent===readable(r)));feedback.textContent='';});b.setAttribute('aria-pressed','false');reasonControl.append(b);}
 }else{
  reasonControl.append(el('option',{value:'',text:'בחרו נימוק'}));for(const r of reasons)reasonControl.append(el('option',{value:r,text:r}));reasonControl.addEventListener('change',()=>{reason=reasonControl.value;feedback.textContent='';});
 }
 function draw(){
  written.replaceChildren(...accepted.map(id=>{const s=steps.find(s=>s.id===id),li=el('li');li.innerHTML=s.html;li.append(el('p',{class:'relation-proof-reason',text:'נימוק: '+s.reason}));return li;}));
  buttons.forEach(b=>{b.disabled=accepted.includes(b.dataset.step);b.setAttribute('aria-pressed','false');});chosen=null;reason='';reasonControl.value='';reasonControl.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));typeset(written);
 }
 const add=button('הוספת שורה ובדיקה',()=>{const result=checkProofStep(steps,accepted,chosen,reason);if(result.ok){accepted.push(chosen);draw();if(accepted.length===steps.filter(s=>!s.invalid).length)result.message='ההוכחה הושלמה. כל הצעדים מנומקים והטענה המבוקשת הוכחה.';}say(feedback,result);});
 const undo=button('ביטול השורה האחרונה',()=>{accepted.pop();draw();feedback.textContent='';}),reset=button('איפוס',()=>{accepted=[];draw();feedback.textContent='';});
 box.replaceChildren(el('p',{text:'בנו את ההוכחה: בחרו שורה ונימוק, ואז הוסיפו אותה. חלק מהשורות המוצעות שגויות. אפשר לחזור ולשנות את הבחירה.'}),answerPanel(written,bank,reasonControl,el('div',{class:'bk-bar'},[add,undo,reset]),feedback));
 typeset(box);
}
function graphMarkup(left,right,pairs,{id,selected,hasse=false,levels=null,bipartite=false}){
 const positions=new Map(),nodes=[];
 if(bipartite){
  left.forEach((a,i)=>{const key='l'+i;nodes.push([key,a]);positions.set(key,[85,65+i*280/Math.max(1,left.length-1)]);});
  right.forEach((b,i)=>{const key='r'+i;nodes.push([key,b]);positions.set(key,[355,65+i*280/Math.max(1,right.length-1)]);});
 }else if(hasse){
  levels.forEach((level,j)=>level.forEach((a,i)=>{const key='l'+left.indexOf(a);nodes.push([key,a]);positions.set(key,[440*(i+1)/(level.length+1),340-275*j/Math.max(1,levels.length-1)]);}));
 }else left.forEach((a,i)=>{const key='l'+i,angle=-Math.PI/2+i*2*Math.PI/left.length;nodes.push([key,a]);positions.set(key,[220+135*Math.cos(angle),210+135*Math.sin(angle)]);});
 const edges=pairs.map(([a,b])=>{
  const [x,y]=positions.get('l'+left.indexOf(a)),[u,v]=positions.get((bipartite?'r':'l')+right.indexOf(b));let d;
  if(!bipartite&&a===b)d=`M ${x-15} ${y-20} C ${x-70} ${y-90},${x+70} ${y-90},${x+15} ${y-20}`;
  else{const dx=u-x,dy=v-y,len=Math.hypot(dx,dy),bend=!hasse&&!bipartite&&pairs.some(([c,e])=>c===b&&e===a)?26:0;d=`M ${x+dx/len*25} ${y+dy/len*25} Q ${(x+u)/2-dy/len*bend} ${(y+v)/2+dx/len*bend} ${u-dx/len*28} ${v-dy/len*28}`;}
  return `<path d="${d}" fill="none" stroke="#245a7a" stroke-width="3"${hasse?'':` marker-end="url(#${id})"`}/>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 410" role="group" aria-label="${hasse?'בניית דיאגרמת הסה':'בניית תרשים של יחס'}"><defs><marker id="${id}" viewBox="0 0 9 8" refX="8" refY="4" markerWidth="9" markerHeight="8" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#245a7a"/></marker></defs>${bipartite?'<text x="85" y="24" text-anchor="middle">A</text><text x="355" y="24" text-anchor="middle">B</text>':''}${edges}${nodes.map(([k,a])=>{const[x,y]=positions.get(k);return `<g data-node="${k}" role="button" tabindex="0" aria-label="${bipartite?(k[0]==='l'?'A: ':'B: '):''}${escape(a)}" aria-pressed="${selected===k}"><circle cx="${x}" cy="${y}" r="23" fill="${selected===k?'#ffe39c':'#f3f8fc'}" stroke="#245a7a" stroke-width="2"/><text x="${x}" y="${y+7}" text-anchor="middle" direction="ltr" font-size="${Math.min(22,64/String(a).length)}">${escape(a)}</text></g>`;}).join('')}</svg>`;
}
export function initRelationBuilder(box,{onChange=()=>{}}={}){
 if(box.dataset.ready)return;box.dataset.ready='true';
 const hasse=box.classList.contains('hasse-builder'),explorer=box.classList.contains('relation-explorer'),bipartite=!!box.dataset.left;
 const view=box.dataset.view||'both',rosterMode=box.dataset.rosterDisplay||'always';let showRoster=rosterMode==='always';
 const left=(box.dataset.left??box.dataset.universe??'').split(',').map(s=>s.trim()).filter(Boolean),right=bipartite?box.dataset.right.split(',').map(s=>s.trim()).filter(Boolean):left;
 const required=readPairs(box.dataset.required||'{}'),forbidden=readPairs(box.dataset.forbidden||'{}');
 const levels=hasse?box.dataset.levels.split(';').map(s=>s.split(',').map(x=>x.trim())):null;
 const target=hasse?hasseCovers(left,readPairs(box.dataset.order)):box.dataset.target?readPairs(box.dataset.target):null;
 let pairs=readPairs(box.dataset.initial||'{}'),selected=null;const id='relation-workshop-'+ ++serial;
 if(hasse&&(new Set(levels.flat()).size!==left.length||levels.flat().length!==left.length||left.some(a=>!levels.flat().includes(a))))throw Error('Invalid Hasse levels');
 if(hasse&&target.some(([a,b])=>levels.findIndex(row=>row.includes(a))>=levels.findIndex(row=>row.includes(b))))throw Error('Hasse covers must rise');
 if(pairs.some(([a,b])=>!left.includes(a)||!right.includes(b)))throw Error('Pair outside diagram domain');
 const board=el('div',{class:'relation-workshop-board'}),current=el('p',{dir:'ltr',class:'relation-current'}),feedback=el('p',{'aria-live':'polite'}),instruction=el('p',{'aria-live':'polite'}),matrix=el('div',{class:'relation-matrix'});
 const level=a=>levels.findIndex(row=>row.includes(a));
 function toggle(a,b){
  if(rosterMode==='check')showRoster=false;
  feedback.textContent='';if(hasse&&level(a)>=level(b)){say(feedback,{ok:false,message:'בחרו תחילה את האיבר התחתון ואחר כך איבר גבוה ממנו. בדיאגרמת הסה אין לולאות.'});return;}
  const k=pairKey([a,b]);if(pairs.some(p=>pairKey(p)===k))pairs=pairs.filter(p=>pairKey(p)!==k);else pairs.push([a,b]);selected=null;draw();onChange(pairs.map(p=>[...p]));
 }
 function draw(){
  current.hidden=rosterMode==='never'||!showRoster;
  board.innerHTML=graphMarkup(left,right,pairs,{id,selected,hasse,levels,bipartite});
  current.replaceChildren((hasse?'E':box.dataset.relationName||'R')+' = ');
  if(!pairs.length)current.append('∅');
  else{
   current.append('{');
   pairs.forEach(([a,b],i)=>{if(i)current.append(', ');current.append('(',el('bdi',{dir:'auto',text:a}),', ',el('bdi',{dir:'auto',text:b}),')');});
   current.append('}');
  }
  instruction.textContent=view==='table'?'לחצו על תא כדי להחליף בין 0 ל־1. סמנו 1 בדיוק לזוגות ששייכים ליחס.':selected===null?(hasse?'בחרו איבר תחתון ואחריו איבר גבוה ממנו כדי להוסיף או להסיר קטע.':'בחרו תחילה את הרכיב הראשון ואחריו את הרכיב השני. בחירה נוספת באותו זוג מסירה אותו.'):readable('נבחר הרכיב הראשון. בחרו כעת את הרכיב השני.');
  if(hasse)return;
  const corner=bipartite?el('span',{class:'relation-corner',role:'img','aria-label':'שורות: A; עמודות: B'},[el('span',{class:'relation-corner-row','aria-hidden':'true',text:'A'}),el('span',{class:'relation-corner-column','aria-hidden':'true',text:'B'})]):el('span',{class:'relation-corner-single',role:'img','aria-label':'שורות ועמודות: A'},[el('span',{'aria-hidden':'true',text:'A'})]);
  const axes=el('th',{},[corner]);
  const table=el('table',{dir:'ltr'}),head=el('tr',{},[axes,...right.map(b=>el('th',{text:b,scope:'col'}))]);table.append(el('thead',{},[head]));const body=el('tbody');
  left.forEach(a=>{const row=el('tr',{},[el('th',{text:a,scope:'row'})]);right.forEach(b=>{const on=pairs.some(([x,y])=>a===x&&b===y),bt=button(on?'1':'0',()=>{toggle(a,b);matrix.querySelector(`[data-cell="${left.indexOf(a)}-${right.indexOf(b)}"]`)?.focus();});bt.dataset.cell=left.indexOf(a)+'-'+right.indexOf(b);bt.setAttribute('aria-label',`(${a},${b})`);bt.setAttribute('aria-pressed',String(on));row.append(el('td',{},[bt]));});body.append(row);});table.append(body);matrix.replaceChildren(table);
 }
 function choose(k){
  if(selected===null){if(bipartite&&k[0]!=='l'){say(feedback,{ok:false,message:'בחרו תחילה איבר של A, שממנו החץ יוצא.'});return;}selected=k;draw();}
  else{if(bipartite&&k[0]!=='r'){selected=k;draw();}else{const a=left[Number(selected.slice(1))],b=right[Number(k.slice(1))];toggle(a,b);}}
  board.querySelector(`[data-node="${k}"]`)?.focus();
 }
 board.addEventListener('click',e=>{const n=e.target.closest('[data-node]');if(n)choose(n.dataset.node);});board.addEventListener('keydown',e=>{const n=e.target.closest('[data-node]');if(n&&['Enter',' '].includes(e.key)){e.preventDefault();choose(n.dataset.node);}});
 const controls=el('div',{class:'bk-bar'});
 if(!explorer)controls.append(button('בדיקה',()=>{showRoster=true;draw();say(feedback,checkRelationConstruction(left,pairs,{properties:(box.dataset.property||'').split(',').filter(Boolean),required,forbidden,target,right}));}));
 let solution;
 function reset(){pairs=readPairs(box.dataset.initial||'{}');selected=null;showRoster=rosterMode==='always';if(solution)solution.open=false;feedback.textContent='';draw();onChange(pairs.map(p=>[...p]));}
 controls.append(button('איפוס',reset));
 box.append(instruction);if(view!=='table')box.append(board);box.append(current);
 if(!hasse&&view!=='graph')box.append(el('p',{text:'השורות מציינות את הרכיב הראשון; העמודות מציינות את הרכיב השני. אפשר לשנות זוג בלחיצה על התא שלו.'}),matrix);
 box.append(controls,feedback);
 if(target){solution=answerReveal('הפתרון מוצג בתרשים או בטבלה. אפשר לשנות אותו ולבדוק שוב.',()=>{pairs=target.map(p=>[...p]);selected=null;showRoster=true;feedback.textContent='';draw();onChange(pairs.map(p=>[...p]));});box.append(solution);}
 draw();
 return {getPairs:()=>pairs.map(p=>[...p]),reset};
}
