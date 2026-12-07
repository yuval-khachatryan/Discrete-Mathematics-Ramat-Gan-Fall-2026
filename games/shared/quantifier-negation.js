import {answerPanel,answerReveal,fillAnswer} from './answer-panel.js';
import {contextualKeyboard} from './formula-keyboard.js';
import {readable} from './sets.js';
function normalize(text){
  return text.replace(/[\u2066-\u2069]/g,'').replace(/\\(?:left|right)/g,'').replace(/∄|\\nexists\b/g,'¬∃')
    .replace(/\\?\b(forall|exists|exist|neg|lnot|not|in|colon)\b/gi,(_,w)=>({forall:'∀',exists:'∃',exist:'∃',neg:'¬',lnot:'¬',not:'¬',in:'∈',colon:':'})[w.toLowerCase()])
    .replace(/[!~]/g,'¬').trim();
}

// A deliberately small grammar for these exercises: quantifiers,
// negation, parentheses, and unary or binary predicates. No execution of student input.
function parse(text){
  const tokens=text.match(/[∀∃¬∈():,]|[A-Za-z][A-Za-z0-9_]*/g)||[];
  if(tokens.join('')!==text.replace(/\s/g,''))throw Error('בדקו את הסימנים. אפשר להשתמש בכפתורי הסימון שמתחת לשדה.');
  let i=0;
  const take=value=>{if(tokens[i++]!==value)throw Error('בדקו את הסוגריים ואת כתיבת הנוסחה: למשל ∀x (P(x)).');};
  const name=()=>{const n=tokens[i++];if(!/^[A-Za-z][A-Za-z0-9_]*$/.test(n||''))throw Error('חסר שם של משתנה, תחום או פסוק פתוח.');return n;};
  function read(depth=0){
    if(depth>20)throw Error('כתבו נוסחה קצרה עם כמת אחד ושלילה של P(x).');
    if(tokens[i]==='¬'){i++;return {type:'not',body:read(depth+1)};}
    if(tokens[i]==='('){i++;const n=read(depth+1);take(')');return n;}
    if(['∀','∃'].includes(tokens[i])){
      const type=tokens[i++],variable=name();
      // Read an extra restriction so the checker can explain why it changes the task.
      let domain=null;if(tokens[i]==='∈'){i++;domain=name();}if(tokens[i]===':')i++;
      return {type,variable,domain,body:read(depth+1)};
    }
    const predicate=name();take('(');const variables=[name()];while(tokens[i]===','){i++;variables.push(name());}take(')');return {type:'predicate',predicate,variables,variable:variables[0]};
  }
  const result=read();if(i!==tokens.length)throw Error('נשארו סימנים אחרי הנוסחה. בדקו את הסוגריים.');return result;
}

export function checkQuantifierNegation(input,original){
  const text=normalize(input),fail=message=>({ok:false,message});
  if(!text)return fail('כתבו את שלילת הפסוק, כשהשלילה נמצאת לפני P(x).');
  if(text.length>300)return fail('כתבו נוסחה קצרה עם כמת אחד ושלילה של P(x).');
  let n;try{n=parse(text);}catch(e){return fail(e.message);}
  if(n.type==='not'&&n.body.type===original&&n.body.domain===null&&n.body.body.type==='predicate'&&n.body.body.predicate==='P'&&n.body.body.variables.length===1&&n.body.variable===n.body.body.variable)
    return {ok:false,partial:true,message:'זו שלילה נכונה של הפסוק כולו. כדי להשלים את התרגיל, הכניסו את השלילה פנימה בעזרת הכלל: החליפו את הכמת ושללו את P(x).'};
  if(!['∀','∃'].includes(n.type))return fail('כתבו את התשובה עם הכמת בתחילת הנוסחה, ואת השלילה בתוך התחום שלו.');
  if(n.domain!==null)return fail('התחום של P(x) כבר נקבע בשאלה. כתבו את הכמת בלי הגבלה לקבוצה נוספת; בשלילה התחום נשאר קבוע.');
  if(n.type===original)return fail('בשלילה מחליפים את הכמת: ״לכל״ הופך ל״קיים״, ו״קיים״ הופך ל״לכל״.');
  if(n.body.type!=='not')return fail('הכמת הוחלף, אבל צריך גם לשלול את P(x).');
  const atom=n.body.body;
  if(atom.type!=='predicate'||atom.predicate!=='P'||atom.variables.length!==1)return fail('כאן צריך לכתוב שלילה אחת של הפסוק הפתוח P(x).');
  if(atom.variable!==n.variable)return fail('המשתנה בתוך P צריך להיות אותו משתנה שעליו חל הכמת.');
  return {ok:true,message:original==='∀'?'נכון. כדי שלא כל הערכים בתחום יקיימו את P, צריך שיהיה קיים לפחות ערך אחד שאינו מקיים אותו.':'נכון. אם לא קיים ערך בתחום שמקיים את P, אז לכל ערך בתחום מתקיים ¬P.'};
}

// Domains are supplied by the predicate's argument positions, not invented in the answer.
// Allow consistent bound-variable renaming.
export function checkQuantifierWriting(input,mode){
  const text=normalize(input),fail=message=>({ok:false,message});
  if(!text)return fail('כתבו נוסחה לפני הבדיקה.');
  if(text.length>300)return fail('כתבו נוסחה קצרה עם שני כמתים והפסוק הפתוח L(x,y).');
  let n;try{n=parse(text);}catch(e){return fail(e.message);}
  const negative=mode==='menu-negation';
  if(negative&&n.type==='not'){
    const positive=checkQuantifierWriting(text.replace(/^¬/,''),'menu');
    if(positive.ok)return {ok:false,partial:true,message:'זו שלילה נכונה של הטענה כולה. כעת החליפו את שני הכמתים והעבירו את השלילה עד L(x,y).'};
  }
  const kinds=negative?['∃','∀']:['∀','∃'];
  if(n.type!==kinds[0])return fail(negative?'השלילה מתחילה בקיום של סטודנט מסוים: ∃x.':'הטענה מתייחסת לכל סטודנט: התחילו ב־∀x.');
  if(n.domain!==null)return fail('תחום המשתנה הראשון הוא הסטודנטים, כפי שנקבע בשאלה. כתבו את הכמת בלי הגבלה לקבוצה נוספת.');
  const inner=n.body;
  if(inner.type!==kinds[1])return fail(negative?'עבור הסטודנט הזה, אף פריט אינו אהוב: הכמת השני הוא ״לכל״.':'לכל סטודנט צריך להיות קיים פריט מתאים. הכמת השני הוא ״קיים״.');
  if(inner.domain!==null)return fail('תחום המשתנה השני הוא הפריטים בתפריט, כפי שנקבע בשאלה. כתבו את הכמת בלי הגבלה לקבוצה נוספת.');
  if(inner.variable===n.variable)return fail('השתמשו במשתנים שונים לסטודנט ולפריט; למשל x ו־y.');
  let atom=inner.body;
  if(negative){if(atom.type!=='not')return fail('הכמתים הוחלפו, אבל צריך גם לשלול את L(x,y).');atom=atom.body;}
  if(atom.type!=='predicate'||atom.predicate!=='L'||atom.variables.length!==2)return fail(negative?'אחרי הכמתים כתבו שלילה אחת של L(x,y).':'אחרי הכמתים כתבו L(x,y), בלי שלילה.');
  if(atom.variables[0]!==n.variable||atom.variables[1]!==inner.variable)return fail('ב־L המקום הראשון הוא הסטודנט והמקום השני הוא הפריט. השתמשו באותם משתנים שקשרתם בכמתים, ובסדר הזה.');
  return {ok:true,message:negative?'נכון. קיים סטודנט שאינו אוהב אף פריט בתפריט.':'נכון. לכל סטודנט קיים לפחות פריט אחד בתפריט שהוא אוהב.'};
}

export function initQuantifierNegation(box){
  if(box.dataset.ready)return;box.dataset.ready='true';
  const original=box.dataset.quantifierNegation,mode=box.dataset.quantifierWriting,writing=Boolean(mode);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=readable(text);return n;};
  const form=el('form','quantifier-negation-form'),label=el('label','',writing?(mode==='menu'?'כתבו את הטענה: ':'כתבו את השלילה: '):'כתבו את השלילה: '),input=el('input','bk-input');
  input.type='text';input.dir='ltr';input.maxLength=300;input.autocomplete='off';input.spellcheck=false;input.setAttribute('aria-label',writing?(mode==='menu'?'ניסוח הטענה בשני כמתים':'שלילת הטענה בשני כמתים'):original==='∀'?'שלילת פסוק לכל':'שלילת פסוק קיים');label.append(input);
  const keys=el('div','quantifier-negation-keys');keys.hidden=true;
  contextualKeyboard(input,keys,{shortcuts:false});
  for(const symbol of ['∀','∃','¬','x',...(writing?['y','L(x,y)']:['P(x)']),'(',')']){
    const key=el('button','bk-btn',symbol);key.type='button';key.dir='ltr';key.setAttribute('aria-label','הוספת '+symbol);
    key.addEventListener('mousedown',e=>e.preventDefault());key.addEventListener('click',()=>{input.setRangeText(symbol,input.selectionStart,input.selectionEnd,'end');input.focus();input.dispatchEvent(new Event('input'));});keys.append(key);
  }
  const feedback=el('p','bk-msg');feedback.setAttribute('aria-live','polite');
  input.addEventListener('input',()=>{feedback.textContent='';feedback.className='bk-msg';input.removeAttribute('aria-invalid');});
  const check=el('button','bk-btn bk-main','בדיקה');check.type='submit';
  const hint=el('details','set-proof-hint');hint.append(el('summary','','רמז'),el('p','',writing?(mode==='menu'?'התחילו בסטודנט, ואחריו בחרו פריט בתפריט. ב־L(x,y), הסטודנט קודם לפריט.':'החליפו כל כמת בכמת האחר, שמרו על תחומי המשתנים ועל סדרם ושללו את L(x,y).'):'החליפו ״לכל״ ב״קיים״ או להפך, שמרו על התחום שנקבע ושללו את P(x).'));
  form.addEventListener('submit',e=>{e.preventDefault();input.value=normalize(input.value);const result=writing?checkQuantifierWriting(input.value,mode):checkQuantifierNegation(input.value,original);feedback.textContent=readable(result.message);feedback.className='bk-msg '+(result.ok?'bk-good':result.partial?'bk-info':'bk-bad');input.setAttribute('aria-invalid',String(!result.ok&&!result.partial));});
  form.append(label,keys,check,hint,feedback);
  const model=writing?(mode==='menu'?'∀x ∃y L(x,y)':'∃x ∀y ¬L(x,y)'):(original==='∀'?'∃':'∀')+'x (¬P(x))';
  form.append(answerReveal(readable(model),()=>fillAnswer(input,model)));
  box.append(answerPanel(form));
}


// Normalize only quantifier negation and double negation; never evaluate a fixed class roster.
export function checkQuantifierStatement(input,mode){
 const fail=message=>({ok:false,message});
 const text=normalize(input);if(!text)return fail('כתבו נוסחה לפני הבדיקה.');
 if(text.length>300)return fail('כתבו נוסחה קצרה המתארת את הטענה.');
 let tree;try{tree=parse(text);}catch(e){return fail(e.message);}
 function normal(n,negative=false){
  if(n.type==='not')return normal(n.body,!negative);
  if(n.type==='∀'||n.type==='∃')return {...n,type:negative?(n.type==='∀'?'∃':'∀'):n.type,body:normal(n.body,negative)};
  return {...n,negative};
 }
 const n=normal(tree),negative=mode==='not-all';
 if(n.domain!=null)return fail('תחום המשתנה הוא הסטודנטים בכיתה. כתבו את הכמת בלי הגבלה לקבוצה נוספת.');
 if(n.type!==(negative?'∃':'∀')||n.body.type!=='predicate'||n.body.predicate!=='P'||n.body.variables.length!==1||n.body.variable!==n.variable||n.body.negative!==negative)
  return fail(negative?'הנוסחה צריכה לומר שיש לפחות סטודנט אחד שלא החזיר. ״אף אחד לא החזיר״ היא טענה חזקה יותר. בדקו גם את המשתנה.':'הנוסחה צריכה לחול על כל הסטודנטים בכיתה ולקבוע שכל אחד מהם מקיים את P.');
 return {ok:true,message:negative?'נכון. לא כולם החזירו: קיים לפחות סטודנט אחד שלא החזיר. ייתכן שהאחרים כן החזירו.':'נכון. הנוסחה אומרת שכל סטודנט בכיתה החזיר את הספר.'};
}
export function initQuantifierStatement(box){
 if(box.dataset.ready)return;box.dataset.ready='true';box.replaceChildren();
 const mode=box.dataset.quantifierStatement;
 const el=(tag,text='',attrs={})=>{const n=document.createElement(tag);n.textContent=readable(text);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;};
 const form=el('form','',{class:'quantifier-negation-form'}),input=el('input','',{type:'text',dir:'ltr',maxlength:'300',class:'bk-input','aria-label':mode==='all'?'ניסוח כל הסטודנטים החזירו':'ניסוח לא כל הסטודנטים החזירו',autocomplete:'off',spellcheck:'false'});
 const keys=el('div','',{class:'quantifier-negation-keys'});
 for(const symbol of ['∀','∃','¬','∄','x','P(x)','(',')']){
  const b=el('button',symbol,{type:'button',class:'bk-btn',dir:'ltr','aria-label':'הוספת '+symbol});
  b.onclick=()=>{input.setRangeText(symbol,input.selectionStart,input.selectionEnd,'end');input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));};keys.append(b);
 }
 contextualKeyboard(input,keys,{shortcuts:false});
 const feedback=el('p','',{class:'bk-msg','aria-live':'polite'}),submit=el('button','בדיקה',{type:'submit',class:'bk-btn'});
 input.oninput=()=>{feedback.textContent='';input.removeAttribute('aria-invalid');};
 form.onsubmit=e=>{e.preventDefault();input.value=normalize(input.value);const result=checkQuantifierStatement(input.value,mode);feedback.textContent=readable(result.message);feedback.className='bk-msg '+(result.ok?'bk-good':'bk-bad');input.setAttribute('aria-invalid',String(!result.ok));};
 form.append(input,keys,el('p','אפשר להקליד forall, exists, not. הסימן ∄ פירושו ״לא קיים״.'),submit,feedback,answerReveal(readable(mode==='all'?'∀x (P(x))  ⇔  ¬∃x (¬P(x))':'¬∀x (P(x))  ⇔  ∃x (¬P(x))'),()=>fillAnswer(input,mode==='all'?'∀x (P(x))':'∃x (¬P(x))')));
 box.append(answerPanel(form));
}
