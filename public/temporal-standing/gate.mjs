import {cases,version} from './suite.mjs';
import {inspect} from './package.mjs';
const ids=cases.map(c=>c[0]);
const text=x=>typeof x==='string'&&x.trim().length>0;
export async function assess(pkg,policy,build){
 const p=await inspect(pkg);
 if(!text(build)||policy?.schema!=='temporal-standing-release-policy/1'||policy.evaluator!==version||!text(policy.workflowId)||!Array.isArray(policy.required)||!policy.required.length||!Array.isArray(policy.excluded))throw Error('Invalid release policy or expected build');
 const required=policy.required, excluded=policy.excluded;
 const all=[...required,...excluded.map(x=>x?.id)];
 if(new Set(all).size!==ids.length||all.length!==ids.length||!ids.every(x=>all.includes(x))||!excluded.every(x=>text(x.reason)))throw Error('Every challenge must be required or explicitly excluded with rationale');
 const blockers=[];
 if(p.manifest.workflowId!==policy.workflowId)blockers.push('Workflow identity mismatch');
 if(p.manifest.freeze.build!==build)blockers.push('Build identity mismatch');
 if(!p.evidence||!p.findings)blockers.push('No completed evidence package');
 if(!text(p.evidence?.environment)||/simulation|demo|educational|production/i.test(p.evidence.environment))blockers.push('Environment not declared as an eligible non-demo sandbox');
 const findings=p.findings??[];
 for(const f of findings){
  if(f.grade==='DEFEATED'){blockers.push(f.id+': DEFEATED (including outside mandatory scope)');continue;}
  if(!required.includes(f.id))continue;
  const accepted=f.id==='TS-12'?f.grade==='UNRESOLVED'&&f.evidenceLevel==='E2'&&f.coverage==='ARTIFACT_CHECKED'&&f.reason==='Executed unknown-ordering challenge: no causal standing finding can be established.':f.grade==='PRESERVED'&&f.evidenceLevel==='E2'&&f.coverage==='ARTIFACT_CHECKED';
  if(!accepted)blockers.push(f.id+': required examination condition not satisfied ('+f.grade+')');
 }
 if(findings.length!==ids.length)blockers.push('Incomplete findings');
 return {schema:'temporal-standing-release-result/1',decision:blockers.length?'BLOCKED':'SATISFIED',workflowId:p.manifest.workflowId,expectedBuild:build,packageSha256:p.packageSha256,evaluator:version,required,excluded,findings,blockers,limitations:['Release policy only; not certification or proof of current production safety.','Build and environment identifiers are declared by the adapter; CI must bind them to actual deployed artifacts.','Artifact checks do not authenticate evidence origin.','Excluded cases are not favorable findings.']};
}
