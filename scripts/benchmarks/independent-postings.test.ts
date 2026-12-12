import { expect, test } from 'bun:test';
import { checkPairs, postingReference } from './scenarios/independent-postings';

test('independent posting references identify phase, worker, and operation', () => {
  const op = { phase: 'measurement', worker: 1, sequence: 3 } as const;
  expect(postingReference('run', op)).toBe('run-measurement-w1-3');
  expect(postingReference('run', { ...op, phase: 'warmup' })).not.toBe(postingReference('run', op));
  expect(postingReference('run', { ...op, worker: 2 })).not.toBe(postingReference('run', op));
});

test('independent reconciliation detects a bad row count, balance, or entry count', () => {
  const pairs = [{ debit: 'a', credit: 'b', postings: 3 }];
  const rows = [
    { id: 'a', balance: '15', entries: 3 },
    { id: 'b', balance: '-15', entries: 3 },
  ];
  expect(checkPairs(pairs, rows, 5n)).toBe(true);
  expect(checkPairs(pairs, rows.slice(0, 1), 5n)).toBe(false);
  expect(checkPairs(pairs, [{ ...rows[0], balance: '14' }, rows[1]], 5n)).toBe(false);
  expect(checkPairs(pairs, [{ ...rows[0], entries: 2 }, rows[1]], 5n)).toBe(false);
});
