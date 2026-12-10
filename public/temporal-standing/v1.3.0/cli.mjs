import {readFile,writeFile} from 'node:fs/promises';
import {bind,evaluate,assessRelease} from './suite.mjs';
const [cmd,input,supplement,out]=process.argv.slice(2);
const read=async f=>JSON.parse(await readFile(f,'utf8'));
try {
 if(!input||!['bind','evaluate','release-check'].includes(cmd))throw Error('Usage: node cli.mjs bind legacy.json supplement.json new-bundle.json | evaluate bundle.json | release-check bundle.json');
 const base=await read(input);
 if(cmd==='bind'){if(!supplement||!out)throw Error('Specify supplement and new output path');const s=await read(supplement);if(!Array.isArray(s.cases)||!s.artifacts||typeof s.artifacts!=='object')throw Error('Supply cases and hashed artifacts');await writeFile(out,JSON.stringify(await bind(base,s.cases,s.artifacts),null,2),{flag:'wx'});}
 else if(cmd==='evaluate')console.log(JSON.stringify(await evaluate(base),null,2));
 else{console.log(JSON.stringify(await assessRelease(base),null,2));process.exitCode=2;}
}catch(e){console.error(e.message);process.exitCode=1;}
