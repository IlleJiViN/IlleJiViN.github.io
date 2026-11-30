import type {
  ArchivePortal,
  DomainAxis,
  DomainId,
  HobbyAxis,
  HobbyId,
  IntersectionNode,
  MoodId,
  MoodPillar,
  PortalId,
} from '../data/archiveData';

export interface BoardFilter {
  hobbyId: HobbyId | null;
  domainId: DomainId | null;
}

export type MoveDirection = 'up' | 'down' | 'left' | 'right';

export function isIntersectionActiveByFilter(
  node: IntersectionNode,
  filter: BoardFilter
): boolean {
  const matchesHobby = filter.hobbyId === null || node.hobbyId === filter.hobbyId;
  const matchesDomain = filter.domainId === null || node.domainId === filter.domainId;
  return matchesHobby && matchesDomain;
}

export function filterIntersections(
  intersections: IntersectionNode[],
  filter: BoardFilter
): IntersectionNode[] {
  return intersections.filter((node) => isIntersectionActiveByFilter(node, filter));
}

export function getIntersectionByCoords(
  intersections: IntersectionNode[],
  rowIndex: number,
  colIndex: number
): IntersectionNode | undefined {
  return intersections.find(
    (node) => node.rowIndex === rowIndex && node.colIndex === colIndex
  );
}

export function moveBoardSelection(
  currentRow: number,
  currentCol: number,
  direction: MoveDirection,
  rowCount: number,
  colCount: number
): {rowIndex: number; colIndex: number} {
  if (rowCount <= 0 || colCount <= 0) {
    return {rowIndex: 0, colIndex: 0};
  }

  let nextRow = currentRow;
  let nextCol = currentCol;

  switch (direction) {
    case 'up':
      nextRow = (currentRow - 1 + rowCount) % rowCount;
      break;
    case 'down':
      nextRow = (currentRow + 1) % rowCount;
      break;
    case 'left':
      nextCol = (currentCol - 1 + colCount) % colCount;
      break;
    case 'right':
      nextCol = (currentCol + 1) % colCount;
      break;
  }

  return {rowIndex: nextRow, colIndex: nextCol};
}

export function getIntersectionsForMood(
  intersections: IntersectionNode[],
  moodId: MoodId
): IntersectionNode[] {
  return intersections.filter((node) => node.moodId === moodId);
}

export function getIntersectionsForPortal(
  intersections: IntersectionNode[],
  portalId: PortalId
): IntersectionNode[] {
  return intersections.filter((node) => node.portalId === portalId);
}

export function resolveSelectionAfterFilter(
  intersections: IntersectionNode[],
  currentNodeId: string,
  nextFilter: BoardFilter
): string {
  const matching = filterIntersections(intersections, nextFilter);
  if (matching.length === 0) {
    return currentNodeId;
  }
  const currentStillMatches = matching.some((node) => node.id === currentNodeId);
  return currentStillMatches ? currentNodeId : matching[0].id;
}

export interface FilterBreadcrumbItem {
  id: 'all' | 'hobby' | 'domain';
  code?: string;
  label: string;
  isCurrent: boolean;
  targetFilter: BoardFilter;
}

export function buildFilterBreadcrumbTrail(
  filter: BoardFilter,
  hobbies: HobbyAxis[],
  domains: DomainAxis[]
): FilterBreadcrumbItem[] {
  const activeHobby = hobbies.find((h) => h.id === filter.hobbyId) ?? null;
  const activeDomain = domains.find((d) => d.id === filter.domainId) ?? null;

  const trail: FilterBreadcrumbItem[] = [
    {
      id: 'all',
      label: 'All',
      isCurrent: activeHobby === null && activeDomain === null,
      targetFilter: {hobbyId: null, domainId: null},
    },
  ];

  if (activeHobby) {
    trail.push({
      id: 'hobby',
      code: activeHobby.code,
      label: activeHobby.labelEn,
      isCurrent: activeDomain === null,
      targetFilter: {hobbyId: activeHobby.id, domainId: null},
    });
  }

  if (activeDomain) {
    trail.push({
      id: 'domain',
      code: activeDomain.code,
      label: activeDomain.shortEn,
      isCurrent: true,
      targetFilter: {
        hobbyId: activeHobby ? activeHobby.id : null,
        domainId: activeDomain.id,
      },
    });
  }

  return trail;
}

const PREFERRED_BY_HOBBY: Record<HobbyId, string> = {
  'rhythm-audio': '01-B',
  'strategy-play': '02-D',
  'walking-offduty': '03-A',
};

export function getDefaultIntersectionForHobby(
  intersections: IntersectionNode[],
  hobbyId: HobbyId
): IntersectionNode | undefined {
  const preferredId = PREFERRED_BY_HOBBY[hobbyId];
  return (
    intersections.find((node) => node.id === preferredId) ??
    intersections.find((node) => node.hobbyId === hobbyId)
  );
}

export type MainSectionId = 'top' | 'board' | 'moods' | 'portals';

export interface SectionAnchor {
  id: MainSectionId;
  offsetTop: number;
}

export function getActiveSectionByScroll(
  scrollY: number,
  sections: SectionAnchor[],
  headerOffset = 96
): MainSectionId {
  if (sections.length === 0) return 'top';
  const sorted = [...sections].sort((a, b) => a.offsetTop - b.offsetTop);
  const probeY = scrollY + headerOffset;

  let active: MainSectionId = sorted[0].id;
  for (const section of sorted) {
    if (probeY >= section.offsetTop) {
      active = section.id;
    } else {
      break;
    }
  }
  return active;
}

export interface SectionScrollMarker {
  id: MainSectionId;
  ratio: number;
}

export function computeArchiveScrollRatio(
  scrollY: number,
  maxScroll: number
): number {
  if (maxScroll <= 0) return 0;
  return Math.min(1, Math.max(0, scrollY / maxScroll));
}

export function computeSectionScrollMarkers(
  sections: SectionAnchor[],
  maxScroll: number,
  headerOffset = 56
): SectionScrollMarker[] {
  if (sections.length === 0) return [];
  const sorted = [...sections].sort((a, b) => a.offsetTop - b.offsetTop);
  return sorted.map((section, idx) => {
    if (idx === 0 || maxScroll <= 0) {
      return {id: section.id, ratio: 0};
    }
    const targetScrollY = Math.max(0, section.offsetTop - headerOffset);
    return {
      id: section.id,
      ratio: computeArchiveScrollRatio(targetScrollY, maxScroll),
    };
  });
}

export function validateArchiveIntegrity(
  hobbies: HobbyAxis[],
  domains: DomainAxis[],
  moods: MoodPillar[],
  intersections: IntersectionNode[],
  portals: ArchivePortal[]
): {valid: boolean; errors: string[]} {
  const errors: string[] = [];
  const hobbyIds = new Set(hobbies.map((h) => h.id));
  const domainIds = new Set(domains.map((d) => d.id));
  const moodIds = new Set(moods.map((m) => m.id));
  const portalIds = new Set(portals.map((p) => p.id));
  const intersectionIds = new Set(intersections.map((n) => n.id));

  if (intersections.length !== hobbies.length * domains.length) {
    errors.push(
      `Expected ${hobbies.length * domains.length} intersections, got ${intersections.length}`
    );
  }

  const pairSet = new Set<string>();
  for (const node of intersections) {
    if (!hobbyIds.has(node.hobbyId)) {
      errors.push(`Invalid hobbyId ${node.hobbyId} on ${node.id}`);
    }
    if (!domainIds.has(node.domainId)) {
      errors.push(`Invalid domainId ${node.domainId} on ${node.id}`);
    }
    if (!moodIds.has(node.moodId)) {
      errors.push(`Invalid moodId ${node.moodId} on ${node.id}`);
    }
    if (!portalIds.has(node.portalId)) {
      errors.push(`Invalid portalId ${node.portalId} on ${node.id}`);
    }
    const pairKey = `${node.hobbyId}::${node.domainId}`;
    if (pairSet.has(pairKey)) {
      errors.push(`Duplicate Hobby x Domain pair ${pairKey}`);
    }
    pairSet.add(pairKey);
  }

  for (const mood of moods) {
    if (!intersectionIds.has(mood.primaryIntersectionId)) {
      errors.push(
        `Mood ${mood.id} references missing primaryIntersectionId ${mood.primaryIntersectionId}`
      );
    }
  }

  return {valid: errors.length === 0, errors};
}
