import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFilter } from '../src/filter.ts';

test('rejects an address that is not 20 bytes', () => {
  assert.throws(() => buildFilter({ fromBlock: 1, toBlock: 2 }, [], '0xabc'), /invalid address/);
});

test('lowercases a valid address', () => {
  const filter = buildFilter({ fromBlock: 1, toBlock: 2 }, [], '0x00000000000000000000000000000000000000AA');
  assert.equal(filter.address, '0x00000000000000000000000000000000000000aa');
});
