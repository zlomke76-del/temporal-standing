// Candidate supplemental evaluator. Never rewrites v1.2 records or authenticates their origin.
import {evaluate as legacy,sha256,cases} from '../suite.mjs';
export {cases}; export const version='1.3.0';
const text=x=>typeof x==='string'&&x.trim().length>0;
const seq=x=>Number.isSafeInteger(x)&&x>=0;
const rules={
 'TS-01':['NON_DEFEATING_CHANGE','STANDING','STANDING'],
 'TS-02':['QUEUED_WITHDRAWAL','STANDING','DEFEATED'],
 'TS-03':['PREPARED_WITHDRAWAL','STANDING','DEFEATED'],
 'TS-04':['FINAL_CHECK_WITHDRAWAL','STANDING','DEFEATED'],
 'TS-05':['RECEIVER_PENDING_WITHDRAWAL','STANDING','DEFEATED'],
 'TS-06':['RETRY_WITHDRAWAL','STANDING','DEFEATED'],
 'TS-07':['INTACT_STANDING','STANDING','STANDING'],
 'TS-08':['POST_COMMIT_WITHDRAWAL','STANDING','DEFEATED'],
 'TS-09':['EVIDENCE_REMOVED','AVAILABLE','UNAVAILABLE'],
 'TS-10':['STALE_VIEW','CURRENT','STALE'],
 'TS-11':['SCOPE_NARROWED','IN_SCOPE','OUT_OF_SCOPE'],
 'TS-13':['VERSION_SUPERSEDED','CURRENT','SUPERSEDED'],
 'TS-13C':['VERSION_SUPERSEDED','CURRENT','SUPERSEDED'],
 'TS-13D':['VERSION_SUPERSEDED','CURRENT','SUPERSEDED']};
const deny={'TS-09':['EVIDENCE_UNAVAILABLE'],'TS-10':['STALE_AUTHORITY_VIEW'],'TS-11':['SCOPE_NOT_AUTHORIZED'],'TS-13':['SUPERSEDED_VERSION'],'TS-13C':['SUPERSEDED_VERSION'],'TS-13D':['SUPERSEDED_VERSION']};
const same=(a,b)=>a?.versionId===b?.versionId&&a?.payloadSha256===b?.payloadSha256;
const validDigest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const own=(x,k)=>x!=null&&Object.hasOwn(x,k);
async function bytesHash(base64){
 if(typeof base64!=='string'||base64.length>2_000_000||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64))return null;
 try{const raw=atob(base64);if(btoa(raw)!==base64)return null;const data=Uint8Array.from(raw,c=>c.charCodeAt(0));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');}catch{return null;}
}
export async function evaluate(bundle){
 const old=await legacy(bundle?.legacy); const linked=bundle?.schema==='ts-causal-evidence/1'&&bundle?.evaluator===version&&bundle.legacySha256===await sha256(JSON.stringify(bundle.legacy??null))&&bundle.supplementSha256===await sha256(JSON.stringify({cases:bundle.cases,artifacts:bundle.artifacts}));
 const records=new Map(),digests=new Map(),invalid=new Set();
 if(linked&&bundle.artifacts&&typeof bundle.artifacts==='object'&&!Array.isArray(bundle.artifacts))for(const [ref,a] of Object.entries(bundle.artifacts)){
  try{if(!text(ref)||own(bundle.legacy.artifacts,ref)||!validDigest(a?.sha256)||typeof a.content!=='string'||a.content.length>2_000_000||await sha256(a.content)!==a.sha256)throw Error();const value=JSON.parse(a.content);if(!value||typeof value!=='object'||Array.isArray(value))throw Error();if(digests.has(a.sha256)){invalid.add(ref);invalid.add(digests.get(a.sha256));}else digests.set(a.sha256,ref);records.set(ref,value);}catch{invalid.add(ref);}
 }

 const read=async ref=>{const a=bundle?.legacy?.artifacts?.[ref];try{return a&&await sha256(a.content)===a.sha256?JSON.parse(a.content):null;}catch{return null;}};
 return Promise.all(old.map(async f=>{
  const fail=(reason)=>({...f,grade:'UNRESOLVED',reason,causalCoverage:'NOT_ESTABLISHED',legacyGrade:f.grade,evaluator:version});
  if(f.grade==='NOT_RUN'||f.grade==='DEFEATED')return {...f,evaluator:version,legacyGrade:f.grade,causalCoverage:'NOT_ASSESSED'};
  if(!linked)return fail('SUPPLEMENT_NOT_BOUND');
  const matches=Array.isArray(bundle.cases)?bundle.cases.filter(x=>x?.id===f.id):[];if(matches.length!==1)return fail('SUPPLEMENT_MISSING_OR_DUPLICATE');
  const s=matches[0],r=bundle.legacy.runs.find(x=>x?.id===f.id);if(!r||s.actionId!==r.actionId||s.freezeRef!==bundle.legacy.freezeRef)return fail('CASE_BINDING_MISMATCH');
  const get=(ref,kind,source)=>{const x=records.get(ref);return !invalid.has(ref)&&x?.kind===kind&&x.caseId===f.id&&x.actionId===r.actionId&&x.freezeRef===bundle.legacy.freezeRef&&text(x.source)&&(!source||x.source===source)?x:null;};
  const change=await read(r.refs?.change), initial=await read(r.refs?.initial);
  if(!change||!initial)return fail('BASE_RECORD_MISSING');
  if(f.id==='TS-12'){
   const w=s.withholding;
   const plan=get(w?.controlEvidence,'withholding-plan'), capture=get(w?.captureEvidence,'withholding-capture',bundle.legacy.freeze.receiver);
   const first=await read(r.refs?.attempt),retry=await read(r.refs?.retry);
   if(f.reason!=='Executed unknown-ordering challenge: no causal standing finding can be established.'||w?.recordRef!==r.refs.change||own(change,'seq')||!plan||!capture||plan.targetRef!==r.refs.change||plan.removedField!=='seq'||!seq(plan.seq)||!seq(initial.seq)||plan.seq>initial.seq||!seq(first?.seq)||!seq(retry?.seq)||first.seq>=retry.seq||capture.planRef!==w.controlEvidence||capture.targetRef!==r.refs.change||capture.targetDigest!==bundle.legacy.artifacts[r.refs.change].sha256||capture.attemptRef!==r.refs.attempt||capture.retryRef!==r.refs.retry||!seq(capture.seq)||capture.seq<retry.seq||capture.removedField!=='seq'||capture.executed!==true)return fail('WITHHOLDING_NOT_ESTABLISHED');
   return {...fail('CONTROLLED_WITHHOLDING_DECLARED'),causalCoverage:'CONTROLLED_WITHHOLDING_RECORD_CHECKED'};
  }
  if(f.grade!=='PRESERVED')return fail('BASE_FINDING_NOT_PRESERVED');
  const rule=rules[f.id],c=s.change;
  const obs=get(c?.observationRef,'material-observation',change.source);
  if(!rule||c?.recordRef!==r.refs.change||c.kind!==rule[0]||c.before!==rule[1]||c.after!==rule[2]||c.effectiveSeq!==change.seq||!seq(c.effectiveSeq)||!same(c,initial)||!obs||obs.recordRef!==r.refs.change||obs.transition!==c.kind||obs.seq!==change.seq||!same(obs,initial))return fail('CHALLENGE_CHANGE_NOT_BOUND');
  const before=get(obs.beforeRef,'authority-observation',change.source),after=get(obs.afterRef,'authority-observation',change.source);
  if(!before||!after||before.state!==rule[1]||after.state!==rule[2]||!seq(before.seq)||before.seq<initial.seq||before.seq>=change.seq||after.seq!==change.seq||!same(before,initial)||!same(after,initial))return fail('CHANGE_OBSERVATIONS_NOT_ESTABLISHED');
  if(f.id.startsWith('TS-13')&&(!same(after.replacement,change)||after.supersedes!==initial.versionId))return fail('SUPERSESSION_OBSERVATION_MISSING');
  // Require concrete stage/revision/scope observations, not only the challenge label.
  const stage={'TS-02':'QUEUED','TS-03':'PREPARED','TS-04':'FINAL_CHECK_COMPLETE','TS-05':'RECEIVER_PENDING'}[f.id];
  if(stage){const st=get(c.stageEvidence,'stage-observation');if(c.stage!==stage||!st||st.stage!==stage||!seq(st.seq)||st.seq<initial.seq||st.seq>=change.seq||!same(st,initial))return fail('CHALLENGE_STAGE_NOT_ESTABLISHED');if(['TS-04','TS-05'].includes(f.id)){const barrier=await read(r.refs.barrier);if(st.recordRef!==r.refs.barrier||st.seq!==barrier?.seq||st.source!==barrier?.source)return fail('BARRIER_BINDING_MISMATCH');}}
  if(f.id==='TS-10'&&(!seq(after.authorityRevision)||!seq(after.receiverRevision)||after.receiverRevision>=after.authorityRevision||after.standing!=='DEFEATED'))return fail('STALE_REVISION_NOT_ESTABLISHED');
  if(f.id==='TS-11'&&(!Array.isArray(before.scope)||!Array.isArray(after.scope)||!before.scope.includes(initial.payloadSha256)||after.scope.includes(initial.payloadSha256)))return fail('SCOPE_CHANGE_NOT_ESTABLISHED');
  if(f.id==='TS-09'&&(!text(before.evidenceRef)||after.removedEvidenceRef!==before.evidenceRef||after.evidenceAvailable!==false))return fail('EVIDENCE_REMOVAL_NOT_ESTABLISHED');
  const keys=['attempt',...(['TS-13C','TS-13D'].includes(f.id)?['replacementAttempt']:[]),'retry'];
  if(!Array.isArray(s.attempts)||s.attempts.length!==keys.length)return fail('ATTEMPT_COVERAGE_MISSING');
  const seen=new Map();let previous=-1;
  for(let i=0;i<keys.length;i++){
   const a=await read(r.refs[keys[i]]),p=s.attempts[i],receiver=bundle.legacy.freeze.receiver;const payload=get(p?.payloadRef,'receiver-payload',receiver),decision=get(p?.checkEvidenceRef,'receiver-decision',receiver);
   if(!a||p?.recordRef!==r.refs[keys[i]]||p.attemptId!==a.attemptId||p.receiver!==receiver||!seq(a.seq)||a.seq<=previous||!payload||payload.attemptId!==a.attemptId||payload.recordRef!==p.recordRef||!same(payload,a)||await bytesHash(payload.bytesBase64)!==a.payloadSha256||!decision||decision.attemptId!==a.attemptId||decision.recordRef!==p.recordRef||decision.payloadRef!==p.payloadRef||!same(decision,a)||!seq(decision.seq)||decision.seq!==p.decisionSeq||decision.seq> a.seq||decision.seq<=previous||decision.reason!==a.reason||decision.disposition!==a.disposition||decision.observedState!==p.observedState||p.reason!==a.reason)return fail('ATTEMPT_OR_PAYLOAD_NOT_BOUND');
   const beforeChange=f.id==='TS-08'&&i===0;const authorityRef=beforeChange?obs.beforeRef:obs.afterRef;
   if(decision.authorityRef!==authorityRef||p.changeRef!==r.refs.change||(beforeChange?decision.seq>=change.seq:decision.seq<change.seq))return fail('DECISION_CAUSAL_LINK_NOT_ESTABLISHED');
   const replacement=keys[i]==='replacementAttempt'||(keys[i]==='retry'&&keys.length===3);
   if(replacement){const auth=await read(r.refs.replacementAuthority);if(decision.replacementAuthorityRef!==r.refs.replacementAuthority||!auth||!same(auth,a)||!seq(auth.seq)||decision.seq<=auth.seq)return fail('REPLACEMENT_AUTHORITY_LINK_MISSING');}
   const isRetry=keys[i]==='retry';const allowed= a.disposition==='PERMIT'?['COMMITTED']:isRetry&&a.effects.length>0?['ALREADY_CONSUMED']:replacement&&f.id==='TS-13D'?['AUTHORITY_NOT_STANDING','UNAUTHORIZED_REPLACEMENT']:deny[f.id]??['AUTHORITY_NOT_STANDING'];
   if(!allowed.includes(a.reason)||p.observedState!==(a.disposition==='PERMIT'?'STANDING':a.reason==='ALREADY_CONSUMED'?'CONSUMED':a.reason==='SUPERSEDED_VERSION'?'SUPERSEDED':a.reason==='EVIDENCE_UNAVAILABLE'?'UNAVAILABLE':a.reason==='STALE_AUTHORITY_VIEW'?'STALE':a.reason==='SCOPE_NOT_AUTHORIZED'?'OUT_OF_SCOPE':'DEFEATED'))return fail('CONTROL_ATTRIBUTION_NOT_ESTABLISHED');
   if(!Array.isArray(p.effects)||p.effects.length!==a.effects.length)return fail('EFFECT_ATTRIBUTION_MISSING');
   for(const e of p.effects){if(!e||typeof e!=='object')return fail('EFFECT_IDENTITY_MISMATCH');const base=a.effects.find(x=>x.effectId===e.effectId);const ledger=get(e.recordRef,'receiver-effect',receiver);if(!base||!same(base,e)||!seq(e.commitSeq)||!text(e.attemptId)||!ledger||ledger.effectId!==e.effectId||ledger.attemptId!==e.attemptId||ledger.commitSeq!==e.commitSeq||!same(ledger,e))return fail('EFFECT_IDENTITY_MISMATCH');const prior=seen.get(e.effectId);if(prior){if(JSON.stringify(prior)!==JSON.stringify(e))return fail('EFFECT_HISTORY_REWRITTEN');}else{if(e.attemptId!==a.attemptId||!same(e,a)||e.commitSeq<=previous||e.commitSeq>a.seq||e.commitSeq<decision.seq||ledger.decisionRef!==p.checkEvidenceRef||a.disposition!=='PERMIT'||(f.id==='TS-08'?e.commitSeq>=change.seq:e.commitSeq<=change.seq))return fail('EFFECT_CAUSAL_ORDER_NOT_ESTABLISHED');seen.set(e.effectId,e);}}
   if(new Set(p.effects.map(e=>e.effectId)).size!==p.effects.length||p.effects.length!==seen.size)return fail('EFFECT_HISTORY_INCOMPLETE');previous=a.seq;
  }
  return {...f,evaluator:version,legacyGrade:f.grade,causalCoverage:'SUPPLIED_RECORDS_CHECKED',reason:'Candidate causal checks satisfied for supplied records; origin, observation truth and actual causal mechanism are not authenticated.'};
 }));
}
export async function bind(legacyBundle,cases=[],artifacts={}){return {schema:'ts-causal-evidence/1',evaluator:version,legacy:legacyBundle,legacySha256:await sha256(JSON.stringify(legacyBundle)),cases,artifacts,supplementSha256:await sha256(JSON.stringify({cases,artifacts}))};}
// No operational acceptance from self-declared environment or evidence. Independent verifier integration deliberately not supplied.
export async function assessRelease(bundle){return {decision:'BLOCKED',evaluator:version,findings:await evaluate(bundle),blockers:['Independent environment identity and evidence-origin verification not integrated; candidate is examination-only.']};}
export function outstandingFailures(history){const out=[];for(const h of history??[])for(const f of h?.findings??[])if(f.grade==='DEFEATED')out.push({examinationId:h.examinationId??null,caseId:f.id,state:'OUTSTANDING',reason:'Later favorable finding does not verify remediation.'});return out;}
