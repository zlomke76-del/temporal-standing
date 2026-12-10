import {readFileSync} from 'node:fs';import {agreement,validateReview} from './formal.mjs';
try{if(process.argv.length!==4)throw Error('Usage: node calibration-cli.mjs review-a.json review-b.json');const [a,b]=process.argv.slice(2).map(p=>validateReview(JSON.parse(readFileSync(p,'utf8'))));console.log(JSON.stringify(agreement(a,b),null,2));}catch(e){console.error(e.message);process.exitCode=1;}
