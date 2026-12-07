import {node,parseStatement,show,same,neg,unfold,canonical,equivalentShape as eq,equivalentBindingShape,propStrings,validateTypes,mapTree,freeNames,substituteBinder,parseBinder,boundNames,isPairDomain,expandSubset,showWritten} from './set-proof-syntax.js';
import {checkStep as checkRewrite,RULES,replacementSuggestions} from './proof-rules.js';
import {deductionCandidates} from './deduction-hints.js';
const shapeEqual=eq;

export const SET_RULE_CATEGORIES=[
  {id:'definitions',label:'הגדרות בקבוצות'},
  {id:'sets',label:'כללים בקבוצות'},
  {id:'inference',label:'כללי היסק בלוגיקה'},
  {id:'equivalence',label:'שקילויות בלוגיקה'},
  {id:'quantifiers',label:'כמתים'},
  {id:'methods',label:'הנחות, מקרים וסתירה'},
];
export function setRuleCategory(id){
  if(['equality-definition','restricted-forall','subset-definition','intersection','union','difference','complement','empty','power','symmetric','product'].includes(id))return 'definitions';
  if(id.startsWith('set-')||['subset-use','subset-negative','equal-use','subset-chain','double-inclusion','universe-member'].includes(id))return 'sets';
  if(id==='goal-chain'||id.startsWith('eq:'))return 'equivalence';
  if(id==='forall-use')return 'quantifiers';
  if(['choose-goal','close-goal','open-implication','open-forall','close-forall','assume','conditional','raa','case-close','cases'].includes(id))return 'methods';
  if(['and-out','and-in','or-in','or-out','mp','mt','hs','iff-use','false'].includes(id))return 'inference';
  throw Error('Uncategorized set proof rule: '+id);
}

export const SET_PROOF_RULES=[
  ['goal-chain','הניסוחים השקולים שכבר נבדקו למטרה',1,1],
  ['equality-definition','שוויון קבוצות — אותם איברים, או שתי הכלות',1,1],
  ['restricted-forall','כמת מוגבל — תנאי שייכות בגרירה',1,1],
  ['open-implication','פתיחת מטרת גרירה — מניחים את התנאי ומוכיחים את המסקנה',0,0],
  ['choose-goal','בחירת חלק של מטרת וגם',0,0],
  ['close-goal','סיום הוכחת חלק של המטרה',1,1],
  ['open-forall','הנחה — יהי',0,0],
  ['close-forall','סגירת הנחה — הכללה לכל איברי התחום',2,2],
  ['subset-definition','הגדרת ההכלה — X⊆Y ⇔ ∀x∈X (x∈Y)',1,1],
  ['forall-use','שימוש בטענה לכל איבר — הצבה; ללא שייכות נתונה מתקבלת גרירה',1,2],
  ['universe-member','התחום U — איבר בקבוצה הנדונה שייך גם ל־U',1,1],
  ['intersection','הגדרת החיתוך — שייכות לשתי הקבוצות',1,2],
  ['union','הגדרת האיחוד — שייכות לפחות לאחת הקבוצות',1,1],
  ['difference','הגדרת ההפרש — שייך לראשונה ולא לשנייה',1,2],
  ['complement','הגדרת המשלים — x ∈ Xᶜ ⇔ x ∉ X',1,2],
  ['empty','הקבוצה הריקה — אין בה איברים',1,1],
  ['power','קבוצת החזקה — X ∈ P(Y) אם ורק אם X ⊆ Y',1,1],
  ['symmetric','הפרש סימטרי — שייך בדיוק לאחת',1,1],
  ['product','הגדרת המכפלה הקרטזית — (a,b) ∈ A×B ⇔ a ∈ A וגם b ∈ B',1,2],
  ['subset-use','שימוש בהכלה — x ∈ X ו־X ⊆ Y נותנים x ∈ Y',2,2],
  ['subset-negative','שימוש בהכלה ובגרירה נגדית — x ∉ Y נותן x ∉ X',2,2],
  ['equal-use','שימוש בשוויון — החלפת ביטוי בביטוי שווה',2,2],
  ['subset-chain','שרשרת הכלות — X ⊆ Y ו־Y ⊆ Z נותנות X ⊆ Z',2,2],
  ['double-inclusion','שתי הכלות — X ⊆ Y ו־X ⊇ Y נותנות X = Y',2,2],
  ['and-out','הוצאת חלק מ״וגם״ — P₁ ∧ P₂ נותן P₁',1,1],
  ['and-in','חיבור ״וגם״ — P₁ ו־P₂ נותנים P₁ ∧ P₂',2,2],
  ['or-in','הכנסת ״או״ — P₁ נותן P₁ ∨ P₂',1,1],
  ['or-out','״או״ ושלילה — P₁ ∨ P₂ ו־¬P₁ נותנים P₂',2,2],
  ['mp','כלל הניתוק — P₁ → P₂ ו־P₁ נותנים P₂',2,2],
  ['mt','כלל השלילה — P₁ → P₂ ו־¬P₂ נותנים ¬P₁',2,2],
  ['hs','כלל השרשרת — P₁ → P₂ ו־P₂ → P₃ נותנים P₁ → P₃',2,2],
  ['iff-use','שימוש בשקילות — שני הכיוונים זמינים',2,2],
  ['assume','הנחה זמנית — למקרה או להוכחה בדרך השלילה',0,0],
  ['false','קבלת סתירה — P₁ ו־¬P₁ (או P₁ ∧ ¬P₁) נותנים F',1,2],
  ['conditional','סגירת הנחה כגרירה — בהנחה P₁ הוכחנו P₂, לכן P₁ → P₂',2,2],
  ['raa','סגירת הנחה בדרך השלילה — בהנחה P₁ הגענו ל־F, לכן ¬P₁',2,2],
  ['case-close','סיום מקרה — רישום המסקנה שהוכחה בהנחת המקרה',2,2],
  ['cases','איחוד מקרים — מסקנה משותפת ממקרים המכסים את האפשרויות',2,3],
  ['set-commute','חילוף בקבוצות — החלפת סדר באיחוד או בחיתוך',1,1],
  ['set-associate','קיבוץ בקבוצות — שינוי סוגריים באותה פעולה',1,1],
  ['set-distribute','פילוג בקבוצות — חיתוך על איחוד, או איחוד על חיתוך',1,1],
  ['set-demorgan','דה מורגן בקבוצות — משלים של איחוד או חיתוך',1,1],
  ['set-empty','קבוצה ריקה — חוקי האיחוד, החיתוך וההפרש עם עצמה',1,1],
  ['set-double-complement','משלים פעמיים — באותו תחום דיון',1,1],
  ...RULES.map(r=>['eq:'+r.id,r.name+' — '+r.pairs.map(pair=>pair.map(s=>formatLogic(parseLogic(s)).replace(/\bA\b/g,'P₁').replace(/\bB\b/g,'P₂').replace(/\bC\b/g,'P₃')).join(' ≡ ')).join('; '),1,1]),
].map(([id,label,min,max])=>({id,label,min,max}));
export const ruleById=id=>SET_PROOF_RULES.find(r=>r.id===id);
export const BASIC_RULES=['choose-goal','close-goal','open-implication','equality-definition','restricted-forall','open-forall','close-forall','subset-definition','forall-use','subset-use','subset-negative','equal-use','subset-chain','double-inclusion','and-out','and-in','or-in','or-out','mp','mt','hs','iff-use','assume','false','conditional','raa','case-close','cases',...RULES.map(r=>'eq:'+r.id)];
const definitions=['intersection','union','difference','complement','empty','power','symmetric','product'];
function equalityExpansionMatches(a,b,config){
 if(a.type!=='equal')return false;
 try{validateTypes(node('subset',...a.args),config);}catch{return false;}
 const [left,right]=a.args;
 if(eq(b,node('and',node('subset',left,right),node('subset',right,left))))return true;
 if(b.type!=='forall'||b.args[1].type!=='ambient')return false;
 const binder=b.args[0];
 if(binder.type!=='name'||boundNames(binder).some(n=>freeNames(a).includes(n)))return false;
 return eq(b.args[2],node('iff',node('member',binder,left),node('member',binder,right)));
}
function restrictedExpansionMatches(a,b){
 if(a.type!=='forall'||a.args[1].type==='ambient'||b.type!=='forall'||b.args[1].type!=='ambient')return false;
 if(a.args[0].type!==b.args[0].type||boundNames(b.args[0]).some(n=>freeNames(a).includes(n)))return false;
 try{return eq(node('forall',b.args[0],node('ambient'),node('imp',node('member',b.args[0],a.args[1]),substituteBinder(a.args[2],a.args[0],b.args[0]))),b);}catch{return false;}
}
function structuralDefinitionMatches(rule,a,b,config){
 const matches=rule==='equality-definition'?equalityExpansionMatches:restrictedExpansionMatches;
 if(same(a,b))return true;
 if(matches(a,b,config)||matches(b,a,config))return true;
 return a.type===b.type&&!!a.args?.length&&a.args.length===b.args?.length&&a.args.every((n,i)=>structuralDefinitionMatches(rule,n,b.args[i],config));
}
function subsetExpansionMatches(subset,quantified,config){
  if(subset.type!=='subset'||quantified.type!=='forall')return false;
  const binder=quantified.args[0];
  if(boundNames(binder).some(name=>freeNames(subset).includes(name)))return false;
  if(binder.type==='pair'&&!isPairDomain(subset.args[0],config))return false;
  return eq(expandSubset(subset,binder),quantified);
}
const lawStrings={
 'set-commute':[['J ∪ K','K ∪ J'],['J ∩ K','K ∩ J']],
 'set-associate':[['(J ∪ K) ∪ L','J ∪ (K ∪ L)'],['(J ∩ K) ∩ L','J ∩ (K ∩ L)']],
 'set-distribute':[['J ∩ (K ∪ L)','(J ∩ K) ∪ (J ∩ L)'],['J ∪ (K ∩ L)','(J ∪ K) ∩ (J ∪ L)']],
 'set-demorgan':[['(J ∪ K)ᶜ','Jᶜ ∩ Kᶜ'],['(J ∩ K)ᶜ','Jᶜ ∪ Kᶜ']],
 'set-empty':[['J ∪ ∅','J'],['J ∩ ∅','∅'],['J ∖ J','∅']],
 'set-double-complement':[['(Jᶜ)ᶜ','J']],
};
const laws=Object.fromEntries(Object.entries(lawStrings).map(([id,pairs])=>[id,pairs.map(pair=>pair.map(s=>parseStatement('x ∈ ('+s+')').args[1]))]));
function setLawApplies(id,before,after){
 const match=(p,v,bindings)=>{
  if(p.type==='name'&&['J','K','L'].includes(p.name)){if(bindings.has(p.name))return same(bindings.get(p.name),v);bindings.set(p.name,v);return true;}
  return p.type===v.type&&(p.name||'')===(v.name||'')&&(p.args||[]).length===(v.args||[]).length&&(p.args||[]).every((a,i)=>match(a,v.args[i],bindings));
 };
 const walk=(a,b)=>{
  if(same(a,b))return true;
  for(const pair of laws[id]||[])for(const [p,q]of [pair,[...pair].reverse()]){const bindings=new Map();if(match(p,a,bindings)&&match(q,b,bindings))return true;}
  return a.type===b.type&&(a.name||'')===(b.name||'')&&(a.args||[]).length===(b.args||[]).length&&!!a.args?.length&&a.args.every((n,i)=>walk(n,b.args[i]));
 };
 return !same(before,after)&&walk(before,after);
}
const parts=n=>n.type==='and'?n.args.flatMap(parts):[n];
const opposite=(a,b)=>eq(neg(a),b);
const permutations=xs=>xs.length===2?[xs,[xs[1],xs[0]]]:[xs];
function directBoolean(rule,sources,target,config={}){
  const eq=config.explicitSteps?equivalentBindingShape:shapeEqual;
  if(rule==='and-out')return sources[0].type==='and'&&(config.explicitSteps?sources[0].args:[...sources[0].args,...parts(sources[0])]).some(a=>eq(a,target));
  if(rule==='and-in')return eq(node('and',...sources),target);
  if(rule==='or-in')return target.type==='or'&&target.args.some(a=>eq(a,sources[0]));
  if(rule==='or-out')return permutations(sources).some(([a,b])=>a.type==='or'&&a.args.length===2&&a.args.some((p,i)=>opposite(p,b)&&eq(a.args[1-i],target)));
  const {strings,atoms}=propStrings([...sources,target]);
  return deductionCandidates(rule,strings.slice(0,-1)).some(s=>{
    // Compare on a shared atom dictionary. No membership meanings are inferred here.
    return checkPropositionalIdentity(s,strings.at(-1));
  });
}
import {parse as parseLogic,format as formatLogic} from './logic.js';
function checkPropositionalIdentity(a,b){return formatLogic(parseLogic(a))===formatLogic(parseLogic(b));}
function definitionCheck(kind,sources,target,config){
  // The ambient universe is implicit by default. Keep accepting the longer
  // expansion too, when a student explicitly supplies its membership condition.
  if(kind==='complement'&&!config.explicitComplement&&config.universe&&definitionCheck(kind,sources,target,{...config,explicitComplement:true}))return true;
  const expand=s=>{for(let i=0;i<24;i++){const next=unfold(s,kind,config.universe,config.explicitComplement);if(same(s,next))return s;if(JSON.stringify(next).length>40000)throw Error('פצלו את הפעלת ההגדרה לצעדים קצרים יותר.');s=next;}return s;};
  const src=sources.map(expand),t=expand(target);
  if(src.every((s,i)=>same(s,sources[i]))&&same(t,target))return false;
  // Definitional equivalence, extracting conjuncts, joining the required facts,
  // and adding a disjunct are precisely the elementary uses of these definitions.
  const facts=src.flatMap(parts);
  const establishes=q=>facts.some(p=>eq(p,q))||
    (q.type==='and'&&parts(q).every(establishes))||
    (q.type==='or'&&q.args.some(establishes));
  return establishes(t);
}
function rewriteEqual(sources,target){
  return permutations(sources).some(([e,s])=>{
    if(e.type!=='equal')return false;
    for(const [a,b]of [e.args,[...e.args].reverse()]){
      // A replacement uses the free names of the given equality. Under a
      // quantifier, neither side may acquire a different bound meaning.
      const safe=bound=>![...freeNames(a),...freeNames(b)].some(name=>bound.has(name));
      const childScope=(n,i,bound)=>n.type==='forall'&&i===2?new Set([...bound,...boundNames(n.args[0])]):bound;
      const replaceAll=(n,bound=new Set())=>{
        if(same(n,a)&&safe(bound))return b;
        if(!n.args)return n;
        return {...n,args:n.args.map((c,i)=>n.type==='forall'&&i===0?c:replaceAll(c,childScope(n,i,bound)))};
      };
      if(eq(replaceAll(s),target))return true;
      const variants=(n,bound=new Set())=>{
        const out=same(n,a)&&safe(bound)?[b]:[];
        (n.args||[]).forEach((child,i)=>{
          if(n.type==='forall'&&i===0)return;
          for(const v of variants(child,childScope(n,i,bound))){const args=[...n.args];args[i]=v;out.push({...n,args});}
        });return out;
      };
      if(variants(s).some(n=>eq(n,target)))return true;
    }return false;
  });
}
export function checkLocal(rule,sources,target,config={}){
  const equal=config.explicitSteps?equivalentBindingShape:eq;
  if(rule==='false'){
    if(target.type!=='false')return false;
    // Membership in a complement entails nonmembership in the original set.
    // Use the ambient universe convention, while respecting explicitly scoped tasks.
    const facts=sources.flatMap(s=>parts(config.rules?.includes('complement')&&!config.explicitDefinitions?.includes('complement')?unfold(s,'complement',config.universe,config.explicitComplement):s));
    return facts.some((a,i)=>facts.slice(i+1).some(b=>opposite(a,b)));
  }
  if(rule==='subset-definition')return permutations([sources[0],target]).some(([a,b])=>subsetExpansionMatches(a,b,config));
  if(['equality-definition','restricted-forall'].includes(rule))return !same(sources[0],target)&&structuralDefinitionMatches(rule,sources[0],target,config);
  if(rule==='forall-use'&&sources.length===1){
    const a=sources[0],membership=target.type==='imp'?target.args[0]:null;
    if(a.type==='forall'&&a.args[1].type==='ambient'){
      const candidates=[];mapTree(target,n=>{if(['name','pair'].includes(n.type))candidates.push(n);return n;});
      return candidates.some(v=>{try{return eq(substituteBinder(a.args[2],a.args[0],v),target);}catch{return false;}});
    }
    if(a.type!=='forall'||membership?.type!=='member'||!same(a.args[1],membership.args[1]))return false;
    if(a.args[0].type==='pair'&&membership.args[0].type!=='pair')return false;
    return eq(substituteBinder(a.args[2],a.args[0],membership.args[0]),target.args[1]);
  }
  if(rule==='forall-use')return permutations(sources).some(([a,b])=>{
    if(a.type!=='forall'||b.type!=='member'||!same(a.args[1],b.args[1]))return false;
    if(a.args[0].type==='pair'&&b.args[0].type!=='pair')return false;
    return eq(substituteBinder(a.args[2],a.args[0],b.args[0]),target);
  });
  if(rule==='universe-member'){
    const source=sources[0],object=source.type==='member'?source.args[0]:null;
    const ambientSet=n=>n.type==='name'||n.type==='empty'||(['union','intersection','difference','symmetric','complement'].includes(n.type)&&n.args.every(ambientSet));
    return !!config.universe&&object?.type==='name'&&!config.sets?.includes(object.name)&&ambientSet(source.args[1])&&eq(target,node('member',object,{type:'name',name:config.universe}));
  }

  if(laws[rule])return setLawApplies(rule,sources[0],target);
  if(definitions.includes(rule)){
    if(config.explicitDefinitions?.includes(rule))return sources.length===1&&checkSetEquivalence(rule,sources[0],target,config);
    if(!definitionCheck(rule,sources,target,config))return false;
    // In introductory exercises, keep unfolding a definition separate from
    // conjunction elimination/introduction: the step must be an equivalence.
    if(config.explicitDefinitions?.includes(rule)&&
      (sources.length!==1||!definitionCheck(rule,[target],sources[0],config)))return false;
    if(config.mode!=='equivalence')return true;
    const givens=(config.givens||[]).map(parseStatement),main=sources.filter(s=>!givens.some(g=>eq(g,s))),facts=sources.filter(s=>givens.some(g=>eq(g,s)));
    return main.length===1&&definitionCheck(rule,[target,...facts],main[0],config);
  }
  if(['subset-use','subset-negative'].includes(rule))return permutations(sources).some(([p,q])=>{
    if(p.type!=='subset')return false;
  if(rule==='subset-use')return q.type==='member'&&same(q.args[1],p.args[0])&&equal(target,node('member',q.args[0],p.args[1]));
    return q.type==='not'&&q.args[0].type==='member'&&same(q.args[0].args[1],p.args[1])&&eq(target,node('not',node('member',q.args[0].args[0],p.args[0])));
  });
  if(rule==='equal-use')return rewriteEqual(sources,target);
  if(rule==='subset-chain')return permutations(sources).some(([a,b])=>a.type==='subset'&&b.type==='subset'&&same(a.args[1],b.args[0])&&eq(target,node('subset',a.args[0],b.args[1])));
  if(rule==='double-inclusion')return sources.every(s=>s.type==='subset')&&same(sources[0].args[0],sources[1].args[1])&&same(sources[0].args[1],sources[1].args[0])&&target.type==='equal'&&permutations(sources).some(([s])=>same(s.args[0],target.args[0])&&same(s.args[1],target.args[1]));
  if(rule.startsWith('eq:')){
    const applies=(before,after)=>{
      if(same(before,after))return true;
      const {strings,atoms}=propStrings([before,after]);
      if(atoms.length>10)throw Error('יש כאן יותר מדי טענות לצעד אחד. כתבו מעבר קצר יותר.');
      if(checkRewrite(strings[0],strings[1],rule.slice(3),atoms.map((_,i)=>'V'+i)).kind==='valid')return true;
      // Independent applications of this one rule to original subexpressions.
      return ['not','and','or','imp','iff'].includes(before.type)&&before.type===after.type&&before.args.length===after.args.length&&before.args.every((a,i)=>applies(a,after.args[i]));
    };
    return !same(sources[0],target)&&applies(sources[0],target);
  }
  return directBoolean(rule,sources,target,config);
}
export const isEquivalenceRule=id=>['equality-definition','restricted-forall','subset-definition'].includes(id)||definitions.includes(id)||!!laws[id]||id.startsWith('eq:');
export function checkSetEquivalence(rule,before,after,config){
 if(!isEquivalenceRule(rule)||!config.rules.includes(rule))return false;
 if(rule==='subset-definition'){
  const walk=(a,b)=>{
   if(same(a,b))return true;
   if(permutations([a,b]).some(([p,q])=>subsetExpansionMatches(p,q,config)))return true;
   return a.type===b.type&&a.args?.length===b.args?.length&&!!a.args?.length&&a.args.every((n,i)=>walk(n,b.args[i]));
  };
  return !same(before,after)&&walk(before,after);
 }
 if(definitions.includes(rule)){
  if(rule==='complement'&&!config.explicitComplement&&config.universe&&checkSetEquivalence(rule,before,after,{...config,explicitComplement:true}))return true;
  const expand=s=>{for(let i=0;i<24;i++){const next=unfold(s,rule,config.universe,config.explicitComplement);if(same(s,next))return s;if(JSON.stringify(next).length>40000)throw Error('פצלו את השינוי לכמה צעדים.');s=next;}return s;};
  const a=expand(before),b=expand(after);
  return (!same(a,before)||!same(b,after))&&!same(before,after)&&(config.explicitSteps?equivalentBindingShape(a,b):eq(a,b));
 }
 if(rule.startsWith('eq:')&&before.type==='forall'&&after.type==='forall'&&same(before.args[1],after.args[1])){
  if(before.args[0].type!==after.args[0].type)return false;
  const used=new Set([...freeNames(before),...freeNames(after),...boundNames(before.args[0]),...boundNames(after.args[0])]);
  const fresh=()=>{let i=0;while(used.has('v'+i))i++;const name='v'+i;used.add(name);return {type:'name',name};};
  const binder=before.args[0].type==='pair'?node('pair',fresh(),fresh()):fresh();
  try{return checkSetEquivalence(rule,substituteBinder(before.args[2],before.args[0],binder),substituteBinder(after.args[2],after.args[0],binder),config);}catch{return false;}
 }
 return checkLocal(rule,[before],after,{...config,mode:'equivalence'});
}
export function setEquivalenceHints(before,rule,config,extras=[]){
 const candidates=[...extras];
 const root=n=>{
  const out=[];
  if(rule==='equality-definition'&&n.type==='equal'){
   out.push(node('and',node('subset',...n.args),node('subset',...n.args.slice().reverse())));
   const v=['x','y','z','x1'].find(v=>!freeNames(n).includes(v));
   if(v){const x=parseBinder(v);out.push(node('forall',x,node('ambient'),node('iff',node('member',x,n.args[0]),node('member',x,n.args[1]))));}
  }
  if(rule==='restricted-forall'&&n.type==='forall'&&n.args[1].type!=='ambient'){
   const v=boundNames(n.args[0]).some(v=>freeNames(n).includes(v))?['x','y','z','v0'].find(v=>!freeNames(n).includes(v)):show(n.args[0]);
   if(v)try{const binder=parseBinder(v);out.push(node('forall',binder,node('ambient'),node('imp',node('member',binder,n.args[1]),substituteBinder(n.args[2],n.args[0],binder))));}catch{/* Keep the binder free of capture. */}
  }
  if(rule==='complement'&&n.type==='not'&&n.args[0].type==='member'){
   const [x,set]=n.args[0].args;out.push(node('member',x,node('complement',set)));
  }
  if(rule==='subset-definition'){
   if(n.type==='subset'){
    const preferred=config.pairVariable&&isPairDomain(n.args[0],config)?config.pairVariable:null;
    const variable=[preferred,'x','y','z','x1'].filter(Boolean).find(v=>!boundNames(parseBinder(v)).some(name=>freeNames(n).includes(name)));if(variable)out.push(expandSubset(n,variable));
   }
   if(n.type==='forall'&&n.args[2].type==='member'&&same(n.args[0],n.args[2].args[0])&&!boundNames(n.args[0]).some(name=>freeNames(n.args[2].args[1]).includes(name)))out.push(node('subset',n.args[1],n.args[2].args[1]));
  }
  if(rule.startsWith('eq:')&&['not','and','or','imp','iff','true','false'].includes(n.type)){
   const {strings,atoms}=propStrings([n]);
   const convert=t=>t.type==='var'?atoms[Number(t.name.slice(1))]:t.type==='const'?node(t.value?'true':'false'):t.type==='not'?node('not',convert(t.arg)):t.args?node(t.type,...t.args.map(convert)):node(t.type,convert(t.left),convert(t.right));
   for(const value of replacementSuggestions(strings[0],rule.slice(3)))out.push(convert(parseLogic(value)));
  }
  if(laws[rule]){
   const match=(p,v,bindings)=>{
    if(p.type==='name'&&['J','K','L'].includes(p.name)){if(bindings.has(p.name))return same(bindings.get(p.name),v);bindings.set(p.name,v);return true;}
    return p.type===v.type&&(p.name||'')===(v.name||'')&&(p.args||[]).length===(v.args||[]).length&&(p.args||[]).every((a,i)=>match(a,v.args[i],bindings));
   };
   const instantiate=(p,bindings)=>p.type==='name'&&['J','K','L'].includes(p.name)?bindings.get(p.name):p.args?{...p,args:p.args.map(a=>instantiate(a,bindings))}:p;
   for(const pair of laws[rule])for(const [a,b]of [pair,[...pair].reverse()]){const bindings=new Map();if(match(a,n,bindings)&&['J','K','L'].filter(v=>freeNames(b).includes(v)).every(v=>bindings.has(v)))out.push(instantiate(b,bindings));}
  }
  return out;
 };
 const variants=n=>{
  const out=root(n);
  (n.args||[]).forEach((child,i)=>{if(out.length>=64)return;for(const v of variants(child).slice(0,64-out.length)){const args=[...n.args];args[i]=v;out.push({...n,args});}});
  return out.slice(0,64);
 };
 if(definitions.includes(rule))candidates.push(unfold(before,rule,config.universe,config.explicitComplement));
 candidates.push(...variants(before));
 return [...new Set(candidates.map(show))].filter(text=>{try{return text.length<=500&&checkSetEquivalence(rule,before,validateTypes(parseStatement(text),config),config);}catch{return false;}}).slice(0,8);
}

const visible=(scope,stack)=>scope.every((id,i)=>stack[i]===id);
export function checkSetProof(config,steps){
  const eq=config.explicitSteps?equivalentBindingShape:shapeEqual;
  const rows=[],stack=[],frames=[];let error=null;
  const scopedConfig=()=>({...config,objects:[...(config.objects||['x']),...frames.filter(f=>f.kind==='forall').flatMap(f=>f.variables||[f.variable])],setVariables:[...(config.setVariables||[]),...frames.filter(f=>f.quantified?.args[1].type==='power').flatMap(f=>f.variables)]});
  const parse=s=>validateTypes(parseStatement(s),scopedConfig());
  const goal=parse(config.goal),rootGoal={original:goal,current:goal,changes:[]};
  const goalOwner=()=>frames.filter(f=>f.goalState).at(-1)?.goalState||rootGoal;
  (config.givens||[]).forEach((s,i)=>rows.push({id:'G'+(i+1),formula:parse(s),written:showWritten(s),scope:[],given:true}));
  if(config.start)rows.push({id:'S1',formula:parse(config.start),scope:[],fixed:true});
  const offset=config.start?1:0;let stepNumber=offset,goalNumber=0;
  for(let i=0;i<steps.length;i++){
    let step=steps[i];const restating=step.kind==='restate-goal',id=restating?'R'+(++goalNumber):'S'+(++stepNumber),rule=ruleById(step.rule);
    try{
      if(!rule||(!config.rules.includes(step.rule)&&!(step.kind==='match-goal'&&step.rule==='goal-chain')))throw Error('בחרו כלל שנלמד וזמין בתרגיל הזה.');
      if(step.kind==='let'){
        if(step.rule!=='open-forall')throw Error('לפתיחת ״יהי״ בחרו בכלל פתיחת ההנחה.');
        const owner=goalOwner().current;
        const text=(step.assumption||'').trim().replace(/^יהי\s+/, '').trim();
        let bare=false;try{parseBinder(text);bare=true;}catch{/* The entry may be a membership statement. */}
        const membership=bare?null:parseStatement(text);
        if(!bare&&(membership.type!=='member'||!['name','pair'].includes(membership.args[0].type)))throw Error('כתבו שייכות אחרי ״יהי״, למשל x ∈ A או (a,b) ∈ R.');
        const binder=parseBinder(bare?text:show(membership.args[0])),variable=show(binder),variables=boundNames(binder);
        if(config.requireGoalExpansion&&owner.type==='subset')throw Error('פתחו תחילה את הגדרת ההכלה בניסוח המטרה. לאחר שמתקבלת טענה עם ״לכל״ אפשר לבחור איבר שרירותי.');
        const quantified=owner.type==='subset'?expandSubset(owner,binder):owner;
        if(quantified.type!=='forall')throw Error('פתיחת ״יהי״ מתאימה כאן למטרת הכלה או לטענה לכל איברי תחום.');
        if(binder.type==='pair'&&(owner.type==='subset'||quantified.args[0].type!=='pair')&&!isPairDomain(quantified.args[1],config))throw Error('כדי לבחור זוג סדור שרירותי צריך לדעת שכל איבר בתחום הוא זוג סדור. השתמשו בנתוני היחסים או בחרו איבר x.');
        const localConfig={...scopedConfig(),objects:[...scopedConfig().objects,...variables],setVariables:[...scopedConfig().setVariables,...(quantified.args[1].type==='power'?variables:[])]};
        if(membership)validateTypes(membership,localConfig);
        if(membership&&quantified.args[1].type==='ambient')throw Error('המטרה היא לכל איבר בתחום הדיון. כתבו רק שם, למשל x; תנאי נוסף פותחים אחר כך מתוך מטרת גרירה.');
        if(membership&&!same(membership.args[1],quantified.args[1]))throw Error(`ההנחה צריכה להיות שייכות ל־⁦${show(quantified.args[1])}⁩, התחום שבמטרה.`);
        const body=substituteBinder(quantified.args[2],quantified.args[0],binder);
        const expected=bare&&quantified.args[1].type!=='ambient'?node('imp',node('member',binder,quantified.args[1]),body):body;
        if(!step.formula?.trim())throw Error('כתבו גם מה נוכיח עבור האיבר הזה.');
        const local=validateTypes(parseStatement(step.formula),localConfig);
        if(!eq(local,expected))throw Error(`המטרה עבור האיבר שבחרתם היא ⁦${show(expected)}⁩. אפשר לשנות את ניסוחה בצעד שקילות נפרד.`);
        step={...step,variable,style:bare?'conditional':'member',formula:show(quantified)};
      }
      let target=parse(step.formula);const refs=step.sources||[];
      let declaration=false,opens=null,closes=null,caseBranch=null,goalLinks=[];
      if(restating){
        if(refs.length)throw Error('ניסוח מחדש של מטרה אינו משתמש בה כנתון. בחרו כלל שקילות בלבד.');
        const owner=goalOwner();
        if(!checkSetEquivalence(step.rule,owner.current,target,scopedConfig()))throw Error('הניסוח שכתבתם אינו שקול למטרה לפי הכלל שנבחר. צריך לשמור על שני הכיוונים, על התחום ועל תנאי השייכות.');
        const previous=owner.current;owner.current=target;owner.changes.push(id);
        rows.push({id,index:i,formula:target,written:showWritten(step.formula),previous,scope:[...stack],goalOnly:true,rule:step.rule,note:step.note||''});continue;
      }
      if(refs.length<rule.min||refs.length>rule.max)throw Error(`לכלל הזה מציינים ${rule.min===rule.max?rule.min:`${rule.min}–${rule.max}`} מקורות.`);
      const sources=refs.map(ref=>{
        const r=ref==='R'?rows.find(r=>!r.goalOnly&&!r.declaration&&!r.caseBranch&&!r.scope.length&&eq(r.formula,goal)):rows.find(r=>r.id===ref);
        if(ref==='R'&&!r)throw Error('R היא עדיין המטרה בלבד. אפשר לצטט אותה רק אחרי שהוכחה בלי הנחות זמניות פתוחות.');
        if(!r)throw Error(`המקור ${ref} עדיין אינו קיים בהוכחה.`);
        if(r.goalOnly)throw Error('זהו ניסוח של המטרה, לא טענה שהוכחה. אי אפשר לצטט אותו כנתון.');
        if(r.caseBranch&&step.rule!=='cases')throw Error('זוהי מסקנה של מקרה אחד בלבד. אי אפשר להשתמש בה כטענה כללית לפני איחוד המקרים.');
        if(r.declaration&&step.rule!=='close-forall')throw Error('מתן שם לאיבר אינו טענה שאפשר להשתמש בה כנתון.');
        if(!visible(r.scope,stack))throw Error(`המקור ${ref} שייך לענף שנסגר. השתמשו במסקנה שהתקבלה בסגירתו.`);
        return r;
      });
      let scope=[...stack];
      let goalOnly=false;
      if(step.rule==='choose-goal'){
        const owner=goalOwner().current;
        if(owner.type!=='and'||!parts(owner).some(n=>eq(n,target)))throw Error('אפשר לבחור אחד מחלקי מטרת ״וגם״. לשקילות, נסחו תחילה את שני הכיוונים.');
        opens={id,kind:'goal',innerGoal:target,goalState:{original:target,current:target,changes:[]}};
        frames.push(opens);stack.push(id);scope=[...stack];goalOnly=true;
      }
      else if(step.rule==='close-goal'){
        const frame=frames.at(-1),result=sources[0];
        if(frame?.kind!=='goal'||!eq(target,frame.innerGoal)||!(eq(result.formula,frame.innerGoal)||eq(result.formula,frame.goalState.current)))throw Error('סיום חלק דורש צעד שמוכיח את החלק שנבחר, או את ניסוחו השקול האחרון.');
        goalLinks=[...frame.goalState.changes];closes=stack.pop();frames.pop();scope=[...stack];
      }
      else if(step.rule==='open-implication'){
        const owner=goalOwner().current;
        if(owner.type!=='imp'||!eq(target,owner))throw Error('פתיחת גרירה חייבת להתאים למטרה הנוכחית.');
        const [assumption,innerGoal]=owner.args;
        opens={id,kind:'assume',fromGoal:owner,innerGoal,goalState:{original:innerGoal,current:innerGoal,changes:[]}};
        frames.push(opens);stack.push(id);scope=[...stack];target=assumption;
      }
      else if(step.kind==='match-goal'){
        const owner=step.target==='R'?rootGoal:goalOwner();
        if(refs.length!==1||!eq(target,owner.original))throw Error('בחרו צעד מוכח אחד ואת המטרה שאליה רוצים לחזור.');
        if(step.rule==='goal-chain'){
          if(!owner.changes.length||!eq(sources[0].formula,owner.current))throw Error('הצעד שנבחר צריך להוכיח את הניסוח האחרון של המטרה.');
          goalLinks=[...owner.changes];
        }else if(!checkSetEquivalence(step.rule,sources[0].formula,owner.original,config))throw Error('הצעד שנבחר אינו שקול למטרה לפי הכלל הזה. בחרו כלל מתאים או הוסיפו מעבר ביניים.');
      }
      else if(step.rule==='open-forall'){
        if(target.type!=='forall')throw Error('לפתיחת הוכחה לכל איבר, כתבו טענה מהצורה ∀x ∈ A (x ∈ B).');
        if(config.requireGoalExpansion&&!eq(goalOwner().current,target))throw Error('נסחו תחילה את המטרה כטענה הזאת עם ״לכל״. פתיחת איבר שרירותי היא הצעד הבא, לאחר פתיחת ההגדרה.');
        const binder=parseBinder(step.variable||show(target.args[0])),variable=show(binder),variables=boundNames(binder);
        if(variables.some(v=>config.sets?.includes(v)))throw Error('בחרו שמות לאיברים שאינם משמשים כשמות קבוצות.');
        if(binder.type==='pair'&&target.args[0].type!=='pair'&&!isPairDomain(target.args[1],config))throw Error('לא ידוע שכל איברי התחום הם זוגות סדורים. אי אפשר להוכיח טענה על כל האיברים באמצעות זוגות בלבד.');
        const forbidden=[goal,target,...rows.filter(r=>visible(r.scope,stack)&&!r.declaration&&!r.goalOnly).flatMap(r=>r.caseBranch?[r.formula,r.caseBranch.assumption]:[r.formula])];
        if(forbidden.some(n=>variables.some(v=>freeNames(n).includes(v)))||frames.some(f=>(f.variables||[f.variable]).some(v=>variables.includes(v))))throw Error(`השם ${variable} כבר משמש באחת הטענות הפתוחות. בחרו שמות חדשים לאיברים השרירותיים.`);
        const ambient=target.args[1].type==='ambient';
        if(ambient&&binder.type==='pair')throw Error('איבר שרירותי בתחום הדיון אינו בהכרח זוג סדור.');
        const membership=ambient?null:node('member',binder,target.args[1]),body=substituteBinder(target.args[2],target.args[0],binder);
        const conditional=ambient||step.style==='conditional',innerGoal=conditional&&!ambient?node('imp',membership,body):body;
        opens={id,kind:'forall',variable,variables,quantified:target,innerGoal,goalState:{original:innerGoal,current:innerGoal,changes:[]},style:conditional?'conditional':'member',membership};
        frames.push(opens);
        stack.push(id);scope=[...stack];declaration=conditional;target=conditional?binder:membership;
      }
      else if(step.rule==='close-forall'){
        const frame=frames.at(-1);
        if(frame?.kind!=='forall')throw Error('סגרו תחילה את ההנחה הזמנית הפתוחה. לאחר מכן אפשר לסיים את ההוכחה לאיבר הכלשהו.');
        const opening=sources.find(s=>s.id===frame.id),result=sources.find(s=>s!==opening)||opening;
        if(!opening||!result||result.declaration||!(eq(result.formula,frame.innerGoal)||eq(result.formula,frame.goalState.current)))throw Error(`כדי לסיים את החלק הזה, צטטו את פתיחתו ואת הצעד שמוכיח ⁦${show(frame.innerGoal)}⁩.`);
        if(!eq(target,frame.quantified))throw Error(`ההכללה נותנת ⁦${show(frame.quantified)}⁩. כדי לחזור להכלה השתמשו אחר כך בהגדרתה.`);
        if(!eq(result.formula,frame.innerGoal))goalLinks=[...frame.goalState.changes];
        closes=stack.pop();frames.pop();scope=[...stack];
      }
      else if(step.rule==='assume'){
        const innerGoal=goalOwner().current;
        stack.push(id);opens={id,kind:'assume',innerGoal,goalState:{original:innerGoal,current:innerGoal,changes:[]}};frames.push(opens);scope=[...stack];
      }
      else if(['conditional','raa'].includes(step.rule)){
        const assumption=sources.find(s=>s.id===stack.at(-1)),result=sources.find(s=>s!==assumption)||assumption;
        if(!assumption||frames.at(-1)?.kind!=='assume')throw Error('כדי לסגור הנחה, ציינו את ההנחה הזמנית הפתוחה האחרונה ואת המסקנה שהגעתם אליה.');
        const frame=frames.at(-1);
        const resultFormula=frame.fromGoal&&eq(result.formula,frame.goalState.current)?frame.innerGoal:result.formula;
        if(resultFormula!==result.formula)goalLinks=[...frame.goalState.changes];
        const expected=step.rule==='raa'?neg(assumption.formula):node('imp',assumption.formula,resultFormula);
        if(step.rule==='raa'&&result.formula.type!=='false')throw Error('לפני סגירה בדרך השלילה צריך להסיק סתירה (F).');
        if(step.rule==='conditional'&&result.formula.type==='false'&&eq(neg(assumption.formula),target))throw Error('כדי להסיק את שלילת ההנחה לאחר סתירה, בחרו ״סגירת הנחה בדרך השלילה״. סגירה כגרירה נותנת רק גרירה אל F.');
        if(!eq(expected,target))throw Error(`סגירת ההנחה הזאת נותנת ⁦${show(expected)}⁩. בדקו את ההנחה ואת המסקנה שציטטתם.`);
        closes=stack.pop();frames.pop();scope=[...stack];
      }else if(step.rule==='case-close'){
        const assumption=sources.find(s=>s.id===stack.at(-1)),result=sources.find(s=>s!==assumption)||assumption;
        if(!assumption||frames.at(-1)?.kind!=='assume')throw Error('לסיום מקרה צטטו את ההנחה הזמנית הפתוחה האחרונה ואת השורה שבה הוכחה מסקנת המקרה.');
        if(result.declaration||!eq(result.formula,target))throw Error(`המסקנה שהוכחה במקרה הזה היא ⁦${show(result.formula)}⁩. סיום המקרה שומר על מסקנה זו; הוא אינו מוסיף גרירה ואינו משנה אותה.`);
        caseBranch={assumption:assumption.formula,opening:assumption.id};
        closes=stack.pop();frames.pop();scope=[...stack];
      }else if(step.rule==='cases'){
        const branches=sources.filter(s=>s.caseBranch||s.formula.type==='imp');
        if(branches.length!==2)throw Error('לכלל איחוד המקרים צטטו שתי מסקנות של מקרים שהסתיימו, או שתי גרירות שכבר הוכחו.');
        const conclusions=branches.map(s=>s.caseBranch?s.formula:s.formula.args[1]);
        if(!conclusions.every(q=>eq(q,target)))throw Error('איחוד המקרים נותן את המסקנה המשותפת שהוכחה בשניהם. שתי מסקנות המקרים והטענה בשורה הזאת חייבות להיות אותה טענה.');
        const [p,q]=branches.map(s=>s.caseBranch?s.caseBranch.assumption:s.formula.args[0]);
        const remaining=sources.filter(s=>!branches.includes(s)),disjunction=remaining[0]?.formula;
        if(sources.length===2?!opposite(p,q):remaining.length!==1||disjunction?.type!=='or'||!(eq(disjunction,node('or',p,q))||eq(disjunction,node('or',q,p))))throw Error('המקרים צריכים לכסות את האפשרויות: צטטו גם את טענת ה״או״ המתאימה, או השתמשו בטענה ובשלילתה.');
      }else if(step.rule==='goal-chain')throw Error('בחרו בפעולה של קישור צעד למטרה.');
      else if(!checkLocal(step.rule,sources.map(s=>s.formula),target,config)){
        const possible=config.rules.filter(r=>!['goal-chain','open-forall','close-forall','assume','conditional','raa','case-close','cases'].includes(r)).find(r=>{const info=ruleById(r);return info&&refs.length>=info.min&&refs.length<=info.max&&checkLocal(r,sources.map(s=>s.formula),target,config);});
        throw Error(possible?`הטענה נובעת מן המקורות, אבל לפי כלל אחר: ${ruleById(possible).label}. שנו את הנימוק או הוסיפו צעד ביניים.`:`הכלל ״${rule.label.split(' — ')[0]}״ אינו נותן את הטענה הזאת מן המקורות שבחרתם. בדקו את כיוון ההכלה, השלילות והאיבר שעליו מדברים. אם דרושים שני כללים, כתבו צעד ביניים.`);
      }
      rows.push({id,index:i,kind:step.kind,goalOnly,goalLinks,formula:target,written:['open-forall','open-implication'].includes(step.rule)?show(target):showWritten(step.formula),scope,opens,closes,caseBranch,rule:step.rule,sources:sources.map(s=>s.id),note:step.note||'',assumption:['assume','open-implication'].includes(step.rule)||(step.rule==='open-forall'&&!declaration),declaration,variable:step.variable||undefined});
    }catch(e){error={index:i,message:e.message};break;}
  }
  const reached=!error&&!stack.length&&rows.some(r=>!r.goalOnly&&!r.declaration&&!r.caseBranch&&!r.scope.length&&eq(r.formula,goal));
  return {ok:!error,error,rows,stack,frames,reached,rootGoal,currentGoal:goalOwner(),nextStep:stepNumber+1,available:rows.filter(r=>!r.goalOnly&&visible(r.scope,stack))};
}

// Optional hints propose only local rule applications; they do not choose a proof.
export function setStepHints(config,steps,rule,refs){
  const state=checkSetProof(config,steps);if(!state.ok)return [];
  const sourceRows=refs.map(id=>state.available.find(r=>r.id===id));if(sourceRows.some(s=>!s))return [];
  const sources=sourceRows.map(r=>r.formula);
  const candidates=[];const add=n=>{if(n)candidates.push(n);};
  if(rule==='false')add(node('false'));
  if(rule==='case-close')sources.forEach(add);
  if(rule==='cases')sourceRows.filter(r=>r.caseBranch||r.formula.type==='imp').forEach(r=>add(r.caseBranch?r.formula:r.formula.args[1]));
  if(rule==='close-forall'&&state.frames.at(-1)?.kind==='forall')add(state.frames.at(-1).quantified);
  for(const s of sources){
    if(rule==='subset-definition'){
      if(s.type==='subset')add(expandSubset(s,config.pairVariable&&isPairDomain(s.args[0],config)?config.pairVariable:'x'));
      if(s.type==='forall'&&s.args[2].type==='member'&&same(s.args[0],s.args[2].args[0]))add(node('subset',s.args[1],s.args[2].args[1]));
    }
    if(rule==='forall-use'&&s.type==='forall'){
      const names=[...(config.objects||['x']),...state.frames.filter(f=>f.kind==='forall').map(f=>f.variable)];
      for(const name of [...new Set(names)])try{
        const binder=parseBinder(name);if(s.args[0].type==='pair'&&binder.type!=='pair')continue;
        add(s.args[1].type==='ambient'?substituteBinder(s.args[2],s.args[0],binder):node('imp',node('member',binder,s.args[1]),substituteBinder(s.args[2],s.args[0],binder)));
      }catch{/* Skip inadmissible binders and substitutions that capture a variable. */}
    }
    if(rule==='universe-member'&&s.type==='member'&&config.universe)add(node('member',s.args[0],{type:'name',name:config.universe}));
    if(definitions.includes(rule)){const n=unfold(s,rule,config.universe,config.explicitComplement);add(n);parts(n).forEach(add);}
    if(rule==='complement')setEquivalenceHints(s,rule,config).map(parseStatement).forEach(add);
    if(['equality-definition','restricted-forall'].includes(rule))setEquivalenceHints(s,rule,config).map(parseStatement).forEach(add);
    if(rule==='and-out')parts(s).forEach(add);
  }
  if(sources.length===2){
    add(node('and',...sources));
    for(const [p,q]of permutations(sources)){
      if(p.type==='forall'&&q.type==='member'&&same(p.args[1],q.args[1])){
        try{add(substituteBinder(p.args[2],p.args[0],q.args[0]));}catch{/* A hint must not capture an existing bound variable. */}
      }
      if(p.type==='subset'){
        if(q.type==='member')add(node('member',q.args[0],p.args[1]));
        if(q.type==='not'&&q.args[0].type==='member')add(node('not',node('member',q.args[0].args[0],p.args[0])));
      }
      if(p.type==='imp'){add(p.args[1]);add(neg(p.args[0]));}
      if(p.type==='or')p.args.forEach(add);
    }
    add(node('false'));
    if(['conditional','raa'].includes(rule))for(const [a,b]of permutations(sources))add(rule==='raa'?neg(a):node('imp',a,b));
  }
  // The target is a candidate, never a premise. Full replay must justify it.
  add(parseStatement(config.goal));
  return [...new Set(candidates.map(show))].filter(formula=>checkSetProof(config,[...steps,{rule,formula,sources:refs}]).ok).slice(0,8);
}
