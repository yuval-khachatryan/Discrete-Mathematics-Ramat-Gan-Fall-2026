import {CHAPTER2_MODELS} from './chapter2-drill-proofs.js';
import {RELATION_DRILL_MODELS} from './relation-drill-proofs.js';
import {SET_PROOFS} from './set-proof-exercises.js';
import {parseStatement,expandSubset,show,unfold} from './set-proof-syntax.js';
export const step=(rule,formula,...sources)=>({rule,formula,sources});
export const MODELS={
 'product-commutation':[
  [step('and-in','(x ∈ A) ∧ (b0 ∈ B)','S1','G3'),step('product','(x,b0) ∈ A × B','S2'),step('equal-use','(x,b0) ∈ B × A','G1','S3'),step('product','(x ∈ B) ∧ (b0 ∈ A)','S4'),step('and-out','x ∈ B','S5')],
  [step('and-in','(a0 ∈ A) ∧ (x ∈ B)','G2','S1'),step('product','(a0,x) ∈ A × B','S2'),step('equal-use','(a0,x) ∈ B × A','G1','S3'),step('product','(a0 ∈ B) ∧ (x ∈ A)','S4'),step('and-out','x ∈ A','S5')],
 ],
 'inclusion-chain':[[step('subset-use','x ∈ B','G1','S1'),step('subset-use','x ∈ C','G2','S2')]],
 'hw-intersection':[[step('intersection','x ∈ B','G1'),step('subset-use','x ∈ C','G2','S1'),step('intersection','x ∈ A','G1'),step('intersection','x ∈ A ∩ C','S2','S3')]],
 'intersection-target':[[step('subset-use','x ∈ B','G1','S1'),step('subset-use','x ∈ C','G2','S1'),step('intersection','x ∈ B ∩ C','S2','S3')]],
 'hw-union':[[step('intersection','x ∈ A','S1'),step('union','x ∈ A ∪ C','S2')]],
 'union-target':[[step('union','(x ∈ A) ∨ (x ∈ B)','S1'),step('assume','x ∈ A'),step('subset-use','x ∈ C','G1','S3'),step('case-close','x ∈ C','S3','S4'),step('assume','x ∈ B'),step('subset-use','x ∈ C','G2','S6'),step('case-close','x ∈ C','S6','S7'),step('cases','x ∈ C','S2','S5','S8')]],
 'hw-difference':[[step('difference','x ∈ C','S1'),step('difference','x ∉ B','S1'),step('subset-negative','x ∉ A','G1','S3'),step('difference','x ∈ C ∖ A','S2','S4')]],
 'double-difference':[
  [step('difference','(x ∈ A) ∧ (x ∉ (A ∖ B))','S1'),
   step('and-out','x ∈ A','S2'),step('and-out','x ∉ (A ∖ B)','S2'),
   step('difference','¬((x ∈ A) ∧ (x ∉ B))','S4'),
   step('eq:demorgan','(x ∉ A) ∨ ¬¬(x ∈ B)','S5'),
   step('eq:double','(x ∉ A) ∨ (x ∈ B)','S6'),
   step('or-out','x ∈ B','S7','S3'),
   step('and-in','(x ∈ A) ∧ (x ∈ B)','S3','S8'),
   step('intersection','x ∈ A ∩ B','S9')],
  [step('intersection','(x ∈ A) ∧ (x ∈ B)','S1'),
   step('and-out','x ∈ A','S2'),step('and-out','x ∈ B','S2'),
   step('assume','x ∈ A ∖ B'),
   step('difference','(x ∈ A) ∧ (x ∉ B)','S5'),
   step('and-out','x ∉ B','S6'),step('false','F','S4','S7'),
   step('raa','x ∉ (A ∖ B)','S5','S8'),
   step('and-in','(x ∈ A) ∧ (x ∉ (A ∖ B))','S3','S9'),
   step('difference','x ∈ A ∖ (A ∖ B)','S10')],
 ],
 'hw-witness':[[step('subset-use','x ∈ B','G1','G2'),step('and-in','(x ∈ B) ∧ (x ∉ C)','S1','G3')]],
 'hw-absorption':[
  [step('equal-use','x ∈ A ∩ B','G1','S1'),step('intersection','x ∈ B','S2')],
  [step('intersection','x ∈ A','S1')],
  [step('subset-use','x ∈ B','G1','S1'),step('intersection','x ∈ A ∩ B','S1','S2')],
 ],
};
function build(fn){const steps=[];const add=(r,f,...refs)=>{steps.push(step(r,f,...refs));return 'S'+(steps.length+1);};fn(add);return steps;}
MODELS['relation-union']=[build(add=>{
 const disj=add('union','(x ∈ R) ∨ (x ∈ S)','S1');
 const r=add('assume','x ∈ R'),p=add('subset-use','x ∈ A × B','G1',r),first=add('case-close','x ∈ A × B',r,p);
 const s=add('assume','x ∈ S'),q=add('subset-use','x ∈ A × B','G2',s),second=add('case-close','x ∈ A × B',s,q);
 add('cases','x ∈ A × B',disj,first,second);
})];
MODELS['relation-intersection']=[build(add=>{
 const r=add('intersection','x ∈ R','S1');add('subset-use','x ∈ A × B','G1',r);
})];
MODELS['relation-difference']=[build(add=>{
 const r=add('difference','x ∈ R','S1');add('subset-use','x ∈ A × B','G1',r);
})];
MODELS['relation-complement']=[build(add=>{
 add('difference','x ∈ A × B','S1');
})];
MODELS['relation-symmetric-difference']=[build(add=>{
 const disj=add('symmetric','((x ∈ R) ∧ (x ∉ S)) ∨ ((x ∉ R) ∧ (x ∈ S))','S1');
 const r=add('assume','(x ∈ R) ∧ (x ∉ S)'),inR=add('and-out','x ∈ R',r),p=add('subset-use','x ∈ A × B','G1',inR),first=add('case-close','x ∈ A × B',r,p);
 const s=add('assume','(x ∉ R) ∧ (x ∈ S)'),inS=add('and-out','x ∈ S',s),q=add('subset-use','x ∈ A × B','G2',inS),second=add('case-close','x ∈ A × B',s,q);
 add('cases','x ∈ A × B',disj,first,second);
})];
MODELS['proof-union']=[build(add=>{
 const disj=add('union','(x ∈ A) ∨ (x ∈ C)','S1');
 const a=add('assume','x ∈ A'),b=add('subset-use','x ∈ B','G1',a),c=add('union','x ∈ B ∪ C',b),first=add('case-close','x ∈ B ∪ C',a,c);
 const d=add('assume','x ∈ C'),e=add('union','x ∈ B ∪ C',d),second=add('case-close','x ∈ B ∪ C',d,e);
 add('cases','x ∈ B ∪ C',disj,first,second);
})];
MODELS['mixed-union']=[build(add=>{
 const a=add('intersection','x ∈ A','S1'),bc=add('intersection','x ∈ B ∪ C','S1'),disj=add('union','(x ∈ B) ∨ (x ∈ C)',bc);
 const b=add('assume','x ∈ B'),ab=add('intersection','x ∈ A ∩ B',a,b),out=add('union','x ∈ (A ∩ B) ∪ C',ab),first=add('case-close','x ∈ (A ∩ B) ∪ C',b,out);
 const c=add('assume','x ∈ C'),out2=add('union','x ∈ (A ∩ B) ∪ C',c),second=add('case-close','x ∈ (A ∩ B) ∪ C',c,out2);
 add('cases','x ∈ (A ∩ B) ∪ C',disj,first,second);
})];
MODELS['hw-union-diff']=[build(add=>{
 const ab=add('difference','x ∈ A ∪ B','S1'),nc=add('difference','x ∉ C','S1'),disj=add('union','(x ∈ A) ∨ (x ∈ B)',ab);
 const a=add('assume','x ∈ A'),r=add('union','x ∈ A ∪ (B ∖ C)',a),first=add('case-close','x ∈ A ∪ (B ∖ C)',a,r);
 const b=add('assume','x ∈ B'),d=add('difference','x ∈ B ∖ C',b,nc),r2=add('union','x ∈ A ∪ (B ∖ C)',d),second=add('case-close','x ∈ A ∪ (B ∖ C)',b,r2);
 add('cases','x ∈ A ∪ (B ∖ C)',disj,first,second);
})];
MODELS['hw-difference-cases']=[build(add=>{
 const a=add('difference','x ∈ A','S1'),nc=add('difference','x ∉ C','S1');
 const b=add('assume','x ∈ B'),bc=add('difference','x ∈ B ∖ C',b,nc),r=add('union','x ∈ (A ∖ B) ∪ (B ∖ C)',bc),first=add('case-close','x ∈ (A ∖ B) ∪ (B ∖ C)',b,r);
 const nb=add('assume','x ∉ B'),ab=add('difference','x ∈ A ∖ B',a,nb),r2=add('union','x ∈ (A ∖ B) ∪ (B ∖ C)',ab),second=add('case-close','x ∈ (A ∖ B) ∪ (B ∖ C)',nb,r2);
 add('cases','x ∈ (A ∖ B) ∪ (B ∖ C)',first,second);
})];
MODELS['hw-demorgan']=[build(add=>{
 const a=add('difference','x ∈ A','S1'),not=add('difference','x ∉ B ∪ C','S1'),n=add('union','¬((x ∈ B) ∨ (x ∈ C))',not),both=add('eq:demorgan','(x ∉ B) ∧ (x ∉ C)',n),nb=add('and-out','x ∉ B',both),nc=add('and-out','x ∉ C',both),ab=add('difference','x ∈ A ∖ B',a,nb),ac=add('difference','x ∈ A ∖ C',a,nc);add('intersection','x ∈ (A ∖ B) ∩ (A ∖ C)',ab,ac);
}),build(add=>{
 const ab=add('intersection','x ∈ A ∖ B','S1'),ac=add('intersection','x ∈ A ∖ C','S1'),a=add('difference','x ∈ A',ab),nb=add('difference','x ∉ B',ab),nc=add('difference','x ∉ C',ac),both=add('and-in','(x ∉ B) ∧ (x ∉ C)',nb,nc),n=add('eq:demorgan','¬((x ∈ B) ∨ (x ∈ C))',both),not=add('union','x ∉ B ∪ C',n);add('difference','x ∈ A ∖ (B ∪ C)',a,not);
})];
MODELS['proof-demorgan']=[build(add=>{
 const not=add('complement','x ∉ A ∪ B','S1'),n=add('union','¬((x ∈ A) ∨ (x ∈ B))',not),both=add('eq:demorgan','(x ∉ A) ∧ (x ∉ B)',n),na=add('and-out','x ∉ A',both),nb=add('and-out','x ∉ B',both),a=add('complement','x ∈ Aᶜ',na),b=add('complement','x ∈ Bᶜ',nb);add('intersection','x ∈ Aᶜ ∩ Bᶜ',a,b);
}),build(add=>{
 const a=add('intersection','x ∈ Aᶜ','S1'),b=add('intersection','x ∈ Bᶜ','S1'),na=add('complement','x ∉ A',a),nb=add('complement','x ∉ B',b),both=add('and-in','(x ∉ A) ∧ (x ∉ B)',na,nb),n=add('eq:demorgan','¬((x ∈ A) ∨ (x ∈ B))',both),not=add('union','x ∉ A ∪ B',n);add('complement','x ∈ (A ∪ B)ᶜ',not);
})];
MODELS['hw-association']=[build(add=>{
 const ab=add('difference','x ∈ A ∖ B','S1'),nc=add('difference','x ∉ C','S1'),a=add('difference','x ∈ A',ab),nb=add('difference','x ∉ B',ab),both=add('and-in','(x ∉ B) ∧ (x ∉ C)',nb,nc),n=add('eq:demorgan','¬((x ∈ B) ∨ (x ∈ C))',both),not=add('union','x ∉ B ∪ C',n);add('difference','x ∈ A ∖ (B ∪ C)',a,not);
}),build(add=>{
 const a=add('difference','x ∈ A','S1'),not=add('difference','x ∉ B ∪ C','S1'),n=add('union','¬((x ∈ B) ∨ (x ∈ C))',not),both=add('eq:demorgan','(x ∉ B) ∧ (x ∉ C)',n),nb=add('and-out','x ∉ B',both),nc=add('and-out','x ∉ C',both),ab=add('difference','x ∈ A ∖ B',a,nb);add('difference','x ∈ (A ∖ B) ∖ C',ab,nc);
})];
MODELS['complement-inclusion']=[build(add=>{
 const notB=add('complement','x ∉ B','S1');
 const a=add('assume','x ∈ A'),b=add('subset-use','x ∈ B','G1',a),contradiction=add('false','F',b,notB);
 const na=add('raa','x ∉ A',a,contradiction);add('complement','x ∈ Aᶜ',na);
})];

// The learner explicitly opens and closes the arbitrary-element proof.
export function wrapInclusion(config,body,variable='x'){
 if(config.pairVariable){
  const quantified=expandSubset(parseStatement(config.goal),config.pairVariable),components=show(unfold(quantified,'product'));
  return [
   {kind:'restate-goal',rule:'subset-definition',formula:show(quantified),sources:[]},
   {kind:'restate-goal',rule:'product',formula:components,sources:[]},
   {rule:'open-forall',formula:components,variable:config.pairVariable,style:'member',sources:[]},...body,
   step('close-forall',components,'S1','S'+(body.length+1)),
   {kind:'match-goal',target:'R',rule:'goal-chain',formula:config.goal,sources:['S'+(body.length+2)]}
  ];
 }
 const quantified=show(expandSubset(parseStatement(config.goal),variable));
 return [{rule:'open-forall',formula:quantified,variable,style:'member',sources:[]},...body,
  step('close-forall',quantified,'S1','S'+(body.length+1)),
  step('subset-definition',config.goal,'S'+(body.length+2))];
}
for(const [id,parts]of Object.entries(MODELS))MODELS[id]=parts.map((body,i)=>SET_PROOFS[id].parts[i].flow==='goals'?wrapInclusion(SET_PROOFS[id].parts[i],body):body);

export const EQUIVALENCE_MODELS={
 'proof-demorgan':[[
  step('complement','x ∉ (A ∪ B)','S1'),
  step('union','¬((x ∈ A) ∨ (x ∈ B))','S2'),
  step('eq:demorgan','(x ∉ A) ∧ (x ∉ B)','S3'),
  step('complement','(x ∈ Aᶜ) ∧ (x ∈ Bᶜ)','S4'),
  step('intersection','x ∈ Aᶜ ∩ Bᶜ','S5'),
 ]],
};

// Additional solutions use the same lecture rules and are checked before display.
// Each entry has the same part order as SET_PROOFS[id].parts.
const ALTERNATIVE_MODELS={
 'union-target':[{id:'given-implications',title:'שימוש בגרירות ללא פתיחת מקרים',models:[build(add=>{
  const either=add('union','(x ∈ A) ∨ (x ∈ B)','S1');
  const allA=add('subset-definition','∀t ∈ A (t ∈ C)','G1'),fromA=add('forall-use','(x ∈ A) → (x ∈ C)',allA);
  const allB=add('subset-definition','∀t ∈ B (t ∈ C)','G2'),fromB=add('forall-use','(x ∈ B) → (x ∈ C)',allB);
  add('cases','x ∈ C',either,fromA,fromB);
 })]},{id:'implications',title:'הגדרת ההכלה ושקילויות לוגיות',models:[build(add=>{
  const either=add('union','(x ∈ A) ∨ (x ∈ B)','S1');
  const allA=add('subset-definition','∀t ∈ A (t ∈ C)','G1'),fromA=add('forall-use','(x ∈ A) → (x ∈ C)',allA);
  const allB=add('subset-definition','∀t ∈ B (t ∈ C)','G2'),fromB=add('forall-use','(x ∈ B) → (x ∈ C)',allB);
  const both=add('and-in','((x ∈ A) → (x ∈ C)) ∧ ((x ∈ B) → (x ∈ C))',fromA,fromB);
  const ors=add('eq:implication','((x ∉ A) ∨ (x ∈ C)) ∧ ((x ∉ B) ∨ (x ∈ C))',both);
  const reordered=add('eq:commute','((x ∈ C) ∨ (x ∉ A)) ∧ ((x ∈ C) ∨ (x ∉ B))',ors);
  const factored=add('eq:distribute','(x ∈ C) ∨ ((x ∉ A) ∧ (x ∉ B))',reordered);
  const left=add('eq:commute','((x ∉ A) ∧ (x ∉ B)) ∨ (x ∈ C)',factored);
  const negated=add('eq:demorgan','¬((x ∈ A) ∨ (x ∈ B)) ∨ (x ∈ C)',left);
  const implication=add('eq:implication','((x ∈ A) ∨ (x ∈ B)) → (x ∈ C)',negated);
  add('mp','x ∈ C',implication,either);
 })]}],
 'complement-inclusion':[{id:'contrapositive',title:'שימוש בגרירה הנגדית',models:[build(add=>{
  const notB=add('complement','x ∉ B','S1');
  const all=add('subset-definition','∀t ∈ A (t ∈ B)','G1'),implication=add('forall-use','(x ∈ A) → (x ∈ B)',all);
  const contraposition=add('eq:contrapositive','(x ∉ B) → (x ∉ A)',implication),notA=add('mp','x ∉ A',contraposition,notB);
  add('complement','x ∈ Aᶜ',notA);
 })]},{id:'negated-complement',title:'הנחת אי־שייכות למשלים והגעה לסתירה',models:[build(add=>{
  const notB=add('complement','x ∉ B','S1'),notComplement=add('assume','x ∉ Aᶜ');
  const doubleNegative=add('complement','¬¬(x ∈ A)',notComplement),inA=add('eq:double','x ∈ A',doubleNegative);
  const all=add('subset-definition','∀t ∈ A (t ∈ B)','G1'),inB=add('forall-use','x ∈ B',all,inA);
  const contradiction=add('false','F',inB,notB);add('raa','x ∈ Aᶜ',notComplement,contradiction);
 })]}],
 'hw-difference':[{id:'contradiction',title:'הוכחה בדרך השלילה לאי־השייכות',models:[build(add=>{
  const inC=add('difference','x ∈ C','S1'),notB=add('difference','x ∉ B','S1');
  const inA=add('assume','x ∈ A'),inB=add('subset-use','x ∈ B','G1',inA),contradiction=add('false','F',inB,notB);
  const notA=add('raa','x ∉ A',inA,contradiction);add('difference','x ∈ C ∖ A',inC,notA);
 })]}],
};
for(const [id,variants]of Object.entries(ALTERNATIVE_MODELS))for(const variant of variants){
 variant.models=variant.models.map((body,i)=>SET_PROOFS[id].parts[i].flow==='goals'?wrapInclusion(SET_PROOFS[id].parts[i],body):body);
}
EQUIVALENCE_MODELS['double-difference']=[[
 step('difference','(x ∈ A) ∧ ¬((x ∈ A) ∧ (x ∉ B))','S1'),
 step('eq:demorgan','(x ∈ A) ∧ ((x ∉ A) ∨ ¬¬(x ∈ B))','S2'),
 step('eq:double','(x ∈ A) ∧ ((x ∉ A) ∨ (x ∈ B))','S3'),
 step('eq:distribute','((x ∈ A) ∧ (x ∉ A)) ∨ ((x ∈ A) ∧ (x ∈ B))','S4'),
 step('eq:contradiction','F ∨ ((x ∈ A) ∧ (x ∈ B))','S5'),
 step('eq:identity','(x ∈ A) ∧ (x ∈ B)','S6'),
 step('intersection','x ∈ A ∩ B','S7'),
]];
EQUIVALENCE_MODELS['hw-association']=[[
 step('difference','((x ∈ A) ∧ (x ∉ B)) ∧ (x ∉ C)','S1'),
 step('eq:associate','(x ∈ A) ∧ ((x ∉ B) ∧ (x ∉ C))','S2'),
 step('eq:demorgan','(x ∈ A) ∧ ¬((x ∈ B) ∨ (x ∈ C))','S3'),
 step('union','(x ∈ A) ∧ (x ∉ B ∪ C)','S4'),
 step('difference','x ∈ A ∖ (B ∪ C)','S5'),
]];
const defaultTitles={
 'union-target':'הוכחה לפי מקרים',
 'relation-union':'הוכחה לפי מקרים',
 'relation-symmetric-difference':'הוכחה לפי מקרים',
 'mixed-union':'הוכחה לפי מקרים',
 'proof-union':'הוכחה לפי מקרים',
 'hw-union-diff':'הוכחה לפי מקרים',
 'hw-difference-cases':'הוכחה לפי שייכות או אי־שייכות ל־B',
 'complement-inclusion':'הוכחה בדרך השלילה לאי־השייכות',
 'hw-difference':'שימוש בגרירה הנגדית',
};
export function getSetProofVariants(id,method='inclusions'){
 const models=method==='equivalence'?EQUIVALENCE_MODELS[id]:MODELS[id];
 if(!models)return [];
 return [{id:'default',title:method==='equivalence'?'שקילות של תנאי השייכות':defaultTitles[id]||'הוכחה ישירה',models},...(method==='equivalence'?[]:ALTERNATIVE_MODELS[id]||[])];
}

// These models already include all quantifier openings and closings.
Object.assign(MODELS,CHAPTER2_MODELS,RELATION_DRILL_MODELS);
