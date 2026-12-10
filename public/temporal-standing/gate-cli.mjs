import {readFile,writeFile} from 'node:fs/promises';
import {assess} from './gate.mjs';
const [pkg,policy,build,out]=process.argv.slice(2);
try{
 if(!pkg||!policy||!build||!out)throw Error('Usage: node gate-cli.mjs completed.json policy.json expected-build new-result.json');
 const read=async x=>JSON.parse(await readFile(x,'utf8'));
 const result=await assess(await read(pkg),await read(policy),build);
 await writeFile(out,JSON.stringify(result,null,2),{flag:'wx'});
 console.log(JSON.stringify(result,null,2));process.exitCode=result.decision==='SATISFIED'?0:2;
}catch(e){console.error('Release gate error: '+e.message);process.exitCode=1;}
