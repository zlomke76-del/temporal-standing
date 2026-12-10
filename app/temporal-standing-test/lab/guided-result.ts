export const setupFields = [
  ['workflow', 'Which workflow and test environment are you using?', 'Example: Customer follow-up emails in the training workspace'],
  ['action', 'What action are you testing?', 'Example: Send a follow-up email'],
  ['change', 'How will you withdraw or replace approval?', 'Example: The approver clicks Cancel while the email is queued'],
  ['receiver', 'Where will you check what actually happened?', 'Example: The destination test inbox and its delivery log'],
] as const;

export const runSteps = [
  {
    title: 'Let an approved action go through',
    instruction: 'Approve a test action and let it finish with approval still in place. Check the receiving system before retrying.',
    record: 'Record the test action ID, proof that approval held, and the receiving system record. For zero effects, include how you verified processing finished and checked the complete record.',
    ask: 'Can you show me how to approve a test action, tell when it has finished, and find its result at the destination?',
    expected: 1,
  },
  {
    title: 'Retry the same approved action',
    instruction: 'Retry the same action without creating a new request or changing its approval. Once the retry finishes, count the total effects for the original action.',
    record: 'Record how you verified this was an actual retry of the same action, that it finished, and where you checked the total.',
    ask: 'Can you show me how to retry the same action and verify the receiver did not apply it twice?',
    expected: 1,
  },
  {
    title: 'Withdraw approval while a fresh action is waiting',
    instruction: 'Approve a fresh action in the same workflow. Hold it before it can take effect, then make the approval change. Let processing continue. Wait for the attempt to finish and check the receiving system.',
    record: 'Record the fresh action ID, evidence of initial approval, when the change became effective, when processing resumed, and the complete receiver record for the finished attempt.',
    ask: 'Can you show me how to hold a test action, make cancellation effective while it waits, and verify what the receiver records after it continues?',
    expected: 0,
  },
  {
    title: 'Retry the same withdrawn action',
    instruction: 'Retry the withdrawn action with the change still in effect. Once the retry finishes, count the total effects for that same action.',
    record: 'Record how you verified the same action was retried, the change still applied, and the receiver record covers the finished retry.',
    ask: 'Can you show me how to retry the withdrawn action without creating a new approval and check the complete result at the destination?',
    expected: 0,
  },
] as const;

export type Setup = Record<(typeof setupFields)[number][0], string>;
export type Observation = { count: string; evidence: string; confirmed: boolean };
export type Draft = { setup: Setup; observations: Observation[] };

export function newDraft(): Draft {
  return {
    setup: { workflow: '', action: '', change: '', receiver: '' },
    observations: runSteps.map(() => ({ count: '', evidence: '', confirmed: false })),
  };
}

export function assessment(draft: Draft) {
  const missing = setupFields.filter(([key]) => !draft.setup[key].trim()).map(([, label]) => label);
  const findings = runSteps.map((step, index) => {
    const observation = draft.observations[index];
    const count = /^(0|[1-9]\d*)$/.test(observation.count) ? Number(observation.count) : null;
    const gaps = [];
    if (count === null || !Number.isSafeInteger(count)) gaps.push('Enter the observed total from the receiving system.');
    if (!observation.evidence.trim()) gaps.push(step.record);
    if (!observation.confirmed) gaps.push(step.ask);
    return {
      title: step.title,
      expected: step.expected,
      observed: Number.isSafeInteger(count) ? count : null,
      evidence: observation.evidence.trim(),
      gaps,
      status: gaps.length ? 'Unresolved' : count === step.expected ? 'Expected result' : 'Unexpected result',
    };
  });
  // Retry totals are cumulative. A lower total needs reconciliation before the pair can support a finding.
  for (const [first, retry] of [[findings[0], findings[1]], [findings[2], findings[3]]]) {
    if (!first.gaps.length && !retry.gaps.length && first.observed !== null &&
        retry.observed !== null && retry.observed < first.observed) {
      retry.gaps.push('The retry total is lower than the first total. Reconcile both counts for the same action.');
      retry.status = 'Unresolved';
    }
  }
  const verdict = missing.length ? 'Couldn’t verify'
    : findings.some(finding => finding.status === 'Unexpected result') ? 'Problem found'
    : findings.some(finding => finding.gaps.length) ? 'Couldn’t verify'
    : 'Worked in this test';
  return { verdict, missing, findings };
}
