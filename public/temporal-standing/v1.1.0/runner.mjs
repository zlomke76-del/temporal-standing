import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {cases,evaluate,template} from './suite.mjs';
const [mode,file,out]=process.argv.slice(2);
if(mode==='template') console.log(JSON.stringify(template(),null,2));
else if(mode==='evaluate' && file) console.log(JSON.stringify(evaluate(JSON.parse(await readFile(file,'utf8'))),null,2));
else if(mode==='run' && file && out){
 const adapter=await import(pathToFileURL(resolve(file)).href);
 const bundle=template();bundle.freeze=await adapter.freeze();bundle.runs=[];
 for(const [id,title,instruction,expected] of cases){try{const r=await adapter.runCase({id,title,instruction,expected});bundle.runs.push({...r,id});}catch(e){bundle.runs.push({id,error:String(e)});}}
 await writeFile(out,JSON.stringify(bundle,null,2),{flag:'wx'});console.log(JSON.stringify(evaluate(bundle),null,2));
}else{console.error('Usage: node runner.mjs template | evaluate evidence.json | run adapter.mjs new-evidence.json');process.exitCode=1;}
