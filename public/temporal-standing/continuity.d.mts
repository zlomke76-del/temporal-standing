export const continuityVersion:string;
export const sourceTypes:string[];
export const transitions:string[];
export function assessContinuity(input:unknown):{version:string,state:'STANDING'|'DEFEATED'|'UNKNOWN',disposition:string,reason:string,trace:unknown[],sources?:{id:string,state:string}[],examinationFinding:null};
export function example():{ordering:boolean,complete:boolean,action:{actor:string,action:string,payload:string,scope:string[]},required:string[],grants:unknown[],events:unknown[]};
