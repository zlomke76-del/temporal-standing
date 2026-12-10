export const version: string;
export const cases: [string,string,string,number|null][];
export type Finding = {id:string;title:string;grade:string;reason:string;expected:number|null;coverage:string;evidenceLevel:string;declaredGrade?:string;lineage?:string[]};
export function evaluate(bundle: unknown): Promise<Finding[]>;
export function template(): unknown;
export function report(bundle:unknown,findings:Finding[]):string;
export function sha256(content:string):Promise<string>;
export function artifact(record:unknown):Promise<{content:string;sha256:string}>;
