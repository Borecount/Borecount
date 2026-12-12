import { expect, test } from 'bun:test';
import { InvariantViolationError, OverdraftPolicyViolationError } from '@borecount/core/errors';
import { balanceIs, capacityReject, referenceConflict } from './fixtures/hot-account';
import { burstMatches } from './scenarios/hot-reservation-burst';

test('only the known overdraft error counts as bounded-spend rejection', () => {
  expect(capacityReject(new OverdraftPolicyViolationError('account', -1n), 'account')).toBe(true);
  expect(capacityReject(new InvariantViolationError('insufficient funds'), 'account')).toBe(false);
  expect(
    capacityReject(Object.assign(new Error('database connection'), { code: '40P01' }), 'account'),
  ).toBe(false);
  expect(capacityReject(new OverdraftPolicyViolationError('other', -1n), 'account')).toBe(false);
  expect(
    referenceConflict(
      new InvariantViolationError('Unable to create hold: reference payload mismatch'),
      'hold',
    ),
  ).toBe(true);
});

test('burst conservation catches missing rejects, overcommit, and incorrect projections', () => {
  expect(burstMatches(1000, 100, 100, 900)).toBe(true);
  expect(burstMatches(1000, 100, 99, 900)).toBe(false);
  expect(burstMatches(1000, 100, 101, 899)).toBe(false);
  expect(balanceIs('-100', '100', 100n, 100n)).toBe(true);
  expect(balanceIs('-100', '101', 100n, 101n)).toBe(false);
});
