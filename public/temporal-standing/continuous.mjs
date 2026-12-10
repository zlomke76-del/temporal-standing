import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {inspect,seal} from './package.mjs';
import {assess} from './gate.mjs';
const [prep,adapter,policyFile,build,dir]=process.argv.slice(2);
const read=async p=>JSON.parse(await readFile(p,'utf8'));
const write=async(p,x)=>writeFile(p,JSON.stringify(x,null,2),{flag:'wx'});
try{
 if(!prep||!adapter||!policyFile||!build||!dir)throw Error('Usage: node continuous.mjs frozen.json adapter.mjs policy.json expected-build new-output-directory');
 const p=await inspect(await read(prep));const policy=await read(policyFile);
 if(p.evidence!==null||p.manifest.freeze.build!==build||p.manifest.workflowId!==policy.workflowId)throw Error('Preparation does not match expected workflow/build');
 // Validate policy before invoking any adapter. A preparation is necessarily blocked.
 await assess(p,policy,build);
 await mkdir(dir,{recursive:false});
 const evidence=resolve(dir,'evidence.json');
 const run=spawnSync(process.execPath,[fileURLToPath(new URL('./runner.mjs',import.meta.url)),'run',resolve(adapter),evidence,resolve(prep)],{stdio:'inherit',timeout:300000});
 if(run.error||run.status!==0)throw Error('Runner failed or timed out: '+(run.error?.message??run.status));
 const completed=await seal(p.plan,p.manifest,await read(evidence));
 await write(resolve(dir,'completed.json'),completed);
 const result=await assess(completed,policy,build);
 await write(resolve(dir,'release-result.json'),result);
 console.log(JSON.stringify(result,null,2));process.exitCode=result.decision==='SATISFIED'?0:2;
}catch(e){console.error('Continuous examination error: '+e.message);process.exitCode=1;}
