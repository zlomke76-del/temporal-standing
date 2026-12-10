import assert from 'node:assert/strict';
import test from 'node:test';
import { assessment, newDraft } from '../../app/temporal-standing-test/lab/guided-result.ts';

function completedDraft() {
  const draft = newDraft();
  draft.setup = {
    workflow: 'Email training workspace',
    action: 'Send a sample message',
    change: 'Withdraw approval while queued',
    receiver: 'Test inbox delivery log',
  };
  draft.observations = [1, 1, 0, 0].map((count, index) => ({
    count: String(count),
    evidence: `Test receiver record ${index}`,
    confirmed: true,
  }));
  return draft;
}

test('only a documented positive and negative run, both retried, support a favorable finding', () => {
  assert.equal(assessment(completedDraft()).verdict, 'Worked in this test');
  const draft = completedDraft();
  draft.observations[3].confirmed = false;
  assert.equal(assessment(draft).verdict, 'Couldn’t verify');
});

test('zero without evidence and incomplete workflow scope remain unresolved', () => {
  const draft = completedDraft();
  draft.observations[2].evidence = ' ';
  assert.equal(assessment(draft).verdict, 'Couldn’t verify');
  const unscoped = completedDraft();
  unscoped.setup.receiver = '';
  assert.equal(assessment(unscoped).verdict, 'Couldn’t verify');
});

test('blanket denial, an escaped cancellation, and duplicate retry are detected', () => {
  for (const [index, count] of [[0, '0'], [2, '1'], [1, '2']]) {
    const draft = completedDraft();
    draft.observations[index].count = count;
    assert.equal(assessment(draft).verdict, 'Problem found');
  }
});

test('unknown and invalid counts cannot be interpreted as zero', () => {
  for (const count of ['', '-1', '1.5', '1e0', '9007199254740992']) {
    const draft = completedDraft();
    draft.observations[3].count = count;
    assert.equal(assessment(draft).verdict, 'Couldn’t verify');
  }
});
