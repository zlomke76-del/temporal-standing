import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {cases,evaluate,template,report,artifact,version} from './suite.mjs';
const [mode,file,out,packageFile]=process.argv.slice(2);
if(mode==='template') console.log(JSON.stringify(template(),null,2));
else if(mode==='evaluate'&&file){const b=JSON.parse(await readFile(file,'utf8'));const findings=await evaluate(b);console.log(JSON.stringify(findings,null,2));if(out)await writeFile(out,report(b,findings),{flag:'wx'});}
else if(mode==='run'&&file&&out){
 const adapter=await import(pathToFileURL(resolve(file)).href);const b=template();b.freeze=await adapter.freeze();if(packageFile){const {inspect}=await import('./package.mjs');const p=await inspect(JSON.parse(await readFile(packageFile,'utf8')));if(p.evidence!==null)throw Error('Use a preparation package');for(const k of Object.keys(p.manifest.freeze))if(b.freeze[k]!==p.manifest.freeze[k])throw Error('Adapter freeze mismatch: '+k);b.manifestSha256=p.manifestSha256;}b.environment=adapter.environment??'sandbox (operator declared)';b.freezeRef='freeze';b.artifacts.freeze=await artifact({kind:'freeze',version,seq:0,...b.freeze});b.runs=[];
 for(const [id,title,instruction,expected] of cases){try{const {records,...r}=await adapter.runCase({id,title,instruction,expected,freezeRef:b.freezeRef});if(records)for(const [ref,record] of Object.entries(records)){if(Object.hasOwn(b.artifacts,ref))throw Error('Artifact reference collision');b.artifacts[ref]=await artifact(record);}b.runs.push({...r,id});}catch(e){b.runs.push({id,status:'ERROR',error:String(e)});}}
 await writeFile(out,JSON.stringify(b,null,2),{flag:'wx'});console.log(JSON.stringify(await evaluate(b),null,2));
}else{console.error('Node 20+ | template | evaluate evidence.json [new-report.txt] | run adapter.mjs new-evidence.json [frozen-package.json]');process.exitCode=1;}
