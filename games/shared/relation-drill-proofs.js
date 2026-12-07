// Additional Chapter 3 practice: authored proof configurations and checked examples.
import {BASIC_RULES} from './set-proof-checker.js';
const rules=[...BASIC_RULES,'intersection','union','difference','product','empty'];
const base={sets:['A','B','C','D','R','S','T'],objects:[],rules,flow:'goals'};
const part=(givens,goal,intro='')=>({...base,givens,goal,intro});
const inc=(givens,left,right)=>part(givens,`(${left}) ⊆ (${right})`);
const ref=(R,A='A')=>`∀x ∈ ${A} ((x,x) ∈ ${R})`;
const sym=(R,A='A')=>`∀x ∈ ${A} (∀y ∈ ${A} (((x,y) ∈ ${R}) → ((y,x) ∈ ${R})))`;
const anti=(R,A='A')=>`∀x ∈ ${A} (∀y ∈ ${A} ((((x,y) ∈ ${R}) ∧ ((y,x) ∈ ${R})) → (x = y)))`;
const trans=(R,A='A')=>`∀x ∈ ${A} (∀y ∈ ${A} (∀z ∈ ${A} ((((x,y) ∈ ${R}) ∧ ((y,z) ∈ ${R})) → ((x,z) ∈ ${R}))))`;
const theorem=(title,parts,hint)=>({title,target:parts.map(p=>p.goal).join('; '),parts,hint});
const equality=(title,left,right)=>({...theorem(title,[inc([],left,right),inc([],right,left)],'אפשר להוכיח שתי הכלות או שקילות של תנאי השייכות. השתמשו בהגדרות המכפלה והפעולה על הקבוצות.'),target:`${left} = ${right}`});
export const RELATION_DRILL_PROOFS={
 'drill-product-union':equality('מכפלה קרטזית ואיחוד','A × (B ∪ C)','(A × B) ∪ (A × C)'),
 'drill-product-difference':equality('מכפלה קרטזית והפרש','A × (B ∖ C)','(A × B) ∖ (A × C)'),
 'drill-product-intersections':equality('חיתוך של שתי מכפלות','(A × B) ∩ (C × D)','(A ∩ C) × (B ∩ D)'),
 'drill-subrelation':theorem('תת־קבוצה של יחס',[inc(['T ⊆ R','R ⊆ A × B'],'T','A × B')],'פתחו את הגדרת ההכלה ועברו דרך R.'),
 'drill-relation-enlarge':theorem('הגדלת הקבוצות של יחס',[inc(['R ⊆ A × B','A ⊆ C','B ⊆ D'],'R','C × D')],'בחרו זוג מתוך R. השתמשו בהכלות הנתונות עבור כל רכיב בנפרד.'),
 'drill-relation-restrict':theorem('צמצום יחס לקבוצה',[inc(['R ⊆ A × A','B ⊆ A'],'R ∩ (B × B)','B × B')],'השייכות לחיתוך נותנת שייכות למכפלה המבוקשת.'),
 'drill-reflexive-upward':theorem('הוספת זוגות ליחס רפלקסיבי',[part(['R ⊆ S','S ⊆ A × A',ref('R')],ref('S'))],'פתחו את המטרה: יהי a ∈ A. הרפלקסיביות של R נותנת את הזוג (a,a), וההכלה מעבירה אותו ל־S.'),
 'drill-symmetric-intersection':theorem('חיתוך יחסים סימטריים',[part([sym('R'),sym('S')],sym('(R ∩ S)'))],'נניח שהזוג שייך לשני היחסים. הפכו אותו בכל יחס בנפרד, ואז חזרו לחיתוך.'),
 'drill-symmetric-difference':theorem('הפרש יחסים סימטריים',[part([sym('R'),sym('S')],sym('(R ∖ S)'))],'מן השייכות ל־R הסיקו שייכות של הזוג ההפוך. אם הזוג ההפוך שייך ל־S, סימטריות S תיתן סתירה.'),
 'drill-antisymmetric-intersection':theorem('חיתוך עם יחס אנטי־סימטרי',[part([anti('R')],anti('(R ∩ S)'))],'שני זוגות הפוכים בחיתוך שייכים בפרט ל־R. אין צורך בהנחת אנטי־סימטריות על S.'),
 'drill-symmetric-transitive-loops':theorem('לולאות ביחס סימטרי וטרנזיטיבי',[part([sym('R'),trans('R')],'∀x ∈ A (∀y ∈ A (((x,y) ∈ R) → (((x,x) ∈ R) ∧ ((y,y) ∈ R))))')],'הפכו את הזוג באמצעות סימטריות. השתמשו בזוג ובזוג ההפוך בשני הסדרים.'),
 'drill-order-restrict':theorem('צמצום יחס סדר',[part(['B ⊆ A',ref('R')],ref('(R ∩ (B × B))','B')),part(['B ⊆ A',anti('R')],anti('(R ∩ (B × B))','B')),part(['B ⊆ A',trans('R')],trans('(R ∩ (B × B))','B'))],'בדקו כל תכונה בנפרד על B. הזוגות החדשים צריכים להשתייך גם ל־R וגם ל־B × B.'),
 'drill-equivalence-restrict':theorem('צמצום יחס שקילות',[part(['B ⊆ A',ref('R')],ref('(R ∩ (B × B))','B')),part(['B ⊆ A',sym('R')],sym('(R ∩ (B × B))','B')),part(['B ⊆ A',trans('R')],trans('(R ∩ (B × B))','B'))],'בדקו רפלקסיביות, סימטריות וטרנזיטיביות על B; בכל שלב זכרו ששני הרכיבים נמצאים ב־B.'),
 'drill-equivalence-intersection':theorem('חיתוך של יחסי שקילות',[
  part(['T = R ∩ S','R ⊆ A × A','S ⊆ A × A'],'T ⊆ A × A'),
  ...[ref,sym,trans].map(property=>part(['T = R ∩ S',property('R'),property('S')],property('T'))),
 ],'הנתונים והמטרה כתובים לפי ההגדרות. הראו ש־T הוא יחס על A, והוכיחו רפלקסיביות, סימטריות וטרנזיטיביות. אפשר לבחור באיזה תנאי להתחיל.'),
};
for(const p of Object.values(RELATION_DRILL_PROOFS))for(const c of p.parts)c.intro='הנתונים והמטרה שלהלן כתובים באמצעות ההגדרות. כתבו הוכחה, פתחו הנחות לפי הצורך וציינו נימוק לכל מעבר.';
function build(fn){const out=[];const add=(rule,formula,...sources)=>{out.push({rule,formula,sources});return 'S'+out.length;};fn(add);return out;}
function inclusion(left,right,fn,pair=true){return build(add=>{const v=pair?'(a,b)':'x',q=`∀${v} ∈ (${left}) (${v} ∈ (${right}))`;const start=add('open-forall',q);const result=fn(add,start,v);const closed=add('close-forall',q,start,result);add('subset-definition',`(${left}) ⊆ (${right})`,closed);});}
// open-forall accepts explicit binder names; all models use names fresh in their givens.
function fixOpenNames(steps){for(const s of steps)if(s.rule==='open-forall'){s.variable=s.formula.match(/^∀(\([^)]*\)|[a-z]+)/)[1];s.style='member';}return steps;}
function product(add,source,a='a',b='b',A='A',B='B'){const both=add('product',`(${a} ∈ ${A}) ∧ (${b} ∈ ${B})`,source);return [add('and-out',`${a} ∈ ${A}`,both),add('and-out',`${b} ∈ ${B}`,both)];}
function pairIn(add,a,b,A,B,ra,rb){const both=add('and-in',`(${a} ∈ ${A}) ∧ (${b} ∈ ${B})`,ra,rb);return add('product',`(${a},${b}) ∈ ${A} × ${B}`,both);}
export const RELATION_DRILL_MODELS={
 'drill-product-union':[
 inclusion('A × (B ∪ C)','(A × B) ∪ (A × C)',(add,s)=>{const [a,bc]=product(add,s,'a','b','A','(B ∪ C)'),disj=add('union','(b ∈ B) ∨ (b ∈ C)',bc);const b=add('assume','b ∈ B'),ab=pairIn(add,'a','b','A','B',a,b),u1=add('union','(a,b) ∈ (A × B) ∪ (A × C)',ab),c1=add('case-close','(a,b) ∈ (A × B) ∪ (A × C)',b,u1);const c=add('assume','b ∈ C'),ac=pairIn(add,'a','b','A','C',a,c),u2=add('union','(a,b) ∈ (A × B) ∪ (A × C)',ac),c2=add('case-close','(a,b) ∈ (A × B) ∪ (A × C)',c,u2);return add('cases','(a,b) ∈ (A × B) ∪ (A × C)',disj,c1,c2);}),
 inclusion('(A × B) ∪ (A × C)','A × (B ∪ C)',(add,s)=>{const disj=add('union','((a,b) ∈ A × B) ∨ ((a,b) ∈ A × C)',s),ends=[];for(const D of ['B','C']){const p=add('assume',`(a,b) ∈ A × ${D}`),[a,b]=product(add,p,'a','b','A',D),u=add('union','b ∈ B ∪ C',b),pair=pairIn(add,'a','b','A','(B ∪ C)',a,u);ends.push(add('case-close','(a,b) ∈ A × (B ∪ C)',p,pair));}return add('cases','(a,b) ∈ A × (B ∪ C)',disj,...ends);}),
 ],
 'drill-product-difference':[
 inclusion('A × (B ∖ C)','(A × B) ∖ (A × C)',(add,s)=>{const[a,bc]=product(add,s,'a','b','A','(B ∖ C)'),b=add('difference','b ∈ B',bc),nc=add('difference','b ∉ C',bc),ab=pairIn(add,'a','b','A','B',a,b),ass=add('assume','(a,b) ∈ A × C'),[,c]=product(add,ass,'a','b','A','C'),f=add('false','F',nc,c),nac=add('raa','(a,b) ∉ A × C',ass,f);return add('difference','(a,b) ∈ (A × B) ∖ (A × C)',ab,nac);}),
 inclusion('(A × B) ∖ (A × C)','A × (B ∖ C)',(add,s)=>{const ab=add('difference','(a,b) ∈ A × B',s),nac=add('difference','(a,b) ∉ A × C',s),[a,b]=product(add,ab),ass=add('assume','b ∈ C'),ac=pairIn(add,'a','b','A','C',a,ass),f=add('false','F',nac,ac),nc=add('raa','b ∉ C',ass,f),bc=add('difference','b ∈ B ∖ C',b,nc);return pairIn(add,'a','b','A','(B ∖ C)',a,bc);}),
 ],
 'drill-product-intersections':[
 inclusion('(A × B) ∩ (C × D)','(A ∩ C) × (B ∩ D)',(add,s)=>{const ab=add('intersection','(a,b) ∈ A × B',s),cd=add('intersection','(a,b) ∈ C × D',s),[a,b]=product(add,ab),[c,d]=product(add,cd,'a','b','C','D'),ac=add('intersection','a ∈ A ∩ C',a,c),bd=add('intersection','b ∈ B ∩ D',b,d);return pairIn(add,'a','b','(A ∩ C)','(B ∩ D)',ac,bd);}),
 inclusion('(A ∩ C) × (B ∩ D)','(A × B) ∩ (C × D)',(add,s)=>{const[ac,bd]=product(add,s,'a','b','(A ∩ C)','(B ∩ D)'),a=add('intersection','a ∈ A',ac),c=add('intersection','a ∈ C',ac),b=add('intersection','b ∈ B',bd),d=add('intersection','b ∈ D',bd),ab=pairIn(add,'a','b','A','B',a,b),cd=pairIn(add,'a','b','C','D',c,d);return add('intersection','(a,b) ∈ (A × B) ∩ (C × D)',ab,cd);}),
 ],
 'drill-subrelation':[inclusion('T','A × B',(add,s)=>{const r=add('subset-use','x ∈ R','G1',s);return add('subset-use','x ∈ A × B','G2',r);},false)],
 'drill-relation-enlarge':[inclusion('R','C × D',(add,s)=>{const ab=add('subset-use','(a,b) ∈ A × B','G1',s),[a,b]=product(add,ab),c=add('subset-use','a ∈ C','G2',a),d=add('subset-use','b ∈ D','G3',b);return pairIn(add,'a','b','C','D',c,d);})],
 'drill-relation-restrict':[inclusion('R ∩ (B × B)','B × B',(add,s)=>add('intersection','x ∈ B × B',s),false)],
};
function forallProof(config,fn){return build(add=>{const opens=[];let q=config.goal;for(const v of ['a','b','c']){if(!q.startsWith('∀'))break;const name=q.match(/^∀([a-z]+)/)[1];q=q.replace(new RegExp(`\\b${name}\\b`,'g'),v);const opening=add('open-forall',q);opens.push([opening,q,v]);q=q.slice(q.indexOf('(')+1,-1);}let result=fn(add,opens);for(const [opening,full]of opens.reverse())result=add('close-forall',full,opening,result);});}
function specialize(add,source,quantified,vars,members){let q=quantified;for(let i=0;i<vars.length;i++){const old=q.match(/^∀([a-z]+)/)[1];q=q.slice(q.indexOf('(')+1,-1).replace(new RegExp(`\\b${old}\\b`,'g'),vars[i]);source=add('forall-use',q,source,members[i]);}return source;}
function applySym(add,source,R,a,b,ma,mb,pair){const imp=specialize(add,source,sym(R),[a,b],[ma,mb]);return add('mp',`(${b},${a}) ∈ ${R}`,imp,pair);}
function applyTrans(add,source,R,a,b,c,ma,mb,mc,ab,bc){const imp=specialize(add,source,trans(R),[a,b,c],[ma,mb,mc]),both=add('and-in',`((${a},${b}) ∈ ${R}) ∧ ((${b},${c}) ∈ ${R})`,ab,bc);return add('mp',`(${a},${c}) ∈ ${R}`,imp,both);}
function condition(add,formula,fn){const assumption=add('assume',formula),result=fn(assumption);return add('conditional',`(${formula}) → (${result.formula})`,assumption,result.ref);}
const cfg=id=>RELATION_DRILL_PROOFS[id].parts[0];
RELATION_DRILL_MODELS['drill-reflexive-upward']=[forallProof(cfg('drill-reflexive-upward'),(add,[[a]])=>{const r=specialize(add,'G3',ref('R'),['a'],[a]);return add('subset-use','(a,a) ∈ S','G1',r);})];
RELATION_DRILL_MODELS['drill-symmetric-intersection']=[forallProof(cfg('drill-symmetric-intersection'),(add,[[a],[b]])=>condition(add,'(a,b) ∈ R ∩ S',p=>{const r=add('intersection','(a,b) ∈ R',p),s=add('intersection','(a,b) ∈ S',p),rr=applySym(add,'G1','R','a','b',a,b,r),ss=applySym(add,'G2','S','a','b',a,b,s);return{formula:'(b,a) ∈ R ∩ S',ref:add('intersection','(b,a) ∈ R ∩ S',rr,ss)};}))];
RELATION_DRILL_MODELS['drill-symmetric-difference']=[forallProof(cfg('drill-symmetric-difference'),(add,[[a],[b]])=>condition(add,'(a,b) ∈ R ∖ S',p=>{const r=add('difference','(a,b) ∈ R',p),ns=add('difference','(a,b) ∉ S',p),rr=applySym(add,'G1','R','a','b',a,b,r),ass=add('assume','(b,a) ∈ S'),ss=applySym(add,'G2','S','b','a',b,a,ass),f=add('false','F',ns,ss),nss=add('raa','(b,a) ∉ S',ass,f);return{formula:'(b,a) ∈ R ∖ S',ref:add('difference','(b,a) ∈ R ∖ S',rr,nss)};}))];
RELATION_DRILL_MODELS['drill-antisymmetric-intersection']=[forallProof(cfg('drill-antisymmetric-intersection'),(add,[[a],[b]])=>condition(add,'((a,b) ∈ R ∩ S) ∧ ((b,a) ∈ R ∩ S)',p=>{const ab=add('and-out','(a,b) ∈ R ∩ S',p),ba=add('and-out','(b,a) ∈ R ∩ S',p),r=add('intersection','(a,b) ∈ R',ab),rr=add('intersection','(b,a) ∈ R',ba),both=add('and-in','((a,b) ∈ R) ∧ ((b,a) ∈ R)',r,rr),imp=specialize(add,'G1',anti('R'),['a','b'],[a,b]);return{formula:'a = b',ref:add('mp','a = b',imp,both)};}))];
RELATION_DRILL_MODELS['drill-symmetric-transitive-loops']=[forallProof(cfg('drill-symmetric-transitive-loops'),(add,[[a],[b]])=>condition(add,'(a,b) ∈ R',p=>{const ba=applySym(add,'G1','R','a','b',a,b,p),aa=applyTrans(add,'G2','R','a','b','a',a,b,a,p,ba),bb=applyTrans(add,'G2','R','b','a','b',b,a,b,ba,p);return{formula:'((a,a) ∈ R) ∧ ((b,b) ∈ R)',ref:add('and-in','((a,a) ∈ R) ∧ ((b,b) ∈ R)',aa,bb)};}))];
function restrictModel(property,config){return forallProof(config,(add,opens)=>{const members=opens.map(([s])=>s),A=members.map((s,i)=>add('subset-use',`${'abc'[i]} ∈ A`,'G1',s));const Q='R ∩ (B × B)';if(property==='ref'){const r=specialize(add,'G2',ref('R'),['a'],A),bb=pairIn(add,'a','a','B','B',members[0],members[0]);return add('intersection',`(a,a) ∈ ${Q}`,r,bb);}const assumption=property==='sym'?`(a,b) ∈ ${Q}`:property==='anti'?`((a,b) ∈ ${Q}) ∧ ((b,a) ∈ ${Q})`:`((a,b) ∈ ${Q}) ∧ ((b,c) ∈ ${Q})`;return condition(add,assumption,p=>{let ab=p,other;if(property!=='sym'){ab=add('and-out',`(a,b) ∈ ${Q}`,p);other=add('and-out',`(${property==='anti'?'b,a':'b,c'}) ∈ ${Q}`,p);}const r=add('intersection','(a,b) ∈ R',ab);if(property==='anti'){const rr=add('intersection','(b,a) ∈ R',other),both=add('and-in','((a,b) ∈ R) ∧ ((b,a) ∈ R)',r,rr),imp=specialize(add,'G2',anti('R'),['a','b'],A);return{formula:'a = b',ref:add('mp','a = b',imp,both)};}let result,left,right;if(property==='sym'){result=applySym(add,'G2','R','a','b',...A,r);left='b';right='a';}else{const bc=add('intersection','(b,c) ∈ R',other);result=applyTrans(add,'G2','R','a','b','c',...A,r,bc);left='a';right='c';}const bb=pairIn(add,left,right,'B','B',members['abc'.indexOf(left)],members['abc'.indexOf(right)]),formula=`(${left},${right}) ∈ ${Q}`;return{formula,ref:add('intersection',formula,result,bb)};});});}
for(const[id,props]of [['drill-order-restrict',['ref','anti','trans']],['drill-equivalence-restrict',['ref','sym','trans']]])RELATION_DRILL_MODELS[id]=props.map((p,i)=>restrictModel(p,RELATION_DRILL_PROOFS[id].parts[i]));
// Keep T in the student's statement; the equality is an explicit given, not an
// implicit alias. Each property uses the corresponding property of both R and S.
const intersectionParts=RELATION_DRILL_PROOFS['drill-equivalence-intersection'].parts;
RELATION_DRILL_MODELS['drill-equivalence-intersection']=[
 inclusion('T','A × A',(add,p)=>{
  const intersection=add('equal-use','x ∈ R ∩ S','G1',p);
  const r=add('intersection','x ∈ R',intersection);
  return add('subset-use','x ∈ A × A','G2',r);
 },false),
 ...['ref','sym','trans'].map((property,i)=>forallProof(intersectionParts[i+1],(add,opens)=>{
  const members=opens.map(([s])=>s);
  const extract=(p,pair,R)=>{
   const intersection=add('equal-use',`${pair} ∈ R ∩ S`,'G1',p);
   return add('intersection',`${pair} ∈ ${R}`,intersection);
  };
  const combine=(pair,r,s)=>{
   const intersection=add('intersection',`${pair} ∈ R ∩ S`,r,s);
   return add('equal-use',`${pair} ∈ T`,'G1',intersection);
  };
  if(property==='ref')return combine('(a,a)',specialize(add,'G2',ref('R'),['a'],members),specialize(add,'G3',ref('S'),['a'],members));
  const premise=property==='sym'?'(a,b) ∈ T':'((a,b) ∈ T) ∧ ((b,c) ∈ T)';
  return condition(add,premise,p=>{
   const ab=property==='sym'?p:add('and-out','(a,b) ∈ T',p);
   const bc=property==='trans'?add('and-out','(b,c) ∈ T',p):null;
   const conclusions=['R','S'].map((R,j)=>{
    const r=extract(ab,'(a,b)',R),given='G'+(j+2);
    return property==='sym'?applySym(add,given,R,'a','b',...members,r):applyTrans(add,given,R,'a','b','c',...members,r,extract(bc,'(b,c)',R));
   });
   const pair=property==='sym'?'(b,a)':'(a,c)';
   return {formula:`${pair} ∈ T`,ref:combine(pair,...conclusions)};
  });
 })),
];
intersectionParts.forEach((p,i)=>{p.title=['יחס על A','רפלקסיביות','סימטריות','טרנזיטיביות'][i];});
for(const models of Object.values(RELATION_DRILL_MODELS))models.forEach(fixOpenNames);

for(const [id,titles]of [['drill-order-restrict',['רפלקסיביות','אנטי־סימטריות','טרנזיטיביות']],['drill-equivalence-restrict',['רפלקסיביות','סימטריות','טרנזיטיביות']]])RELATION_DRILL_PROOFS[id].parts.forEach((p,i)=>{p.title=titles[i];p.intro='החיתוך R ∩ (B × B) מוכל ב־B × B ולכן הוא יחס על B. כעת נוכיח את התכונה: '+titles[i]+'. הנתונים והמטרה כתובים לפי ההגדרה.';});
