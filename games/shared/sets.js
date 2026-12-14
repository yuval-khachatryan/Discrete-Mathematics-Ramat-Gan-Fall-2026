import {attachSetAnswerInput} from "./set-answer-input.js";
import {answerPanel,answerReveal as makeAnswerReveal,fillAnswer} from './answer-panel.js';
import {robotSpeech} from './robot-speech.js';
import { SET_TASKS } from './sets-data.js';

// Finite sets and ordered pairs are different objects. No JavaScript evaluation.
export function parseObject(source) {
  const s=source.replace(/[\u2066-\u2069]/g,'').replaceAll('−','-').trim();
  if(s.length>1500)throw Error('התשובה ארוכה מדי לתרגיל הזה.');
  let i=0,count=0;
  const ws=()=>{while(/\s/.test(s[i]||'')&&i<s.length)i++;};
  function read(depth=0){
    ws();if(depth>8||++count>150)throw Error('כתבו קבוצה קטנה כפי שנדרש בתרגיל.');
    if(s[i]==='∅'){i++;return {type:'set',items:[]};}
    const open=s[i];
    if(open==='{'||open==='('){
      i++;const close=open==='{'?'}':')',items=[];ws();
      if(s[i]!==close){for(;;){items.push(read(depth+1));ws();if(s[i]===close)break;if(s[i++]!==',')throw Error('הפרידו בין איברים בפסיק וסגרו את הסוגריים.');}}
      i++;if(open==='('&&items.length!==2)throw Error('בזוג סדור כותבים בדיוק שני רכיבים, בסוגריים עגולים.');
      return {type:open==='{'?'set':'pair',items};
    }
    const match=s.slice(i).match(/^(?:-?\d+(?:\.\d+)?|[A-Za-zא-ת]+)/);
    if(!match)throw Error('כתבו איברים בתוך { }, זוגות בתוך ( ), או ∅ לקבוצה הריקה.');
    i+=match[0].length;const raw=match[0];return {type:'atom',value:/^-?\d/.test(raw)?String(Number(raw)):raw};
  }
  const result=read();ws();if(i!==s.length)throw Error('נשאר סימן שלא הצלחתי לקרוא. בדקו פסיקים וסוגריים.');return result;
}
export function key(n){
  if(n.type==='atom')return 'a:'+n.value;
  const xs=n.items.map(key);return n.type==='pair'?'p:'+JSON.stringify(xs):'s:'+JSON.stringify([...new Set(xs)].sort());
}
export function display(n){
  if(n.type==='atom')return n.value;
  const items=n.type==='set'?[...new Map(n.items.map(x=>[key(x),x])).values()]:n.items;
  if(n.type==='set'&&!items.length)return '∅';
  return (n.type==='set'?'{':'(')+items.map(display).join(', ')+(n.type==='set'?'}':')');
}
export function checkSetAnswer(input,expected){
  if(!input.trim())return {ok:false,message:'כתבו את הקבוצה לפני הבדיקה. לקבוצה ריקה אפשר לכתוב ∅ או {}.'};
  let a;try{a=parseObject(input);}catch(e){return {ok:false,message:e.message};}
  if(a.type!=='set')return {ok:false,message:'התשובה היא קבוצה. הקיפו את איבריה בסוגריים מסולסלים { }. מספר או זוג לבדם אינם אותה קבוצה.'};
  const b=parseObject(expected),ak=new Set(a.items.map(key)),bk=new Set(b.items.map(key));
  const extra=a.items.find(x=>!bk.has(key(x))),missing=b.items.find(x=>!ak.has(key(x)));
  if(extra)return {ok:false,message:`האיבר ⁦${display(extra)}⁩ אינו שייך לקבוצת התשובה. בדקו את התנאי עבורו.`};
  if(missing)return {ok:false,message:'האיברים שכתבתם מתאימים, אבל חסר לפחות איבר אחד. בדקו שוב את כל האפשרויות.'};
  return {ok:true,message:'נכון! אלה בדיוק איברי הקבוצה. הסדר שבו כתבתם אותם אינו משנה.'};
}
export function checkCardinalityAnswer(number,roster,expected){
  const size=new Set(parseObject(expected).items.map(key)).size;
  const text=number.trim(),valid=/^\d+$/.test(text),ok=valid&&Number(text)===size;
  const count={ok,message:!text?'כתבו את מספר האיברים.':!valid?'כתבו מספר שלם שאינו שלילי.':ok?'נכון! זהו מספר האיברים השונים בקבוצה.':'המספר אינו מתאים. ספרו כל איבר שונה פעם אחת; קבוצה פנימית היא איבר אחד.'};
  const elements=checkSetAnswer(roster,expected);
  return {ok:count.ok&&elements.ok,count,elements};
}
export function checkDifferenceCounterexample(choice,first,second){
  if(choice==='')return {ok:false,message:'בחרו אם הטענה נכונה.'};
  if(choice!=='false')return {ok:false,message:'הטענה אינה נכונה לכל שתי קבוצות. בחרו ״לא״ ובנו דוגמה שבה שינוי הסדר משנה את ההפרש.'};
  if(!first.trim()||!second.trim())return {ok:false,message:'כתבו את שתי הקבוצות. אפשר להשתמש גם בקבוצה הריקה.'};
  try{
    const a=parseObject(first),b=parseObject(second);
    if(a.type!=='set'||b.type!=='set')return {ok:false,message:'כתבו קבוצות בתוך סוגריים מסולסלים, או ∅.'};
    const A=new Set(a.items.map(key)),B=new Set(b.items.map(key));
    const left=new Set([...A].filter(x=>!B.has(x))),right=new Set([...B].filter(x=>!A.has(x)));
    if(left.size===right.size&&[...left].every(x=>right.has(x)))return {ok:false,message:'בדוגמה הזאת שני ההפרשים שווים. בחרו קבוצות שעבורן A ∖ B ו־B ∖ A שונות.'};
    return {ok:true,message:'נכון. בדוגמה שכתבתם A ∖ B ו־B ∖ A שונות, ולכן היא מפריכה את הטענה.'};
  }catch(e){return {ok:false,message:e.message};}
}
export function vennRegionRosters({universe,A,B}){
  const regions=[[],[],[],[]];
  for(const n of universe){const a=A.includes(n),b=B.includes(n);regions[a?(b?1:0):(b?2:3)].push(n);}
  return regions.map(values=>'{'+values.join(',')+'}');
}
export function checkVennRosters(values,data){
  const answers=vennRegionRosters(data);
  if(values.length!==4)return {ok:false,parts:[],message:'מלאו את ארבעת האזורים.'};
  const parts=values.map((value,i)=>checkSetAnswer(value,answers[i]));
  return {ok:parts.every(p=>p.ok),parts,message:parts.every(p=>p.ok)?'נכון. כל מספר נמצא באזור המתאים לשייכותו ל־A ול־B.':'בדקו את האזורים המסומנים. כל מספר צריך להופיע באזור המתאים לו.'};
}
export function subsets(atoms){
  return Array.from({length:2**atoms.length},(_,mask)=>({type:'set',items:atoms.filter((_,j)=>mask&(1<<j)).map(parseObject)}));
}
export function readable(text){
  if(text.includes('\u2066'))return text;
  // Isolate whole expressions, including arithmetic and their delimiters.
  // Sentence punctuation belongs to the surrounding RTL prose, not the formula.
  return text.replace(/[A-Za-z0-9∅{}()[\]|+\-−√∈∉⊆⊇∩∪ᶜ△×¬∀∃∄⇒⇔∖≥≤∧∨→↔≡⊕][A-Za-z0-9_₀-₉²³ⁿ∅{}()[\]|,. :+*/^%·÷√\-−=≠<>∈∉⊆⊇∩∪ᶜ△×¬∀∃∄⇒⇔∖≥≤∧∨→↔≡⊕]*/g,chunk=>{
    const core=chunk.replace(/[\s.,:]+$/,'');
    return '\u2066'+core+'\u2069'+chunk.slice(core.length);
  });
}
const el=(tag,attrs={},kids=[])=>{const n=document.createElement(tag);for(const [k,v]of Object.entries(attrs)){if(k==='text')n.textContent=readable(v);else if(k==='class')n.className=v;else n.setAttribute(k,v);}for(const k of kids)n.append(k);return n;};
const button=(text,fn)=>{const n=el('button',{type:'button',class:'bk-btn',text});n.addEventListener('click',fn);return n;};
const math=t=>el('span',{class:'sets-math',dir:/[א-ת]/.test(t)?'rtl':'ltr',text:t});
const msg=()=>el('p',{class:'bk-msg','aria-live':'polite'});
function say(n,text,ok){n.textContent=readable(text);n.className='bk-msg '+(ok===true?'bk-good':ok===false?'bk-bad':'');}
// Authored set prompts use the same MathJax inline math as the lecture prose.
export function setMathTeX(source){
  const symbols={'∅':'\\varnothing','∈':'\\in','∉':'\\notin','⊆':'\\subseteq','⊇':'\\supseteq','∩':'\\cap','∪':'\\cup','∖':'\\setminus','△':'\\triangle','×':'\\times','≤':'\\le','≥':'\\ge','≠':'\\ne','⇒':'\\Rightarrow','⇔':'\\Leftrightarrow','∀':'\\forall','∃':'\\exists','∧':'\\land','∨':'\\lor','¬':'\\neg','→':'\\to','↔':'\\leftrightarrow','≡':'\\equiv','⊕':'\\oplus','−':'-','ᶜ':'^{c}','²':'^{2}','³':'^{3}','⁴':'^{4}','⁰':'^{0}','ⁿ':'^{n}','₀':'_{0}','₁':'_{1}','₂':'_{2}','₃':'_{3}','₄':'_{4}','√':'\\sqrt','ℕ':'\\mathbb N','ℤ':'\\mathbb Z','ℝ':'\\mathbb R','·':'\\cdot','÷':'\\div'};
  return [...source].map(c=>symbols[c]?symbols[c]+' ':c==='{'?'\\{':c==='}'?'\\}':c).join('').replace(/\bP\(/g,'\\mathcal{P}(');
}
function appendSetText(parent,text){
  for(const part of readable(text).split(/(\u2066[^\u2069]*\u2069)/)){
    if(!part)continue;
    if(part.startsWith('\u2066')){const n=el('span',{class:'math inline',dir:'ltr'});n.textContent='\\('+setMathTeX(part.slice(1,-1))+'\\)';parent.append(n);}
    else parent.append(document.createTextNode(part));
  }
  return parent;
}
function typesetSetText(node){
  const mj=globalThis.window?.MathJax;if(!mj?.typesetPromise)return;
  (mj.startup?.promise||Promise.resolve()).then(()=>mj.typesetPromise([node])).catch(()=>{});
}
function mixedText(text){return appendSetText(el('p',{class:'sets-prompt'}),text);}
function answerReveal(text,onReveal){
  const panel=makeAnswerReveal('',onReveal);appendSetText(panel.lastElementChild,text);
  panel.addEventListener('toggle',()=>{if(panel.open)typesetSetText(panel);});return panel;
}
function partPrompt(text,index,numbered=true){
  const p=el('p',{class:'sets-prompt'});
  if(numbered&&!/^[א-ת]\.\s/.test(text)){p.append(el('strong',{text:String.fromCharCode(1488+index)+'.'}),' ');}
  return appendSetText(p,text);
}
const rotate=(xs,n)=>xs.slice(n%xs.length).concat(xs.slice(0,n%xs.length));
function selectOptions(options,seed=0){const s=el('select',{'aria-label':'בחרו תשובה',dir:options.every(t=>!/[א-ת]/.test(t))?'ltr':'rtl'},[el('option',{value:'',text:'בחרו…'})]);for(const {text,i}of rotate(options.map((text,i)=>({text,i})),seed))s.append(el('option',{value:String(i),text}));return s;}

export function initSets(box){
  if(box.dataset.ready)return;const data=SET_TASKS[box.dataset.sets];if(!data)return;
  box.dataset.ready='true';box.classList.add('sets-ready');box.replaceChildren();
  if(data.introduction)box.append(mixedText(data.introduction));
  if(data.robot)box.append(robotSpeech(data.robot.text,data.robot.formula));
  const renderers={choice:choices,'number-fields':numberFields,cardinality,write:writes,select:selection,venn,'venn-roster':vennRoster,power,'power-layers':powerLayers,'counterexample-claim':counterexampleClaim};
  renderers[data.type]?.(box,data);
  typesetSetText(box);
}
function vennRoster(box,data){
  const form=el('form'),board=el('div',{class:'sets-venn'}),fields=el('div',{class:'sets-venn-roster-fields'}),feedback=msg();
  board.innerHTML='<svg viewBox="0 0 380 240" role="img" aria-label="ארבעה אזורים: 1 רק ב־A, 2 בחיתוך, 3 רק ב־B, 4 מחוץ לשתיהן"><rect x="4" y="4" width="372" height="232" rx="9" fill="none" stroke="#64748b" stroke-width="2"/><circle cx="140" cy="120" r="76" fill="none" stroke="#64748b" stroke-width="2"/><circle cx="240" cy="120" r="76" fill="none" stroke="#64748b" stroke-width="2"/><g class="sets-venn-label"><text x="24" y="28">U</text><text x="95" y="64">A</text><text x="277" y="64">B</text><text x="100" y="125">1</text><text x="185" y="125">2</text><text x="275" y="125">3</text><text x="340" y="210">4</text></g></svg>';
  const inputs=REGIONS.map((name,i)=>{
    const input=el('input',{type:'text',class:'bk-input',dir:'ltr',maxlength:'1500','aria-label':`אזור ${i+1}: ${name}`,placeholder:'{ ... }'});
    fields.append(el('label',{},[appendSetText(el('span'),`אזור ${i+1} — ${name}: `),input]));
    input.addEventListener('input',()=>{input.removeAttribute('aria-invalid');say(feedback,'');});return input;
  });
  const answers=vennRegionRosters(data),solution=answerReveal(readable(answers.map((a,i)=>`אזור ${i+1}: ${a}`).join('; ')),()=>inputs.forEach((input,i)=>fillAnswer(input,answers[i])));
  const check=()=>{const result=checkVennRosters(inputs.map(input=>input.value),data);inputs.forEach((input,i)=>input.setAttribute('aria-invalid',String(!result.parts[i].ok)));say(feedback,result.message,result.ok);};
  form.addEventListener('submit',e=>{e.preventDefault();check();});
  form.append(board,mixedText('כתבו בכל שדה את קבוצת המספרים שבאזור המסומן בדיאגרמה.'),fields,button('בדיקה',check),button('איפוס',()=>{inputs.forEach(input=>fillAnswer(input,''));solution.open=false;}),feedback,solution);
  box.append(form);inputs.forEach(attachSetAnswerInput);
}
function counterexampleClaim(box,data){
  let choice='';
  const form=el('form'),options=el('div',{class:'sets-binary',role:'group','aria-label':'האם הטענה נכונה?'}),feedback=msg();
  const fields=el('div',{class:'sets-counterexample-fields',hidden:''});
  const inputs=['A','B'].map(name=>{
    const field=el('input',{type:'text',class:'bk-input',dir:'ltr',maxlength:'1500','aria-label':'קבוצה '+name,placeholder:'{ ... }'});
    fields.append(el('label',{},[math(name+' ='),field]));field.addEventListener('input',()=>say(feedback,''));return field;
  });
  const choose=value=>{choice=value;fields.hidden=value!=='false';[...options.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===value)));say(feedback,'');};
  for(const [value,text]of [['true','כן'],['false','לא']]){const b=button(text,()=>choose(value));b.dataset.value=value;b.setAttribute('aria-pressed','false');options.append(b);}
  const check=()=>{const result=checkDifferenceCounterexample(choice,inputs[0].value,inputs[1].value);say(feedback,result.message,result.ok);};
  const solution=answerReveal(readable('לא. למשל: A = '+data.model.A+', B = '+data.model.B+'. אז A ∖ B = '+data.model.A+' ואילו B ∖ A = '+data.model.B+'.'),()=>{choose('false');fillAnswer(inputs[0],data.model.A);fillAnswer(inputs[1],data.model.B);});
  form.addEventListener('submit',e=>{e.preventDefault();check();});
  form.append(options,fields,button('בדיקה',check),button('איפוס',()=>{choose('');inputs.forEach(field=>fillAnswer(field,''));solution.open=false;}),feedback,solution);
  box.append(mixedText(data.prompt),answerPanel(form));inputs.forEach(attachSetAnswerInput);
}
function numberFields(box,data){
  const form=el('form',{class:'sets-item'}),fields=el('div',{class:'sets-number-fields'}),feedback=msg();
  const inputs=data.fields.map(q=>{
    const input=el('input',{type:'text',inputmode:'numeric',dir:'ltr',class:'bk-input',maxlength:'10',autocomplete:'off','aria-label':q.name});
    const clear=()=>{input.removeAttribute('aria-invalid');say(feedback,'');};
    input.addEventListener('input',clear);
    const hebrew=/[א-ת]/.test(q.name);
    fields.append(el('label',{dir:hebrew?'rtl':'ltr'},[hebrew?el('span',{text:q.name}):math(q.name+' ='),input]));
    return input;
  });
  const solution=answerReveal('',()=>inputs.forEach((input,i)=>fillAnswer(input,data.fields[i].answer))),body=solution.lastElementChild;
  for(const text of [data.explanation,...data.fields.map(q=>q.why),data.verification].filter(Boolean))body.append(mixedText(text));
  const check=()=>{
    const incorrect=[];
    inputs.forEach((input,i)=>{
      const value=input.value.trim(),ok=/^-?\d+$/.test(value)&&Number(value)===data.fields[i].answer;
      input.setAttribute('aria-invalid',String(!ok));
      if(!ok)incorrect.push(data.fields[i].name);
    });
    say(feedback,incorrect.length?'בדקו את הערכים בשדות המסומנים: '+incorrect.join(', ')+'. '+data.hint:data.success,!incorrect.length);
  };
  form.addEventListener('submit',e=>{e.preventDefault();check();});
  form.append(fields,el('button',{type:'submit',class:'bk-btn',text:'בדיקה'}),button('איפוס',()=>{form.reset();inputs.forEach(input=>input.removeAttribute('aria-invalid'));say(feedback,'');solution.open=false;}),feedback,solution);
  box.append(mixedText(data.prompt),answerPanel(form));
}
function choices(box,data,offset=0){
  data.items.forEach((q,i)=>{
    const numeric=q.input==='number',binary=!numeric&&(q.input==='buttons'||q.options.length<=4);
    const s=numeric?el('input',{type:'text',inputmode:'numeric',dir:'ltr',class:'bk-input sets-count-input',maxlength:'10',autocomplete:'off',placeholder:'מספר'}):binary?el('div',{class:'sets-binary',role:'group'}):selectOptions(q.options,i+offset+box.dataset.sets.length),feedback=msg();
    s.setAttribute('aria-label',q.prompt);
    if(binary){
      s.value='';q.options.forEach((text,j)=>{const b=button(text,()=>{s.value=String(j);[...s.children].forEach((n,k)=>n.setAttribute('aria-pressed',String(j===k)));s.dispatchEvent(new Event('change'));});b.setAttribute('aria-pressed','false');if(!/[א-ת]/.test(text))b.dir='ltr';s.append(b);});
    }
    const row=el('div',{class:'sets-item'},[partPrompt(q.prompt,i+offset,data.numbered!==false)]),form=el('form',{},[s]);
    const solution=answerReveal(readable(q.options[q.answer]+'. '+q.why),()=>{fillAnswer(s,numeric?q.options[q.answer]:q.answer,numeric?'input':'change');if(binary)[...s.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===q.answer)));});
    const check=()=>{
      const ok=numeric?(/^\d+$/.test(s.value.trim())&&Number(s.value)===Number(q.options[q.answer])):s.value!==''&&Number(s.value)===q.answer;
      s.setAttribute('aria-invalid',String(!ok));say(feedback,s.value.trim()===''?(q.emptyMessage||(numeric?'כתבו את מספר האיברים.':'בחרו תשובה.')):numeric&&!/^\d+$/.test(s.value.trim())?'כתבו מספר שלם שאינו שלילי.':(ok?'נכון. ':'כדאי לבדוק שוב. ')+q.why,ok);
    };
    s.addEventListener(numeric?'input':'change',()=>{say(feedback,'');s.removeAttribute('aria-invalid');});
    form.append(button('בדיקה',check),button('איפוס',()=>{form.reset();if(binary){s.value='';[...s.children].forEach(n=>n.setAttribute('aria-pressed','false'));}s.removeAttribute('aria-invalid');say(feedback,'');solution.open=false;}),feedback,solution);
    form.addEventListener('submit',e=>{e.preventDefault();check();});row.append(answerPanel(form));box.append(row);
  });
}
function cardinality(box,data){
  data.items.forEach((q,i)=>{
    const count=el('input',{type:'text',inputmode:'numeric',dir:'ltr',class:'bk-input sets-count-input',maxlength:'10',autocomplete:'off','aria-label':`סעיף ${i+1}: מספר האיברים`,placeholder:'מספר'});
    const roster=el('input',{type:'text',dir:'ltr',class:'bk-input sets-roster-input',maxlength:'1500',autocomplete:'off',spellcheck:'false','aria-label':`סעיף ${i+1}: איברי הקבוצה`,placeholder:'{ ... }'});
    const countMsg=msg(),rosterMsg=msg(),summary=msg();
    const form=el('form',{class:'sets-item sets-count-item'},[
      partPrompt(q.given,i),
      el('label',{},[el('span',{text:'כמה איברים שונים יש בקבוצה?'}),count]),countMsg,
      el('label',{},[el('span',{text:'כתבו את איברי הקבוצה בתוך סוגריים מסולסלים.'}),roster]),rosterMsg,
    ]);
    const clear=()=>{[count,roster].forEach(n=>n.removeAttribute('aria-invalid'));[countMsg,rosterMsg,summary].forEach(n=>say(n,''));};
    const check=()=>{
      const result=checkCardinalityAnswer(count.value,roster.value,q.answer);
      for(const [input,feedback,r]of [[count,countMsg,result.count],[roster,rosterMsg,result.elements]]){input.setAttribute('aria-invalid',String(!r.ok));say(feedback,r.message,r.ok);}
      say(summary,result.ok?'נכון — גם מספר האיברים וגם רשימת האיברים מתאימים.':'תקנו את השדות המסומנים ונסו שוב.',result.ok);
    };
    [count,roster].forEach(n=>n.addEventListener('input',clear));form.addEventListener('submit',e=>{e.preventDefault();check();});
    form.append(el('button',{type:'submit',class:'bk-btn',text:'בדיקה'}),button('רמז',()=>say(summary,q.hint)),button('איפוס',()=>{count.value='';roster.value='';clear();}),summary,answerReveal(readable('מספר האיברים: '+new Set(parseObject(q.answer).items.map(key)).size+'. האיברים: '+q.answer),()=>{fillAnswer(count,new Set(parseObject(q.answer).items.map(key)).size);fillAnswer(roster,q.answer);}));
    const controls=[...form.children].slice(1);form.append(answerPanel(...controls));box.append(form);attachSetAnswerInput(roster);
  });
  if(data.comparison?.length)choices(box,{items:data.comparison,success:'התשובה להשוואת הקבוצות נכונה.'},data.items.length);
}
function writes(box,data){
  const checked=data.items.map(()=>false);
  data.items.forEach((q,i)=>{
    const input=el('input',{type:'text',dir:'ltr',class:'bk-input',maxlength:'1500',autocomplete:'off',spellcheck:'false','aria-label':q.prompt,placeholder:'{ ... }'}),feedback=msg();
    const form=el('form',{class:'sets-item'},[partPrompt(q.prompt,i,data.numbered!==false)]);
    const notify=(name,detail)=>box.dispatchEvent(new CustomEvent(name,{bubbles:true,detail}));
    const clear=()=>{checked[i]=false;say(feedback,'');input.removeAttribute('aria-invalid');notify('sets-answer-edited');};
    const check=()=>{const r=checkSetAnswer(input.value,q.answer);checked[i]=r.ok;input.setAttribute('aria-invalid',String(!r.ok));say(feedback,r.message,r.ok);notify('sets-answer-checked',{...r,complete:checked.every(Boolean)});};
    form.addEventListener('submit',e=>{e.preventDefault();check();});input.addEventListener('input',clear);
    input.remove();
    form.append(answerPanel(input,button('בדיקה',check),button('רמז',()=>say(feedback,q.hint)),button('איפוס',()=>{input.value='';clear();}),feedback,answerReveal(readable(q.answer),()=>fillAnswer(input,q.answer))));box.append(form);attachSetAnswerInput(input);
  });
}
function selection(box,data){
  if(data.given)box.append(math(data.given));
  box.append(mixedText(data.prompt));const selected=new Set(),cards=el('div',{class:'sets-cards'}),feedback=msg();
  const buttons=data.candidates.map(c=>{
    const b=button(c,()=>{selected.has(c)?selected.delete(c):selected.add(c);b.setAttribute('aria-pressed',String(selected.has(c)));say(feedback,'');});
    b.dir='ltr';b.setAttribute('aria-pressed','false');
    const card=data.playingCards?.[c];
    if(card){
      b.classList.add('playing-card');b.setAttribute('aria-label',card.name);b.title=card.name;
      b.dataset.suit=card.suit;
      b.replaceChildren(el('span',{class:'playing-card-rank','aria-hidden':'true',text:card.rank}),el('span',{class:'playing-card-suit','aria-hidden':'true',text:card.suit}),el('span',{class:'playing-card-name',dir:'rtl',text:card.name}));
    }
    cards.append(b);return b;
  });
  box.append(answerPanel(cards,button('בדיקה',()=>{const extra=[...selected].find(x=>!data.answer.includes(x));const missing=data.answer.some(x=>!selected.has(x));say(feedback,extra?(data.playingCards?`הקלף ${data.playingCards[extra].name} אינו מתאים לתנאי. ${data.hint}`:`⁦${extra}⁩ אינו מתאים לתנאי. ${data.hint}`):missing?'עדיין חסרה בחירה. '+data.hint:'נכון! נבחרו בדיוק כל האפשרויות המתאימות.',!extra&&!missing);}),button('רמז',()=>say(feedback,data.hint)),button('איפוס',()=>{selected.clear();buttons.forEach(b=>b.setAttribute('aria-pressed','false'));say(feedback,'');}),feedback,answerReveal(readable(data.playingCards?data.answer.map(c=>data.playingCards[c].name).join(', '):data.answer.join(', ')),()=>{selected.clear();data.answer.forEach(c=>selected.add(c));buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected.has(data.candidates[i]))));say(feedback,'');})));
}
const REGIONS=['רק ב־A','גם ב־A וגם ב־B','רק ב־B','מחוץ לשתי הקבוצות'];
function venn(box,data){
  for(const q of data.tasks){
  const question=el('div',{class:'sets-venn-question'});
  let selected=new Set();
  const formula=math(q.formula),svgHost=el('div',{class:'sets-venn'}),cards=el('div',{class:'sets-cards'}),feedback=msg();
  formula.classList.add('sets-venn-target');
  // Four disjoint regions. The outer rectangle is behind the three inner paths.
  const lens='M190 62.76 A76 76 0 0 1 190 177.24 A76 76 0 0 1 190 62.76 Z';
  const circleA='M64 120 a76 76 0 1 0 152 0 a76 76 0 1 0 -152 0 Z';
  const circleB='M164 120 a76 76 0 1 0 152 0 a76 76 0 1 0 -152 0 Z';
  svgHost.innerHTML=`<svg viewBox="0 0 380 240" role="img" aria-label="שתי קבוצות חופפות A ו־B בתוך מלבן"><rect data-region="3" x="4" y="4" width="372" height="232" rx="9"/><path data-region="0" fill-rule="evenodd" d="${circleA} ${lens}"/><path data-region="2" fill-rule="evenodd" d="${circleB} ${lens}"/><path data-region="1" d="${lens}"/><g class="sets-venn-label"><text x="24" y="28">U</text><text x="120" y="115">A</text><text x="260" y="115">B</text></g></svg>`;
  const paths=[0,1,2,3].map(i=>svgHost.querySelector(`[data-region="${i}"]`));
  const buttons=REGIONS.map((name,i)=>{const b=button(name,()=>toggle(i));b.setAttribute('aria-pressed','false');cards.append(b);paths[i].addEventListener('click',()=>toggle(i));return b;});
  function toggle(i){selected.has(i)?selected.delete(i):selected.add(i);say(feedback,'');draw();}
  function draw(){paths.forEach((p,i)=>p.classList.toggle('selected',selected.has(i)));buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected.has(i))));}
  const solution=answerReveal('',()=>{selected=new Set(q.regions);say(feedback,'');solution.lastElementChild.textContent=readable(q.why);draw();});
  question.append(mixedText('בחרו בתרשים או בכפתורים את כל האזורים ששייכים לקבוצה הבאה, ואז לחצו ״בדיקה״.'),formula,svgHost,cards,button('בדיקה',()=>{const solved=selected.size===q.regions.length&&q.regions.every(i=>selected.has(i));say(feedback,(solved?'נכון! ':'האזורים שבחרתם עדיין אינם מתאימים. ')+q.why,solved);}),button('איפוס',()=>{selected.clear();solution.open=false;say(feedback,'');draw();}),feedback,solution);box.append(question);draw();
  }
}
function power(box,data){
  const expected=subsets(data.atoms),saved=new Map(),chosen=new Set(),feedback=msg(),progress=el('p'),list=el('div',{class:'sets-saved'}),cards=el('div',{class:'sets-cards'});
  const buttons=data.atoms.map(a=>{const b=button(a,()=>{chosen.has(a)?chosen.delete(a):chosen.add(a);b.setAttribute('aria-pressed',String(chosen.has(a)));say(feedback,'');});b.setAttribute('aria-pressed','false');cards.append(b);return b;});
  function update(){progress.textContent=`נמצאו ${saved.size} מתוך ${expected.length} תת־קבוצות.`;list.replaceChildren();for(const [k,n]of saved){const b=button(display(n)+' ×',()=>{saved.delete(k);say(feedback,'');update();});b.dir='ltr';b.setAttribute('aria-label','מחיקת '+display(n));list.append(b);}}
  box.append(math('A = {'+data.atoms.join(', ')+'}'),mixedText('בנו את כל תת־הקבוצות של A. בחרו איברים והוסיפו את הקבוצה שבניתם. כדי להוסיף את הקבוצה הריקה, השאירו את כל האיברים לא מסומנים. לחיצה על קבוצה שכבר הוספתם מוחקת אותה.'),cards,button('הוספת הקבוצה',()=>{const n={type:'set',items:[...chosen].map(parseObject)},k=key(n);if(saved.has(k))return say(feedback,'הקבוצה הזאת כבר ברשימה. שינוי הסדר אינו יוצר קבוצה חדשה.',false);saved.set(k,n);chosen.clear();buttons.forEach(b=>b.setAttribute('aria-pressed','false'));say(feedback,saved.size===expected.length?'מצאתם את כל תת־הקבוצות! הרשימה שיצרתם היא קבוצת החזקה.':'הקבוצה נוספה. איזו אפשרות עוד חסרה?',true);update();}),button('רמז',()=>{const missing=expected.filter(n=>!saved.has(key(n)));say(feedback,missing.length?`עדיין חסרה תת־קבוצה עם ${missing[0].items.length} איברים.`:'כבר מצאתם את כולן.');}),button('איפוס',()=>{saved.clear();chosen.clear();buttons.forEach(b=>b.setAttribute('aria-pressed','false'));say(feedback,'');update();}),progress,list,feedback);update();
}

export function checkPowerLayer(values,atoms,size){
 const expected=subsets(atoms).filter(s=>s.items.length===size),wanted=new Set(expected.map(key));
 if(values.some(s=>!s.trim()))return {ok:false,message:'מלאו כל שדה בשורה. לקבוצה הריקה אפשר לכתוב ∅ או {}.'};
 try{
  const entered=values.map(parseObject);
  if(entered.some(s=>s.type!=='set'))return {ok:false,message:'כל תשובה היא קבוצה. כתבו את איבריה בתוך { }, או כתבו ∅.'};
  const keys=entered.map(key);
  if(new Set(keys).size!==keys.length)return {ok:false,message:'אותה תת־קבוצה נכתבה יותר מפעם אחת. כתבו תת־קבוצות שונות.'};
  if(keys.length!==wanted.size||keys.some(k=>!wanted.has(k)))return {ok:false,message:`בדקו שבכל תת־קבוצה יש בדיוק ${size} איברים שונים, ושכולם שייכים לקבוצה הנתונה.`};
  return {ok:true,message:'נכון! אלו בדיוק תת־הקבוצות בשורה הזאת.'};
 }catch(e){return {ok:false,message:e.message};}
}
function powerLayers(box,data){
 const all=subsets(data.atoms);
 for(let size=0;size<=data.atoms.length;size++){
  const expected=all.filter(s=>s.items.length===size),title=size===0?'בלי איברים':size===1?'עם איבר אחד':'עם שני איברים';
  const row=el('form',{class:'sets-power-layer'}),fields=el('div',{class:'sets-power-layer-fields'}),feedback=msg();
  row.append(el('h4',{text:title}));
  const inputs=expected.map((_,i)=>{const field=el('input',{type:'text',class:'bk-input',dir:'ltr',placeholder:'{ ... }',maxlength:'100','aria-label':`${title} — תת־קבוצה ${i+1}`,autocomplete:'off',spellcheck:'false'});field.addEventListener('input',()=>say(feedback,''));fields.append(field);return field;});
  const check=()=>{const result=checkPowerLayer(inputs.map(n=>n.value),data.atoms,size);say(feedback,result.message,result.ok);};
  row.addEventListener('submit',e=>{e.preventDefault();check();});
  row.append(fields,button('בדיקת השורה',check),feedback,answerReveal(readable(expected.map(display).join(' , ')),()=>inputs.forEach((input,i)=>fillAnswer(input,display(expected[i])))));box.append(row);inputs.forEach(attachSetAnswerInput);
 }
 const full=answerReveal(readable('P({'+data.atoms.join(', ')+'}) = {'+all.map(display).join(', ')+'}. בקבוצת החזקה ארבעה איברים, וכל אחד מהם הוא קבוצה.'));
 full.querySelector('summary').textContent='הצגת קבוצת החזקה כולה';box.append(full);
}
