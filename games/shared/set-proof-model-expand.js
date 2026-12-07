// Expand authored model shortcuts into separate definition and inference steps.
// This is a migration of model proofs, not a more permissive student checker.
import {checkLocal,checkSetProof,checkSetEquivalence} from './set-proof-checker.js';
import {parseStatement,show,same,equivalentShape as eq,unfold} from './set-proof-syntax.js';

const definitions=['intersection','union','difference','complement','product','power','empty','symmetric'];
const atoms=n=>n.type==='and'?n.args.flatMap(atoms):[n];

export function expandSetProofModel(config,steps){
 const strictConfig={...config,explicitSteps:true,explicitDefinitions:[...new Set([...(config.explicitDefinitions||[]),...definitions])]};
 const expanded=[],mapping=new Map();
 let state=checkSetProof(strictConfig,expanded),oldStep=config.start?1:0,oldGoal=0;
 if(config.start)mapping.set('S1','S1');
 const reference=id=>mapping.get(id)||id;
 const emit=s=>{
  const next=checkSetProof(strictConfig,[...expanded,s]);
  if(!next.ok)throw Error(`Model expansion failed at ${s.rule}: ${s.formula}: ${next.error.message}`);
  expanded.push(s);state=next;return state.rows.at(-1).id;
 };
 const row=id=>state.rows.find(r=>r.id===id);
 const append=(rule,formula,...sources)=>emit({rule,formula:show(formula),sources});
 const fullyUnfold=(formula,kind)=>{
  for(let i=0;i<24;i++){
   const next=unfold(formula,kind,strictConfig.universe,strictConfig.explicitComplement);
   if(same(next,formula))return formula;
   formula=next;
  }
  throw Error('Model definition expansion exceeded its nesting bound');
 };

 for(const original of steps){
  const oldID=original.kind==='restate-goal'?'R'+(++oldGoal):'S'+(++oldStep);
  const s={...original,sources:(original.sources||[]).map(reference)};
  if(s.rule==='open-forall'&&state.currentGoal.current.type==='subset'&&
    checkSetEquivalence('subset-definition',state.currentGoal.current,parseStatement(s.formula),strictConfig)){
   emit({kind:'restate-goal',rule:'subset-definition',formula:s.formula,sources:[]});
  }
  if(s.kind==='restate-goal'||s.kind==='match-goal'||!definitions.includes(s.rule)&&s.rule!=='false'){
   mapping.set(oldID,emit(s));continue;
  }
  const target=parseStatement(s.formula),sources=s.sources.map(id=>row(id));
  if(sources.some(r=>!r))throw Error(`Missing source in model ${oldID}`);

  // Contradiction itself must not silently unfold membership in a complement.
  if(s.rule==='false'){
   const bareConfig={...strictConfig,rules:strictConfig.rules.filter(r=>r!=='complement')};
   if(checkLocal('false',sources.map(r=>r.formula),target,bareConfig))mapping.set(oldID,emit(s));
   else{
    const refs=sources.map(r=>{
     const formula=fullyUnfold(r.formula,'complement');
     return same(formula,r.formula)?r.id:append('complement',formula,r.id);
    });
    if(!checkLocal('false',refs.map(id=>row(id).formula),target,bareConfig))throw Error('Model contradiction lacks an explicit proposition and its negation');
    mapping.set(oldID,append('false',target,...refs));
   }
   continue;
  }
  if(checkLocal(s.rule,sources.map(r=>r.formula),target,strictConfig)){
   mapping.set(oldID,emit(s));continue;
  }

  // Unfold the selected definition first. All following logical deductions
  // are explicit and cite those expanded statements.
  const facts=sources.map(r=>{
   const formula=fullyUnfold(r.formula,s.rule);
   return {formula,ref:same(formula,r.formula)?r.id:append(s.rule,formula,r.id)};
  });
  const required=fullyUnfold(target,s.rule);
  const find=p=>facts.find(f=>eq(f.formula,p));
  function extract(p){
   const existing=find(p);if(existing)return existing;
   for(const f of [...facts])if(f.formula.type==='and'){
    // Extract one displayed conjunct at a time, preserving the nesting.
    for(const child of f.formula.args){
     if(!eq(child,p)&&!atoms(child).some(a=>eq(a,p)))continue;
     let next=find(child);
     if(!next){next={formula:child,ref:append('and-out',child,f.ref)};facts.push(next);}
     if(eq(child,p))return next;
     const inside=extract(p);if(inside)return inside;
    }
   }
   return null;
  }
  function derive(p){
   const known=extract(p);if(known)return known;
   if(p.type==='and'){
    const left=derive(p.args[0]),right=derive(p.args[1]);
    if(left&&right){const f={formula:p,ref:append('and-in',p,left.ref,right.ref)};facts.push(f);return f;}
   }
   if(p.type==='or'){
    for(const child of p.args){const source=derive(child);if(source){const f={formula:p,ref:append('or-in',p,source.ref)};facts.push(f);return f;}}
   }
   return null;
  }
  const established=derive(required);
  if(!established)throw Error(`Cannot expand model shortcut ${s.rule}: ${s.formula}`);
  const final=eq(required,target)?established.ref:append(s.rule,target,established.ref);
  mapping.set(oldID,final);
 }
 const result=checkSetProof(strictConfig,expanded);
 if(!result.ok||!result.reached)throw Error(`Expanded model did not prove its goal: ${result.error?.message||config.goal}`);
 return {config:strictConfig,steps:expanded};
}
