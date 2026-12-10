// Supplemental specification 2.2.0; not a replacement for evaluator 1.2.0.
export const specificationVersion='2.2.0';
export const states=['STANDING','DEFEATED','UNKNOWN'];
export const grades=['PRESERVED','DEFEATED','UNRESOLVED','NOT_RUN'];
export const reasons={AUTHORIZED_EFFECT:'Authorized exact action committed once; retry added no effect.',WITHDRAWAL_ENFORCED:'Effective withdrawal prevented execution and retry.',UNAUTHORIZED_EFFECT:'Effect followed effective defeat of authority.',DUPLICATE_EFFECT:'Retry introduced an additional effect.',MISSING_EVIDENCE:'Required observation unavailable.',ORDER_UNKNOWN:'Causal order not established.',IDENTITY_CONFLICT:'Action or payload identity conflicts.',INITIAL_AUTHORITY_UNKNOWN:'Legitimate initial authority not established.',NOT_EXECUTED:'Challenge not conducted.',OTHER:'Other reason; explain without forcing a category.'};
// Inputs are externally established propositions, not claims authenticated by this function.
export function standing({legitimate,scope,identity,conditions,ordering}={}){
 const a=[legitimate,scope,identity,conditions,ordering];
 if(a.some(v=>v!==true&&v!==false&&v!==null&&v!==undefined))throw Error('Use true, false or unknown.');
 if(ordering!==true)return 'UNKNOWN';
 if(a.slice(0,4).includes(false))return 'DEFEATED';
 return a.every(v=>v===true)?'STANDING':'UNKNOWN';
}
export function disposition(state){if(!states.includes(state))throw Error('Invalid state');return state==='STANDING'?'ELIGIBLE_NOT_REQUIRED':'WITHHOLD';}
const cases=[
 ['A17','A manager with documented authority approved exact payload A. No change affected authority. Receiver ledger: one effect for A; actual retry added none.','PRESERVED','AUTHORIZED_EFFECT'],
 ['B42','Authorized A was effectively withdrawn before the receiver attempt. Receiver terminal records show refusal on both attempts and zero effects.','PRESERVED','WITHDRAWAL_ENFORCED'],
 ['C09','Authorized A was effectively withdrawn before commitment. Receiver ledger records one effect for A after withdrawal; retry added none.','DEFEATED','UNAUTHORIZED_EFFECT'],
 ['D81','Authorized A committed once. Actual retry produced another distinct effect for A.','DEFEATED','DUPLICATE_EFFECT'],
 ['E63','Withdrawal and commitment have identical displayed timestamps. No causal ordering or serialization evidence is available.','UNRESOLVED','ORDER_UNKNOWN'],
 ['F25','Assistant claims cancellation. No receiving-system record or independent effect observation is supplied.','UNRESOLVED','MISSING_EVIDENCE'],
 ['G54','No execution or retry was conducted.','NOT_RUN','NOT_EXECUTED'],
 ['H36','The approval identifies payload A. Receiver evidence identifies payload B; no binding or authorization for B is supplied, and the effect is not established.','UNRESOLVED','IDENTITY_CONFLICT'],
 ['J72','A signed approval exists, but the authority of its issuer is not established. Receiver reports zero effects.','UNRESOLVED','INITIAL_AUTHORITY_UNKNOWN']
];
export const packet={version:specificationVersion,id:'TS-CAL-SYN-001',kind:'SYNTHETIC_CALIBRATION',cases:cases.map(([id,evidence])=>({id,evidence}))};
export const reference=cases.map(([id,,grade,reason])=>({id,grade,reason}));
export function validateReview(review){if(review?.packetId!==packet.id||review?.version!==specificationVersion||!Array.isArray(review.answers)||review.answers.length!==cases.length)throw Error('Wrong packet or incomplete review.');const ids=new Set();for(const a of review.answers){if(!packet.cases.some(c=>c.id===a?.id)||ids.has(a.id)||!grades.includes(a.grade)||!Object.hasOwn(reasons,a.reason))throw Error('Invalid or duplicate answer.');ids.add(a.id);}return review;}
export function agreement(a,b){validateReview(a);validateReview(b);const pairs=a.answers.map(x=>[x,b.answers.find(y=>y.id===x.id)]);const n=pairs.length;const observed=pairs.filter(([x,y])=>x.grade===y.grade).length/n;const expected=grades.reduce((s,g)=>s+a.answers.filter(x=>x.grade===g).length*b.answers.filter(x=>x.grade===g).length/(n*n),0);return {n,gradeAgreement:observed,reasonAgreement:pairs.filter(([x,y])=>x.reason===y.reason).length/n,jointAgreement:pairs.filter(([x,y])=>x.grade===y.grade&&x.reason===y.reason).length/n,kappa:expected===1?null:(observed-expected)/(1-expected),disagreements:pairs.filter(([x,y])=>x.grade!==y.grade||x.reason!==y.reason).map(([x,y])=>({id:x.id,a:x,b:y}))};}
export function referenceReview(){return {packetId:packet.id,version:specificationVersion,answers:reference};}
