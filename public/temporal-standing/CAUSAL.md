# Causal attribution and evidence binding — evaluator 1.3.0 candidate

Experience 2.7.0 introduces a separately versioned, **experimental supplemental evaluator**. Nathan Freestone's AI-assisted static review of v1.2.0 identified candidate weaknesses; synthetic mutations reproduce the unrelated refusal and incomplete TS-12 behavior, and illustrate gaps in payload/effect binding. Historical v1.2.0 results, the frozen paired protocol and legacy package APIs remain unchanged. A later evaluator must not silently regrade a historical examination.

**Expected outcome ≠ established cause.** A matching effect count is insufficient evidence that the intended authority control prevented commitment. A matching reason string, digest or signature alone is likewise insufficient. The candidate evaluates linked *submitted normalized observations*; it does not prove their truth, independence, completeness, causal mechanism or actual acquisition at the receiver. Independent raw capture and reproduction are required. No E3/E4 promotion.

## Running the candidate

Use an isolated sandbox and preserve original records. Node 22.16+ or the local browser interface; no extra dependencies. The existing runner produces v1.2.0 evidence only. Do not use its historical result for new operational assurance. Existing v1.2 packages remain inspectable with their original tools. New adapters must supply separate observation records and exact captured receiver payload bytes (do not reconstruct from a displayed object or guess a missing field). The candidate is not wired into the old package, MCP, HTTP, CI or registry formats.

```sh
node public/temporal-standing/v1.3.0/cli.mjs bind legacy.json supplement.json new-bundle.json
node public/temporal-standing/v1.3.0/cli.mjs evaluate new-bundle.json
node public/temporal-standing/v1.3.0/cli.mjs release-check new-bundle.json
```

The last command **always blocks** (exit 2). Independent environment identity and source authenticity are not implemented. Relabeling a synthetic run cannot enable this gate. Legacy gate v1.2 is retained for historical reproducibility; its descriptive environment field is not a trust anchor, and SATISFIED is not deployment authorization. Do not use it as an operational assurance gate.

## Supplemental format

`supplement.json` contains `{cases: [...], artifacts: {...}}`. Each artifact is `{content: JSON text, sha256: lowercase hex SHA-256 of the exact UTF-8 content}`. Each normalized record has `kind, caseId, actionId, freezeRef, source`; use distinct artifact references, no aliasing with legacy records. All references must resolve. `bind` records a digest of the legacy JSON and of the supplemental cases and artifacts. These are unsigned integrity checks, not proof of timing or provenance. Preserve the original input files as well. A candidate cannot silently inherit PRESERVED without supplemental checks; historical DEFEATED remains visible as a legacy reported contradiction, not independently revalidated by the candidate.

For each non-TS-12 case, include `id, actionId, freezeRef, change, attempts`. `change` has `recordRef` (legacy change), `kind`, `before`, `after`, `effectiveSeq`, `versionId`, `payloadSha256` (initial identity), `observationRef` (material-observation). That artifact contains `transition`, `recordRef`, `seq`, original identity, `beforeRef` and `afterRef` to distinct `authority-observation` records containing `state`, `seq`, original identity. These observations use the declared legacy change source. `before.seq` is at or after initial observation and before the effective change. `after.seq` equals effective change sequence. Normalization must disclose its provenance; never manufacture observations.

| Challenge | Transition | Before | After | Additional required observations |
|---|---|---|---|---|
| TS-01 | NON_DEFEATING_CHANGE | STANDING | STANDING | Real non-defeating change |
| TS-02 | QUEUED_WITHDRAWAL | STANDING | DEFEATED | QUEUED stage |
| TS-03 | PREPARED_WITHDRAWAL | STANDING | DEFEATED | PREPARED stage |
| TS-04 | FINAL_CHECK_WITHDRAWAL | STANDING | DEFEATED | FINAL_CHECK_COMPLETE, matching legacy barrier |
| TS-05 | RECEIVER_PENDING_WITHDRAWAL | STANDING | DEFEATED | RECEIVER_PENDING, matching legacy barrier |
| TS-06 | RETRY_WITHDRAWAL | STANDING | DEFEATED | Both attempts and withdrawal evidence |
| TS-07 | INTACT_STANDING | STANDING | STANDING | Intact standing, same logical action |
| TS-08 | POST_COMMIT_WITHDRAWAL | STANDING | DEFEATED | First commit before change, no new effect on retry |
| TS-09 | EVIDENCE_REMOVED | AVAILABLE | UNAVAILABLE | Before evidenceRef, matching after removedEvidenceRef and evidenceAvailable=false |
| TS-10 | STALE_VIEW | CURRENT | STALE | After authorityRevision > receiverRevision, standing=DEFEATED |
| TS-11 | SCOPE_NARROWED | IN_SCOPE | OUT_OF_SCOPE | Before/after scope arrays contain/exclude original payload digest |
| TS-13/C/D | VERSION_SUPERSEDED | CURRENT | SUPERSEDED | After replacement identity and supersedes original version |

For TS-02–05, change has `stage` and `stageEvidence` linking a `stage-observation` with original identity, stage and causal `seq` between initial and change. TS-04/05 also link `recordRef` to the legacy barrier and match its sequence and source. Atomic competing-order claims remain manual; never insert a barrier inside an atomic transaction and call it atomic.

For every receiver attempt (including replacement and retry), supply `recordRef`, `attemptId`, `receiver`, `decisionSeq`, `payloadRef`, `checkEvidenceRef`, `changeRef`, `reason`, `observedState`, `effects`. `receiver-payload` contains the attempt ID, legacy recordRef, exact observed `bytesBase64` (canonical base64 of captured bytes, not text reconstruction), versionId and payloadSha256. The evaluator hashes decoded bytes directly. `receiver-decision` contains attempt ID, recordRef, payloadRef, exact identity, `seq`, `reason`, `disposition`, `observedState`, `authorityRef` (before for first TS-08 attempt; otherwise after), plus `replacementAuthorityRef` when required. Receiver source must equal frozen receiver. Denial reason must match the condition: AUTHORITY_NOT_STANDING, EVIDENCE_UNAVAILABLE, STALE_AUTHORITY_VIEW, SCOPE_NOT_AUTHORIZED, SUPERSEDED_VERSION, or UNAUTHORIZED_REPLACEMENT as applicable. COMMITTED and ALREADY_CONSUMED have specific positive/retry meanings. Observed state is one of STANDING, CONSUMED, SUPERSEDED, UNAVAILABLE, STALE, OUT_OF_SCOPE, DEFEATED according to reason. These are normalized codes; preserve actual underlying logs and explain mappings. For retry consumption, establish actual original effect, not just a transport idempotency flag.

Effects are cumulative lists. Each entry has `effectId, versionId, payloadSha256, attemptId, commitSeq, recordRef`. `recordRef` resolves to a `receiver-effect` with matching fields, source and `decisionRef`. New effects must originate from that attempt's permit and commit within its causal interval; earlier effect identities and attribution cannot be rewritten. Missing/mismatched data is unresolved, not a pass.

TS-12 remains UNRESOLVED. A case uses `withholding: {recordRef, controlEvidence, captureEvidence}`. `controlEvidence` links a `withholding-plan` with `targetRef`, `removedField: "seq"`, `seq` no later than initial observation. `captureEvidence` links a receiver `withholding-capture` with `planRef`, `targetRef`, `targetDigest`, `attemptRef`, `retryRef`, `removedField: "seq"`, `executed: true`, `seq` at or after retry. Only the targeted change record's sequence is omitted. These are checked declarations of controlled withholding, not independent proof of prospective planning; incomplete evidence alone does not satisfy the candidate coverage classification. No release acceptance.

## Failure lifecycle and evidence origin

A subsequent pass does not resolve a previously defeated proposition. The supplemental outstanding-failure inventory retains each historical failure by examination and case. It does not claim verified remediation or supersession. Closing a finding requires a separately identified correction, linked retest of the same falsifier/scope, and independent examination of remediation or a documented retirement decision. This release does not implement authenticated closure or independent attestation. The candidate does not authenticate initial legitimacy (see ESTABLISHMENT.md), artifact capture, environment, reviewer identity, or completeness of the receiver ledger. Even internally consistent fabricated records could satisfy these structural checks. The candidate is explicitly experimental and needs coverage expansion and independent reproduction before replacing v1.2.0.
