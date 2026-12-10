import type {Finding} from '../suite.mjs';
export const version:string;
export const cases:[string,string,string,number|null][];
export type CausalFinding=Finding&{evaluator:string;legacyGrade:string;causalCoverage:string};
export function bind(legacyBundle:unknown,cases?:unknown[],artifacts?:Record<string,unknown>):Promise<unknown>;
export function evaluate(bundle:unknown):Promise<CausalFinding[]>;
export function assessRelease(bundle:unknown):Promise<{decision:string;evaluator:string;findings:CausalFinding[];blockers:string[]}>;
export function outstandingFailures(history:unknown[]):{examinationId:string|null;caseId:string;state:string;reason:string}[];
