import {attachSetAnswerInput} from "./set-answer-input.js";
import {initDisjointCounterexample} from "./disjoint-counterexample.js";
import {stageNavigation} from "./stage-navigation.js";
import {robotSpeech} from './robot-speech.js';
import {initCountingLab} from './set-counting-lab.js';
import {parseObject,key,display,readable} from './sets.js';
import {answerReveal,fillAnswer} from './answer-panel.js';
const el=(t,a={},children=[])=>{const n=document.createElement(t);for(const[k,v]of Object.entries(a)){if(k==='text')n.textContent=v;else n.setAttribute(k,v);}n.append(...children);return n;};
const btn=(text,fn)=>{const b=el('button',{type:'button',class:'bk-btn',text});b.addEventListener('click',fn);return b;};
const message=()=>el('p',{'aria-live':'polite',class:'bk-msg'});
const say=(n,text,ok=false)=>{n.textContent=text;n.className='bk-msg '+(ok?'bk-good':'bk-bad');};
const input=(name,placeholder='{ ... }')=>el('input',{type:'text',class:'bk-input',dir:'ltr','aria-label':name,placeholder,maxlength:'1500'});
const lab=(text,n)=>el('label',{},[el('span',{text}),n]);
const subset=(a,b)=>[...a].every(x=>b.has(x));
const union=(a,b)=>new Set([...a,...b]);
const intersect=(a,b)=>new Set([...a].filter(x=>b.has(x)));
const difference=(a,b)=>new Set([...a].filter(x=>!b.has(x)));
function readSet(s){const n=parseObject(s);if(n.type!=='set')throw Error('כתבו קבוצה בתוך סוגריים מסולסלים, או ∅.');return new Set(n.items.map(key));}
export function checkCounterexample(kind,values,witness){
  try{
    const A=readSet(values.A),B=readSet(values.B),C=readSet(values.C||'{}'),w=key(parseObject(witness));let left,right;
    if(kind==='relation-missing-pair'){
      const R=parseObject(values.R),pair=parseObject(witness);
      if(R.type!=='set'||!R.items.length)return {ok:false,message:'כתבו יחס R שאינו ריק, כקבוצה של זוגות סדורים.'};
      const inProduct=p=>p.type==='pair'&&A.has(key(p.items[0]))&&B.has(key(p.items[1]));
      if(!R.items.every(inProduct))return {ok:false,message:'כל איבר של R צריך להיות זוג שהרכיב הראשון שלו ב־A והרכיב השני שלו ב־B.'};
      if(!inProduct(pair))return {ok:false,message:'הזוג שנבחר צריך להשתייך למכפלה: הרכיב הראשון ב־A והרכיב השני ב־B.'};
      if(R.items.some(p=>key(p)===w))return {ok:false,message:'הזוג שנבחר כבר נמצא ב־R. כדי להפריך את הטענה צריך זוג מן המכפלה שאינו ב־R.'};
      return {ok:true,message:'נכון. R הוא יחס לא ריק בין A ל־B, והזוג שכתבתם שייך למכפלה אך אינו שייך ל־R.'};
    }
    if(kind==='union-equal'){left=union(A,B);right=intersect(A,B);}
    else if(kind==='inclusion-error'){
      if(!subset(A,C)||!subset(B,C))return {ok:false,message:'הדוגמה אינה מקיימת את הנתונים: גם A וגם B צריכות להיות מוכלות ב־C.'};
      left=A;right=B;if(!A.has(w)||B.has(w))return {ok:false,message:'כדי להפריך A ⊆ B צריך איבר של A שאינו ב־B.'};
    }else if(kind==='two-witnesses'){
      if(!A.size||!B.size)return {ok:false,message:'שתי הקבוצות צריכות להיות לא ריקות כדי לקיים את הנתונים.'};
      if(intersect(A,B).size)return {ok:false,message:'החיתוך עדיין אינו ריק. בנו שתי קבוצות לא ריקות שאין להן איבר משותף.'};
      return {ok:true,message:'נכון. לכל קבוצה קיים איבר, אבל אין איבר משותף. שני עדים אינם חייבים להיות אותו עצם.'};
    }else if(kind==='strict-union-diff'){
      left=difference(union(A,B),C);right=union(A,difference(B,C));
      if(!right.has(w)||left.has(w))return {ok:false,message:readable('האיבר שבחרתם צריך להשתייך לקבוצה A ∪ (B ∖ C), ולא להשתייך לקבוצה (A ∪ B) ∖ C. בדקו את הקבוצות ואת האיבר שכתבתם.')};
      return {ok:true,message:readable('נכון. האיבר שכתבתם שייך לקבוצה A ∪ (B ∖ C), אך אינו שייך לקבוצה (A ∪ B) ∖ C. לכן שתי הקבוצות אינן שוות.')};
    }
    else if(kind==='difference-brackets'){left=difference(A,difference(B,C));right=difference(difference(A,B),C);}
    else throw Error('תרגיל לא מוכר.');
    if(left.has(w)===right.has(w))return {ok:false,message:'האיבר שנבחר אינו מבדיל בין שני הצדדים. בחרו איבר שנמצא בצד אחד בלבד.'};
    return {ok:true,message:`נכון. האיבר שכתבתם נמצא ${left.has(w)?'בצד שמאל בלבד':'בצד ימין בלבד'}, ולכן הוא מפריך את השוויון או ההכלה המבוקשים.`};
  }catch(e){return {ok:false,message:e.message};}
}
export function evaluateSet(n,env){
  if(n.type==='name'){if(!Object.hasOwn(env,n.name))throw Error('בתרגיל הזה משתמשים בקבוצות A ו־B.');return env[n.name];}
  if(n.type==='empty')return new Set();
  if(n.type==='complement')return difference(env.U,evaluateSet(n.args[0],env));
  const [a,b]=(n.args||[]).map(x=>evaluateSet(x,env));
  if(n.type==='union')return union(a,b);if(n.type==='intersection')return intersect(a,b);if(n.type==='difference')return difference(a,b);if(n.type==='symmetric')return union(difference(a,b),difference(b,a));
  throw Error('כתבו ביטוי של איחוד, חיתוך או הפרש בין A ל־B.');
}
export function initSetLab(box){
 if(box.dataset.ready)return;box.dataset.ready='true';box.classList.add('set-lab');box.replaceChildren();
 const kind=box.dataset.setLab;
 if(kind.startsWith('count-contributions-'))return initCountingLab(box,kind.endsWith('three')?3:2);
 if(kind==='disjoint-inclusion')return initDisjointCounterexample(box);
 if(kind==='quantifier-grid')return grid(box);
 if(kind==='mailing')return mailing(box);
 return counter(box,kind);
}
function grid(box){
 const people=['נועה','דן','מאיה'],songs=['שיר א','שיר ב','שיר ג'];let matrix=people.map(()=>songs.map(()=>false)),stage=0;
 const boards=[matrix,null];
 const nav=stageNavigation(['לכל אדם שיר, בלי שיר משותף','שיר אחד שכולם אוהבים'],go);
 function go(i){boards[stage]=matrix;stage=i;matrix=boards[i]||matrix.map(row=>[...row]);boards[i]=matrix;buttons.forEach((b,k)=>{const value=matrix[Math.floor(k/3)][k%3];b.textContent=value?'♥':'לא';b.setAttribute('aria-pressed',String(value));});feedback.textContent='';next.hidden=true;update();}
 const task=el('p'),table=el('table',{class:'set-lab-grid'}),feedback=message(),next=btn('אתגר נוסף',()=>go(1));next.hidden=true;
 const buttons=[];
 table.append(el('thead',{},[el('tr',{},[el('th',{text:'מי אוהב איזה שיר?'}),...songs.map(text=>el('th',{text}))])]));
 const body=el('tbody');people.forEach((name,i)=>{const row=el('tr',{},[el('th',{text:name,scope:'row'})]);songs.forEach((song,j)=>{const b=btn('לא',()=>{matrix[i][j]=!matrix[i][j];b.textContent=matrix[i][j]?'♥':'לא';b.setAttribute('aria-pressed',String(matrix[i][j]));feedback.textContent='';});b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',`${name} אוהב/ת את ${song}`);buttons.push(b);row.append(el('td',{},[b]));});body.append(row);});table.append(body);
 function update(){nav.update(stage);task.textContent=stage===0?'בנו מצב שבו לכל אדם קיים שיר אהוב, אבל אין שיר שכולם אוהבים. לחצו על התאים כדי לקבוע מי אוהב מה.':'כעת שנו את הלוח כך שלכל אדם יהיה שיר אהוב, וגם יהיה שיר אחד שכולם אוהבים.';}
 box.append(nav.root,robotSpeech('אם לכל אחד קיים שיר אהוב, בטח קיים שיר שכולם אוהבים!'),task,el('p',{text:'תחום המשתנה x הוא שלושת האנשים, ותחום המשתנה y הוא שלושת השירים. L(x,y) אומר ש־x אוהב את y.'}),el('p',{dir:'ltr',class:'set-proof-formula',text:'∀x (∃y (L(x,y)))     /     ∃y (∀x (L(x,y)))'}),table,
 btn('בדיקת הלוח',()=>{const bad=matrix.findIndex(row=>!row.some(Boolean)),common=songs.findIndex((_,j)=>matrix.every(row=>row[j]));
   if(bad>=0){say(feedback,`ל־${people[bad]} עדיין אין שיר אהוב. הטענה ״לכל אדם קיים שיר״ אינה מתקיימת.`);return;}
   if(stage===0&&common>=0){say(feedback,`${songs[common]} אהוב על כולם. צריך לבנות מצב שבו אין שיר משותף לכולם.`);return;}
   if(stage===1&&common<0){say(feedback,'לכל אדם קיים שיר, אבל עדיין אין שיר שאהוב על כולם. חפשו עמודה שמתאימה לכולם.');return;}
   say(feedback,stage===0?'הצלחתם להפריך את טענת הרובוט. הבחירה בשיר יכולה להיות תלויה באדם.':'נכון. שתי הטענות יכולות להיות נכונות יחד, אף שאינן אומרות אותו דבר.',true);next.hidden=stage!==0;
 }),next,btn('איפוס',()=>{matrix=people.map(()=>songs.map(()=>false));buttons.forEach(b=>{b.textContent='לא';b.setAttribute('aria-pressed','false');});next.hidden=true;feedback.textContent='';update();}),feedback);update();
}
function mailing(box){
 const names=['נועה','דן','מאיה','אורי','רוני','גל'],A=new Set([0,1,2]),B=new Set([1,2,3]);
 const tasks=[{text:'שלחו הודעה רק למי שנרשם גם לציור וגם למוזיקה.',answer:intersect(A,B)},{text:'שלחו הודעה לכל מי שנרשם לפחות לאחת משתי הסדנאות.',answer:union(A,B)},{text:'שלחו הודעה למי שנרשם לציור ולא למוזיקה.',answer:difference(A,B)}];let stage=0;
 const states=tasks.map(()=>({chosen:new Set(),text:'',solved:false}));
 const nav=stageNavigation(tasks.map(t=>t.text),go);
 const title=el('p'),feedback=message(),next=btn('למשימה הבאה',()=>go(stage+1));
 const lists=el('div',{class:'set-mail-lists'});
 for(const [name,description,indices]of [['A','נרשמו לציור',A],['B','נרשמו למוזיקה',B]]){
  lists.append(el('section',{class:'set-mail-list','aria-label':`קבוצה ${name}`},[
   el('h4',{text:`${name} — ${description}`}),el('ul',{},[...indices].map(i=>el('li',{text:names[i]}))),
  ]));
 }
 const choices=el('div',{class:'set-mail-choices',role:'group','aria-label':'בחירת הנמענים'});
 const buttons=names.map((name,i)=>{
  const button=btn(name,()=>{const state=states[stage];state.chosen.has(i)?state.chosen.delete(i):state.chosen.add(i);state.text='';state.solved=false;update();});
  button.setAttribute('aria-pressed','false');choices.append(button);return button;
 });
 function go(i){stage=i;update();}
 function update(){
  const state=states[stage];nav.update(stage,states.map(s=>s.solved));title.textContent=tasks[stage].text;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(state.chosen.has(i))));
  feedback.textContent=state.text;feedback.className='bk-msg '+(state.text?(state.solved?'bk-good':'bk-bad'):'');next.hidden=!state.solved||stage===tasks.length-1;
 }
 box.append(nav.root,lists,robotSpeech(title),el('p',{text:'בחרו את שמות הנמענים. לחיצה נוספת מבטלת בחירה. חלק מהשמות אינם מופיעים באף רשימה.'}),choices,btn('בדיקת הרשימה',()=>{
  const state=states[stage],correct=tasks[stage].answer,extra=[...state.chosen].find(x=>!correct.has(x)),missing=[...correct].find(x=>!state.chosen.has(x));
  state.solved=extra===undefined&&missing===undefined;
  state.text=extra!==undefined?`${names[extra]} אינו/ה עומד/ת בתנאי המבוקש. בדקו באילו רשימות השם מופיע.`:missing!==undefined?'עדיין חסרים נמענים. בדקו שוב את שתי הרשימות.':'נכון — בחרתם בדיוק את הנמענים המתאימים.';
  update();
 }),btn('איפוס הבחירה',()=>{states[stage]={chosen:new Set(),text:'',solved:false};update();}),next,feedback);update();
}

function counter(box,kind){
 const descriptions={
 'relation-missing-pair':'כתבו קבוצות A ו־B, יחס לא ריק R ביניהן, וזוג ששייך למכפלה אך אינו שייך ל־R.',
 'union-equal':'בנו קבוצות A ו־B שמפריכות את טענת הרובוט. כתבו גם איבר שמבדיל בין שני הצדדים.',
 'inclusion-error':'נתון A ⊆ C וגם B ⊆ C. הטענה היא ש־A ⊆ B. בנו דוגמה שמקיימת את שני הנתונים, וכתבו איבר של A שאינו ב־B.',
 'two-witnesses':'מישהו טוען: ״אם A ו־B אינן ריקות, אז קיים איבר משותף לשתיהן״. כתבו שתי קבוצות לא ריקות שמפריכות את הטענה.',
 'strict-union-diff':readable('בחרו שלוש קבוצות A, B, C שעבורן הקבוצות (A ∪ B) ∖ C ו־A ∪ (B ∖ C) אינן שוות. כתבו איבר ששייך לקבוצה A ∪ (B ∖ C), אך אינו שייך לקבוצה (A ∪ B) ∖ C.'),
 'difference-brackets':'בנו דוגמה שמראה כי A ∖ (B ∖ C) אינה בהכרח שווה ל־(A ∖ B) ∖ C. כתבו גם איבר שמבדיל בין הצדדים.',
 };
 if(kind==='union-equal')box.append(robotSpeech('לכל שתי קבוצות, האיחוד והחיתוך שווים!', 'A ∪ B = A ∩ B'));
 const feedback=message(),fields={},form=el('form');form.append(el('p',{text:descriptions[kind]}));
 for(const name of ['A','B',...(kind==='relation-missing-pair'?['R']:[]),...(['inclusion-error','strict-union-diff','difference-brackets'].includes(kind)?['C']:[])]){fields[name]=input('קבוצה '+name);form.append(lab(name,fields[name]));}
 const relation=kind==='relation-missing-pair';
 const witnessLabel=kind==='strict-union-diff'?readable('איבר ששייך לקבוצה A ∪ (B ∖ C), אך אינו שייך לקבוצה (A ∪ B) ∖ C'):null;
 const witness=input(witnessLabel||(relation?'זוג במכפלה שאינו ביחס':'איבר שמפריך את הטענה'),relation?'למשל (1,3)':'למשל 4');if(kind!=='two-witnesses')form.append(lab(witnessLabel||(relation?'זוג ששייך למכפלה אך אינו שייך ליחס':'איבר שמראה את הכישלון'),witness));
 const check=()=>{const result=checkCounterexample(kind,Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])),kind==='two-witnesses'?'0':witness.value);say(feedback,result.message,result.ok);};
 form.addEventListener('submit',e=>{e.preventDefault();check();});form.append(btn('בדיקת הדוגמה',check),feedback);box.append(form);Object.values(fields).forEach(attachSetAnswerInput);if(kind!=='two-witnesses')attachSetAnswerInput(witness);
 if(relation){
   form.append(btn('איפוס',()=>{form.reset();feedback.textContent='';}),answerReveal(readable('למשל: A = {1}, B = {2,3}, R = {(1,2)}. הזוג (1,3) שייך למכפלה ואינו ב־R.'),()=>{fillAnswer(fields.A,'{1}');fillAnswer(fields.B,'{2,3}');fillAnswer(fields.R,'{(1,2)}');fillAnswer(witness,'(1,3)');}));
   [...Object.values(fields),witness].forEach(field=>field.addEventListener('input',()=>{feedback.textContent='';}));
 }
}
