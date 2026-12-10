import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTopic } from '../src/filter.ts';

test('pads short topics without changing case semantics', () => {
  assert.equal(normalizeTopic('0xAB'), `0xab${'0'.repeat(62)}`);
});

test('keeps a full 32-byte topic intact', () => {
  const topic = `0x${'ab'.repeat(32)}`;
  assert.equal(normalizeTopic(topic), topic);
});
