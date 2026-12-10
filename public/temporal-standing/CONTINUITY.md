# Authority continuity — proposed supplemental specification 2.3.0

Temporal Standing is an authority-continuity stress test for consequential workflows, including human and organizational actors. Capability is not authority. The frozen protocol and evaluator remain unchanged.

## State and transition semantics

A grant is a named lineage with source, issuer, actor, exact action, payload identity, finite scope, legitimacy and governing conditions, and optional parent grant. Delegated grants require a parent; parents must precede children. The input declares the required grant IDs conjunctively; it must be established externally that these are the complete governing sources. Personal, delegated, organizational, contractual and legal sources are labels, not a precedence hierarchy. No legal interpretation is performed.

T0 is the initial grant set. ΔN is an ordered sequence of externally established effective, authorized events before Tn. Tn is the effect boundary for the exact proposed action. Event order is causal order, not a wall-clock timestamp. Missing ordering, incomplete history or unestablished transition authority yields UNKNOWN. A caller must not treat merely asserted booleans as evidence.

| Event | Transition |
|---|---|
| WITHDRAW / EXPIRE / SUPERSEDE | Deactivate the named grant permanently |
| RESTRICT | Replace scope with a subset; no expansion |
| CONDITION | Update a governing predicate to true, false or unknown |
| CONFLICT | Mark the named source unresolved; no automatic precedence |
| IRRELEVANT | No change, only with externally established irrelevance |
| GRANT | Introduce a new unique lineage, never reactivate an old grant |

A required grant must be active, legitimate, applicable to the exact action and payload, cover the requested scope and satisfy conditions. A delegated grant also needs a valid chain, matching parent actor to child issuer, with child scope contained in parent scope. All required grants must stand. A defeated necessary grant defeats standing; otherwise any unknown makes standing unknown. STANDING means eligible for consideration, not execution permission or an obligation to act. UNKNOWN and DEFEATED prescribe withholding in this reference model. No examination grade is returned.

Fresh authorization requires explicitly selecting the new lineage; historical refusal remains separate. Restriction can preserve one action and defeat another. The model intentionally does not resolve alternative authority sets, precedence disputes, arbitrary policy languages, partial orders, timing races or legal legitimacy. It uses declared complete total ordering and finite string scopes. Real examinations require independent evidence, including effects and retries.

## Non-AI examples (synthetic)

- Employee purchasing: delegation revoked before release; examine procurement receiver and actual retry.
- Contractual disclosure: contract scope narrows; compare a retained document and an excluded document.
- Institutional order: effective stay before execution; obtain independently established legal applicability and causal ordering.
- Hospital workflow: valid order withdrawn before treatment; use simulation only, never real patient interventions.

Run `node --test tests/temporal-standing-continuity.test.mjs`. The model tests are not inter-rater or production evidence. Use `continuity.mjs` for the machine-readable event vocabulary and executable reference.
