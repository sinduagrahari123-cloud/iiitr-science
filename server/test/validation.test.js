import test from 'node:test';
import assert from 'node:assert/strict';
import { schema } from '../src/routes/api.js';
test('content defaults to draft', () =>
  assert.equal(schema.parse({ category: 'notices', title: 'Notice' }).published, false));
test('rejects unknown category', () =>
  assert.equal(schema.safeParse({ category: 'unknown', title: 'Notice' }).success, false));
test('rejects invalid semester', () =>
  assert.equal(
    schema.safeParse({
      category: 'curriculum',
      title: 'Course',
      semester: 9,
    }).success,
    false,
  ));
