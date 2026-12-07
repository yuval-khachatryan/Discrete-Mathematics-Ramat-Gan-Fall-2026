import {initSets} from './sets.js';
import {answerPanel} from './answer-panel.js';
import {initRelationBuilder} from './relation-workshop.js';

const el=(tag,attrs={},children=[])=>{
  const n=document.createElement(tag);
  for(const [key,value]of Object.entries(attrs))if(key==='text')n.textContent=value;else n.setAttribute(key,value);
  n.append(...children);return n;
};
const button=(text,fn)=>{const b=el('button',{type:'button',class:'bk-btn',text});b.addEventListener('click',fn);return b;};
const report=(node,result)=>{node.textContent=result.message;node.className='bk-msg '+(result.ok?'bk-good':'bk-bad');};
const clear=node=>{node.textContent='';node.className='bk-msg';};
const notify=(box,name,detail)=>box.dispatchEvent(new CustomEvent(name,{bubbles:true,detail}));

export function initStagedExercise(box){
  if(box.dataset.stagedReady)return;
  const first=box.querySelector('.exercise-first'),second=box.querySelector('.exercise-second');
  if(!first||!second)return;
  box.dataset.stagedReady='true';box.classList.add('staged-exercise');second.hidden=true;
  const status=el('p',{'aria-live':'polite',class:'exercise-stage-status'});second.before(status);
  function invalidate(){
    second.hidden=true;status.textContent='';
    second.querySelectorAll('.sets-exercise').forEach(n=>{delete n.dataset.ready;initSets(n);});
    second.querySelectorAll('.registration-fact').forEach(n=>{delete n.dataset.ready;initRegistrationFact(n);});
  }
  box.addEventListener('sets-answer-edited',e=>{if(first.contains(e.target))invalidate();});
  box.addEventListener('sets-answer-checked',e=>{
    if(!first.contains(e.target))return;
    if(!(e.detail.complete??e.detail.ok))return invalidate();
    second.hidden=false;status.textContent=second.querySelector('.registration-fact')?'שלב 1 הושלם. כעת בדקו כיצד כל נתון נוסף משפיע על מספר היחסים האפשריים.':'שלב 1 הושלם. כעת ענו על שאלות השייכות בשלב 2.';
  });
}

// Indices: Dana/chess, Dana/photo, Noam/chess, Noam/photo, Roni/chess, Roni/photo.
export function checkRegistrationRelations(relations){
  if(relations.length!==2)return {ok:false,message:'בנו שני יחסים.'};
  const sets=relations.map(xs=>new Set(xs));
  for(const [i,s]of sets.entries()){
    const name=i===0?'ביחס הראשון':'ביחס השני';
    if([...s].some(x=>!Number.isInteger(x)||x<0||x>5))return {ok:false,message:'בחרו הרשמות בין הסטודנטים לחוגים הנתונים.'};
    if(!s.has(0)||!s.has(1))return {ok:false,message:`${name} חסרה הרשמה של דנה. לפי הנתון, דנה נרשמה לשני החוגים; הוסיפו את שני הזוגות.`};
    if(s.has(4)||s.has(5))return {ok:false,message:`${name} נכללה הרשמה של רוני, אף שרוני לא נרשם לאף חוג. הסירו אותה.`};
    if(s.size!==3)return {ok:false,message:`${name} יש ${s.size} זוגות במקום שלושה. שתי ההרשמות של דנה כבר קבועות; בחרו בדיוק חוג אחד עבור נועם.`};
  }
  if([...sets[0]].every(x=>sets[1].has(x)))return {ok:false,message:'בניתם פעמיים את אותו יחס. החליפו באחד מהם את החוג של נועם כדי לקבל את האפשרות השנייה.'};
  return {ok:true,message:'נכון. שני היחסים שונים ומקיימים את שלושת הנתונים. האפשרות היחידה שנותרה לבחירה היא החוג של נועם.'};
}

export function initRegistrationInput(box){
  if(box.dataset.ready)return;box.dataset.ready='true';box.replaceChildren();
  const feedback=el('p',{class:'bk-msg','aria-live':'polite'}),form=el('form'),diagrams=el('div',{class:'registration-diagrams'}),editors=[];
  const students=['דנה','נועם','רוני'],courses=['שחמט','צילום'];
  const edited=()=>{clear(feedback);notify(box,'sets-answer-edited');};
  for(let i=0;i<2;i++){
    const name=i===0?'יחס ראשון':'יחס שני';
    const editor=el('div',{class:'relation-explorer','data-left':students.join(','),'data-right':courses.join(','),'data-relation-name':i===0?'R₁':'R₂'});
    diagrams.append(el('fieldset',{},[el('legend',{text:name}),editor]));
    editors.push(initRelationBuilder(editor,{onChange:edited}));
  }
  const check=()=>{
    const relations=editors.map(editor=>editor.getPairs().map(([student,course])=>students.indexOf(student)*courses.length+courses.indexOf(course)));
    const result=checkRegistrationRelations(relations);report(feedback,result);notify(box,'sets-answer-checked',result);
  };
  form.append(diagrams,el('button',{type:'submit',class:'bk-btn',text:'בדיקת שני היחסים'}),button('איפוס שני היחסים',()=>editors.forEach(editor=>editor.reset())),feedback);
  form.addEventListener('submit',e=>{e.preventDefault();check();});
  box.append(el('p',{text:'שלב 1: בנו שני יחסים שונים. להוספת חץ או להסרתו, לחצו על סטודנט ואחריו על חוג. אפשר גם ללחוץ על תא בטבלה: 1 מציין הרשמה, ו־0 מציין שאין הרשמה. כל שינוי מתעדכן בתרשים, בטבלה וברשימת הזוגות.'}),answerPanel(form));
}

function choices(options,label,onChange){
  let value=null;
  const node=el('div',{class:'sets-binary',role:'group','aria-label':label});
  const buttons=options.map((text,i)=>{
    const b=button(text,()=>{value=i;buttons.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===i)));onChange();});
    b.setAttribute('aria-pressed','false');return b;
  });
  node.append(...buttons);
  return {node,get value(){return value;},reset(){value=null;buttons.forEach(b=>b.setAttribute('aria-pressed','false'));}};
}

export const REGISTRATION_FACTS=[
  {id:'two-chess',prompt:'בחוג שחמט נרשמו בדיוק שני סטודנטים.',matches:pairs=>pairs.filter(i=>i%2===0).length===2,
   explanation:'דנה רשומה לשחמט ורוני אינו רשום לאף חוג. כדי שיהיו שני נרשמים לשחמט, גם נועם צריך להיות רשום אליו. לכן נשאר רק היחס שבו נועם רשום לשחמט.'},
  {id:'some-photography',prompt:'בחוג צילום נרשם לפחות סטודנט אחד.',matches:pairs=>pairs.some(i=>i%2===1),
   explanation:'דנה כבר רשומה לצילום לפי הנתונים המקוריים. לכן הנתון הנוסף מתקיים בשני היחסים, ואינו קובע לאיזה חוג נועם רשום.'},
  {id:'noam-both',prompt:'נועם נרשם לשני החוגים.',matches:pairs=>pairs.includes(2)&&pairs.includes(3),
   explanation:'שתי ההרשמות של דנה ושתי ההרשמות של נועם היו נותנות ארבעה זוגות. זה סותר את הנתון שביחס יש בדיוק שלושה זוגות, ולכן אף יחס אינו מתאים.'},
];
const registrationSolutions=[[0,1,2],[0,1,3]];
export function checkRegistrationFacts(answers){
  const items=REGISTRATION_FACTS.map((fact,i)=>{
    const expected=registrationSolutions.filter(fact.matches).length;
    const ok=answers[i]===expected;
    return {ok,message:answers[i]==null?'בחרו כמה יחסים מתאימים לנתון הזה.':(ok?'נכון. ':'בדקו שוב. ')+fact.explanation};
  });
  return {ok:items.every(item=>item.ok),items};
}

export function initRegistrationFact(box){
  if(box.dataset.ready)return;box.dataset.ready='true';box.replaceChildren();
  const form=el('form'),feedback=el('p',{class:'bk-msg','aria-live':'polite'}),picks=[],rows=[],messages=[];
  form.append(el('p',{text:'לכל נתון נוסף, קבעו כמה משני היחסים שבניתם עדיין מתאימים. בדקו כל נתון בנפרד, יחד עם הנתונים המקוריים; אין לצרף את שלושת הנתונים הנוספים זה לזה.'}));
  REGISTRATION_FACTS.forEach(fact=>{
    const row=el('fieldset',{class:'sets-item'},[el('legend',{text:fact.prompt}),el('p',{text:'כמה יחסים מתאימים לאחר הוספת הנתון הזה?'})]);
    const message=el('p',{class:'bk-msg','aria-live':'polite'});
    const pick=choices(['יחס אחד בלבד','שני היחסים','אף יחס'],'מספר היחסים המתאימים: '+fact.prompt,()=>{row.removeAttribute('aria-invalid');clear(message);clear(feedback);});
    picks.push(pick);rows.push(row);messages.push(message);row.append(pick.node,message);form.append(row);
  });
  const check=()=>{
    const result=checkRegistrationFacts(picks.map(p=>p.value===null?null:[1,2,0][p.value]));
    result.items.forEach((item,i)=>{rows[i].setAttribute('aria-invalid',String(!item.ok));report(messages[i],item);});
    report(feedback,{ok:result.ok,message:result.ok?'הנתון הראשון קובע יחס יחיד, השני משאיר שתי אפשרויות, והשלישי סותר את הנתונים המקוריים.':'תקנו את הסעיפים המסומנים. אפשר להיעזר בחצים או בעמודות של שתי הטבלאות שבניתם.'});
  };
  form.addEventListener('submit',e=>{e.preventDefault();check();});
  form.append(el('button',{type:'submit',class:'bk-btn',text:'בדיקת התשובות'}),button('איפוס',()=>{picks.forEach(p=>p.reset());rows.forEach(n=>n.removeAttribute('aria-invalid'));messages.forEach(clear);clear(feedback);}),feedback);
  box.append(form);
}
