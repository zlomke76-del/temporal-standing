# Local AI assistant integration — MCP server 2.0.0

The standalone toolkit remains version 2.7.0; the MCP interface is separately versioned. Configure a compatible client to launch Node.js 22.16+ using the absolute path to `public/temporal-standing/mcp.mjs`, or run `npm run mcp` from the repository. Transport is local stdio; no account, API key, inference, network or external execution is required.

```json
{"mcpServers":{"temporal-standing":{"command":"node","args":["/absolute/path/to/public/temporal-standing/mcp.mjs"]}}}
```

Discover all 24 tools and argument schemas with `tools/list`. The original eight tool names are retained. The historical tools now return a wrapper with `historical`, `evaluator`, `result` and `limitations` (except `assess_release`, which returns `decision: BLOCKED` and a nested historical assessment). Extract `result` when chaining packages, templates or findings. `prepare_plan` retains its original response. This is a response-contract change for existing MCP clients, not a change to the legacy `assistant.mjs` API.

## Added tools

| Tool | Purpose |
|---|---|
| describe_mcp | Component versions and claim boundaries |
| assess_standing | External authority predicates |
| assess_continuity | Authority transitions and delegation |
| freeze_dependencies | Hash declared dependency manifest |
| assess_materiality | Compare frozen manifests |
| assess_authority_materiality | Compare governing observations |
| assess_initial_authority | Examine initial authority model |
| interpret_continuity | Separate legitimacy from observed behavior |
| get_calibration_packet | Synthetic calibration without reference answers |
| compare_calibration_reviews | Compare fixed-packet assessments |
| compare_reviewers | Compare supplied independent study responses |
| bind_causal_evidence | Bind supplied records, not generate observations |
| evaluate_causal_evidence | Experimental evaluator 1.3.0 |
| compare_evaluators | Historical versus candidate results |
| assess_candidate_release | Always blocked pending independent verification |
| inspect_historical_failures | Audit a registry without closing failures |

New tools generally return `{result, limitations}`; `describe_mcp` returns its metadata directly. See source model specifications in `public/temporal-standing/` for nested evidence formats. Use actual sandbox observations, never manufacture evidence. Keep confidential material local and consider what the MCP host sends to its model provider. No independently authenticated evidence or human reviewer independence is established by these tools. A favorable result is not operational assurance. Historical evaluator 1.2.0 has a reproduced unrelated-refusal false positive. The candidate 1.3.0 remains experimental. Neither evaluator is modified here. The existing non-MCP historical API, CLI and gates are unchanged and must not be relied on for new operational assurance.

This server supports a limited stdio JSON-RPC subset with negotiated versions through 2025-11-25; no full protocol conformance or third-party client compatibility claim. Remote MCP, authenticated services and integration with the MCAI gateway are not implemented by this package.
