// Both examples use the same table. Each row is a rank and each column is a suit.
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
 table.querySelectorAll('tbody tr').forEach((row,r)=>{
  row.querySelectorAll('td').forEach((cell,s)=>{
   const label=cell.textContent.trim(),rank=label.slice(0,-1),suit=label.slice(-1);
   const button=document.createElement('button'),symbol=document.createElement('span');
   const card={button,cell,label,name:rank+' '+suits[s],part:byRank?r:s};
   button.type='button';button.dir='ltr';button.dataset.suit=suit;
   button.setAttribute('aria-label',card.name);
   symbol.textContent=suit;
   button.append(rank,symbol);
   button.addEventListener('click',()=>select(card));
   cell.replaceChildren(button);cards.push(card);
  });
 });
 table.setAttribute('aria-label',byRank?'חלוקה לפי דרגה, חלק בכל שורה':'חלוקה לפי סדרה, חלק בכל עמודה');
 const prompt=document.createElement('p');
 prompt.className='card-instruction';prompt.textContent='בחרו קלף כדי להדגיש את כל הקלפים שבאותו חלק.';
 table.before(prompt);table.after(caption);
 select(cards[0]);
}
