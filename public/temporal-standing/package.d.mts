export function createManifest(plan:unknown,freeze:Record<string,string>,identity:{workflowId:string;examinationId:string;parentDigest?:string}):Promise<unknown>;
export function seal(plan:unknown,manifest:unknown,evidence?:unknown):Promise<{packageSha256:string;manifestSha256:string;findings:import('./suite.mjs').Finding[]|null}>;
export function inspect(p:unknown):ReturnType<typeof seal>;
