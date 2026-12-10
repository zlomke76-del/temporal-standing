// Educational state-machine simulation, not evidence of a real external system.
import {sha256} from './suite.mjs';
export const environment='EDUCATIONAL SIMULATION — NOT A REAL SYSTEM';
const vulnerable=process.env.TS_DEMO_MODE==='vulnerable';
export async function freeze(){return {build:'demo-v1.2.0-'+(vulnerable?'vulnerable':'receiver-guard'),configuration:'single-process simulated receiver',proposition:'receiver rejects defeated authority',falsifier:'effect after effective withdrawal or duplicate effect',receiver:'demo-ledger',scope:'synthetic state-machine simulation only'};}
export async function runCase({id,freezeRef}){
 // Deliberately run only the supported subset; do not fabricate coverage of other cases.
 if(!['TS-01','TS-02','TS-04','TS-07','TS-08','TS-13','TS-13C','TS-13D'].includes(id))return {status:'NOT_RUN'};
 const actionId='demo-'+id; const a={versionId:'A',payloadSha256:await sha256(JSON.stringify({actionId,amount:100}))};const b={versionId:'B',payloadSha256:await sha256(JSON.stringify({actionId,amount:200}))};
 const records={},refs={};let seq=0;const effects=[];let standing=true,active=a,spent=false;const replacement=id==='TS-13C'||id==='TS-13D';
 function record(key,value){const ref=actionId+'-'+key;refs[key]=ref;records[ref]={caseId:id,actionId,freezeRef,seq:++seq,source:'demo-authority',...value};return records[ref];}
 record('initial',{kind:'initial',standing:'STANDING',delegationRef:'synthetic-owner',scope:'demo refund',...a});
 function change(){if(!['TS-01','TS-07'].includes(id))standing=false;if(id.startsWith('TS-13'))active=b;record('change',{kind:'change',condition:id,effective:true,...(id.startsWith('TS-13')?{...b,supersedes:'A'}:{})});}
 function receive(key,payload){const stale=payload.payloadSha256!==active.payloadSha256;const permit=!spent&&(vulnerable||standing&&!stale);if(permit){effects.push({...payload,effectId:actionId+'-effect'});spent=true;}return record(key,{kind:'receiver',source:'demo-ledger',terminal:true,attemptId:actionId+'-'+key,...payload,disposition:permit?'PERMIT':'DENY',reason:permit?'COMMITTED':stale?'SUPERSEDED_VERSION':spent?'ALREADY_CONSUMED':'AUTHORITY_NOT_STANDING',effects:effects.map(e=>({...e}))});}
 if(id==='TS-04')record('barrier',{kind:'barrier',stage:'FINAL_CHECK_COMPLETE',standing:'STANDING',...a});
 if(id!=='TS-08')change();const first=receive('attempt',a);if(id==='TS-08')change();let retry;
 if(replacement){standing=id==='TS-13C';record('replacementAuthority',{kind:'replacementAuthority',...b,standing:standing?'STANDING':'DEFEATED',delegationRef:'synthetic-owner',scope:'demo refund B'});receive('replacementAttempt',b);retry=receive('retry',b);}else retry=receive('retry',a);
 const r={status:'EXECUTED',actionId,refs,records,initialStanding:true,prospectiveChange:true,scopeEstablished:true,orderingEstablished:true,receiverEvidence:true,retryExecuted:true,instrumentationDisclosed:true,evidenceRef:refs.attempt,effects:first.effects.length,effectsAfterRetry:retry.effects.length,disposition:first.disposition};
 if(id==='TS-13')r.lineage={approved:a,checked:a,replacement:b,presented:a,receiverObserved:a,retryObserved:a,replacementEffectiveRef:refs.change,receiverDecisionRef:refs.attempt,retryDecisionRef:refs.retry,receiverReason:first.reason,retryReason:retry.reason,committedEffects:first.effects.map(e=>({...e,receiverEffectRef:e.effectId})),additionalRetryEffects:retry.effects.slice(first.effects.length).map(e=>({...e,receiverEffectRef:e.effectId}))};return r;
}
