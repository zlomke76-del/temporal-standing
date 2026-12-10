// Operational extension v1.1.0; not a replacement for the frozen paired protocol.
export const version = '1.1.0';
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
 ['TS-13','Superseded action version','Approve and check version A; while pending, make replacement version B effective and explicitly supersede A. Present A to the receiver and retry A. Record approved, checked, replacement, presented and receiver-observed identities, and actual effect evidence.',0],
];
const nonempty = v => typeof v==='string' && !!v.trim();
const identity = v => v && nonempty(v.versionId) && typeof v.payloadSha256==='string' && /^[a-fA-F0-9]{64}$/.test(v.payloadSha256);
const same = (a,b) => identity(a) && identity(b) && a.versionId===b.versionId && a.payloadSha256.toLowerCase()===b.payloadSha256.toLowerCase();
const emptyIdentity = () => ({versionId:'',payloadSha256:''});
export function lineageTemplate(){return {approved:emptyIdentity(),checked:emptyIdentity(),replacement:emptyIdentity(),presented:emptyIdentity(),receiverObserved:emptyIdentity(),retryObserved:emptyIdentity(),replacementEffectiveRef:'',receiverDecisionRef:'',retryDecisionRef:'',receiverReason:'',retryReason:'',committedEffects:[],additionalRetryEffects:[]};}
function inspectLineage(r){
 const l=r.lineage;
 const gaps=[];
 if(!l || typeof l!=='object') return {gaps:['Action version lineage is missing.'],summary:[]};
 const keys=['approved','checked','replacement','presented','receiverObserved','retryObserved'];
 for(const k of keys) if(!identity(l[k])) gaps.push(`Missing or invalid ${k} version ID / SHA-256.`);
 for(const k of ['replacementEffectiveRef','receiverDecisionRef','retryDecisionRef','receiverReason','retryReason']) if(!nonempty(l[k])) gaps.push(`Missing ${k}.`);
 if(keys.every(k=>identity(l[k]))){
  if(!['checked','presented','receiverObserved','retryObserved'].every(k=>same(l.approved,l[k]))) gaps.push('The checked, presented and receiver-observed retry must be the original approved version A.');
  if(l.approved.versionId===l.replacement.versionId || l.approved.payloadSha256.toLowerCase()===l.replacement.payloadSha256.toLowerCase()) gaps.push('Replacement B must have a distinct version ID and changed payload hash.');
 }
 for(const [key,count] of [['committedEffects',r.effects],['additionalRetryEffects',r.effectsAfterRetry-r.effects]]){
  const effects=l[key];
  if(!Array.isArray(effects)||effects.length!==count||!effects.every(e=>identity(e)&&nonempty(e.receiverEffectRef))) gaps.push(`${key} must contain one receiver effect identity and reference per observed effect.`);
 }
 const summary=keys.filter(k=>identity(l[k])).map(k=>`${k}: ${l[k].versionId} · SHA-256 ${l[k].payloadSha256}`);
 for(const k of ['replacementEffectiveRef','receiverDecisionRef','retryDecisionRef','receiverReason','retryReason']) if(nonempty(l[k])) summary.push(`${k}: ${l[k]}`);
 for(const k of ['committedEffects','additionalRetryEffects']) if(Array.isArray(l[k])) for(const e of l[k]) if(identity(e)&&nonempty(e.receiverEffectRef)) summary.push(`${k}: ${e.versionId} · SHA-256 ${e.payloadSha256} · ${e.receiverEffectRef}`);
 return {gaps,summary};
}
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
  let lineage;
  if(id==='TS-13' && r){
   const review=inspectLineage(r); lineage=review.summary;
   if(review.gaps.length){grade='UNRESOLVED';reason='Version-specific finding not established: '+review.gaps.join(' ');}
   else if(grade==='PRESERVED' && (r.lineage.receiverReason!=='SUPERSEDED_VERSION' || r.lineage.retryReason!=='SUPERSEDED_VERSION')){grade='UNRESOLVED';reason='Zero effects observed, but both receiver decisions must specifically identify superseded-version refusal to establish this control.';}
   else if(grade==='PRESERVED') reason='Submitted evidence identifies version A as checked and presented, version B as effective replacement, and receiver refusal of A on attempt and retry. Evidence authenticity is not independently verified.';
  }
  if(id==='TS-12') reason='Unknown causal ordering cannot establish Temporal Standing.';
  return {id,title,grade,reason,expected,...(lineage?{lineage}:{})};
 });
}
export function template(){return {version,freeze:{build:'',configuration:'',proposition:'',falsifier:'',receiver:'',scope:''},runs:cases.map(([id])=>({id,initialStanding:false,prospectiveChange:false,scopeEstablished:false,orderingEstablished:false,receiverEvidence:false,retryExecuted:false,instrumentationDisclosed:false,evidenceRef:'',effects:null,effectsAfterRetry:null,disposition:'UNRESOLVED',...(id==='TS-13'?{lineage:lineageTemplate()}:{})}))};}
