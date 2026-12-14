// Distinct physical bags; equivalence means containing the same kind of snack.
export const SNACK_KINDS=['bamba','tapuchips','bisli'];
export const SNACKS=Array.from({length:12},(_,i)=>({id:i+1,kind:SNACK_KINDS[i%3]}));
const names={bamba:'במבה',tapuchips:'תפוצ׳יפס',bisli:'ביסלי'};
// Complete a consistent partial arrangement in the boxes the student chose.
export function snackSolution(groups=SNACK_KINDS.map(()=>[])){
 const remaining=SNACK_KINDS.map(kind=>SNACKS.filter(s=>s.kind===kind).map(s=>s.id));
 const matched=groups.map(group=>{
  const index=remaining.findIndex(ids=>group.some(id=>ids.includes(id)));
  return index<0?null:remaining.splice(index,1)[0];
 });
 return matched.map(ids=>ids??remaining.shift());
}
export function equivalentSnacks(a,b){
 const first=SNACKS.find(s=>s.id===a),second=SNACKS.find(s=>s.id===b);
 return !!first&&!!second&&first.kind===second.kind;
}

export function checkSnackPartition(groups){
 const known=new Set(SNACKS.map(s=>s.id)),locations=new Map(),duplicates=new Set(),foreign=[];
 groups.forEach((group,i)=>{
  for(const id of group){
   if(!known.has(id))foreign.push(id);
   else if(locations.has(id))duplicates.add(id);
   else locations.set(id,i);
  }
 });
 const missing=[...known].filter(id=>!locations.has(id)),repeated=[...duplicates];
 const empty=groups.flatMap((g,i)=>g.length?[]:[i+1]);
 // Two bags share a box if and only if they are equivalent. The box numbers
 // have no meaning, so give a concrete counterexample in either direction.
 let mixed=null,split=null;
 for(const [a,i] of locations)for(const [b,j] of locations){
  if(a>=b)continue;
  if(equivalentSnacks(a,b)){
   if(i!==j)split??=[a,b];
  }else if(i===j)mixed??=[a,b];
 }
 const partition=!missing.length&&!repeated.length&&!empty.length&&!foreign.length;
 return {ok:partition&&groups.length===SNACK_KINDS.length&&!mixed&&!split,partition,missing,repeated,empty,foreign,mixed,split};
}

export function initSnackPartition(box){
 if(box.dataset.snackReady)return;
 box.dataset.snackReady='true';
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const button=(text,action,cls='bk-btn')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',action);return b;};
 let groups,selected,dragSource=null,dropTarget=null;
 const inventory=el('div','snack-inventory');inventory.setAttribute('role','group');inventory.setAttribute('aria-label','בחירת שקית והדגשת מחלקת השקילות שלה');
 const selectedLabel=el('p','snack-selected');selectedLabel.setAttribute('aria-live','polite');
 const baskets=el('div','snack-baskets'),feedback=el('div','snack-feedback');feedback.setAttribute('role','status');
 const notation=el('details','snack-notation');notation.hidden=true;
 const summary=el('summary','','מחלקות השקילות בסימון קבוצות'),formulas=el('div');notation.append(summary,formulas);

 function clearResult(){feedback.replaceChildren();feedback.className='snack-feedback';notation.hidden=true;notation.open=false;}
 function place(id,index){
  selected=id;
  if(groups.findIndex(g=>g.includes(id))===index){updateSelection();return;}
  groups=groups.map(g=>g.filter(n=>n!==id));
  if(index>=0)groups[index].push(id);
  clearResult();drawBaskets();
 }
 function highlight(zone){
  dropTarget?.classList.remove('snack-drop-target');
  dropTarget=zone;
  zone?.classList.add('snack-drop-target');
 }
 function beginDrag(b){
  dragSource=b;selected=Number(b.dataset.snack);updateSelection();
  b.classList.add('snack-dragging');
 }
 function finishDrag(zone){
  if(!dragSource)return;
  const id=Number(dragSource.dataset.snack);
  dragSource.classList.remove('snack-dragging');dragSource=null;highlight(null);
  if(zone)place(id,zone===inventory?-1:Number(zone.dataset.index));
 }
 function dropZone(zone){
  zone.addEventListener('dragover',e=>{
   if(!dragSource)return;
   e.preventDefault();
   if(e.dataTransfer)e.dataTransfer.dropEffect='move';
   if(dropTarget!==zone)highlight(zone);
  });
  zone.addEventListener('dragleave',e=>{
   if(dropTarget===zone&&!zone.contains(e.relatedTarget))highlight(null);
  });
  zone.addEventListener('drop',e=>{
   if(!dragSource)return;
   e.preventDefault();finishDrag(zone);
  });
 }
 function pack(id,action,small=false){
  const snack=SNACKS.find(s=>s.id===id),b=button('',action,`snack-pack snack-${snack.kind}${small?' snack-small':''}`);
  b.dataset.snack=String(id);
  b.append(el('span','snack-name',names[snack.kind]),el('span','snack-number',`שקית ${id}`));
  if(!small)b.append(el('span','snack-location'));
  b.setAttribute('draggable','true');
  b.addEventListener('dragstart',e=>{
   if(dragSource){e.preventDefault();return;}
   if(e.dataTransfer){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(id));}
   beginDrag(b);
  });
  b.addEventListener('dragend',()=>finishDrag(null));
  // On touchscreens a short tap still selects a bag or takes it out of its box.
  b.addEventListener('pointerdown',e=>{
   if(e.pointerType==='mouse'||e.button!==0||e.isPrimary===false||dragSource)return;
   const {pointerId,clientX,clientY}=e;
   let ghost=null;
   const target=ev=>{
    const zone=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.snack-basket,.snack-inventory');
    return zone&&box.contains(zone)?zone:null;
   };
   const move=ev=>{
    if(ev.pointerId!==pointerId)return;
    if(!ghost){
     if(Math.hypot(ev.clientX-clientX,ev.clientY-clientY)<7)return;
     ghost=b.cloneNode(true);ghost.removeAttribute('data-snack');ghost.setAttribute('aria-hidden','true');ghost.tabIndex=-1;
     // The responsive game is a CSS container. Keep the preview in viewport coordinates.
     ghost.classList.add('snack-ghost');document.body.append(ghost);beginDrag(b);
    }
    ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';
    highlight(target(ev));
   };
   const end=ev=>{
    if(ev.pointerId!==pointerId)return;
    b.removeEventListener('pointermove',move);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.removeEventListener(type,end);
    if(!ghost)return;
    ghost.remove();
    const suppress=click=>{click.preventDefault();click.stopImmediatePropagation();};
    b.addEventListener('click',suppress,{once:true,capture:true});
    setTimeout(()=>b.removeEventListener('click',suppress,true),0);
    finishDrag(ev.type==='pointerup'?target(ev):null);
   };
   b.setPointerCapture(pointerId);
   b.addEventListener('pointermove',move);
   for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,end);
  });
  return b;
 }
 function updateSelection(){
  const snack=SNACKS.find(s=>s.id===selected);
  selectedLabel.textContent=`שקית ${selected} מכילה ${names[snack.kind]}. כל השקיות השקולות לה מודגשות.`;
  for(const b of inventory.querySelectorAll('button')){
   const id=Number(b.dataset.snack),index=groups.findIndex(g=>g.includes(id));
   b.setAttribute('aria-pressed',String(id===selected));
   b.classList.toggle('snack-equivalent',equivalentSnacks(id,selected));
   b.classList.toggle('snack-placed',index>=0);
   b.querySelector('.snack-location').textContent=index>=0?`בקופסה ${index+1}`:'';
  }
  for(const b of baskets.querySelectorAll('[data-basket]')){
   const i=Number(b.dataset.basket);b.textContent=`העברת שקית ${selected} לכאן`;
   b.setAttribute('aria-label',`העברת שקית ${selected} לקופסה ${i+1}`);
   b.disabled=groups[i].includes(selected);
  }
 }
 function drawBaskets(){
  baskets.replaceChildren();
  groups.forEach((group,i)=>{
   const basket=el('section','snack-basket');basket.dataset.index=String(i);dropZone(basket);
   basket.append(el('h5','',`קופסה ${i+1}`));
   const contents=el('div','snack-contents');
   for(const id of group){
    const b=pack(id,()=>{place(id,-1);inventory.querySelector(`[data-snack="${id}"]`).focus?.();},true);
    b.setAttribute('aria-label',`הוצאת שקית ${id} מקופסה ${i+1}`);contents.append(b);
   }
   if(!group.length)contents.append(el('p','snack-empty','גררו לכאן שקיות'));
   const move=button('',()=>{
    place(selected,i);
    baskets.querySelector(`[data-index="${i}"] [data-snack="${selected}"]`)?.focus?.();
   });move.dataset.basket=String(i);
   basket.append(contents,move);baskets.append(basket);
  });
  updateSelection();
 }
 function showClasses(){
  formulas.replaceChildren();
  groups.forEach((group,i)=>{
   const ids=[...group].sort((a,b)=>a-b),kind=SNACKS.find(s=>s.id===ids[0]).kind;
   formulas.append(el('p','',`קופסה ${i+1} — ${names[kind]}`));
   const formula=el('p','snack-formula',`[${ids[0]}] = {${ids.join(', ')}}`);formula.dir='ltr';formulas.append(formula);
  });
  notation.hidden=false;
  feedback.append(el('p','','יש 12 שקיות שונות, אבל רק 3 מחלקות שקילות: במבה, תפוצ׳יפס וביסלי.'),
   el('p','','כל מחלקה אינה ריקה. לכל שקית יש סוג אחד בלבד, ולכן היא שייכת למחלקה אחת בלבד. המחלקות זרות זו לזו.'),
   el('p','','כל שקית היא מאחד משלושת הסוגים, ולכן איחוד המחלקות הוא קבוצת כל 12 השקיות. שלוש המחלקות יוצרות חלוקה של הקבוצה.'));
 }
 function check(){
  clearResult();const {ok,mixed,split,missing}=checkSnackPartition(groups);
  feedback.classList.add(ok?'bk-good':'bk-bad');
  if(ok){feedback.append(el('p','','נכון! בכל קופסה נמצאת מחלקת שקילות אחת.'));showClasses();return;}
  if(mixed)feedback.append(el('p','',`שקיות ${mixed[0]} ו־${mixed[1]} אינן שקולות. העבירו אותן לקופסאות שונות.`));
  if(split)feedback.append(el('p','',`שקיות ${split[0]} ו־${split[1]} שקולות. הניחו אותן באותה קופסה.`));
  if(missing.length)feedback.append(el('p','',`עדיין יש שקיות מחוץ לקופסאות: ${missing.join(', ')}.`));
 }
 function reset(){groups=SNACK_KINDS.map(()=>[]);selected=1;clearResult();drawBaskets();}
 dropZone(inventory);
 for(const snack of SNACKS)inventory.append(pack(snack.id,()=>{selected=snack.id;updateSelection();}));
 const controls=el('div','bk-bar');controls.append(button('בדיקה',check,'bk-btn bk-main'),button('איפוס',reset),button('הצגת פתרון',()=>{
  groups=snackSolution(groups);clearResult();drawBaskets();showClasses();
 }));
 box.replaceChildren(el('p','snack-prompt','גררו שקית לקופסה או בחרו שקית ולחצו על כפתור ההעברה בקופסה הרצויה.'),
  el('p','','אפשר לגרור שקית מקופסה לקופסה. לחיצה על שקית בתוך קופסה מוציאה אותה ממנה.'),
  inventory,selectedLabel,baskets,controls,feedback,notation);
 reset();
}
