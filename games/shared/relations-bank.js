// Shared by Chapter 3 and all its practice sheets.
import {parseObject,display} from './sets.js';
import {readPairs} from './relation-workshop.js';
import {answerPanel} from './answer-panel.js';
const make=(tag,attrs={},text)=>{
 const n=document.createElement(tag);
 for(const [key,value] of Object.entries(attrs))n.setAttribute(key,String(value));
 if(text!==undefined)n.textContent=text;
 return n;
};
const button=(label,fn,attrs={})=>{
 const b=make('button',{type:'button',class:'bk-btn',...attrs},label);
 b.addEventListener('click',fn);
 return b;
};
function message(target,text,ok=null){
 target.className='bk-msg'+(ok===null?'':ok?' bk-good':' bk-bad');
 target.textContent=text;
}
function choice(box){
 const feedback=make('p',{'aria-live':'polite'});
 const list=make('div',{class:'choice-buttons',role:'group','aria-label':'בחירת תשובה'});
 const options=[...box.querySelectorAll('li')].map((item,i)=>{
  const b=button('',()=>select(String(i+1)),{'data-option':i+1,'aria-pressed':'false'});
  b.append(...(item.querySelector('p')||item).childNodes);
  return b;
 });
 if(!options[Number(box.dataset.correct)-1])throw Error('Missing answer in '+box.closest('.thmbox')?.id);
 function select(value,revealed=false){
  for(const b of options)b.setAttribute('aria-pressed',String(b.dataset.option===value));
  if(!value)return message(feedback,'');
  if(revealed)return message(feedback,'סומנה תשובה לדוגמה. אפשר לבחור שוב.');
  const correct=value===box.dataset.correct;
  const proof=Boolean(box.closest('.proof-key'));
  message(feedback,correct?(proof?'הצעד נכון. השלימו את הנימוק בהוכחה שלכם.':'נכון. אפשר לעיין בנימוק המלא בפתרון.'):
    (proof?'בדקו אילו טענות נובעות מן ההנחות בשלב הזה. נסו שוב.':'התשובה אינה מתאימה לכל הנתונים. נסו שוב או עיינו בפתרון.'),correct);
 }
 list.append(...options);
 const actions=make('div',{class:'bk-bar'});
 actions.append(button('איפוס',()=>select(null),{'data-clear':''}),
  button('הצגת תשובה',()=>select(box.dataset.correct,true),{'data-show':''}));
 box.replaceChildren(list,actions,feedback);
}
function proofPad(box){
 const list=make('div',{class:'proof-rows'}),bar=make('div',{class:'bk-bar'});
 function renumber(){
  [...list.children].forEach((row,i)=>{
   row.querySelector('span').textContent=String(i+1);
   const fields=row.querySelectorAll('textarea');
   fields[0].setAttribute('aria-label','טענה בשורה '+(i+1));
   fields[1].setAttribute('aria-label','נימוק בשורה '+(i+1));
   const remove=row.querySelector('button');
   remove.setAttribute('aria-label','הסרת שורה '+(i+1));
   remove.disabled=list.children.length===1;
  });
 }
 function add(focus){
  const row=make('div',{class:'proof-row'});
  const field=make('textarea',{dir:'auto',placeholder:'טענה או הנחה',rows:2});
  const reason=make('textarea',{dir:'auto',placeholder:'נימוק',rows:2});
  row.append(make('span'),field,reason,button('×',()=>{
   if(list.children.length===1)return;
   const next=row.previousElementSibling||row.nextElementSibling;
   row.remove();renumber();next.querySelector('textarea').focus();
  }));
  list.append(row);renumber();
  if(focus)field.focus();
 }
 add(false);add(false);
 bar.append(button('הוספת שורה',()=>add(true),{'data-step':''}));
 const panel=answerPanel(make('p',{},'כתבו בכל שלב מה הסקתם ועל סמך מה. אפשר לערוך את השורות גם אחרי פתיחת הפתרון.'),list,bar,
  make('p',{class:'quiet'},'הניסוח החופשי מיועד להשוואה עצמית עם ההוכחה המוצעת.'));
 panel.querySelector('summary').textContent='כתיבת הוכחה';
 box.replaceChildren(panel);
}
function sortActivity(box){
 const items=parseObject(box.dataset.items).items.map(display);
 const blocks=parseObject(box.dataset.blocks).items.map(s=>s.items.map(display));
 const panel=make('details',{class:'answer-panel'}),live=make('p',{'aria-live':'polite'});
 const grid=make('div',{class:'sort-grid'}),board=make('div',{class:'sort-board'});
 const status=make('p',{'aria-live':'polite',class:'quiet'});
 const chips=[],buckets=[],places=items.map(()=>-1);
 let selected=-1;
 function mark(){
  chips.forEach((chip,i)=>chip.setAttribute('aria-pressed',String(selected===i)));
  status.textContent=selected<0?'':('נבחר הפריט '+items[selected]+'. בחרו תיבה או החזירו לרשימה.');
 }
 function render(){
  chips.forEach((chip,i)=>buckets[places[i]+1].append(chip));
  selected=-1;mark();message(live,'');
 }
 function move(i,dest){
  if(i<0)return message(live,'בחרו קודם פריט אחד.',false);
  places[i]=dest;render();
  chips[i].focus?.({preventScroll:true});
 }
 function bucket(label,index){
  const area=make('div',{class:'sort-bucket','data-dest':index});
  const slot=make('div',{class:'sort-items'});
  const heading=button(label,()=>move(selected,index),{class:'sort-label'});
  area.append(heading,slot);buckets.push(slot);
  area.addEventListener('click',e=>{if(e.target===area||e.target===slot)move(selected,index);});
  area.addEventListener('dragover',e=>{if(selected>=0){e.preventDefault();area.classList.add('over');}});
  area.addEventListener('dragleave',()=>area.classList.remove('over'));
  area.addEventListener('drop',e=>{e.preventDefault();area.classList.remove('over');if(selected>=0)move(selected,index);});
  return area;
 }
 board.append(bucket('פריטים למיון',-1),grid);
 blocks.forEach((_,i)=>grid.append(bucket('תיבה '+(i+1),i)));
 items.forEach((item,i)=>{
  const chip=button(item,()=>{selected=selected===i?-1:i;mark();},{class:'sort-piece',draggable:'true',dir:'auto'});
  chip.addEventListener('dragstart',e=>{selected=i;mark();e.dataTransfer?.setData('text/plain',item);});
  chip.addEventListener('dragend',()=>{selected=-1;mark();board.querySelectorAll('.over').forEach(b=>b.classList.remove('over'));});
  chips.push(chip);
 });
 function check(){
  if(places.includes(-1))return message(live,'נשארו פריטים מחוץ לתיבות. מיינו את כולם לפני הבדיקה.',false);
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
   const together=blocks.some(b=>b.includes(items[i])&&b.includes(items[j]));
   if(together!==(places[i]===places[j])){
    const names='⁨'+items[i]+'⁩ ו־⁨'+items[j]+'⁩';
    return message(live,names+(together?' שקולים וצריכים להיות באותה תיבה.':' אינם שקולים וצריכים להיות בתיבות שונות.'),false);
   }
  }
  message(live,'נכון. כל מחלקת שקילות נמצאת בתיבה אחת, וסדר התיבות אינו משנה.',true);
 }
 const bar=make('div',{class:'bk-bar'});
 bar.append(button('בדיקה',check),button('איפוס',()=>{places.fill(-1);render();}),button('הצגת תשובה',()=>{
  items.forEach((x,i)=>{places[i]=blocks.findIndex(b=>b.includes(x));});
  render();message(live,'מוצגת חלוקה לדוגמה. אפשר להמשיך לערוך אותה.');
 }));
 panel.append(make('summary',{},'מענה'),board,status,bar,live);box.append(panel);render();
}
function sampleGraph(box){
 const sample=readPairs(box.dataset.sample),names=box.dataset.universe.split(',');
 const reveal=button('הצגת דוגמה',()=>{
  // Each toggle redraws the table. Resolve the next cell against the new DOM.
  for(let i=0;i<names.length;i++)for(let j=0;j<names.length;j++){
   const cell=box.querySelector(`[data-cell="${i}-${j}"]`);
   const needed=sample.some(([a,b])=>a===names[i]&&b===names[j]);
   if((cell.getAttribute('aria-pressed')==='true')!==needed)cell.click();
  }
  const feedback=[...box.querySelectorAll('p[aria-live]')].at(-1);
  if(feedback)message(feedback,'מוצגת דוגמה. אפשר לערוך את היחס ולבדוק שוב.');
 },{'data-sample-reveal':''});
 box.querySelector('.bk-bar')?.append(reveal);
}

export function initRelationsBank(root=document){
 for(const [selector,init] of [['.bank-choices',choice],['.bank-sort',sortActivity],['.proof-pad',proofPad],['.relation-builder[data-sample]',sampleGraph]]){
  for(const box of root.querySelectorAll(selector)){
   if(box.dataset.bankReady)continue;
   init(box);box.dataset.bankReady='true';
  }
 }
}
