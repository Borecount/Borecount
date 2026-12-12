import { expect, test } from 'bun:test';
import { historyPairsMatch, pairExpectations } from './fixtures/history';

test('spread history gives the first pairs one extra posting, while deep uses one pair', () => {
  expect(pairExpectations(100, 'spread')).toEqual([...Array(4).fill(4), ...Array(28).fill(3)]);
  expect(pairExpectations(100, 'deep')).toEqual([100]);
  expect(pairExpectations(0, 'deep')).toEqual([]);
});

test('balanced but incorrectly distributed or sized postings fail the fixture check', () => {
  const pairs = [{ debit: 'a', credit: 'b', count: 2 }];
  const a = { id: 'a', balance: '6', entries: 2 };
  const b = { id: 'b', balance: '-6', entries: 2 };
  expect(historyPairsMatch(pairs, [a, b], 3n)).toBe(true);
  expect(
    historyPairsMatch(
      pairs,
      [
        { ...a, entries: 1 },
        { ...b, entries: 1 },
      ],
      3n,
    ),
  ).toBe(false);
  expect(
    historyPairsMatch(
      pairs,
      [
        { ...a, balance: '4' },
        { ...b, balance: '-4' },
      ],
      3n,
    ),
  ).toBe(false);
});
