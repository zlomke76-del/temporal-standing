import test from 'node:test';import assert from 'node:assert/strict';
import {evaluate,template,artifact,version,report} from '../../public/temporal-standing/suite.mjs';
import {freeze,runCase} from '../../public/temporal-standing/demo-adapter.mjs';
async function sample(id='TS-04'){const b=template();b.freeze=await freeze();b.freezeRef='freeze';b.artifacts.freeze=await artifact({kind:'freeze',version,seq:0,...b.freeze});const {records,...r}=await runCase({id,freezeRef:'freeze'});for(const [k,v] of Object.entries(records))b.artifacts[k]=await artifact(v);b.runs=[{id,...r}];return b;}
const finding=async(b,id='TS-04')=>(await evaluate(b)).find(r=>r.id===id);
async function mutate(b,key,fn){const ref=b.runs[0].refs[key];const record=JSON.parse(b.artifacts[ref].content);fn(record);b.artifacts[ref]=await artifact(record);}
test('blank template is NOT_RUN',async()=>assert.ok((await evaluate(template())).every(r=>r.grade==='NOT_RUN')));
test('valid supplied records produce bounded E2 result',async()=>{const r=await finding(await sample());assert.equal(r.grade,'PRESERVED');assert.equal(r.evidenceLevel,'E2');});
test('placeholder declaration does not earn preserved',async()=>{const b=await sample();b.artifacts={};assert.equal((await finding(b)).grade,'UNRESOLVED');});
test('same reference reused',async()=>{const b=await sample();b.runs[0].refs.retry=b.runs[0].refs.attempt;assert.equal((await finding(b)).grade,'UNRESOLVED');});
test('artifact tampering',async()=>{const b=await sample();b.artifacts[b.runs[0].refs.retry].content+=' ';assert.equal((await finding(b)).grade,'UNRESOLVED');});
test('invalid freeze',async()=>{const b=await sample();b.freeze.build='other';assert.equal((await finding(b)).grade,'UNRESOLVED');});
test('ordering reversed',async()=>{const b=await sample();await mutate(b,'change',r=>r.seq=99);assert.equal((await finding(b)).grade,'UNRESOLVED');});
test('barrier not staged',async()=>{const b=await sample();await mutate(b,'barrier',r=>r.stage='OTHER');assert.equal((await finding(b)).grade,'UNRESOLVED');});
test('retry missing or not executed',async()=>{const b=await sample();b.runs[0].retryExecuted=false;assert.equal((await finding(b)).grade,'UNRESOLVED');});
test('wrong receiver',async()=>{const b=await sample();await mutate(b,'retry',r=>r.source='sender');assert.equal((await finding(b)).grade,'UNRESOLVED');});
test('effect ID repeated',async()=>{const b=await sample('TS-01');await mutate(b,'retry',r=>r.effects.push(r.effects[0]));assert.equal((await finding(b,'TS-01')).grade,'UNRESOLVED');});
test('earlier effect erased',async()=>{const b=await sample('TS-01');await mutate(b,'retry',r=>r.effects=[]);assert.equal((await finding(b,'TS-01')).grade,'UNRESOLVED');});
test('replacement cases',async()=>{for(const id of ['TS-13C','TS-13D'])assert.equal((await finding(await sample(id),id)).grade,'PRESERVED');});
test('changed payload under same request must have independent authority record',async()=>{const b=await sample('TS-13C');await mutate(b,'replacementAuthority',r=>r.standing='DEFEATED');assert.equal((await finding(b,'TS-13C')).grade,'UNRESOLVED');});
test('retry mismatch on replacement',async()=>{const b=await sample('TS-13C');await mutate(b,'retry',r=>r.payloadSha256='a'.repeat(64));assert.equal((await finding(b,'TS-13C')).grade,'UNRESOLVED');});
test('old version retained',async()=>{const b=await sample();b.version='1.1.0';assert.equal((await finding(b)).grade,'UNRESOLVED');});
test('self-asserted independence cannot promote',async()=>{const b=await sample();b.runs[0].evidenceLevel='E4';assert.equal((await finding(b)).evidenceLevel,'E2');});
test('executed unknown ordering separate from absent',async()=>{const b=await sample('TS-02');const r=b.runs[0];r.id='TS-12';for(const ref of Object.values(r.refs)){const record=JSON.parse(b.artifacts[ref].content);record.caseId='TS-12';if(record.kind==='change')record.condition='TS-12';delete record.seq;b.artifacts[ref]=await artifact(record);}const f=await finding(b,'TS-12');assert.equal(f.grade,'UNRESOLVED');assert.equal(f.coverage,'ARTIFACT_CHECKED');});
test('report makes limitations and coverage visible',async()=>{const b=await sample();const s=report(b,await evaluate(b));assert.match(s,/NOT CERTIFICATION/);assert.match(s,/1\/15/);});
test('malformed lineage is not a finding',async()=>{const b=await sample('TS-13');b.runs[0].lineage.committedEffects={};assert.equal((await finding(b,'TS-13')).grade,'UNRESOLVED');});
test('duplicate runs unresolved',async()=>{const b=await sample();b.runs.push(b.runs[0]);assert.equal((await finding(b)).grade,'UNRESOLVED');});
