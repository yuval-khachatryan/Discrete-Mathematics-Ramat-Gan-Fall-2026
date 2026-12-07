// Distinct physical bags; equivalence means containing the same kind of snack.
export const SNACK_KINDS=['bamba','tapuchips','bisli'];
export const SNACKS=Array.from({length:12},(_,i)=>({id:i+1,kind:SNACK_KINDS[i%3]}));
const names={bamba:'במבה',tapuchips:'תפוצ׳יפס',bisli:'ביסלי'};
export const snackSolution=()=>SNACK_KINDS.map(kind=>SNACKS.filter(s=>s.kind===kind).map(s=>s.id));
export function equivalentSnacks(a,b){
 const first=SNACKS.find(s=>s.id===a),second=SNACKS.find(s=>s.id===b);
 return !!first&&!!second&&first.kind===second.kind;
}

export function checkSnackPartition(groups){
 const known=new Set(SNACKS.map(s=>s.id));
 const missing=SNACKS.filter(s=>!groups.some(g=>g.includes(s.id))).map(s=>s.id);
 const repeated=SNACKS.filter(s=>groups.filter(g=>g.includes(s.id)).length>1).map(s=>s.id);
 const empty=groups.flatMap((g,i)=>g.length?[]:[i+1]);
 const foreign=groups.flat().filter(id=>!known.has(id));
 const misplaced=groups.flatMap((g,i)=>g.filter(id=>known.has(id)&&SNACKS.find(s=>s.id===id).kind!==SNACK_KINDS[i]));
 const partition=!missing.length&&!repeated.length&&!empty.length&&!foreign.length;
 return {ok:partition&&groups.length===3&&!misplaced.length,partition,missing,repeated,empty,foreign,misplaced};
}

export function initSnackPartition(box){
 if(box.dataset.snackReady)return;
 box.dataset.snackReady='true';
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const button=(text,action,cls='bk-btn')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',action);return b;};
 let groups=[[],[],[]],selected=1;
 const inventory=el('div','snack-inventory');inventory.setAttribute('role','group');inventory.setAttribute('aria-label','בחירת שקית והדגשת מחלקת השקילות שלה');
 const selectedLabel=el('p','snack-selected');selectedLabel.setAttribute('aria-live','polite');
 const baskets=el('div','snack-baskets'),feedback=el('div','snack-feedback');feedback.setAttribute('role','status');
 const notation=el('details','snack-notation');notation.hidden=true;
 const summary=el('summary','','מחלקות השקילות בסימון קבוצות'),formulas=el('div');notation.append(summary,formulas);
 function pack(id,action,small=false){
  const snack=SNACKS.find(s=>s.id===id),b=button('',action,`snack-pack snack-${snack.kind}${small?' snack-small':''}`);
  b.dataset.snack=String(id);
  b.append(el('span','snack-name',names[snack.kind]),el('span','snack-number',`שקית ${id}`));
  return b;
 }
 function clearResult(){feedback.replaceChildren();feedback.className='snack-feedback';notation.hidden=true;notation.open=false;}
 function updateSelection(){
  const snack=SNACKS.find(s=>s.id===selected);
  selectedLabel.textContent=`שקית ${selected} מכילה ${names[snack.kind]}. כל השקיות מאותו סוג מודגשות: הן שקולות לה, וכולן שייכות לאותה מחלקה.`;
  for(const b of inventory.querySelectorAll('button')){
   const id=Number(b.dataset.snack);b.setAttribute('aria-pressed',String(id===selected));
   b.classList.toggle('snack-equivalent',equivalentSnacks(id,selected));
  }
  for(const b of baskets.querySelectorAll('[data-basket]')){
   const i=Number(b.dataset.basket);b.textContent=`העברת שקית ${selected} לכאן`;
   b.setAttribute('aria-label',`העברת שקית ${selected} לסל ${names[SNACK_KINDS[i]]}`);
   b.disabled=groups[i].includes(selected);
  }
 }
 function drawBaskets(focusIndex){
  baskets.replaceChildren();
  groups.forEach((group,i)=>{
   const basket=el('section','snack-basket');basket.dataset.index=String(i);
   basket.append(el('h5','',`מחלקת שקיות ה${names[SNACK_KINDS[i]]}`));
   const contents=el('div','snack-contents');
   for(const id of group){const b=pack(id,()=>{groups[i]=group.filter(x=>x!==id);clearResult();drawBaskets(i);},true);b.setAttribute('aria-label',`הוצאת שקית ${id} מסל ${names[SNACK_KINDS[i]]}`);contents.append(b);}
   if(!group.length)contents.append(el('p','snack-empty','אין כאן שקיות עדיין'));
   const move=button('',()=>{
    groups=groups.map(g=>g.filter(id=>id!==selected));groups[i].push(selected);
    clearResult();drawBaskets(i);
   });move.dataset.basket=String(i);
   basket.append(contents,move);baskets.append(basket);
  });
  updateSelection();
  if(focusIndex!==undefined)baskets.querySelector(`[data-basket="${focusIndex}"]`)?.focus?.();
 }
 function showClasses(){
  formulas.replaceChildren();
  snackSolution().forEach((ids,i)=>{
   formulas.append(el('p','',`מחלקת שקיות ה${names[SNACK_KINDS[i]]}:`));
   const formula=el('p','snack-formula',`[${ids[0]}] = {${ids.join(', ')}}`);formula.dir='ltr';formulas.append(formula);
  });
  notation.hidden=false;
  feedback.append(el('p','','יש 12 שקיות שונות, אבל רק 3 מחלקות שקילות: במבה, תפוצ׳יפס וביסלי.'),
   el('p','','כל מחלקה אינה ריקה. לכל שקית יש סוג אחד בלבד, ולכן היא שייכת למחלקה אחת בלבד: המחלקות זרות זו לזו.'),
   el('p','','כל שקית היא מאחד משלושת הסוגים, ולכן איחוד המחלקות הוא קבוצת כל 12 השקיות. שלוש המחלקות יוצרות חלוקה של הקבוצה.'));
 }
 function check(){
  clearResult();const result=checkSnackPartition(groups);
  feedback.classList.add(result.ok?'bk-good':'bk-bad');
  if(result.ok){feedback.append(el('p','','נכון! כל סוג בסל משלו. עכשיו רק נשאר לא לאכול את הדוגמה.'));showClasses();}
  else{
   if(result.missing.length)feedback.append(el('p','',`שקיות ${result.missing.join(', ')} עוד לא בסלים. גם להן יש סוג, ולכן גם הן שייכות לאחת משלוש המחלקות.`));
   if(result.misplaced.length)feedback.append(el('p','',`שקיות ${result.misplaced.join(', ')} בסל של סוג אחר. שקיות שקולות אם ורק אם הן מכילות אותו סוג חטיף. העבירו כל שקית לסל המתאים לסוג שלה.`));
  }
 }
 function reset(){groups=[[],[],[]];selected=1;clearResult();drawBaskets();}
 for(const snack of SNACKS)inventory.append(pack(snack.id,()=>{selected=snack.id;updateSelection();}));
 const controls=el('div','bk-bar');controls.append(button('בדיקה',check,'bk-btn bk-main'),button('איפוס',reset),button('הצגת פתרון',()=>{groups=snackSolution();clearResult();drawBaskets();showClasses();}));
 box.replaceChildren(el('p','snack-prompt','מיינו את השקיות לפי סוג החטיף. כל סל יכיל מחלקת שקילות אחת.'),el('p','','בחרו שקית ואז סל. לחיצה על שקית בתוך סל מוציאה אותה ממנו. השורה העליונה מציגה תמיד את כל השקיות.'),inventory,selectedLabel,baskets,controls,feedback,notation);
 reset();
}
