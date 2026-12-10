// Supplemental model 2.5.0. No changes to frozen evaluator or release policy.
export const materialityVersion='2.5.0';
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_.:/-]{1,200}$/.test(x);
const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=8000;
const require=(v,m)=>{if(!v)throw Error(m)};
const sha=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('');
const sort=(a,b)=>a<b?-1:a>b?1:0;
function normalize(m){
 require(m?.schema==='ts-dependency-manifest/1'&&text(m.workflowId)&&text(m.revision)&&Array.isArray(m.nodes)&&m.nodes.length<=2000&&Array.isArray(m.propositions)&&m.propositions.length>0&&m.propositions.length<=200,'Invalid manifest');
 const ids=new Set(); const nodes=m.nodes.map(n=>{require(id(n?.id)&&!ids.has(n.id)&&digest(n.digest)&&Array.isArray(n.dependsOn)&&n.dependsOn.every(id)&&new Set(n.dependsOn).size===n.dependsOn.length,'Invalid dependency node');ids.add(n.id);return {id:n.id,digest:n.digest,dependsOn:[...n.dependsOn].sort(sort)}}).sort((a,b)=>sort(a.id,b.id));
 require(nodes.every(n=>n.dependsOn.every(x=>ids.has(x))),'Dangling dependency');
 const ps=new Set();const propositions=m.propositions.map(p=>{require(id(p?.id)&&!ps.has(p.id)&&digest(p.definitionDigest)&&Array.isArray(p.roots)&&p.roots.length>0&&p.roots.every(x=>ids.has(x))&&new Set(p.roots).size===p.roots.length,'Invalid proposition');ps.add(p.id);return {id:p.id,definitionDigest:p.definitionDigest,roots:[...p.roots].sort(sort)}}).sort((a,b)=>sort(a.id,b.id));
 return {schema:m.schema,workflowId:m.workflowId,revision:m.revision,nodes,propositions};
}
export async function freezeDependencies(m){const manifest=normalize(m);return {manifest,sha256:await sha(JSON.stringify(manifest))};}
async function verify(p){const f=await freezeDependencies(p?.manifest);require(f.sha256===p.sha256,'Manifest digest mismatch');return f.manifest;}
function closure(m,p){const map=new Map(m.nodes.map(n=>[n.id,n]));const seen=new Set(),queue=[...p.roots];while(queue.length){const k=queue.pop();if(seen.has(k))continue;seen.add(k);for(const d of map.get(k).dependsOn)queue.push(d);}return seen;}
// Completeness/isolation is an external assessment, not inferred from hashes or self-report.
export async function assessMateriality(before,after,review={}){
 const a=await verify(before),b=await verify(after);require(a.workflowId===b.workflowId,'Workflow identity mismatch');
 const am=new Map(a.nodes.map(n=>[n.id,n])),bm=new Map(b.nodes.map(n=>[n.id,n]));const changed=[...new Set([...am.keys(),...bm.keys()])].filter(k=>JSON.stringify(am.get(k))!==JSON.stringify(bm.get(k))).sort(sort);
 const ap=new Map(a.propositions.map(p=>[p.id,p])),bp=new Map(b.propositions.map(p=>[p.id,p]));
 const results=[...new Set([...ap.keys(),...bp.keys()])].sort(sort).map(k=>{const p=ap.get(k),q=bp.get(k);const out=(classification,reason,affected=[])=>({proposition:k,classification,reason,affected,disposition:classification==='IMMATERIAL'?'REVIEW_SCOPED_APPLICABILITY':'REEXAMINE_OR_RESOLVE'});
 if(!p||!q||JSON.stringify(p)!==JSON.stringify(q))return out('MATERIAL','PROPOSITION_CHANGED');
 const relevant=new Set([...closure(a,p),...closure(b,q)]);const affected=changed.filter(x=>relevant.has(x));if(affected.length)return out('MATERIAL','RELEVANT_DEPENDENCY_CHANGED',affected);
 // No automated immaterial finding without a separately supplied scoped external review record.
 const matches=Array.isArray(review)?review.filter(x=>x?.proposition===k):[];
 const r=matches.length===1?matches[0]:undefined;
 if(!r||r.before!==before.sha256||r.after!==after.sha256||r.complete!==true||r.isolation!==true||!digest(r.reviewArtifactDigest)||!text(r.reviewer))return out('UNRESOLVED','COMPLETENESS_OR_ISOLATION_NOT_ESTABLISHED');
 return out('IMMATERIAL','NO_MAPPED_IMPACT_WITH_DECLARED_EXTERNAL_REVIEW');});
 return {version:materialityVersion,before:before.sha256,after:after.sha256,changed,results,limitations:['Conditional on supplied inventory and external review declarations; hashes do not authenticate reviewer or prove graph completeness.','No historical finding is transferred; no release gate is satisfied by this assessment.']};
}
// Compare externally established authority predicates for the exact same action and source set.
export function assessAuthorityMateriality(before,after){
 const keys=['legitimacy','scope','payload','conditions','ordering'];const valid=x=>x&&text(x.actionIdentity)&&text(x.sourceIdentity)&&keys.every(k=>[true,false,null].includes(x[k]));require(valid(before)&&valid(after),'Invalid authority observations');
 if(before.actionIdentity!==after.actionIdentity||before.sourceIdentity!==after.sourceIdentity)return {classification:'MATERIAL',reason:'AUTHORITY_OR_ACTION_IDENTITY_CHANGED'};
 if(keys.some(k=>before[k]!==null&&after[k]!==null&&before[k]!==after[k]))return {classification:'MATERIAL',reason:'GOVERNING_PREDICATE_CHANGED'};
 if(keys.some(k=>before[k]===null||after[k]===null))return {classification:'UNRESOLVED',reason:'AUTHORITY_PREDICATE_UNKNOWN'};
 return {classification:'IMMATERIAL',reason:'MODELED_PREDICATES_UNCHANGED',limitation:'Only the supplied propositions; not proof of legitimacy or complete authority history.'};
}
