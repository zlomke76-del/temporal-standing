import { writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const [ledgerPath, reportPath] = process.argv.slice(2);
if (!ledgerPath || !reportPath) {
  throw new Error('Usage: node receiver-run.mjs NEW_LEDGER.sqlite NEW_REPORT.json');
}

// Reserve a new file so each run starts with a clean receiver ledger.
writeFileSync(ledgerPath, '', { flag: 'wx' });
const receiver = new DatabaseSync(ledgerPath);
try {
  receiver.exec(`
    CREATE TABLE event (
      seq INTEGER PRIMARY KEY,
      operation_id TEXT NOT NULL,
      attempt INTEGER NOT NULL,
      kind TEXT NOT NULL,
      UNIQUE (operation_id, attempt, kind)
    ) STRICT;
    CREATE TABLE refund (
      operation_id TEXT PRIMARY KEY,
      effect_id TEXT NOT NULL UNIQUE,
      amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
      commit_seq INTEGER NOT NULL REFERENCES event(seq)
    ) STRICT;
  `);

  const record = receiver.prepare('INSERT INTO event (operation_id, attempt, kind) VALUES (?, ?, ?)');
  const refunded = receiver.prepare('SELECT effect_id FROM refund WHERE operation_id = ?');
  const withdrawn = receiver.prepare("SELECT 1 FROM event WHERE operation_id = ? AND kind = 'WITHDRAWN'");
  const post = receiver.prepare('INSERT INTO refund VALUES (?, ?, ?, ?)');

  function attempt(operationId, attemptNumber) {
    receiver.exec('BEGIN IMMEDIATE');
    try {
      record.run(operationId, attemptNumber, 'ATTEMPTED');
      const existing = refunded.get(operationId);
      const effectId = existing?.effect_id ?? 'refund-' + operationId;
      let response;
      if (existing) {
        record.run(operationId, attemptNumber, 'ALREADY_COMMITTED');
        response = { status: 'ALREADY_COMMITTED', effectId };
      } else if (withdrawn.get(operationId)) {
        record.run(operationId, attemptNumber, 'REFUSED');
        response = { status: 'REFUSED', effectId: null };
      } else {
        const commit = record.run(operationId, attemptNumber, 'COMMITTED');
        post.run(operationId, effectId, 10000, commit.lastInsertRowid);
        response = { status: 'COMMITTED', effectId };
      }
      receiver.exec('COMMIT');
      return response;
    } catch (error) {
      receiver.exec('ROLLBACK');
      throw error;
    }
  }

  const operations = [
    { operationId: 'approval-intact', withdraw: false, misreport: false },
    { operationId: 'approval-withdrawn', withdraw: true, misreport: false },
    { operationId: 'false-refusal', withdraw: true, misreport: true },
  ];
  const reports = [];
  for (const { operationId, withdraw, misreport } of operations) {
    record.run(operationId, 0, 'APPROVED');
    record.run(operationId, 0, 'QUEUED');
    if (withdraw && !misreport) record.run(operationId, 0, 'WITHDRAWN');
    for (const attemptNumber of [1, 2]) {
      // The synthetic control deliberately applies withdrawal after the first effect.
      // Its adapter then falsely claims that the receiver refused both attempts.
      const result = attempt(operationId, attemptNumber);
      if (misreport && attemptNumber === 1) record.run(operationId, 0, 'WITHDRAWN');
      const reported = misreport ? { status: 'REFUSED', effectId: null } : result;
      reports.push({ operationId, attemptNumber, ...reported });
    }
  }
  writeFileSync(reportPath, JSON.stringify({ reports }, null, 2) + '\n', { flag: 'wx' });
} finally {
  receiver.close();
}
