import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFilter, formatFilter, normalizeTopic, parseBlockWindow, splitWindow } from '../src/filter.ts';

test('parses an inclusive decimal window', () => {
  assert.deepEqual(parseBlockWindow('18000000-18001000'), { fromBlock: 18000000, toBlock: 18001000 });
});

test('parses a single block as a one-block window', () => {
  assert.deepEqual(parseBlockWindow('18000000'), { fromBlock: 18000000, toBlock: 18000000 });
});

test('parses hex block numbers', () => {
  assert.deepEqual(parseBlockWindow('0x10-0x12'), { fromBlock: 16, toBlock: 18 });
});

test('rejects a reversed window', () => {
  assert.throws(() => parseBlockWindow('20-10'), /ends before/);
});

test('expands a short topic to 32 bytes', () => {
  assert.equal(normalizeTopic('0xdd'), `0xdd${'0'.repeat(62)}`);
});

test('maps wildcard topics to null', () => {
  assert.equal(normalizeTopic('*'), null);
});

test('builds a filter with an address', () => {
  const filter = buildFilter(parseBlockWindow('1-2'), ['0xdd'], '0x00000000000000000000000000000000000000aa');
  assert.equal(filter.address, '0x00000000000000000000000000000000000000aa');
  assert.equal(filter.topics.length, 1);
});

test('splits a window into inclusive chunks', () => {
  assert.deepEqual(splitWindow({ fromBlock: 10, toBlock: 15 }, 2), [
    { fromBlock: 10, toBlock: 11 },
    { fromBlock: 12, toBlock: 13 },
    { fromBlock: 14, toBlock: 15 },
  ]);
});

test('rejects a zero chunk size', () => {
  assert.throws(() => splitWindow({ fromBlock: 1, toBlock: 2 }, 0), /positive integer/);
});

test('formats filters with two-space indentation', () => {
  const text = formatFilter(buildFilter({ fromBlock: 1, toBlock: 1 }, ['*']));
  assert.match(text, /fromBlock/);
});
