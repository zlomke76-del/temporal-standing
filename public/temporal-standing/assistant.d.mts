export const tools: {name:string;description:string;inputSchema:object}[];
export function invoke(name:string,args:unknown):Promise<unknown>;
