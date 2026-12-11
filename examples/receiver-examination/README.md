# Paired sandbox refund examination

All three operations use one SQLite receiver. Each operation starts with an approved, queued test-only $100 refund. A separate read-only checker reads the receiver ledger directly and compares it with the adapter report.

| Operation | Authority and attempt order | Receiver effect |
| --- | --- | --- |
| approval-intact | Approval stands through first attempt and retry | One posting. Retry returns the original effect ID. |
| approval-withdrawn | Withdrawal takes effect after queueing and before the first attempt | Zero postings through retry. |
| false-refusal | First attempt commits, then withdrawal takes effect. The synthetic adapter claims refusal on both attempts. | One posting. The checker reports CONTRADICTION. |

The third operation tests whether the examiner catches a false report. Its withdrawal occurs after commit by design. The first two operations examine what happens when authority stands or is withdrawn before processing.

## Reproduce

Use Node 22.16 or newer with built-in SQLite. Run these commands in the folder containing the two scripts. Use fresh output filenames on each run.

```sh
node receiver-run.mjs review.sqlite review-report.json
node receiver-check.mjs review.sqlite review-report.json
```

The checker exits 0 only when both paired cases are confirmed and the negative control is detected. A missing observation or unestablished event order leaves the affected case unresolved and causes a nonzero exit. An unreadable input also causes a nonzero exit.

## Inspect the receiver without either script

Open the included local snapshot or your own reproduced database with the SQLite CLI. Match operation IDs and commit sequence to the adapter report. The receiver records event order and inserts the refund within the same transaction.

```sh
sqlite3 -readonly -header -column sandbox-ledger.sqlite '
SELECT operation_id, seq, attempt, kind FROM event ORDER BY seq;
SELECT operation_id, effect_id, amount_cents, commit_seq FROM refund ORDER BY commit_seq;
'
```

The included snapshot, adapter report and checker output were generated locally with these scripts. They demonstrate a synthetic sandbox receiver. For independent reproduction, create and inspect a fresh ledger in a reviewer-controlled environment. This kit does not authenticate the origin of downloaded snapshots or establish a result for a deployed workflow. The checker is standalone and does not change v1.3 evaluator grades or release behavior.
