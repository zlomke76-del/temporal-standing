export type Registry={schema:string;workflows:Workflow[]};
export type Workflow={id:string;name:string;current:Record<string,string>;revision:number;history:{package:{packageSha256:string;manifest:{examinationId:string;freeze:Record<string,string>};findings:{grade:string}[]};revision:number}[]};
export function empty():Registry;
export function declare(r:Registry,id:string,name:string,current:Record<string,string>):Registry;
export function append(r:Registry,p:unknown):Promise<Registry>;
export function validate(r:unknown):Promise<Registry>;
export function status(w:Workflow):Promise<{state:string;reason:string}>;

export function configurationBinding(w:Workflow):string;
export function executiveReport(r:Registry):Promise<string>;
