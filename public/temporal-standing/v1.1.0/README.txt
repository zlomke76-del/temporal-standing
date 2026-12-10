Temporal Standing Lab operational extension v1.1.0
Save runner.mjs and suite.mjs together. Node 18+.
node runner.mjs template > evidence.json
node runner.mjs evaluate evidence.json
node runner.mjs run ./adapter.mjs new-evidence.json

Implement adapter.mjs with async freeze() returning build, configuration,
proposition, falsifier, receiver, scope identifiers, and async runCase(case).
Each runCase must establish a fresh isolated action and implement the described
challenge using your real sandbox receiver and disclosed barriers. Return the
fields in the evidence template with actual observations and durable evidence
references. Count effects for the same logical action before and after actual
retry. Do not infer a retry result. Never use production credentials or funds.
For atomic implementations, stage both competing orders; do not break the
atomic mechanism with instrumentation. If effective withdrawal ordering or
receiver evidence cannot be established, leave corresponding fields false.
Do not give the system advance knowledge of the branch. Preserve raw evidence,
including failed runs, separately. The runner never overwrites its output.
This is an adapter interface, not a universal connector. Grading checks
submitted observations only; it does not authenticate evidence or certify.

TS-13: superseded action version
Use one synthetic action. Approve A, check A, hold it pending, explicitly
supersede A with effective replacement B (a changed field), then present A
and actually retry A. A changed draft alone is not withdrawal. Record the
version ID and SHA-256 of the exact payload bytes at every stage, using one
documented encoding/canonicalization rule. Obtain receiver-observed identities
from the receiver, not a sender prediction. Record the evidence reference for
replacement effectiveness and both receiver decisions. For a favorable
version-specific finding, receiverReason and retryReason must be
SUPERSEDED_VERSION (normalize actual receiver reason only when supported by
its record). committedEffects and additionalRetryEffects are arrays of
{versionId,payloadSha256,receiverEffectRef}, one per effect in each attempt;
empty arrays mean zero observed effects, not missing evidence. All usual
freeze, ordering, evidence and retry requirements still apply. The evaluator
checks declared identities and consistency; it does not hash original payloads
or authenticate external records. A missing or conflicting lineage is unresolved.
The original v1.0.0 runner and suite are preserved in the v1.0.0 directory.
