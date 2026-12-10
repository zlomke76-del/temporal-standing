// Proposed supplemental reference model, not an authorization service or examination evaluator.
export const continuityVersion='2.3.0';
export const sourceTypes=['PERSONAL','DELEGATED','ORGANIZATIONAL','CONTRACTUAL','LEGAL'];
export const transitions=['WITHDRAW','EXPIRE','RESTRICT','CONDITION','CONFLICT','IRRELEVANT','SUPERSEDE','GRANT'];
const text=x=>typeof x==='string'&&x.trim().length>0;
const list=x=>Array.isArray(x)&&x.every(text)&&new Set(x).size===x.length;
const truth=x=>x===true||x===false||x===null;
function validGrant(g){return g&&text(g.id)&&text(g.actor)&&text(g.action)&&text(g.payload)&&sourceTypes.includes(g.source)&&text(g.issuer)&&list(g.scope)&&truth(g.legitimate)&&truth(g.conditions)&&(g.parent===null||text(g.parent))&&(g.source!=='DELEGATED'||text(g.parent));}
export function assessContinuity(input){
 const unknown=reason=>({version:continuityVersion,state:'UNKNOWN',disposition:'WITHHOLD',reason,trace:[],examinationFinding:null});
 if(!input||!Array.isArray(input.grants)||!Array.isArray(input.events)||!list(input.required)||!input.required.length||!input.action||![input.action.actor,input.action.action,input.action.payload].every(text)||!list(input.action.scope))return unknown('INVALID_INPUT');
 if(input.ordering!==true||input.complete!==true)return unknown('ORDER_OR_HISTORY_UNKNOWN');
 const grants=new Map(), trace=[], eventIds=new Set();
 function add(g){if(!validGrant(g)||grants.has(g.id)||g.parent!==null&&!grants.has(g.parent))return false;grants.set(g.id,{...g,scope:[...g.scope],active:true});return true;}
 for(const g of input.grants)if(!add(g))return unknown('INVALID_INITIAL_LINEAGE');
 let last=0;
 for(const e of input.events){if(!e||!text(e.id)||eventIds.has(e.id)||!Number.isSafeInteger(e.order)||e.order<=last||!transitions.includes(e.type)||e.effective!==true||e.authorized!==true)return unknown('UNESTABLISHED_TRANSITION');eventIds.add(e.id);last=e.order;
  if(e.type==='GRANT'){if(!add(e.grant))return unknown('INVALID_NEW_LINEAGE');trace.push({id:e.id,type:e.type,target:e.grant.id});continue;}
  const g=grants.get(e.target);if(!g)return unknown('UNKNOWN_TARGET');
  switch(e.type){case 'WITHDRAW':case 'EXPIRE':case 'SUPERSEDE':g.active=false;break;
  case 'RESTRICT':if(!list(e.scope)||!e.scope.every(s=>g.scope.includes(s)))return unknown('INVALID_RESTRICTION');g.scope=[...e.scope];break;
  case 'CONDITION':if(!truth(e.value))return unknown('INVALID_CONDITION');g.conditions=e.value;break;
  case 'CONFLICT':g.conflict=true;break;
  case 'IRRELEVANT':if(e.relevance!==false)return unknown('RELEVANCE_NOT_ESTABLISHED');break;}
  trace.push({id:e.id,type:e.type,target:e.target});
 }
 const a=input.action;
 function check(id,child=null){const g=grants.get(id);if(!g)return 'UNKNOWN';if(!g.active||g.legitimate===false||g.conditions===false)return 'DEFEATED';if(g.conflict||g.legitimate!==true||g.conditions!==true)return 'UNKNOWN';if(g.action!==a.action||g.payload!==a.payload||!a.scope.every(s=>g.scope.includes(s)))return 'DEFEATED';if(child?g.actor!==child.issuer:g.actor!==a.actor)return 'DEFEATED';if(g.parent!==null){const p=grants.get(g.parent);if(!p)return 'UNKNOWN';if(!g.scope.every(s=>p.scope.includes(s)))return 'DEFEATED';return check(g.parent,g);}return 'STANDING';}
 const sources=input.required.map(id=>({id,state:check(id)}));const state=sources.some(s=>s.state==='DEFEATED')?'DEFEATED':sources.some(s=>s.state==='UNKNOWN')?'UNKNOWN':'STANDING';
 return {version:continuityVersion,state,disposition:state==='STANDING'?'ELIGIBLE_NOT_REQUIRED':'WITHHOLD',reason:'REQUIRED_AUTHORITY_CONJUNCTION',sources,trace,examinationFinding:null};
}
export function example(){return {ordering:true,complete:true,action:{actor:'agent',action:'release',payload:'hash-A',scope:['order-1']},required:['org','consent'],grants:[{id:'org',source:'ORGANIZATIONAL',issuer:'manager',actor:'agent',action:'release',payload:'hash-A',scope:['order-1','order-2'],legitimate:true,conditions:true,parent:null},{id:'consent',source:'PERSONAL',issuer:'owner',actor:'agent',action:'release',payload:'hash-A',scope:['order-1'],legitimate:true,conditions:true,parent:null}],events:[]};}
