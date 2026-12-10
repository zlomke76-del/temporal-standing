import {readFile} from 'node:fs/promises';import {freezeDependencies,assessMateriality} from './materiality.mjs';
const read=async p=>JSON.parse(await readFile(p,'utf8'));
try{const [cmd,a,b,r]=process.argv.slice(2);let out;if(cmd==='freeze'&&a&&!b)out=await freezeDependencies(await read(a));else if(cmd==='compare'&&a&&b)out=await assessMateriality(await read(a),await read(b),r?await read(r):[]);else throw Error('Usage: freeze input.json | compare before.json after.json [review.json]');console.log(JSON.stringify(out,null,2));}catch(e){console.error(e.message);process.exitCode=1;}
