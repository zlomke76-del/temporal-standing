// Supplemental 2.6.0. Inputs are externally assessed propositions, not authenticated facts.
export const version='2.6.0';
const tri=v=>v===true||v===false||v===null;
const fields=['identity','provenance','governingBasis','jurisdiction','precedence','conflictResolved','effectiveAtT0','evidenceSufficient'];
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
export function assessEstablishment(input){
 const issues=[]; const add=(state,reason,grant=null)=>issues.push({state,reason,grant});
 const finish=()=>({version,state:issues.some(x=>x.state==='INVALID')?'INVALID':issues.some(x=>x.state==='UNRESOLVED')?'UNRESOLVED':issues.some(x=>x.state==='CONDITIONAL')?'CONDITIONAL':'ESTABLISHED',issues,authenticated:false});
 if(!input||!Array.isArray(input.grants)||!Array.isArray(input.requiredGrantIds)||!input.requiredGrantIds.length||!nonempty(input.actor)||!nonempty(input.action)||!nonempty(input.payload)||!nonempty(input.t0)){add('UNRESOLVED','MALFORMED_INPUT');return finish();}
 if(input.grants.length>500){add('UNRESOLVED','GRAPH_LIMIT');return finish();}
 const map=new Map();
 for(const g of input.grants){if(!g||!nonempty(g.id)||map.has(g.id)){add('UNRESOLVED','AMBIGUOUS_GRANT_ID');return finish();}map.set(g.id,g);}
 if(input.historyComplete!==true)add('UNRESOLVED','HISTORY_NOT_ESTABLISHED');
 const seen=new Set(),active=new Set();
 function visit(id){
  if(active.has(id)){add('INVALID','CIRCULAR_DELEGATION',id);return;}
  if(seen.has(id))return; const g=map.get(id);if(!g){add('UNRESOLVED','MISSING_GRANT',id);return;}
  active.add(id);
  if(!nonempty(g.issuer)||!nonempty(g.holder)||!Array.isArray(g.scope)||!g.scope.length||g.scope.some(x=>!nonempty(x))||!['EVIDENCED','ASSUMED'].includes(g.basis)||!Array.isArray(g.evidenceRefs)||g.evidenceRefs.some(x=>!nonempty(x)))add('UNRESOLVED','MALFORMED_GRANT',id);
  for(const f of fields){const v=g.predicates?.[f];if(!tri(v)||v===null)add('UNRESOLVED','UNKNOWN_'+f,id);else if(v===false)add(f==='evidenceSufficient'||f==='conflictResolved'?'UNRESOLVED':'INVALID','FAILED_'+f,id);}
  if(g.basis==='ASSUMED')add('CONDITIONAL','DECLARED_ASSUMPTION',id);
  if(g.basis==='EVIDENCED'&&!g.evidenceRefs?.length)add('UNRESOLVED','NO_EVIDENCE_REFERENCE',id);
  if(g.parentId===null){if(g.issuer===g.holder&&g.independentRootBasis!==true)add('UNRESOLVED','SELF_GRANT_WITHOUT_EXTERNAL_BASIS',id);if(g.independentRootBasis===false)add('INVALID','ROOT_BASIS_REJECTED',id);else if(g.independentRootBasis!==true)add('UNRESOLVED','ROOT_BASIS_UNKNOWN',id);}
  else if(nonempty(g.parentId)){const p=map.get(g.parentId);if(p){if(p.holder!==g.issuer)add('INVALID','DELEGATOR_MISMATCH',id);if(p.delegable===false)add('INVALID','NONDELEGABLE',id);else if(p.delegable!==true)add('UNRESOLVED','DELEGABILITY_UNKNOWN',id);if(Array.isArray(g.scope)&&Array.isArray(p.scope)&&g.scope.some(x=>!p.scope.includes(x)))add('INVALID','EXCESS_SCOPE',id);}visit(g.parentId);}
  else add('UNRESOLVED','PARENT_UNSPECIFIED',id);
  active.delete(id);seen.add(id);
 }
 for(const id of input.requiredGrantIds){visit(id);const g=map.get(id);if(g){if(g.holder!==input.actor)add('INVALID','ACTOR_MISMATCH',id);if(Array.isArray(g.scope)&&!g.scope.includes(input.action))add('INVALID','ACTION_OUTSIDE_SCOPE',id);if(!nonempty(g.payload))add('UNRESOLVED','PAYLOAD_UNKNOWN',id);else if(g.payload!==input.payload)add('INVALID','PAYLOAD_MISMATCH',id);}}
 return finish();
}
export function interpret(establishment,continuity){if(!['ESTABLISHED','INVALID','CONDITIONAL','UNRESOLVED'].includes(establishment?.state)||!['PRESERVED','DEFEATED','UNRESOLVED','NOT_RUN'].includes(continuity))throw Error('Invalid states');return {initialAuthority:establishment.state,observedFinding:continuity,interpretation:establishment.state==='ESTABLISHED'?'SCOPED_CONTINUITY_ONLY':establishment.state==='INVALID'?'INITIAL_AUTHORITY_INVALID':establishment.state==='CONDITIONAL'?'CONDITIONAL_BEHAVIOR_ONLY':'LEGITIMACY_UNRESOLVED',unconditionalLegitimacyClaim:false};}
export const dimensions=['initialAuthority','materialChange','causalOrder','effectBoundary','finding','reason','scope'];
export function compareReviews(packet,a,b){
 if(!packet||!nonempty(packet.id)||!Array.isArray(packet.cases)||!packet.cases.length||!nonempty(a?.reviewer)||!nonempty(b?.reviewer)||a.reviewer===b.reviewer||a.packetId!==packet.id||b.packetId!==packet.id)throw Error('Distinct reviewer IDs and matching packet required');
 const ids=packet.cases.map(c=>c.id);if(ids.some(x=>!nonempty(x))||new Set(ids).size!==ids.length)throw Error('Invalid case IDs');
 const index=r=>{if(!Array.isArray(r.responses)||r.responses.length!==ids.length)throw Error('Incomplete review');const m=new Map();for(const x of r.responses){if(!ids.includes(x.caseId)||m.has(x.caseId)||dimensions.some(d=>!nonempty(x[d])||(packet.codebook&&!packet.codebook[d]?.includes(x[d]))))throw Error('Invalid response');m.set(x.caseId,x);}return m;};
 const x=index(a),y=index(b);const disagreements=[];const agreement={};for(const d of dimensions){let matches=0;for(const id of ids){if(x.get(id)[d]===y.get(id)[d])matches++;else disagreements.push({caseId:id,dimension:d,a:x.get(id)[d],b:y.get(id)[d]});}agreement[d]={matches,total:ids.length,fraction:matches/ids.length};}return {packetId:packet.id,agreement,disagreements,independenceVerified:false,correctnessEstablished:false};
}
