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
  buildFilterBreadcrumbTrail,
  computeArchiveScrollRatio,
  computeSectionScrollMarkers,
  filterIntersections,
  getActiveSectionByScroll,
  getDefaultIntersectionForHobby,
  getIntersectionByCoords,
  getIntersectionsForMood,
  getIntersectionsForPortal,
  moveBoardSelection,
  resolveSelectionAfterFilter,
  validateArchiveIntegrity,
} from './archiveLogic';

test('archive dataset integrity holds across all axes, moods, intersections, and portals', () => {
  const result = validateArchiveIntegrity(
    HOBBIES,
    DOMAINS,
    MOODS,
    INTERSECTIONS,
    PORTALS
  );
  assert.equal(result.valid, true, result.errors.join('; '));
  assert.equal(HOBBIES.length, 3);
  assert.equal(DOMAINS.length, 4);
  assert.equal(MOODS.length, 6);
  assert.equal(INTERSECTIONS.length, 12);
});

test('filtering by hobby axis narrows to 4 intersections and domain axis narrows to 3', () => {
  const rhythmNodes = filterIntersections(INTERSECTIONS, {
    hobbyId: 'rhythm-audio',
    domainId: null,
  });
  assert.equal(rhythmNodes.length, 4);
  assert.ok(rhythmNodes.every((n) => n.hobbyId === 'rhythm-audio'));

  const agentNodes = filterIntersections(INTERSECTIONS, {
    hobbyId: null,
    domainId: 'agents-embodied',
  });
  assert.equal(agentNodes.length, 3);
  assert.ok(agentNodes.every((n) => n.domainId === 'agents-embodied'));

  const exact = filterIntersections(INTERSECTIONS, {
    hobbyId: 'strategy-play',
    domainId: 'agents-embodied',
  });
  assert.equal(exact.length, 1);
  assert.equal(exact[0].id, '02-D');
});

test('keyboard board navigation wraps seamlessly across the 3x4 Go grid', () => {
  assert.deepEqual(moveBoardSelection(0, 0, 'up', 3, 4), {rowIndex: 2, colIndex: 0});
  assert.deepEqual(moveBoardSelection(2, 3, 'down', 3, 4), {rowIndex: 0, colIndex: 3});
  assert.deepEqual(moveBoardSelection(1, 0, 'left', 3, 4), {rowIndex: 1, colIndex: 3});
  assert.deepEqual(moveBoardSelection(1, 3, 'right', 3, 4), {rowIndex: 1, colIndex: 0});

  const node = getIntersectionByCoords(INTERSECTIONS, 1, 3);
  assert.equal(node?.id, '02-D');
});

test('resolveSelectionAfterFilter preserves active stone when inside filter and picks first match otherwise', () => {
  const kept = resolveSelectionAfterFilter(INTERSECTIONS, '01-B', {
    hobbyId: 'rhythm-audio',
    domainId: null,
  });
  assert.equal(kept, '01-B');

  const shifted = resolveSelectionAfterFilter(INTERSECTIONS, '01-B', {
    hobbyId: 'walking-offduty',
    domainId: null,
  });
  assert.equal(shifted, '03-A');
});

test('mood and portal lookups return valid cross-referenced intersections', () => {
  for (const mood of MOODS) {
    const linked = getIntersectionsForMood(INTERSECTIONS, mood.id);
    assert.ok(linked.length >= 1, `Mood ${mood.id} should link to at least one intersection`);
  }

  for (const portal of PORTALS) {
    const linked = getIntersectionsForPortal(INTERSECTIONS, portal.id);
    assert.ok(linked.length >= 1, `Portal ${portal.id} should link to at least one intersection`);
  }
});

test('getDefaultIntersectionForHobby resolves signature intersection for each scroll chapter', () => {
  assert.equal(getDefaultIntersectionForHobby(INTERSECTIONS, 'rhythm-audio')?.id, '01-B');
  assert.equal(getDefaultIntersectionForHobby(INTERSECTIONS, 'strategy-play')?.id, '02-D');
  assert.equal(getDefaultIntersectionForHobby(INTERSECTIONS, 'walking-offduty')?.id, '03-A');
});

test('getActiveSectionByScroll resolves current snapped main section cleanly', () => {
  const anchors = [
    {id: 'top' as const, offsetTop: 0},
    {id: 'board' as const, offsetTop: 844},
    {id: 'moods' as const, offsetTop: 2600},
    {id: 'portals' as const, offsetTop: 5200},
  ];
  assert.equal(getActiveSectionByScroll(0, anchors), 'top');
  assert.equal(getActiveSectionByScroll(800, anchors), 'board');
  assert.equal(getActiveSectionByScroll(2550, anchors), 'moods');
  assert.equal(getActiveSectionByScroll(5150, anchors), 'portals');
});

test('computeArchiveScrollRatio and computeSectionScrollMarkers normalize section boundaries accurately', () => {
  assert.equal(computeArchiveScrollRatio(0, 1000), 0);
  assert.equal(computeArchiveScrollRatio(-50, 1000), 0);
  assert.equal(computeArchiveScrollRatio(500, 1000), 0.5);
  assert.equal(computeArchiveScrollRatio(1400, 1000), 1);
  assert.equal(computeArchiveScrollRatio(200, 0), 0);

  const markers = computeSectionScrollMarkers(
    [
      {id: 'top', offsetTop: 56},
      {id: 'board', offsetTop: 900},
      {id: 'moods', offsetTop: 2907},
      {id: 'portals', offsetTop: 6885},
    ],
    7103,
    56
  );

  assert.equal(markers.length, 4);
  assert.equal(markers[0].id, 'top');
  assert.equal(markers[0].ratio, 0);
  assert.ok(Math.abs(markers[1].ratio - 844 / 7103) < 1e-6);
  assert.ok(Math.abs(markers[2].ratio - 2851 / 7103) < 1e-6);
  assert.ok(Math.abs(markers[3].ratio - 6829 / 7103) < 1e-6);
});

test('buildFilterBreadcrumbTrail reflects All, Hobby, Domain, and combined filter paths with valid jump targets', () => {
  const allTrail = buildFilterBreadcrumbTrail(
    {hobbyId: null, domainId: null},
    HOBBIES,
    DOMAINS
  );
  assert.equal(allTrail.length, 1);
  assert.equal(allTrail[0].id, 'all');
  assert.equal(allTrail[0].label, 'All');
  assert.equal(allTrail[0].isCurrent, true);

  const hobbyTrail = buildFilterBreadcrumbTrail(
    {hobbyId: 'rhythm-audio', domainId: null},
    HOBBIES,
    DOMAINS
  );
  assert.equal(hobbyTrail.length, 2);
  assert.equal(hobbyTrail[0].isCurrent, false);
  assert.deepEqual(hobbyTrail[0].targetFilter, {hobbyId: null, domainId: null});
  assert.equal(hobbyTrail[1].id, 'hobby');
  assert.equal(hobbyTrail[1].code, '01');
  assert.equal(hobbyTrail[1].label, 'Rhythm & Audio');
  assert.equal(hobbyTrail[1].isCurrent, true);

  const domainTrail = buildFilterBreadcrumbTrail(
    {hobbyId: null, domainId: 'audio-multimodal'},
    HOBBIES,
    DOMAINS
  );
  assert.equal(domainTrail.length, 2);
  assert.equal(domainTrail[0].isCurrent, false);
  assert.equal(domainTrail[1].id, 'domain');
  assert.equal(domainTrail[1].code, 'B');
  assert.equal(domainTrail[1].label, 'Audio & Modal');
  assert.equal(domainTrail[1].isCurrent, true);

  const combinedTrail = buildFilterBreadcrumbTrail(
    {hobbyId: 'strategy-play', domainId: 'agents-embodied'},
    HOBBIES,
    DOMAINS
  );
  assert.equal(combinedTrail.length, 3);
  assert.equal(combinedTrail[0].isCurrent, false);
  assert.deepEqual(combinedTrail[0].targetFilter, {hobbyId: null, domainId: null});
  assert.equal(combinedTrail[1].isCurrent, false);
  assert.deepEqual(combinedTrail[1].targetFilter, {
    hobbyId: 'strategy-play',
    domainId: null,
  });
  assert.equal(combinedTrail[2].id, 'domain');
  assert.equal(combinedTrail[2].code, 'D');
  assert.equal(combinedTrail[2].isCurrent, true);
});
