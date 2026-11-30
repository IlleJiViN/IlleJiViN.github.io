import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DOMAINS,
  HOBBIES,
  INTERSECTIONS,
  MOODS,
  PORTALS,
} from '../data/archiveData';
import {
  buildCommandIndex,
  groupCommandEntries,
  searchCommandEntries,
} from './commandPalette';

const INDEX = buildCommandIndex(HOBBIES, DOMAINS, INTERSECTIONS, MOODS, PORTALS);

test('buildCommandIndex indexes all hobbies, domains, archival entries, moods, and portals', () => {
  const expectedCount =
    HOBBIES.length +
    DOMAINS.length +
    INTERSECTIONS.length +
    MOODS.length +
    PORTALS.length;
  assert.equal(INDEX.length, expectedCount);

  const uniqueIds = new Set(INDEX.map((e) => e.id));
  assert.equal(uniqueIds.size, expectedCount);
});

test('searchCommandEntries returns full index on empty or whitespace query', () => {
  assert.equal(searchCommandEntries(INDEX, '').length, INDEX.length);
  assert.equal(searchCommandEntries(INDEX, '   ').length, INDEX.length);
});

test('searchCommandEntries finds Korean archival entries by title and ranks exact matches first', () => {
  const results = searchCommandEntries(INDEX, '드럼');
  assert.ok(results.length >= 2);
  assert.ok(results.some((r) => r.id === 'entry:01-B'));
  assert.equal(results[0].id, 'entry:01-B');
});

test('searchCommandEntries finds hobbies and domains by English and Korean titles', () => {
  const hobbyResults = searchCommandEntries(INDEX, 'Strategy & Play');
  assert.equal(hobbyResults[0]?.id, 'hobby:strategy-play');

  const domainResults = searchCommandEntries(INDEX, 'Security, IR');
  assert.equal(domainResults[0]?.id, 'domain:security-ir-systems');

  const koDomainResults = searchCommandEntries(INDEX, '표현 학습');
  assert.ok(koDomainResults.some((r) => r.id === 'domain:representation-neuro'));
});

test('searchCommandEntries matches coordinate formats like 01-B, 01 x B, and 01 × B', () => {
  for (const q of ['01-B', '01 x B', '01 × B']) {
    const results = searchCommandEntries(INDEX, q);
    assert.equal(results[0]?.id, 'entry:01-B');
  }
});

test('searchCommandEntries narrows multi-token queries and returns empty array on no match', () => {
  const narrow = searchCommandEntries(INDEX, '청계천 산책');
  assert.ok(narrow.length >= 1);
  assert.ok(narrow.some((r) => r.id === 'entry:03-A'));

  const none = searchCommandEntries(INDEX, 'nonexistent-quantum-zephyr');
  assert.deepEqual(none, []);
});

test('groupCommandEntries organizes browse vs search groups cleanly without empty categories', () => {
  const browseGroups = groupCommandEntries(INDEX, false);
  assert.deepEqual(
    browseGroups.map((g) => g.kind),
    ['hobby', 'domain', 'entry', 'mood', 'portal']
  );

  const filtered = searchCommandEntries(INDEX, 'Drum Editor');
  const searchGroups = groupCommandEntries(filtered, true);
  assert.ok(searchGroups.length >= 1);
  assert.ok(searchGroups.every((g) => g.items.length > 0));
});
