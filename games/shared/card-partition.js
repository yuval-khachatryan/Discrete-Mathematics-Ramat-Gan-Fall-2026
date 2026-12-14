// Keep the same deck in both examples, even when the layout changes on small screens.
const rankNames={A:'אס',J:'נסיך',Q:'מלכה',K:'מלך'};
export function initCardPartition(box){
 const table=box.querySelector('table');
 if(!table||box.dataset.ready)return;
 box.dataset.ready='true';
 const byRank=box.dataset.by==='rank';
 const suits=[...table.querySelectorAll('thead th')].map(th=>th.textContent.trim());
 const cards=[],caption=document.createElement('p');
 caption.className='card-members';
 caption.setAttribute('role','status');
 function select(card){
  const members=cards.filter(c=>c.part===card.part);
  for(const c of cards){
   c.cell.classList.toggle('in-part',c.part===card.part);
   c.button.setAttribute('aria-pressed',String(c===card));
  }
  const list=document.createElement('bdi');
  list.dir='ltr';list.textContent='{'+members.map(c=>c.label).join(', ')+'}';
  caption.replaceChildren('החלק שמכיל את הקלף '+card.name+' הוא ',list,'.');
 }
 table.querySelectorAll('tbody tr').forEach(row=>{
  row.querySelectorAll('td').forEach((cell,s)=>{
   const label=cell.textContent.trim(),rank=label.slice(0,-1),suit=label.slice(-1);
   const button=document.createElement('button'),symbol=document.createElement('span');
   const card={button,cell,label,name:(rankNames[rank]||rank)+' '+suits[s],part:byRank?rank:suit};
   button.type='button';button.dir='ltr';button.dataset.suit=suit;button.dataset.rank=rank;
   button.setAttribute('aria-label',card.name);
   symbol.textContent=suit;
   button.append(rank,symbol);
   button.addEventListener('click',()=>select(card));
   cell.replaceChildren(button);cards.push(card);
  });
 });
 table.setAttribute('aria-label',byRank?'חלוקת 52 קלפים לפי דרגה':'חלוקת 52 קלפים לפי סדרה');
 const prompt=document.createElement('p');
 prompt.className='card-instruction';prompt.textContent='בחרו קלף כדי להדגיש את כל הקלפים שבאותו חלק.';
 table.before(prompt);table.after(caption);
 select(cards.find(c=>c.label==='7♥')||cards[0]);
}

// The listed rank classes are disjoint and nonempty. Coverage is the only
// condition that can change when the family or the deck changes.
export function initCardRankCheck(box){
 if(box.dataset.ready)return;
 box.dataset.ready='true';
 const family=box.querySelector('.rank-family');
 const list=document.createElement('bdi'),label=document.createElement('label');
 const aces=document.createElement('input'),aceName=document.createElement('bdi');
 list.dir='ltr';list.setAttribute('aria-live','polite');
 aces.type='checkbox';aceName.dir='ltr';aceName.textContent='[A]';
 label.append(aces,'לכלול גם את מחלקת האסים ',aceName);
 family.replaceChildren(list,label);
 const cases=[...box.querySelectorAll('.rank-case')].map(row=>{
  const jokers=Number(row.dataset.jokers);
  const options=document.createElement('div'),feedback=document.createElement('div');
  options.className='bk-bar';options.setAttribute('role','group');
  options.setAttribute('aria-label',jokers?'האם זו חלוקה עם שני ג׳וקרים?':'האם זו חלוקה ללא ג׳וקרים?');
  feedback.setAttribute('role','status');
  for(const yes of [true,false]){
   const button=document.createElement('button');
   button.type='button';button.className='bk-btn';button.textContent=yes?'כן':'לא';
   button.addEventListener('click',()=>{
    const covered=aces.checked?52:48;
    const correct=yes===(covered===52+jokers);
    for(const option of options.children)option.setAttribute('aria-pressed',String(option===button));
    feedback.className='bk-msg '+(correct?'bk-good':'bk-bad');
    const why=aces.checked
     ?(jokers?'שני הג׳וקרים אינם שייכים לאף אחת מהמחלקות.':'כל קלף שייך למחלקה אחת בדיוק, וכל מחלקה מכילה ארבעה קלפים.')
     :(jokers?'ארבעת האסים ושני הג׳וקרים חסרים באיחוד.':'ארבעת האסים חסרים באיחוד.');
    feedback.textContent=(correct?'נכון! ':'נסו שוב. ')+
     'האיחוד מכיל '+covered+' מתוך '+(52+jokers)+' קלפים. '+why;
   });
   options.append(button);
  }
  row.append(options,feedback);
  return {options,feedback};
 });
 function update(){
  list.textContent='{'+(aces.checked?'[A], ':'')+'[2], [3], …, [10], [J], [Q], [K]}';
  for(const {options,feedback} of cases){
   for(const button of options.children)button.setAttribute('aria-pressed','false');
   feedback.textContent='';feedback.className='';
  }
 }
 aces.addEventListener('change',update);update();
}
