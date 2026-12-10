export const version:string;
export function assessEstablishment(input:unknown):{version:string;state:'ESTABLISHED'|'INVALID'|'CONDITIONAL'|'UNRESOLVED';issues:{state:string;reason:string;grant:string|null}[];authenticated:false};
export function interpret(establishment:{state:string},continuity:string):{initialAuthority:string;observedFinding:string;interpretation:string;unconditionalLegitimacyClaim:false};
export const dimensions:string[];
export function compareReviews(packet:unknown,a:unknown,b:unknown):unknown;
