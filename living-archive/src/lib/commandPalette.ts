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

export type CommandEntryKind = 'hobby' | 'domain' | 'entry' | 'mood' | 'portal';

export type CommandTarget =
  | {type: 'hobby'; hobbyId: HobbyId}
  | {type: 'domain'; domainId: DomainId}
  | {type: 'entry'; nodeId: string}
  | {type: 'mood'; moodId: MoodId}
  | {type: 'portal'; portalId: PortalId};

export interface CommandEntry {
  id: string;
  kind: CommandEntryKind;
  categoryLabel: string;
  code: string;
  title: string;
  subtitle: string;
  meta: string;
  searchFields: {
    code: string;
    title: string;
    subtitle: string;
    extra: string;
  };
  target: CommandTarget;
}

export interface CommandGroup {
  kind: CommandEntryKind;
  label: string;
  items: CommandEntry[];
}

const CATEGORY_ORDER: CommandEntryKind[] = [
  'entry',
  'hobby',
  'domain',
  'mood',
  'portal',
];

const CATEGORY_LABELS: Record<CommandEntryKind, string> = {
  hobby: 'Hobbies',
  domain: 'Domains',
  entry: 'Archival Entries',
  mood: 'Mood Plates',
  portal: 'Portals',
};

const DEFAULT_BROWSE_ORDER: CommandEntryKind[] = [
  'hobby',
  'domain',
  'entry',
  'mood',
  'portal',
];

function normalizeSearchString(input: string): string {
  return input
    .toLowerCase()
    .replace(/×/g, 'x')
    .replace(/[-_/·]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildCommandIndex(
  hobbies: HobbyAxis[],
  domains: DomainAxis[],
  intersections: IntersectionNode[],
  moods: MoodPillar[],
  portals: ArchivePortal[]
): CommandEntry[] {
  const hobbyById = new Map(hobbies.map((h) => [h.id, h]));
  const domainById = new Map(domains.map((d) => [d.id, d]));

  const hobbyEntries: CommandEntry[] = hobbies.map((hobby) => ({
    id: `hobby:${hobby.id}`,
    kind: 'hobby',
    categoryLabel: CATEGORY_LABELS.hobby,
    code: hobby.code,
    title: hobby.labelEn,
    subtitle: hobby.labelKo,
    meta: hobby.elements.join(' · '),
    searchFields: {
      code: normalizeSearchString(hobby.code),
      title: normalizeSearchString(`${hobby.labelEn} ${hobby.labelKo}`),
      subtitle: normalizeSearchString(hobby.labelKo),
      extra: normalizeSearchString(
        `${hobby.elements.join(' ')} ${hobby.summary} hobby 취미`
      ),
    },
    target: {type: 'hobby', hobbyId: hobby.id},
  }));

  const domainEntries: CommandEntry[] = domains.map((domain) => ({
    id: `domain:${domain.id}`,
    kind: 'domain',
    categoryLabel: CATEGORY_LABELS.domain,
    code: domain.code,
    title: domain.labelEn,
    subtitle: domain.labelKo,
    meta: domain.elements.join(' · '),
    searchFields: {
      code: normalizeSearchString(domain.code),
      title: normalizeSearchString(
        `${domain.labelEn} ${domain.shortEn} ${domain.labelKo}`
      ),
      subtitle: normalizeSearchString(`${domain.shortEn} ${domain.labelKo}`),
      extra: normalizeSearchString(
        `${domain.elements.join(' ')} ${domain.summary} domain 도메인`
      ),
    },
    target: {type: 'domain', domainId: domain.id},
  }));

  const intersectionEntries: CommandEntry[] = intersections.map((node) => {
    const hobby = hobbyById.get(node.hobbyId);
    const domain = domainById.get(node.domainId);
    const axisPair = `${hobby?.labelEn ?? ''} × ${domain?.shortEn ?? ''}`;

    return {
      id: `entry:${node.id}`,
      kind: 'entry',
      categoryLabel: CATEGORY_LABELS.entry,
      code: node.coordinate,
      title: node.titleKo,
      subtitle: node.subtitleEn,
      meta: `${axisPair} · ${node.keywords.slice(0, 2).join(' · ')}`,
      searchFields: {
        code: normalizeSearchString(`${node.id} ${node.coordinate}`),
        title: normalizeSearchString(`${node.titleKo} ${node.subtitleEn}`),
        subtitle: normalizeSearchString(node.subtitleEn),
        extra: normalizeSearchString(
          `${node.keywords.join(' ')} ${node.synthesis} ${hobby?.labelEn ?? ''} ${hobby?.labelKo ?? ''} ${domain?.labelEn ?? ''} ${domain?.labelKo ?? ''}`
        ),
      },
      target: {type: 'entry', nodeId: node.id},
    };
  });

  const moodEntries: CommandEntry[] = moods.map((mood) => ({
    id: `mood:${mood.id}`,
    kind: 'mood',
    categoryLabel: CATEGORY_LABELS.mood,
    code: mood.figure,
    title: mood.titleEn,
    subtitle: mood.titleKo,
    meta: mood.caption,
    searchFields: {
      code: normalizeSearchString(`${mood.figure} ${mood.index}`),
      title: normalizeSearchString(`${mood.titleEn} ${mood.titleKo}`),
      subtitle: normalizeSearchString(mood.titleKo),
      extra: normalizeSearchString(`${mood.caption} mood 무드`),
    },
    target: {type: 'mood', moodId: mood.id},
  }));

  const portalEntries: CommandEntry[] = portals.map((portal) => ({
    id: `portal:${portal.id}`,
    kind: 'portal',
    categoryLabel: CATEGORY_LABELS.portal,
    code: `Portal ${portal.measure}`,
    title: portal.title,
    subtitle: portal.pathLabel,
    meta: portal.summaryKo,
    searchFields: {
      code: normalizeSearchString(`portal ${portal.measure}`),
      title: normalizeSearchString(portal.title),
      subtitle: normalizeSearchString(portal.pathLabel),
      extra: normalizeSearchString(
        `${portal.summaryKo} ${portal.axisNote} ${portal.previewNote}`
      ),
    },
    target: {type: 'portal', portalId: portal.id},
  }));

  return [
    ...hobbyEntries,
    ...domainEntries,
    ...intersectionEntries,
    ...moodEntries,
    ...portalEntries,
  ];
}

function scoreEntry(
  entry: CommandEntry,
  normalizedQuery: string,
  tokens: string[]
): number {
  const {code, title, subtitle, extra} = entry.searchFields;
  const combined = `${code} ${title} ${subtitle} ${extra}`;

  for (const token of tokens) {
    if (!combined.includes(token)) {
      return -1;
    }
  }

  let score = 0;

  if (code === normalizedQuery || title === normalizedQuery) {
    score += 140;
  } else if (
    title.startsWith(normalizedQuery) ||
    code.startsWith(normalizedQuery)
  ) {
    score += 85;
  } else if (title.includes(normalizedQuery)) {
    score += 55;
  } else if (code.includes(normalizedQuery)) {
    score += 50;
  } else if (subtitle.includes(normalizedQuery)) {
    score += 34;
  }

  for (const token of tokens) {
    if (code.includes(token)) score += 24;
    if (title.includes(token)) score += 22;
    else if (subtitle.includes(token)) score += 14;
    else if (extra.includes(token)) score += 6;
  }

  // Slight tie-breaker favoring primary archive targets (entries, hobbies, domains)
  if (entry.kind === 'hobby' || entry.kind === 'domain') score += 4;
  if (entry.kind === 'entry') score += 3;

  return score;
}

export function searchCommandEntries(
  entries: CommandEntry[],
  rawQuery: string
): CommandEntry[] {
  const normalizedQuery = normalizeSearchString(rawQuery);
  if (!normalizedQuery) {
    return entries;
  }

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) {
    return entries;
  }

  const scored: Array<{entry: CommandEntry; score: number; index: number}> = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const score = scoreEntry(entry, normalizedQuery, tokens);
    if (score > 0) {
      scored.push({entry, score, index: i});
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index;
  });

  return scored.map((item) => item.entry);
}

export function groupCommandEntries(
  entries: CommandEntry[],
  isSearching: boolean
): CommandGroup[] {
  const order = isSearching ? CATEGORY_ORDER : DEFAULT_BROWSE_ORDER;
  const map = new Map<CommandEntryKind, CommandEntry[]>();

  for (const entry of entries) {
    const bucket = map.get(entry.kind);
    if (bucket) {
      bucket.push(entry);
    } else {
      map.set(entry.kind, [entry]);
    }
  }

  const groups: CommandGroup[] = [];
  for (const kind of order) {
    const items = map.get(kind);
    if (items && items.length > 0) {
      groups.push({
        kind,
        label: CATEGORY_LABELS[kind],
        items,
      });
    }
  }

  return groups;
}
