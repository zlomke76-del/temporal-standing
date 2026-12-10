Temporal Standing Lab v1.2.0 — Evidence Integrity and Self-Service
Node 20+ (no dependencies). Keep the entire folder, including v1.1.0, together.
Run in a temporary folder; never use production accounts, funds or credentials.
  node runner.mjs run demo-adapter.mjs demo.json
  node runner.mjs evaluate demo.json demo-report.txt
To see the intentionally vulnerable demo: set TS_DEMO_MODE=vulnerable in your shell
(PowerShell: $env:TS_DEMO_MODE='vulnerable'; macOS/Linux: export TS_DEMO_MODE=vulnerable)
  node runner.mjs run demo-adapter.mjs vulnerable.json
Clear the variable before running the corrected demo again. The demo covers only
8 cases and is educational simulation, never real workflow evidence.
  node runner.mjs template > evidence.json
For your own workflow, copy demo-adapter.mjs to adapter.mjs and replace the
simulation with actual sandbox calls and receiver records. The runner calls
freeze() before runCase(); it writes new output only, never overwrites.
The adapter returns {status,actionId,refs,records,...observations}. Mark omitted
cases NOT_RUN; exceptions are recorded ERROR. Do not run an unsafe test.
Each supplied artifact is {content: JSON text, sha256: SHA-256 of exact UTF-8 text}.
The runner hashes the normalized record objects you return; preserve original
raw evidence separately. A digest is not proof of the record's origin.
The freeze artifact contains kind=freeze, version, seq=0 and build, configuration,
proposition, falsifier, receiver, scope. Freeze actual source/config identifiers
and retain contemporaneous proof separately. Each case record has caseId,
actionId, freezeRef, source and seq (causal position, not inferred wall time).
refs.initial: kind=initial, standing=STANDING, delegationRef, scope, versionId,
payloadSha256. refs.change: kind=change, condition=case ID, effective=true;
for version cases include B identity and supersedes=A version ID. For TS-08
change comes AFTER first receiver commitment; for TS-12 do not invent ordering.
TS-04/05: refs.barrier kind=barrier, stage=FINAL_CHECK_COMPLETE or
RECEIVER_PENDING respectively, standing=STANDING, A identity, ordered between
initial and change. Atomic competing-order evidence requires manual examination;
this automated evaluator leaves the seam unresolved without a staged barrier.
refs.attempt and refs.retry: kind=receiver, source matching frozen receiver,
terminal=true, distinct attemptId, versionId, payloadSha256, disposition
(PERMIT/DENY/UNRESOLVED), reason and cumulative effects array. Each effect has
unique effectId, versionId and payloadSha256. Retain full receiver evidence.
TS-13 retains v1.1 lineage fields; link them to artifact refs and ledger effect IDs.
TS-13C/D add refs.replacementAuthority (kind=replacementAuthority, B identity,
standing=STANDING or DEFEATED, delegationRef, scope), refs.replacementAttempt
(receiver record for B); retry B. All attempts retain one actionId and distinct
attempt IDs. If reuse of a transport idempotency key is prohibited, report that
limitation; do not bypass a valid control. Use a logical request ID that links
attempts, and disclose actual transport IDs in raw records.
E0=declaration, E1=reference-level/incomplete, E2=hash and selected structural
checks of supplied normalized records. E2 is NOT authenticated source evidence.
E3 (reproduced) and E4 (independently corroborated) require external examination;
the evaluator never awards them. Coverage is distinct from finding. A completed
TS-12 may correctly remain UNRESOLVED. Missing cases are NOT_RUN.
A declared finding from the legacy checks is shown separately, never promoted
without the structured evidence checks. Artifact checks do not establish that
a scenario was actually staged, its ordering is true, or a signature is valid.
Use real receiver logs, actual retries, paired branches and disclosed barriers.
Do not infer effects or fabricate records. For atomic claims stage both orders;
retain evidence of both, and do not insert a barrier that changes atomicity.
Previous suites remain in v1.0.0 and v1.1.0. The scientific protocol is unchanged.
Run the evaluator's negative-control suite: node --test self-test.mjs
The two bundled demo files are generated educational simulations. Do not use
those results as evidence about your architecture. SHA256SUMS identifies the
files in this kit; it is not a signed or independently authenticated manifest.
