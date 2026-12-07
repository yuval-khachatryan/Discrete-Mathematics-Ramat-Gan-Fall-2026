import {CHAPTER2_PROOFS} from './chapter2-drill-proofs.js';
import {RELATION_DRILL_PROOFS} from './relation-drill-proofs.js';
import {BASIC_RULES} from './set-proof-checker.js';
const defaults={sets:['A','B','C','U','X'],objects:['x'],rules:[...BASIC_RULES,'intersection','union','difference','empty']};
const part=(givens,start,goal,extra={})=>({...defaults,givens,start,goal,...extra});
const inc=(givens,left,right,extra={})=>part(givens.filter(g=>g!=='x ∈ U'),null,`(${left}) ⊆ (${right})`,{
  flow:'goals',conclusion:`${left} ⊆ ${right}`,...extra});
function inclusion(title,givens,left,right,hint,extra={}){return {title,target:`${left} ⊆ ${right}`,hint,parts:[inc(givens,left,right,extra)]};}
function equality(title,givens,left,right,hint,extra={}){
  const rules=extra.rules||defaults.rules;
  return {title,target:`${left} = ${right}`,hint,
    parts:[inc(givens,left,right,{...extra,title:'ההכלה הראשונה'}),inc(givens,right,left,{...extra,title:'ההכלה השנייה',goal:`(${left}) ⊇ (${right})`,conclusion:`${left} ⊇ ${right}`})],
    equivalence:[part(givens,`x ∈ (${left})`,`x ∈ (${right})`,{...extra,mode:'equivalence',intro:'יהי x. נראה שתנאי השייכות לשתי הקבוצות שקולים.',conclusion:`${left} = ${right}`,rules:rules.filter(r=>r.startsWith('eq:')||['equal-use','intersection','union','difference','complement','empty','symmetric','power'].includes(r))})]};
}
const withComplement={universe:'U',rules:[...defaults.rules,'complement']};
const relationConfig={sets:['A','B','R','S'],objects:['x'],rules:[...defaults.rules,'product','symmetric'],explicitDefinitions:['product'],intro:'נוכיח שכל איבר x של הקבוצה המתקבלת שייך ל־A × B. בכך נראה שכל איבר שלה הוא זוג סדור עם רכיב ראשון ב־A ורכיב שני ב־B.'};
const relationGivens=['R ⊆ A × B','S ⊆ A × B'];
const productSwapGivens=['A × B = B × A','a0 ∈ A','b0 ∈ B'];
const productSwapConfig={sets:['A','B'],objects:['x','a0','b0'],rules:[...BASIC_RULES,'product'],explicitDefinitions:['product'],intro:'מכיוון ששתי הקבוצות אינן ריקות, נבחר איברים קבועים a0 ∈ A ו־b0 ∈ B. אין מניחים שהם שווים. בהוכחת כל הכלה בוחרים איבר שרירותי נוסף, למשל x.'};
export const SET_PROOFS={
  'product-commutation':{title:'שוויון קבוצות משוויון המכפלות בסדר הפוך',target:'A = B',hint:'להוכחת A ⊆ B, קחו x ∈ A וצרפו אליו את b0 ∈ B. השתמשו בשוויון המכפלות ובדקו לאיזו קבוצה שייך הרכיב הראשון. להכלה השנייה השתמשו ב־a0 ∈ A ובאיבר שרירותי של B.',parts:[
    inc(productSwapGivens,'A','B',{...productSwapConfig,title:'ההכלה הראשונה'}),
    inc(productSwapGivens,'B','A',{...productSwapConfig,title:'ההכלה השנייה'}),
  ]},
  'relation-union':inclusion('איחוד יחסים',relationGivens,'R ∪ S','A × B','יהי x ∈ R ∪ S. לפי הגדרת האיחוד x ∈ R או x ∈ S. בכל מקרה, ההכלה הנתונה המתאימה נותנת x ∈ A × B.',relationConfig),
  'relation-intersection':inclusion('חיתוך יחסים',relationGivens,'R ∩ S','A × B','איבר ששייך לחיתוך שייך בפרט ל־R. השתמשו בכך ש־R מוכל במכפלה A × B.',relationConfig),
  'relation-difference':inclusion('הפרש יחסים',relationGivens,'R ∖ S','A × B','פתחו את הגדרת ההפרש. השייכות ל־R וההכלה הנתונה נותנות שייכות למכפלה.',relationConfig),
  'relation-complement':inclusion('משלים יחס ביחס למכפלה',['R ⊆ A × B'],'(A × B) ∖ R','A × B','לפי הגדרת ההפרש, כל איבר ב־(A × B) ∖ R כבר שייך למכפלה. המשלים כאן נלקח ביחס ל־A × B.',relationConfig),
  'relation-symmetric-difference':inclusion('הפרש סימטרי של יחסים',relationGivens,'R △ S','A × B','איבר בהפרש הסימטרי שייך ל־R ולא ל־S, או ל־S ולא ל־R. בכל מקרה השתמשו בשייכות ובהכלה המתאימות.',relationConfig),
  'inclusion-chain':inclusion('שרשרת הכלות',['A ⊆ B','B ⊆ C'],'A','C','פתחו את הגדרת ההכלה במטרה. עקבו אחר איבר כלשהו באמצעות שתי ההכלות הנתונות.'),
  'intersection-target':inclusion('שתי דרישות לאותו איבר',['A ⊆ B','A ⊆ C'],'A','B ∩ C','כדי להגיע לחיתוך, הראו בנפרד שייכות ל־B ול־C.'),
  'union-target':inclusion('הכלת איחוד בקבוצה',['A ⊆ C','B ⊆ C'],'A ∪ B','C','לפי הגדרת האיחוד, x שייך ל־A או ל־B. בכל מקרה הוכיחו x ∈ C. סיימו כל מקרה עם אותה מסקנה, ואז הסיקו x ∈ C באיחוד המקרים. אפשר גם להשתמש בגרירות שמתקבלות מההכלות הנתונות.'),
  'mixed-union':inclusion('וגם, ואז או',[],'A ∩ (B ∪ C)','(A ∩ B) ∪ C','פצלו את השייכות לחיתוך. מן השייכות לאיחוד מתקבלים שני מקרים.'),
  'double-difference':equality('הפרש בתוך הפרש',[],'A ∖ (A ∖ B)','A ∩ B','פתחו את הגדרת ההפרש לתנאי השייכות המלא: שייכות לראשונה וגם אי־שייכות לשנייה. חילוץ אחד החלקים הוא צעד נפרד של הוצאת חלק מ״וגם״.',{explicitDefinitions:['difference']}),
  'proof-union':inclusion('מהאיחוד אל איחוד גדול יותר',['A ⊆ B'],'A ∪ C','B ∪ C','בשני המקרים אפשר להגיע לאיחוד המבוקש, אך לאותו מקור אין תפקיד בשניהם.'),
  'proof-demorgan':equality('דה מורגן בקבוצות',[],'(A ∪ B)ᶜ','Aᶜ ∩ Bᶜ','פענחו את המשלים ואת האיחוד; שלילת ״או״ נותנת ״וגם״ של שתי השלילות.',withComplement),
  'complement-inclusion':inclusion('הכיוון מתהפך במשלים',['A ⊆ B'],'Bᶜ','Aᶜ','מאיבר שאינו ב־B אפשר להסיק שאינו ב־A. בעזרת הגדרת המשלים אפשר לעבור ישירות מאי־שייכות לקבוצה לשייכות למשלים שלה.',withComplement),
  'hw-intersection':{title:'משתמשים בשני הנתונים',target:'x ∈ A ∩ C',hint:'הוציאו משייכות לחיתוך את שתי השייכויות. איזו מהן מאפשרת להשתמש בהכלה?',parts:[part(['x ∈ A ∩ B','B ⊆ C'],null,'x ∈ A ∩ C')]},
  'hw-union':inclusion('די באחד הצדדים',[],'A ∩ B','A ∪ C','לא נדרש להוכיח שייכות ל־C. איזה חלק מהנתון מספיק?'),
  'hw-absorption':{title:'שוויון והכלה — שני הכיוונים',target:'(A ∩ B = A) ↔ (A ⊆ B)',hint:'בכיוון הראשון משתמשים בשוויון הנתון. בכיוון השני מוכיחים שתי הכלות.',parts:[
    inc(['A ∩ B = A'],'A','B',{title:'מן השוויון אל ההכלה'}),
    inc(['A ⊆ B'],'A ∩ B','A',{title:'מן ההכלה אל השוויון: הכלה ראשונה'}),
    inc(['A ⊆ B'],'A','A ∩ B',{title:'מן ההכלה אל השוויון: הכלה שנייה'}),
  ]},
  'hw-difference':inclusion('מוציאים יותר, נשאר פחות',['A ⊆ B'],'C ∖ B','C ∖ A','מן ההכלה ומאי־שייכות ל־B אפשר להסיק אי־שייכות ל־A. אפשר גם להוכיח זאת בדרך השלילה.'),
  'hw-witness':{title:'אותו איבר מפריך גם את ההכלה השנייה',target:'(x ∈ B) ∧ (x ∉ C)',hint:'השתמשו באיבר הנתון. אין צורך לחפש איבר חדש.',parts:[part(['A ⊆ B','x ∈ A','x ∉ C'],null,'(x ∈ B) ∧ (x ∉ C)',{conclusion:'האיבר x שייך ל־B ואינו שייך ל־C, ולכן B אינה מוכלת ב־C.'})]},
  'hw-demorgan':equality('הפרש של איחוד',[],'A ∖ (B ∪ C)','(A ∖ B) ∩ (A ∖ C)','השתמשו בהגדרת ההפרש, בהגדרת האיחוד ובדה מורגן.'),
  'hw-union-diff':inclusion('הכלה אינה בהכרח שוויון',[],'(A ∪ B) ∖ C','A ∪ (B ∖ C)','חלקו למקרים על פי השייכות לאיחוד. אי־השייכות ל־C נתונה בשני המקרים.'),
  'hw-difference-cases':inclusion('בוחרים בעצמנו את המקרים',[],'A ∖ C','(A ∖ B) ∪ (B ∖ C)','חלקו לפי השאלה אם x שייך ל־B. הטענה ושלילתה מכסות את כל האפשרויות.'),
  'hw-association':equality('איך הסוגריים משפיעים?',[],'(A ∖ B) ∖ C','A ∖ (B ∪ C)','בשני הצדדים יש שייכות ל־A ואי־שייכות לכל אחת מן הקבוצות האחרות.'),
};

// Restrict the reference bank to definitions introduced before each activity.
for(const id of ['inclusion-chain'])for(const p of SET_PROOFS[id].parts)p.rules=p.rules.filter(r=>!['intersection','union','difference','subset-chain'].includes(r));
for(const id of ['intersection-target'])for(const p of SET_PROOFS[id].parts)p.rules=p.rules.filter(r=>!['union','difference'].includes(r));
for(const id of ['union-target','mixed-union','proof-union'])for(const p of SET_PROOFS[id].parts)p.rules=p.rules.filter(r=>r!=='difference');
// Later exercises may cite the set laws already stated in the chapter.
for(const [id,exercise]of Object.entries(SET_PROOFS))if((id.startsWith('hw-')&&!['hw-witness','hw-intersection','hw-union','hw-absorption'].includes(id))||['proof-union','mixed-union'].includes(id)){
  for(const p of [...exercise.parts,...(exercise.equivalence||[])]){
    p.rules=[...p.rules,'set-commute','set-associate','set-distribute','set-empty'];
    if(p.universe&&id!=='proof-demorgan')p.rules.push('set-demorgan','set-double-complement');
  }
}

// This first set-law proof translates membership through logical equivalences.
SET_PROOFS['proof-demorgan'].defaultMethod='equivalence';

// Additional practice chooses its own prerequisite rules.
Object.assign(SET_PROOFS,CHAPTER2_PROOFS,RELATION_DRILL_PROOFS);
