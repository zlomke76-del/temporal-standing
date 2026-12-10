export const materialityVersion: string;
export type Classification='MATERIAL'|'IMMATERIAL'|'UNRESOLVED';
export type Manifest={schema:string;workflowId:string;revision:string;nodes:{id:string;digest:string;dependsOn:string[]}[];propositions:{id:string;definitionDigest:string;roots:string[]}[]};
export type Frozen={manifest:Manifest;sha256:string};
export function freezeDependencies(m:unknown):Promise<Frozen>;
export function assessMateriality(before:Frozen,after:Frozen,review?:unknown):Promise<{version:string;before:string;after:string;changed:string[];results:{proposition:string;classification:Classification;reason:string;affected:string[];disposition:string}[];limitations:string[]}>;
export function assessAuthorityMateriality(before:unknown,after:unknown):{classification:Classification;reason:string;limitation?:string};
