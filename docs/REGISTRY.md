# Local registry

The `registry.mjs` module exports `empty`, `declare`, `append`, `validate`, `status`, `configurationBinding` and `executiveReport`. See the executable [registry regression test](../tests/temporal-standing-registry.test.mjs) for a full example. It stores data in caller-managed objects; export them privately and validate on import. The standalone toolkit does not include a multi-user service, authenticated storage, or automatic revision monitoring. Hash-linked history is not independently immutable. The hosted Lab offers the interactive local workspace.
