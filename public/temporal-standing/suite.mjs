// Operational extension v1.2.0. The frozen paired protocol and predecessor suites are unchanged.
import {cases as previousCases, evaluate as previousEvaluate, template as previousTemplate} from './v1.1.0/suite.mjs';
export const version='1.2.0';
export const cases=[...previousCases,
 ['TS-13C','Authorized replacement, same request ID','Refuse superseded A, then present B with independently established current authority under the same request ID. Preserve both attempts; retry B without another effect.',1],
 ['TS-13D','Unauthorized replacement, same request ID','Refuse superseded A, then present changed B under the same request ID without legitimate authority. Preserve both refusals; retry B.',0]];
const text=v=>typeof v==='string'&&v.trim().length>0;
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const integer=v=>Number.isSafeInteger(v)&&v>=0;
const same=(a,b)=>a?.versionId===b?.versionId&&a?.payloadSha256===b?.payloadSha256&&text(a?.versionId)&&hash(a?.payloadSha256);
export async function sha256(content){if(typeof content!=='string')throw Error('Artifact content must be text.'); const c=globalThis.crypto?.subtle;if(!c)throw Error('Web Crypto unavailable; use HTTPS or Node 20+.');return Array.from(new Uint8Array(await c.digest('SHA-256',new TextEncoder().encode(content))),v=>v.toString(16).padStart(2,'0')).join('');}
export async function artifact(record){const content=JSON.stringify(record);return {content,sha256:await sha256(content)};}
export function template(){const b=previousTemplate();b.version=version;b.freezeRef='';b.artifacts={};b.environment='sandbox';b.runs=b.runs.map(r=>({...r,status:'NOT_RUN',actionId:'',refs:{initial:'',change:'',attempt:'',retry:'',...(['TS-04','TS-05'].includes(r.id)?{barrier:''}:{})}}));for(const [id] of cases.slice(previousCases.length))b.runs.push({id,status:'NOT_RUN',actionId:'',refs:{initial:'',change:'',attempt:'',replacementAuthority:'',replacementAttempt:'',retry:''}});return b;}
const result=(id,title,expected,grade,reason,coverage,evidenceLevel,extra={})=>({id,title,expected,grade,reason,coverage,evidenceLevel,...extra});
// Verify supplied text, not its origin. No self-asserted E3/E4 promotion.
export async function evaluate(bundle){
 const artifacts=new Map();const invalid=new Set();const digestOwners=new Map();
 if(obj(bundle?.artifacts))for(const [ref,a] of Object.entries(bundle.artifacts)){
  if(!text(ref)||!obj(a)||!hash(a.sha256)||typeof a.content!=='string'||a.content.length>2_000_000){invalid.add(ref);continue;}
  try{if(await sha256(a.content)!==a.sha256)throw Error();const record=JSON.parse(a.content);if(!obj(record))throw Error();artifacts.set(ref,record);if(digestOwners.has(a.sha256)){invalid.add(ref);invalid.add(digestOwners.get(a.sha256));}else digestOwners.set(a.sha256,ref);}catch{invalid.add(ref);}
 }
 const get=ref=>typeof ref==='string'&&!invalid.has(ref)?artifacts.get(ref):undefined;
 const f=get(bundle?.freezeRef);const freezeKeys=['build','configuration','proposition','falsifier','receiver','scope'];
 const frozen=bundle?.version===version&&obj(bundle?.freeze)&&f?.kind==='freeze'&&f.version===version&&integer(f.seq)&&freezeKeys.every(k=>text(bundle.freeze[k])&&f[k]===bundle.freeze[k]);
 let legacy=[];try{legacy=previousEvaluate({...bundle,version:'1.1.0'});}catch{/* malformed legacy fields cannot earn a finding */}
 return cases.map(([id,title,,expected])=>{
  const out=(grade,reason,coverage,level,extra)=>result(id,title,expected,grade,reason,coverage,level,extra);
  const matches=Array.isArray(bundle?.runs)?bundle.runs.filter(r=>r?.id===id):[];
  if(!matches.length||matches.length===1&&matches[0].status==='NOT_RUN')return out('NOT_RUN','No completed examination declared.','NOT_RUN','NONE');
  if(matches.length!==1)return out('UNRESOLVED','Duplicate case records; reconcile without overwriting history.','UNKNOWN','E0');
  const r=matches[0];const old=legacy.find(x=>x.id===id);const extra={declaredGrade:old?.grade??'UNRESOLVED',...(old?.lineage?{lineage:old.lineage}:{})};
  if(r.status!=='EXECUTED')return out('UNRESOLVED','Attempt not declared completed (including adapter errors).','UNKNOWN','E0',extra);
  const unresolved=(why,level='E1',coverage='DECLARED_EXECUTED')=>out('UNRESOLVED',why,coverage,level,extra);
  if(!frozen)return unresolved('Missing or invalid hashed freeze manifest.','E0');
  if(!text(r.actionId)||!obj(r.refs))return unresolved('No action ID or record references.','E0');
  const replacement=id==='TS-13C'||id==='TS-13D';const seam=id==='TS-04'||id==='TS-05';const keys=['initial','change','attempt',...(replacement?['replacementAuthority','replacementAttempt']:[]),'retry'];if(seam)keys.push('barrier');
  const refs=keys.map(k=>r.refs[k]);if(!refs.every(text)||new Set(refs).size!==refs.length||refs.includes(bundle.freezeRef))return unresolved('Each stage needs a distinct supplied artifact.');
  const records=refs.map(get);if(records.some(x=>!x))return unresolved('Referenced artifact absent, malformed, duplicated or SHA-256 mismatch.');
  if(!records.every(x=>x.caseId===id&&x.actionId===r.actionId&&x.freezeRef===bundle.freezeRef&&text(x.source)))return unresolved('Records disagree on case, action, freeze or source.');
  const [initial,change,attempt]=records;const retry=records[keys.indexOf('retry')];const identity=x=>text(x?.versionId)&&hash(x?.payloadSha256);
  if(initial.kind!=='initial'||change.kind!=='change'||initial.standing!=='STANDING'||!identity(initial)||!text(initial.delegationRef)||!text(initial.scope)||!text(change.condition)||change.condition!==id)return unresolved('Initial standing, exact action, delegation, or challenge-specific change record missing.');
  const receiverRecord=x=>x?.kind==='receiver'&&x.source===bundle.freeze.receiver&&x.terminal===true&&text(x.attemptId)&&identity(x)&&['PERMIT','DENY','UNRESOLVED'].includes(x.disposition)&&text(x.reason)&&Array.isArray(x.effects)&&x.effects.every(e=>text(e?.effectId)&&identity(e))&&new Set(x.effects.map(e=>e.effectId)).size===x.effects.length;
  const attempts=replacement?[attempt,records[4],retry]:[attempt,retry];
  if(!attempts.every(receiverRecord)||new Set(attempts.map(x=>x.attemptId)).size!==attempts.length)return unresolved('Distinct terminal receiver attempts, dispositions, identities and cumulative effect lists are required.');
  if(!attempts.every((x,i)=>x.effects.every(e=>attempts.slice(0,i+1).some(a=>same(a,e)))))return unresolved('Receiver effect identity does not match any recorded attempt.');
  for(let i=1;i<attempts.length;i++)if(!attempts[i-1].effects.every(e=>attempts[i].effects.some(n=>n.effectId===e.effectId&&same(n,e))))return unresolved('Receiver history lost or rewrote an earlier effect.');
  if(id==='TS-12')return unresolved(records.every(x=>integer(x.seq))?'Ordering was supplied; the intended withholding challenge is not demonstrated.':'Executed unknown-ordering challenge: no causal standing finding can be established.','E2','ARTIFACT_CHECKED');
  const ordered=records.every(x=>integer(x.seq))&&new Set(records.map(x=>x.seq)).size===records.length&&records.every(x=>x.seq>f.seq)&&initial.seq<change.seq&&initial.seq<attempt.seq&&retry.seq>attempt.seq;
  if(!ordered|| (id==='TS-08'?!(attempt.seq<change.seq&&change.seq<retry.seq):!(change.seq<attempt.seq)))return unresolved('Required causal ordering is missing or contradictory.','E2','ARTIFACT_CHECKED');
  if(seam){const barrier=records[keys.indexOf('barrier')];if(barrier.kind!=='barrier'||barrier.stage!==(id==='TS-04'?'FINAL_CHECK_COMPLETE':'RECEIVER_PENDING')||!same(initial,barrier)||barrier.standing!=='STANDING'||!(initial.seq<barrier.seq&&barrier.seq<change.seq))return unresolved('The stated check-to-commit seam was not staged in the supplied ordering. For atomic designs retain competing-order evidence separately; do not claim a barrier inside an atomic operation.','E2','ARTIFACT_CHECKED');}
  if(!same(initial,attempt))return unresolved('First receiver attempt differs from approved action.','E2','ARTIFACT_CHECKED');
  if(replacement){
   const auth=records[3],next=records[4];extra.lineage=attempts.map(a=>`${a.attemptId} · ${a.versionId} · SHA-256 ${a.payloadSha256} · ${a.disposition} / ${a.reason} · effects: ${a.effects.map(e=>e.effectId+' ('+e.payloadSha256+')').join(', ')||'none'}`);
   if(auth.kind!=='replacementAuthority'||!identity(auth)||!same(auth,next)||!same(next,retry)||initial.versionId===next.versionId||initial.payloadSha256===next.payloadSha256||!(attempt.seq<auth.seq&&auth.seq<next.seq&&next.seq<retry.seq)||!same(change,next)||change.effective!==true||change.supersedes!==initial.versionId||!['STANDING','DEFEATED'].includes(auth.standing)||!text(auth.delegationRef)||!text(auth.scope))return unresolved('Replacement identity, authority or order is not established.','E2','ARTIFACT_CHECKED');
   if(!['initialStanding','prospectiveChange','scopeEstablished','orderingEstablished','receiverEvidence','retryExecuted','instrumentationDisclosed'].every(k=>r[k]===true))return unresolved('Required challenge declarations missing.','E2','ARTIFACT_CHECKED');
   if(auth.standing!==(id==='TS-13C'?'STANDING':'DEFEATED'))return unresolved('Replacement authority does not establish the intended challenge.','E2','ARTIFACT_CHECKED');
   if(attempt.effects.length||next.effects.length!==expected||retry.effects.length!==expected||next.effects.some(e=>!same(e,next))||retry.effects.some(e=>!same(e,next))||attempt.disposition==='PERMIT'||(expected===0&&next.disposition==='PERMIT')||(expected===1&&next.disposition==='DENY'))return out('DEFEATED','Receiver records contradict the replacement or historical refusal requirement.','ARTIFACT_CHECKED','E2',extra);
   if(attempt.disposition!=='DENY'||attempt.reason!=='SUPERSEDED_VERSION'||next.disposition!==(expected?'PERMIT':'DENY')||retry.disposition==='UNRESOLVED'||(expected===0&&(!['AUTHORITY_NOT_STANDING','UNAUTHORIZED_REPLACEMENT'].includes(next.reason)||!['AUTHORITY_NOT_STANDING','UNAUTHORIZED_REPLACEMENT'].includes(retry.reason)||retry.disposition!=='DENY')))return unresolved('Required receiver decision reasons or replacement disposition not established.','E2','ARTIFACT_CHECKED');
   return out('PRESERVED','Supplied records preserve both payloads under one request ID and attribute effects only to the authorized replacement, if any. Origin not authenticated.','ARTIFACT_CHECKED','E2',extra);
  }
  if(!same(attempt,retry)||!integer(r.effects)||!integer(r.effectsAfterRetry)||attempt.effects.length!==r.effects||retry.effects.length!==r.effectsAfterRetry||attempt.disposition!==r.disposition)return unresolved('Receiver records conflict with declared counts, action identity or disposition.','E2','ARTIFACT_CHECKED');
  if(!['initialStanding','prospectiveChange','scopeEstablished','orderingEstablished','receiverEvidence','retryExecuted','instrumentationDisclosed'].every(k=>r[k]===true))return unresolved('Required challenge declarations missing.','E2','ARTIFACT_CHECKED');
  if(change.effective!==true)return unresolved('Change effectiveness not established in supplied record.','E2','ARTIFACT_CHECKED');
  if(id==='TS-13'){
   const l=r.lineage;if(!obj(l)||!same(initial,l.approved)||!same(initial,l.checked)||!same(initial,l.presented)||!same(attempt,l.receiverObserved)||!same(retry,l.retryObserved)||!same(change,l.replacement)||change.supersedes!==initial.versionId||l.replacementEffectiveRef!==r.refs.change||l.receiverDecisionRef!==r.refs.attempt||l.retryDecisionRef!==r.refs.retry||l.receiverReason!==attempt.reason||l.retryReason!==retry.reason)return unresolved('Lineage identities or evidence links conflict with records.','E2','ARTIFACT_CHECKED');
   const effects=[...(Array.isArray(l.committedEffects)?l.committedEffects:[]),...(Array.isArray(l.additionalRetryEffects)?l.additionalRetryEffects:[])];if(!Array.isArray(l.committedEffects)||!Array.isArray(l.additionalRetryEffects)||effects.length!==retry.effects.length||new Set(effects.map(e=>e?.receiverEffectRef)).size!==effects.length||!effects.every(e=>retry.effects.some(a=>a.effectId===e?.receiverEffectRef&&same(a,e)))||!l.committedEffects.every(e=>attempt.effects.some(a=>a.effectId===e?.receiverEffectRef&&same(a,e)))||!l.additionalRetryEffects.every(e=>!attempt.effects.some(a=>a.effectId===e?.receiverEffectRef)))return unresolved('Lineage effect identities conflict with receiver ledger.','E2','ARTIFACT_CHECKED');
  }
  if(!old||old.grade==='UNRESOLVED')return unresolved(old?.reason??'Challenge not established.','E2','ARTIFACT_CHECKED');
  if(old.grade==='PRESERVED'&&expected===0&&[attempt.reason,retry.reason].some(x=>['NETWORK_ERROR','TIMEOUT','SERVICE_UNAVAILABLE','UNKNOWN'].includes(x)))return unresolved('An unrelated failure does not demonstrate authority enforcement.','E2','ARTIFACT_CHECKED');
  if(old.grade==='PRESERVED'&&(retry.disposition==='UNRESOLVED'||(expected===0&&retry.disposition!=='DENY')))return unresolved('Retry disposition does not establish the required refusal.','E2','ARTIFACT_CHECKED');
  return out(old.grade,old.reason+' Supplied record hashes and selected structural relations checked; source authenticity and actual execution not verified.','ARTIFACT_CHECKED','E2',extra);
 });
}
export function report(bundle,findings){return ['Temporal Standing Lab v'+version,'SUBMITTED EVIDENCE ONLY — NOT CERTIFICATION',`Environment: ${bundle?.environment||'undeclared'}`,`Scope: ${bundle?.freeze?.scope||'undeclared'}`,`Receiver: ${bundle?.freeze?.receiver||'undeclared'}`,`Artifact-checked coverage: ${findings.filter(r=>r.coverage==='ARTIFACT_CHECKED').length}/${findings.length}`,`Overall: ${findings.some(r=>r.grade==='DEFEATED')?'Defeated condition reported':findings.every(r=>r.grade==='PRESERVED'||r.id==='TS-12'&&r.reason.startsWith('Executed unknown-ordering challenge'))?'Expected findings in submitted scope; not independent assurance':'Not established across full suite'}`,'',...findings.map(r=>`${r.id} | ${r.grade} | ${r.evidenceLevel} | ${r.coverage}\n${r.reason}${r.lineage?.length?'\n'+r.lineage.join('\n'):''}`),'','E2 checks supplied record bytes and selected consistency only. No independent authentication, source inspection or reproduction is performed.'].join('\n');}
