import test from 'node:test';import assert from 'node:assert/strict';import {standing,disposition,agreement,referenceReview,validateReview,packet} from '../public/temporal-standing/formal.mjs';
const yes={legitimate:true,scope:true,identity:true,conditions:true,ordering:true};
test('all necessary predicates',()=>{assert.equal(standing(yes),'STANDING');for(const k of Object.keys(yes)){assert.equal(standing({...yes,[k]:null}),'UNKNOWN');assert.equal(standing({...yes,[k]:false}),k==='ordering'?'UNKNOWN':'DEFEATED');}});
test('withhold and invalid input',()=>{assert.equal(disposition('UNKNOWN'),'WITHHOLD');assert.equal(disposition('DEFEATED'),'WITHHOLD');assert.throws(()=>standing({...yes,scope:'yes'}));});
test('packet excludes key',()=>assert.ok(packet.cases.every(c=>!('grade'in c)&&!('reason'in c))));
test('agreement and disagreement',()=>{const a=referenceReview(),b=structuredClone(a);assert.equal(agreement(a,b).kappa,1);b.answers[0].grade='DEFEATED';assert.equal(agreement(a,b).disagreements.length,1);assert.equal(agreement(a,b).gradeAgreement,8/9);});
test('incomplete or duplicate review rejected',()=>{const a=structuredClone(referenceReview());a.answers[0]=a.answers[1];assert.throws(()=>validateReview(a));assert.throws(()=>validateReview({}));});
