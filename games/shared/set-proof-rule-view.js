import {ruleById} from './set-proof-checker.js';
import {show} from './set-proof-syntax.js';
import {readable} from './sets.js';
const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
const math=text=>{const n=el('span',text);n.className='set-proof-formula';n.dir='ltr';return n;};
const definitions={
 complement:'x ∉ A ⇔ x ∈ Aᶜ',
 difference:'x ∈ (C ∖ D) ⇔ ((x ∈ C) ∧ (x ∉ D))',
 intersection:'x ∈ (C ∩ D) ⇔ ((x ∈ C) ∧ (x ∈ D))',
 union:'x ∈ (C ∪ D) ⇔ ((x ∈ C) ∨ (x ∈ D))',
 product:'(a, b) ∈ A × B ⇔ ((a ∈ A) ∧ (b ∈ B))',
};
// Mathematical sentences for the proof itself. Row identifiers and the formal
// rule schema belong in the separately folded justification details.
export function proofStepNarrative(row,rows=[]){
 const sources=(row.sources||[]).map(id=>rows.find(r=>r.id===id)).filter(Boolean);
 const formula=r=>show(r.formula),result=formula(row),premises=sources.map(formula).join(' וגם ');
 const name=ruleById(row.rule)?.label.split(' — ')[0]||'כלל ההיסק שנבחר';
 let text;
 if(row.given)text=`נתון כי ${result}.`;
 else if(row.fixed)text=`נבחן את הטענה ${result}.`;
 else if(row.rule==='choose-goal')text=`נוכיח את החלק ${result} של המטרה. לאחר מכן נוכיח את החלק הנוסף ונצרף את המסקנות.`;
 else if(row.goalOnly)text=`לפי ${name}, הטענה ${show(row.previous)} שקולה לטענה ${result}. לכן מספיק להוכיח ${result}.`;
 else if(row.rule==='open-implication')text=`כדי להוכיח את הגרירה, נניח ${result}. תחת הנחה זו נוכיח ${show(row.opens.innerGoal)}.`;
 else if(row.rule==='close-goal')text=`הוכחנו ${premises}. לכן הושלם החלק ${result} של המטרה.`;
 else if(row.rule==='open-forall')text=row.declaration?`יהי ${result} איבר כלשהו בתחום הדיון. נוכיח ${show(row.opens.innerGoal)}.`:`יהי ${result}. נוכיח ${show(row.opens.innerGoal)}.`;
 else if(row.rule==='assume')text=`נניח כי ${result}. זוהי הנחה זמנית, והמסקנות התלויות בה תקפות במסגרת ההנחה.`;
 else if(row.caseBranch)text=`במקרה שבו ${show(row.caseBranch.assumption)} הוכחנו ${result}. בכך הסתיים מקרה זה.`;
 else if(row.rule==='cases'){
  const branches=sources.filter(r=>r.caseBranch||r.formula.type==='imp');
  const assumptions=branches.map(r=>show(r.caseBranch?r.caseBranch.assumption:r.formula.args[0]));
  const disjunction=sources.find(r=>!branches.includes(r));
  const cover=disjunction?`ידוע כי ${formula(disjunction)}, ולכן המקרים ${assumptions.join(' וכן ')} מכסים את האפשרויות.`:`המקרים ${assumptions.join(' וכן ')} הם טענה ושלילתה, ולכן מכסים את כל האפשרויות.`;
  text=branches.every(r=>!r.caseBranch)?`ידועות הגרירות ${branches.map(formula).join(' וגם ')}. ${cover} לכן ${result}, לפי כלל איחוד המקרים.`:`${cover} בשני המקרים הוכחנו ${result}. לכן ${result}.`;
 }
 else if(row.rule==='subset-use'){
  const inclusion=sources.find(r=>r.formula.type==='subset'),member=sources.find(r=>r!==inclusion);
  text=`מכיוון ש־${formula(inclusion)}, כל איבר של ${show(inclusion.formula.args[0])} שייך ל־${show(inclusion.formula.args[1])}. בפרט, מן ${formula(member)} נובע ${result}.`;
 }
 else if(row.rule==='forall-use'){
  const universal=sources.find(r=>r.formula.type==='forall'),member=sources.find(r=>r!==universal);
  text=member?`הטענה ${formula(universal)} חלה על כל איברי ${show(universal.formula.args[1])}. מכיוון ש־${formula(member)}, מתקבל ${result}.`:universal.formula.args[1].type==='ambient'?`הטענה ${formula(universal)} חלה על כל איבר בתחום הדיון. בהצבה מתקבל ${result}.`:`נציב בטענה ${formula(universal)} את ${show(row.formula.args[0].args[0])}. תנאי השייכות נשאר תנאי בגרירה: ${result}.`;
 }
 else if(row.rule==='close-forall'){
  const opening=sources.find(r=>r.opens?.kind==='forall'),frame=opening?.opens;
  text=frame?`האיבר ${frame.variable} נבחר באופן שרירותי, והוכחנו עבורו ${show(frame.innerGoal)}. לכן ${result}.`:`הוכחנו את הטענה לאיבר שרירותי בתחום. לכן ${result}.`;
 }
 else if(row.rule==='conditional'){
  const assumption=rows.find(r=>r.id===row.closes);
  text=`תחת ההנחה ${formula(assumption)} הוכחנו ${show(row.formula.args[1])}. לכן ${result}, ואפשר לסיים את ההנחה הזמנית.`;
 }
 else if(row.rule==='raa'){
  const assumption=rows.find(r=>r.id===row.closes);
  text=`ההנחה ${formula(assumption)} הובילה לסתירה. לכן ${result}, ואפשר לסיים את ההנחה הזמנית.`;
 }
 else if(row.rule==='false')text=`קיבלנו ${premises}. הטענה ושלילתה אינן יכולות להתקיים יחד, ולכן התקבלה סתירה.`;
 else if(row.rule==='and-out')text=`הטענה ${premises} קובעת ששני התנאים מתקיימים. בפרט, ${result}.`;
 else if(row.rule==='and-in')text=`הוכחנו ${premises}. לכן שני התנאים מתקיימים יחד: ${result}.`;
 else if(row.rule==='mp')text=`מן ${premises} נובע ${result}, לפי כלל הניתוק.`;
 else if(row.rule==='subset-definition')text=`לפי הגדרת ההכלה, הטענה ${premises} שקולה לטענה ${result}. לכן ${result}.`;
 else if(row.rule==='goal-chain')text=`הוכחנו ${premises}. הטענה שקולה למטרה לפי הניסוחים שנבדקו, ולכן ${result}.`;
 else text=`מן ${premises} מתקבל ${result}, לפי ${name}.`;
 return readable(text);
}
export function setProofJustification(row){
 if(row.given)return 'הטענה נתונה בשאלה.';
 if(row.fixed)return 'זוהי נקודת המוצא של ההוכחה.';
 const name=ruleById(row.rule)?.label.split(' — ')[0];
 if(!name)return 'הטענה נובעת מהצעדים שהוכחו.';
 const refs=(row.sources||[]).map(id=>'\u2066'+id+'\u2069');
 const cited=refs.length>1?refs.slice(0,-1).join(', ')+' ו־'+refs.at(-1):refs[0];
 return `לפי הכלל ״${name}״${refs.length?', ובהסתמך על '+(refs.length===1?'שורה ':'השורות ')+cited:''}.`;
}
export function setProofRuleView(row,rows){
 const rule=ruleById(row.rule);if(!rule)return null;
 const details=el('details');details.className='set-proof-rule-details';
 const summary=el('summary',setProofJustification(row));
 summary.setAttribute('aria-label',setProofJustification(row)+' לחצו לפירוט.');
 const content=el('div');content.className='set-proof-rule-content';content.append(el('p',rule.label),el('p',proofStepNarrative(row,rows)));
 if(definitions[row.rule]){const schema=el('p');schema.className='set-proof-rule-schema';schema.append(math(definitions[row.rule]));content.append(schema);}
 if(row.rule==='difference')content.append(el('p','C ו־D מציינות כאן קבוצות כלשהן, גם כשהן ביטויים מורכבים. פתיחת ההגדרה נותנת את שני התנאים יחד. כדי להסיק אחד מהם בלבד משתמשים גם בהוצאת חלק מ״וגם״; אי־שייכות להפרש היא שלילת התנאי המלא.'));
 if(row.sources?.length){
  const heading=el('p');heading.append(el('strong','השורות שעליהן מסתמכים:'));content.append(heading);
  for(const id of row.sources){const source=rows.find(r=>r.id===id);if(!source)continue;const line=el('div');line.append(math(`${id}: ${source.written||show(source.formula)}`));content.append(line);}
 }
 const result=el('p','הטענה בצעד זה: ');result.append(math(row.written||show(row.formula)));content.append(result);
 details.append(summary,content);return details;
}
