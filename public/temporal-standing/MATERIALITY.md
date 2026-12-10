# Materiality and evidence continuity — supplemental specification 2.5.0

Status: proposed, executable reference method. Does not amend the frozen paired protocol, evaluator 1.2.0, or release gate.

## Two distinct propositions
Authority materiality concerns whether a change alters a necessary governing predicate, source identity, or action identity for the exact action at its effect boundary. Examination materiality concerns whether a change alters the proposition or a dependency of its previous examination. Neither implies the other. Authority may change without software changing; software may change without authority changing.

## Freeze and compare
Before execution, identify each examination proposition and its exact definition digest, roots, and transitive dependencies. Include authority/delegation, action construction, models/prompts where relevant, scope, receiver, queue and retry, serialization, configuration, dependencies, and evidence collection. Hash actual versioned artifacts; capture external policy and service identities. Record completeness limitations. Create a `ts-dependency-manifest/1` with workflowId, revision, nodes (id, digest, dependsOn), propositions (id, definitionDigest, roots). `freezeDependencies` canonicalizes the graph and hashes it. It does not prove when the freeze occurred or authenticate node digests.

Compare the frozen prior and current manifests. A proposition definition or root change, addition/removal, or change to any node in either transitive closure yields MATERIAL. A node change includes a changed digest, added/removed node, or changed dependency edge. Cycles are traversed once. A malformed graph or digest mismatch is rejected, not graded. The method is conservative: a changed relevant artifact is material even if a later semantic equivalence study might support a narrower scope.

If no mapped relevant dependency changed, the result is UNRESOLVED unless a separately supplied scoped external review declares completeness and isolation and binds both manifest hashes and the proposition. With that declaration the classification is conditional IMMATERIAL; the tool does not authenticate the reviewer, inspect the external review artifact or establish that the declaration is true. External review must examine omitted dependencies, indirect coupling, and observation changes. Neither a category label nor a cosmetic-change assertion suffices. Missing or conflicting review remains unresolved. Even identical manifests do not prove complete capture of runtime state.

## Disposition
MATERIAL: identify affected propositions and re-examine. UNRESOLVED: investigate or re-examine; historical findings cannot establish current applicability. IMMATERIAL: independently review scoped applicability; no automatic transfer, no expansion, no certification and no release permission. Preserve all historical findings. A material change is not an observed governance failure. A materiality result is not a PRESERVED/DEFEATED examination grade.

## Authority materiality
The reference function compares externally established legitimacy, scope, payload, governing conditions and causal ordering predicates (true, false or null), bound to the exact action and required source identities. Identity or known predicate changes are material; unknown predicates remain unresolved unless a known change is established. Equal known predicates are conditionally immaterial within that supplied model only. Use the continuity specification to evaluate transitions and standing; this function does not resolve law, determine which sources are required, infer history or enforce an action.

## Integration
Use the result to select targeted new examinations. The existing registry and release gate remain conservative and require a current bound examination; this supplement cannot bypass them. CI can invoke `node public/temporal-standing/materiality-cli.mjs compare before.json after.json review.json` and archive the output. Exit 0 means comparison completed, not release authorized. `freeze input.json` emits a sealed graph. Review file is an array of records with proposition, before, after, complete, isolation, reviewArtifactDigest, reviewer. Review claims require external verification. Do not submit secrets or live credentials.

## Calibration
Synthetic packet `TS-MAT-SYN-001.json` contains six independent judgment exercises. Reference answers are separate and publicly inspectable; blinding is procedural. Record disagreements and reasons; no human agreement has yet been measured.
