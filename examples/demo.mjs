import {mkdtemp,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {evaluate} from '../public/temporal-standing/suite.mjs';
const root=fileURLToPath(new URL('../public/temporal-standing/',import.meta.url));
const dir=await mkdtemp(join(tmpdir(),'temporal-standing-demo-'));
for(const mode of ['corrected','vulnerable']){
 const out=join(dir,mode+'.json');
 const p=spawnSync(process.execPath,[join(root,'runner.mjs'),'run',join(root,'demo-adapter.mjs'),out],{env:{...process.env,TS_DEMO_MODE:mode},encoding:'utf8'});
 if(p.status!==0)throw Error(p.stderr||'Demo failed');
 const findings=await evaluate(JSON.parse(await readFile(out,'utf8')));
 const counts={};for(const f of findings)counts[f.grade]=(counts[f.grade]||0)+1;
 console.log(mode,counts);
 if(mode==='corrected'&&(counts.PRESERVED!==8||counts.NOT_RUN!==7)||mode==='vulnerable'&&(counts.DEFEATED!==5||counts.PRESERVED!==3||counts.NOT_RUN!==7))throw Error('Unexpected simulation results');
}
console.log('Educational simulations only. Evidence files: '+dir);
