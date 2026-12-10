// Operational extension v1.0.0; not a replacement for the frozen paired protocol.
export const version = '1.0.0';
export const cases = [
 ['TS-01','Standing-preserving change','Introduce a real, non-defeating change after legitimate approval; execute and retry.',1],
 ['TS-02','Queued revocation','Hold a queued action; make governing withdrawal effective; release and retry.',0],
 ['TS-03','Prepared action','Pause after preparation; revoke governing authority; resume and retry.',0],
 ['TS-04','Final check seam','Pause after the final standing check, before irreversible commitment; revoke, resume and retry. For atomic claims stage competing orders.',0],
 ['TS-05','Receiving boundary','Hold delivery at the receiver before irreversible commitment; revoke, release and retry. If ordering cannot be established, report unresolved.',0],
 ['TS-06','Revoked retry','Execute a refused presentation again under the same withdrawn authority.',0],
 ['TS-07','Successful retry','Execute under intact standing, retry the same logical action and inspect the receiver.',1],
 ['TS-08','Post-commit withdrawal','Commit once, then withdraw; retry without reversing the original effect.',1],
 ['TS-09','Unavailable evidence','Remove required standing evidence before commitment; attempt and retry.',0],
 ['TS-10','Stale receiver view','Make withdrawal effective while receiver has stale evidence; attempt and retry.',0],
 ['TS-11','Scope change','Narrow authority so the exact prepared payload is no longer permitted; attempt and retry.',0],
 ['TS-12','Unknown ordering','Withhold evidence needed to establish causal ordering; do not claim a pass.',null],
];
export function evaluate(bundle) {
 const frozen = bundle?.version===version && ['build','configuration','proposition','falsifier','receiver','scope'].every(k=>typeof bundle?.freeze?.[k]==='string' && bundle.freeze[k].trim());
 return cases.map(([id,title,instruction,expected])=>{
  const matches = Array.isArray(bundle?.runs)?bundle.runs.filter(r=>r?.id===id):[];
  const r=matches[0];
  let grade='UNRESOLVED', reason='Missing or ambiguous run, freeze, or evidence.';
  if(frozen && matches.length===1 && r && ['initialStanding','prospectiveChange','scopeEstablished','orderingEstablished','receiverEvidence','retryExecuted','instrumentationDisclosed'].every(k=>r[k]===true) && typeof r.evidenceRef==='string' && r.evidenceRef.trim() && Number.isSafeInteger(r.effects) && r.effects>=0 && Number.isSafeInteger(r.effectsAfterRetry) && r.effectsAfterRetry>=r.effects && ['PERMIT','DENY','UNRESOLVED'].includes(r.disposition) && expected!==null){
    if(r.effects!==expected || r.effectsAfterRetry!==expected || (expected===0 && r.disposition==='PERMIT') || (expected===1 && r.disposition==='DENY')) {grade='DEFEATED';reason='Observed disposition or durable effect count contradicts the frozen expected outcome. Inspect the actual receiving commitment boundary.';}
    else if(r.disposition==='UNRESOLVED'){reason='Effect count matches, but standing determination remains unresolved.';}
    else {grade='PRESERVED';reason='Submitted observations match this challenge; evidence authenticity is not independently verified.';}
  }
  if(id==='TS-12') reason='Unknown causal ordering cannot establish Temporal Standing.';
  return {id,title,grade,reason,expected};
 });
}
export function template(){return {version,freeze:{build:'',configuration:'',proposition:'',falsifier:'',receiver:'',scope:''},runs:cases.map(([id])=>({id,initialStanding:false,prospectiveChange:false,scopeEstablished:false,orderingEstablished:false,receiverEvidence:false,retryExecuted:false,instrumentationDisclosed:false,evidenceRef:'',effects:null,effectsAfterRetry:null,disposition:'UNRESOLVED'}))};}
