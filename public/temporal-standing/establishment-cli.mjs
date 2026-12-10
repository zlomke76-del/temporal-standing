import {readFileSync} from 'node:fs';
import {assessEstablishment,compareReviews} from './establishment.mjs';
const [cmd,...files]=process.argv.slice(2);const load=f=>JSON.parse(readFileSync(f,'utf8'));
try{if(cmd==='assess'&&files.length===1)console.log(JSON.stringify(assessEstablishment(load(files[0])),null,2));else if(cmd==='compare'&&files.length===3)console.log(JSON.stringify(compareReviews(...files.map(load)),null,2));else throw Error('Usage: assess input.json | compare packet.json reviewer-a.json reviewer-b.json');}catch(e){console.error(e.message);process.exitCode=1;}
