Temporal Standing Lab operational extension v1.0.0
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
