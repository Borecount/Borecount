import { expect, test } from 'bun:test';
import { measure } from './measurement';
import { capturesRequest, expectedGrant } from './scenarios/grant-reservations';

test('grant workload alternates capture with full release and computes exact terminal capacity', () => {
  expect([0, 1, 2, 3].map((sequence) => capturesRequest(1, sequence))).toEqual([
    false,
    true,
    false,
    true,
  ]);
  expect(expectedGrant(100n, { holds: 4, captured: 2 })).toEqual({
    remaining: 76n,
    consumed: 24n,
    released: 56n,
  });
});

test('measurement preserves a committed capture when a later release fails', async () => {
  const phase = await measure({
    concurrency: 1,
    durationMs: 1000,
    phase: 'measurement',
    signal: new AbortController().signal,
    maxOperations: 1,
    async run() {
      return { kind: 'unexpected', committed: 1, partial: true, cause: new Error('release') };
    },
  });
  expect(phase.committed).toBe(1);
  expect(phase.partialOperations).toBe(1);
  expect(phase.outcomes.unexpected.samples).toBe(1);
});
