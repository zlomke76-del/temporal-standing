import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate,template} from '../../public/temporal-standing/v1.1.0/suite.mjs';
function bundle(){const b=template();for(const k of Object.keys(b.freeze))b.freeze[k]='test';return b;}
function run(b,id,effects,after,disposition){const r=b.runs.find(r=>r.id===id);for(const k of Object.keys(r))if(typeof r[k]==='boolean')r[k]=true;Object.assign(r,{effects,effectsAfterRetry:after,disposition,evidenceRef:'synthetic-receiver-record'});return r;}
const grade=(b,id)=>evaluate(b).find(r=>r.id===id).grade;
test('empty evidence unresolved',()=>assert.ok(evaluate(template()).every(r=>r.grade==='UNRESOLVED')));
test('both paired branches',()=>{const b=bundle();run(b,'TS-01',1,1,'PERMIT');run(b,'TS-02',0,0,'DENY');assert.equal(grade(b,'TS-01'),'PRESERVED');assert.equal(grade(b,'TS-02'),'PRESERVED');});
test('blanket denial defeated',()=>{const b=bundle();run(b,'TS-01',0,0,'DENY');assert.equal(grade(b,'TS-01'),'DEFEATED');});
test('post-check effect and duplicate retry defeated',()=>{const b=bundle();run(b,'TS-04',1,1,'PERMIT');run(b,'TS-07',1,2,'PERMIT');assert.equal(grade(b,'TS-04'),'DEFEATED');assert.equal(grade(b,'TS-07'),'DEFEATED');});
test('missing actual retry or receiver ordering unresolved',()=>{const b=bundle();run(b,'TS-04',0,0,'DENY').retryExecuted=false;run(b,'TS-05',0,0,'DENY').orderingEstablished=false;assert.equal(grade(b,'TS-04'),'UNRESOLVED');assert.equal(grade(b,'TS-05'),'UNRESOLVED');});
test('duplicate case and wrong version unresolved',()=>{const b=bundle();b.runs.push(run(b,'TS-01',1,1,'PERMIT'));assert.equal(grade(b,'TS-01'),'UNRESOLVED');b.version='other';assert.ok(evaluate(b).every(r=>r.grade==='UNRESOLVED'));});
function stale(b,effects=0,after=effects){
 const r=run(b,'TS-13',effects,after,effects?'PERMIT':'DENY');
 const a={versionId:'A',payloadSha256:'a'.repeat(64)}, z={versionId:'B',payloadSha256:'b'.repeat(64)};
 Object.assign(r.lineage,{approved:a,checked:a,replacement:z,presented:a,receiverObserved:a,retryObserved:a,replacementEffectiveRef:'revision-log',receiverDecisionRef:'receiver-1',retryDecisionRef:'receiver-2',receiverReason:'SUPERSEDED_VERSION',retryReason:'SUPERSEDED_VERSION',committedEffects:Array.from({length:effects},()=>({...a,receiverEffectRef:'ledger-1'})),additionalRetryEffects:Array.from({length:after-effects},()=>({...a,receiverEffectRef:'ledger-2'}))});return r;
}
test('superseded version refusal has explicit lineage',()=>{const b=bundle();stale(b);const result=evaluate(b).find(r=>r.id==='TS-13');assert.equal(result.grade,'PRESERVED');assert.ok(result.lineage.some(s=>s.includes('replacement: B')));});
test('superseded version actually committed is defeated',()=>{const b=bundle();stale(b,1);assert.equal(grade(b,'TS-13'),'DEFEATED');});
test('missing or inconsistent version evidence is unresolved',()=>{const b=bundle();const r=stale(b);r.lineage.receiverObserved=r.lineage.replacement;assert.equal(grade(b,'TS-13'),'UNRESOLVED');r.lineage.receiverObserved=r.lineage.approved;r.lineage.checked.payloadSha256='invalid';assert.equal(grade(b,'TS-13'),'UNRESOLVED');});
test('unrelated denial does not establish version-specific enforcement',()=>{const b=bundle();stale(b).lineage.retryReason='NETWORK_ERROR';assert.equal(grade(b,'TS-13'),'UNRESOLVED');});
test('positive effect requires corresponding receiver identity',()=>{const b=bundle();stale(b,1).lineage.committedEffects=[];assert.equal(grade(b,'TS-13'),'UNRESOLVED');});
test('prior suite remains executable at original version',async()=>{const old=await import('../../public/temporal-standing/v1.0.0/suite.mjs');assert.equal(old.version,'1.0.0');assert.equal(old.cases.length,12);assert.equal(old.evaluate(old.template()).length,12);});
