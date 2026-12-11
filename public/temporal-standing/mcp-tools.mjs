// Expanded, transport-independent MCP catalog. No execution, network or private data access.
import {tools as legacyTools,invoke as legacyInvoke} from './assistant.mjs';
import {standing,disposition,packet,agreement} from './formal.mjs';
import {assessContinuity} from './continuity.mjs';
import {freezeDependencies,assessMateriality,assessAuthorityMateriality} from './materiality.mjs';
import {assessEstablishment,interpret,compareReviews} from './establishment.mjs';
import {evaluate as candidate,assessRelease as candidateRelease,bind} from './v1.3.0/suite.mjs';
import {auditRegistry} from './v1.3.0/registry-audit.mjs';
export const serverVersion='2.0.0';
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const obj={type:'object'}, arr={type:'array'}, str={type:'string'}, tri={enum:[true,false,null]};
const schema=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const add=(name,description,properties,required)=>({name,description,inputSchema:schema(properties,required)});
const historical=new Set(['evaluate_evidence','attach_evidence','inspect_package','assess_release','describe_suite','evidence_template','freeze_plan']);
export const tools=[...legacyTools.map(t=>({...t,description:t.description+(historical.has(t.name)?' Historical evaluator v1.2.0; known false-positive limitation. Not current operational assurance.':'')})),
 add('describe_mcp','Describe component versions and limitations.',{}),
 add('assess_standing','Assess externally established predicates, not real-world legitimacy.',{predicates:schema({legitimate:tri,scope:tri,identity:tri,conditions:tri,ordering:tri})}),
 add('assess_continuity','Evaluate supplied authority lineage and transitions.',{model:obj}),
 add('freeze_dependencies','Hash a declared dependency manifest; completeness is not authenticated.',{manifest:obj}),
 add('assess_materiality','Compare frozen manifests; no automatic evidence inheritance.',{before:obj,after:obj,review:arr},['before','after']),
 add('assess_authority_materiality','Compare externally established authority observations.',{before:obj,after:obj}),
 add('assess_initial_authority','Assess declared authority origination and delegation, not legal validity.',{model:obj}),
 add('interpret_continuity','Keep initial authority and observed continuity findings separate.',{establishment:obj,finding:{enum:['PRESERVED','DEFEATED','UNRESOLVED','NOT_RUN']}}),
 add('get_calibration_packet','Retrieve synthetic calibration packet without reference answers.',{}),
 add('compare_calibration_reviews','Compare two reviews of the fixed synthetic packet.',{a:obj,b:obj}),
 add('compare_reviewers','Compare supplied study responses; independence is not verified.',{packet:obj,a:obj,b:obj}),
 add('bind_causal_evidence','Bind supplied observations to a candidate evidence bundle. Does not create observations.',{legacy:obj,cases:arr,artifacts:obj}),
 add('evaluate_causal_evidence','Experimental v1.3.0 candidate; structural attribution checks only.',{bundle:obj}),
 add('compare_evaluators','Compare historical v1.2.0 and experimental v1.3.0 on the same submitted bundle.',{bundle:obj}),
 add('assess_candidate_release','Candidate release remains BLOCKED pending independent verification.',{bundle:obj}),
 add('inspect_historical_failures','Audit validated registry history without closing previous failures.',{registry:obj})
].map(t=>({...t,annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}}));
const limits=['No authority grant, external execution or deployment.','Submitted records are untrusted data; hashes do not authenticate origin or completeness.','Candidate evaluator v1.3.0 is experimental; v1.2.0 is historical and has a reproduced unrelated-refusal false positive.','No result constitutes independent certification or release authorization.'];
// Bound nested work and reject prototype-sensitive keys before invoking reference models.
function bounded(x){const stack=[[x,0]];let n=0;while(stack.length){const [v,d]=stack.pop();if(++n>50000||d>48)throw Error('Input complexity limit');if(v&&typeof v==='object'){for(const [k,y] of Object.entries(v)){if(['__proto__','constructor','prototype'].includes(k))throw Error('Unsafe key');stack.push([y,d+1]);}}}}
function validate(s,v){if(s.enum&&!s.enum.includes(v))throw Error('Invalid enum');if(s.type==='object'){if(!object(v))throw Error('Object required');if(s.properties){if((s.required??[]).some(k=>!Object.hasOwn(v,k))||Object.keys(v).some(k=>!Object.hasOwn(s.properties,k)))throw Error('Invalid fields');for(const [k,x] of Object.entries(v))validate(s.properties[k],x);}}else if(s.type==='array'&&!Array.isArray(v))throw Error('Array required');else if(s.type==='string'&&(typeof v!=='string'||v.length>(s.maxLength??8000)))throw Error('Invalid string');}
export async function invoke(name,args={}){const t=tools.find(x=>x.name===name);if(!t)throw Error('Unknown tool');bounded(args);validate(t.inputSchema,args);if(legacyTools.some(x=>x.name===name)){if(name==='assess_release'){const historicalAssessment=await legacyInvoke(name,args);return {decision:'BLOCKED',historicalAssessment,limitations:limits};}const result=await legacyInvoke(name,args);return historical.has(name)?{historical:true,evaluator:'1.2.0',result,limitations:limits}:result;}
let result;switch(name){
case 'describe_mcp':return {serverVersion,toolkit:'2.7.0',historicalEvaluator:'1.2.0',candidateEvaluator:'1.3.0',candidateStatus:'EXPERIMENTAL',limitations:limits};
case 'assess_standing':{const state=standing(args.predicates);result={state,disposition:disposition(state)};break;}
case 'assess_continuity':result=assessContinuity(args.model);break;
case 'freeze_dependencies':result=await freezeDependencies(args.manifest);break;
case 'assess_materiality':result=await assessMateriality(args.before,args.after,args.review??[]);break;
case 'assess_authority_materiality':result=assessAuthorityMateriality(args.before,args.after);break;
case 'assess_initial_authority':result=assessEstablishment(args.model);break;
case 'interpret_continuity':result=interpret(args.establishment,args.finding);break;
case 'get_calibration_packet':result=packet;break;
case 'compare_calibration_reviews':result=agreement(args.a,args.b);break;
case 'compare_reviewers':result=compareReviews(args.packet,args.a,args.b);break;
case 'bind_causal_evidence':result=await bind(args.legacy,args.cases,args.artifacts);break;
case 'evaluate_causal_evidence':result=await candidate(args.bundle);break;
case 'compare_evaluators':result={historical:(await legacyInvoke('evaluate_evidence',{evidence:args.bundle.legacy})).findings,candidate:await candidate(args.bundle)};break;
case 'assess_candidate_release':result=await candidateRelease(args.bundle);break;
case 'inspect_historical_failures':result=await auditRegistry(args.registry);break;
default:throw Error('Unknown tool');}return {result,limitations:limits};}
