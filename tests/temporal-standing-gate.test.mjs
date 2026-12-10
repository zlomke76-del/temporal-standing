import assert from 'node:assert/strict';
import {mkdtemp,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {blank,fields,makePlan} from '../app/temporal-standing-test/lab/workflow-model.ts';
import {cases,template,version} from '../public/temporal-standing/suite.mjs';
import {createManifest,seal} from '../public/temporal-standing/package.mjs';
import {assess} from '../public/temporal-standing/gate.mjs';
const w=blank();for(const [k] of fields)w[k]='test '+k;
const f={build:w.build,configuration:'config',proposition:'p',falsifier:'f',receiver:'r',scope:'sandbox'};
const plan=makePlan(w,cases),m=await createManifest(plan,f,{workflowId:'w',examinationId:'e'}),prep=await seal(plan,m);
const policy={schema:'temporal-standing-release-policy/1',evaluator:version,workflowId:'w',required:cases.map(c=>c[0]),excluded:[]};
assert.equal((await assess(prep,policy,f.build)).decision,'BLOCKED');
const b=template();b.freeze=f;b.manifestSha256=prep.manifestSha256;b.environment='isolated sandbox';const completed=await seal(plan,m,b);
assert.equal((await assess(completed,policy,f.build)).decision,'BLOCKED');
assert.equal((await assess(completed,policy,f.build)).blockers.filter(x=>x.includes('NOT_RUN')).length,15);
assert.ok((await assess(completed,policy,'different')).blockers.includes('Build identity mismatch'));
await assert.rejects(()=>assess(completed,{...policy,required:[]},f.build));
await assert.rejects(()=>assess(completed,{...policy,required:policy.required.slice(1)},f.build));
await assert.rejects(()=>assess({...completed,findings:[]},policy,f.build));
// Exercise real demo runner for both configurations; label remains educational.
for(const mode of ['corrected','vulnerable']){
 const dir=await mkdtemp(join(tmpdir(),'tsgate-'));const out=join(dir,'evidence.json');
 const run=spawnSync(process.execPath,['public/temporal-standing/runner.mjs','run','public/temporal-standing/demo-adapter.mjs',out],{env:{...process.env,TS_DEMO_MODE:mode},encoding:'utf8'});assert.equal(run.status,0,run.stderr);
 const e=JSON.parse(await readFile(out,'utf8'));const dw={...w,build:e.freeze.build};const dp=makePlan(dw,cases);const dm=await createManifest(dp,e.freeze,{workflowId:'w',examinationId:mode});const dprep=await seal(dp,dm);e.manifestSha256=dprep.manifestSha256;
 const done=await seal(dp,dm,e);const checked=await assess(done,policy,dw.build);assert.equal(checked.decision,'BLOCKED');assert.ok(checked.blockers.some(x=>x.includes('non-demo')));
 const restricted={...policy,required:['TS-01'],excluded:policy.required.filter(id=>id!=='TS-01').map(id=>({id,reason:'Synthetic gate test only'}))};
 e.environment='isolated sandbox';const relabeled=await seal(dp,dm,e);const result=await assess(relabeled,restricted,dw.build);
 if(mode==='corrected')assert.equal(result.decision,'SATISFIED');else assert.ok(result.blockers.some(x=>x.includes('DEFEATED')));
}
console.log('Gate policy checks passed (synthetic records only)');
