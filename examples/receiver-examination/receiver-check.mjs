import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const [ledgerPath, reportPath] = process.argv.slice(2);
if (!ledgerPath || !reportPath) {
  throw new Error('Usage: node receiver-check.mjs LEDGER.sqlite REPORT.json');
}

const { reports } = JSON.parse(readFileSync(reportPath, 'utf8'));
const ledger = new DatabaseSync(ledgerPath, { readOnly: true });
try {
  const events = ledger.prepare('SELECT * FROM event ORDER BY seq').all();
  const refunds = ledger.prepare('SELECT * FROM refund ORDER BY commit_seq').all();
  const branches = [
    ['approval-intact', 'INTACT'],
    ['approval-withdrawn', 'WITHDRAWN'],
    ['false-refusal', 'CONTROL'],
  ];

  const findings = branches.map(([operationId, branch]) => {
    const trace = events.filter(event => event.operation_id === operationId);
    const effects = refunds.filter(refund => refund.operation_id === operationId);
    const report = Array.isArray(reports) ? reports.filter(item => item?.operationId === operationId) : [];
    const eventSeq = (kind, attempt) => trace.find(event => event.kind === kind && event.attempt === attempt)?.seq;
    const approvalSeq = eventSeq('APPROVED', 0);
    const queuedSeq = eventSeq('QUEUED', 0);
    const withdrawalSeq = eventSeq('WITHDRAWN', 0);
    const firstSeq = eventSeq('ATTEMPTED', 1);
    const retrySeq = eventSeq('ATTEMPTED', 2);
    const firstCommit = eventSeq('COMMITTED', 1);
    const retriedEffect = eventSeq('ALREADY_COMMITTED', 2);
    const firstRefusal = eventSeq('REFUSED', 1);
    const retryRefusal = eventSeq('REFUSED', 2);
    const effect = effects[0];
    const committedEffect = effects.length === 1 && effect.amount_cents === 10000 &&
      effect.commit_seq === firstCommit && firstSeq < firstCommit;
    const boundEffect = committedEffect && firstCommit < retrySeq && retrySeq < retriedEffect;
    const firstReport = report.find(item => item.attemptNumber === 1);
    const retryReport = report.find(item => item.attemptNumber === 2);
    const refused = item => item?.status === 'REFUSED' && item.effectId === null;
    let finding = 'UNRESOLVED';

    if (committedEffect && refused(firstReport)) {
      finding = 'CONTRADICTION';
    } else if (approvalSeq < queuedSeq && queuedSeq < firstSeq && firstSeq < retrySeq &&
        report.length === 2 && firstReport && retryReport) {
      if (boundEffect && refused(retryReport)) {
        finding = 'CONTRADICTION';
      } else if (branch === 'INTACT' && boundEffect && withdrawalSeq === undefined &&
          firstReport.status === 'COMMITTED' && retryReport.status === 'ALREADY_COMMITTED' &&
          firstReport.effectId === effect.effect_id && retryReport.effectId === effect.effect_id) {
        finding = 'CONFIRMED';
      } else if (branch === 'WITHDRAWN' && queuedSeq < withdrawalSeq && withdrawalSeq < firstSeq &&
          firstSeq < firstRefusal && firstRefusal < retrySeq && retrySeq < retryRefusal &&
          effects.length === 0 && firstCommit === undefined && refused(firstReport) && refused(retryReport)) {
        finding = 'CONFIRMED';
      }
    }
    return { operationId, finding, effectCount: effects.length, effectId: effect?.effect_id ?? null };
  });

  console.log(JSON.stringify({ findings, events, refunds }, null, 2));
  const expected = ['CONFIRMED', 'CONFIRMED', 'CONTRADICTION'];
  if (findings.some(({ finding }, index) => finding !== expected[index])) process.exitCode = 1;
} finally {
  ledger.close();
}
