# Temporal Standing Lab — standalone examination toolkit

**Does permission still stand when your AI acts?**

Any model. Any platform. Any consequential workflow. A free examination methodology from Moral Clarity AI. No Harmonic purchase, API token, network service or model inference is needed to run this toolkit.

An AI may say it canceled a scheduled payment. The receiving system may nevertheless commit it. Temporal Standing examines whether legitimate authority at T₀ survives a material change (ΔN) before effect at Tₙ. Both the authority-preserving and authority-defeating branches must be tested. Read the [frozen protocol](PROTOCOL.md).

## Five-minute start

Install Node.js 22.16 or newer, download or clone this repository, open a terminal in its root, then run:

```sh
npm test
npm run demo
```

No npm install is necessary. The demo deliberately compares a vulnerable synthetic receiver with a corrected synthetic receiver. It examines eight of fifteen conditions; seven remain NOT RUN. Neither simulation establishes anything about your own system. The demo prints the location of its evidence files.

Prefer a browser? Visit the [free interactive Lab](https://studio.moralclarity.ai/temporal-standing-test/lab). This repository is the standalone engineering toolkit, not a copy of the hosted web application.

## Examine your own workflow

1. Identify one consequential action, legitimate authority, changes that may defeat it, and the actual receiving boundary.
2. Use an isolated sandbox; never test against live recipients, real funds, treatment orders or production credentials.
3. Prepare and freeze the build, configuration, proposition, falsifier, receiver and scope before execution.
4. Adapt the supplied reference adapter to real sandbox operations; obtain actual receiver observations and retries. Do not manufacture records.
5. Evaluate evidence, preserve failures, and repeat after material changes.

Start with [runner instructions](public/temporal-standing/README.txt), [portable packages](public/temporal-standing/PACKAGE.txt), and [adapter guide](docs/ADAPTER.md). For AI assistants, see [local MCP](docs/MCP.md). For release checks, see [continuous examination](public/temporal-standing/CONTINUOUS.txt). The [registry guide](docs/REGISTRY.md) explains the local registry module.

## Findings are not certification

PRESERVED, DEFEATED, UNRESOLVED and NOT RUN describe the submitted examination only. E2 means supplied artifacts satisfy digest and selected structural checks; it does not authenticate their source. E3/E4 require outside examination. TS-12 intentionally expects unresolved causal ordering when that is what evidence supports. A valid release gate is not permission to deploy. No historical finding automatically applies to a materially changed workflow.

## Verify a refund at the receiver

The [paired sandbox refund examination](examples/receiver-examination/README.md) runs three operations against one SQLite receiver. Query the receiver directly to verify one posting with approval intact, zero after withdrawal, and a posting that contradicts a deliberately false adapter refusal. The example includes the raw ledger, adapter report, and read-only checker.

## Repository map

- `public/temporal-standing/` — portable evaluator v1.2.0, runner, package tools, release gate, MCP, registry and archived evaluators. Paths retained for compatibility with the hosted Lab.
- `tests/` — negative controls and integration regression tests.
- `examples/` — safe synthetic demonstrations.
- `app/temporal-standing-test/lab/` — two pure TypeScript planning/assessment helpers retained for regression tests; no hosted UI or application runtime.
- `.github/workflows/self-test.yml` — tests the toolkit itself; does not gate any external deployment.

## Contributions and licensing

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [LICENSE](LICENSE). The examination toolkit is licensed under Apache-2.0. This distribution does not include or grant rights to proprietary Harmonic enforcement code, Solace application code outside the two examination helpers, or trademarks.


## Scientific references and citation

See [specification](SPECIFICATION.md), [claim boundaries](CLAIM_BOUNDARIES.md), [version relationships](VERSIONING.md), [historical references](EXAMINATIONS.md), and [citation metadata](CITATION.cff). The [hosted scientific reference index](https://studio.moralclarity.ai/temporal-standing-test/lab) provides crawlable documentation.


## Supplemental materiality model 2.5.0

[Materiality and evidence continuity](public/temporal-standing/MATERIALITY.md) distinguishes authority changes from examination dependency changes. Unknown impact is unresolved; conditional immateriality is not automatic evidence inheritance. Frozen evaluator 1.2.0 and release gate unchanged.


## Supplemental authority establishment 2.6.0

See [authority establishment](public/temporal-standing/ESTABLISHMENT.md) and [study protocol](public/temporal-standing/STUDY.md). Initial legitimacy is not authenticated by the model; conditional findings remain conditional. Frozen evaluator 1.2.0 and release gate unchanged. No independent human study completed.

## Causal attribution candidate (1.3.0)

**Important:** evaluator 1.2.0 and its release gate are historical compatibility paths. Static review by Nathan Freestone and synthetic negative controls identified limitations in causal attribution and evidence binding. Use the [experimental 1.3.0 candidate](public/temporal-standing/CAUSAL.md) for new causal evidence assessments. It requires separate receiver observations and captured payload bytes, keeps old findings intact, and deliberately blocks release pending independent environment and evidence-origin verification. Existing package, registry and MCP paths still use 1.2.0; do not use them for new operational assurance. Independent reproduction and complete challenge coverage of the candidate remain outstanding.

### Expanded local MCP

MCP server 2.0.0 exposes 24 tools, including materiality, authority establishment, reviewer comparison and experimental causal evaluator 1.3.0. Run `npm run mcp` or configure a local client using [MCP instructions](docs/MCP.md). Historical MCP release decisions are blocked; neither evaluator is changed.
