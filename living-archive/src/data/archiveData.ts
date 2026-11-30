export type HobbyId = 'rhythm-audio' | 'strategy-play' | 'walking-offduty';

export type DomainId =
  | 'representation-neuro'
  | 'audio-multimodal'
  | 'security-ir-systems'
  | 'agents-embodied';

export type MoodId =
  | 'rhythm'
  | 'strategy'
  | 'research'
  | 'listening'
  | 'walking'
  | 'thinking';

export type PortalId = 'blog' | 'archive' | 'drum-editor' | 'off-duty';

export type StoneTone = 'black' | 'ivory';

export interface HobbyAxis {
  id: HobbyId;
  code: string;
  rowIndex: number;
  labelEn: string;
  labelKo: string;
  elements: string[];
  summary: string;
}

export interface DomainAxis {
  id: DomainId;
  code: string;
  colIndex: number;
  labelEn: string;
  shortEn: string;
  labelKo: string;
  elements: string[];
  summary: string;
}

export interface MoodPillar {
  id: MoodId;
  index: string;
  figure: string;
  titleEn: string;
  titleKo: string;
  caption: string;
  imageSrc: string;
  imageAlt: string;
  primaryIntersectionId: string;
}

export interface IntersectionNode {
  id: string;
  coordinate: string;
  hobbyId: HobbyId;
  domainId: DomainId;
  rowIndex: number;
  colIndex: number;
  stoneTone: StoneTone;
  moodId: MoodId;
  portalId: PortalId;
  titleKo: string;
  subtitleEn: string;
  synthesis: string;
  keywords: string[];
}

export interface ArchivePortal {
  id: PortalId;
  measure: string;
  title: string;
  pathLabel: string;
  href: string;
  summaryKo: string;
  axisNote: string;
  previewNote: string;
  moodId: MoodId;
}

export const SITE_IDENTITY = {
  handle: 'illejivin',
  baseUrl: 'https://illejivin.github.io/',
  role: 'AI Engineer & Researcher',
  statement: '좋아하는 것을 탐구하고, 궁금한 것을 구현한다.',
  subStatement:
    '드럼의 리듬, 바둑판의 국면, 밤의 청계천 산책이 신경망과 음향, 시스템의 설계로 이어지는 생활형 디지털 아카이브.',
} as const;

export const HOBBIES: HobbyAxis[] = [
  {
    id: 'rhythm-audio',
    code: '01',
    rowIndex: 0,
    labelEn: 'Rhythm & Audio',
    labelKo: '리듬과 음향',
    elements: ['드럼 연주', '음향·음색', '라이브 사운드', 'LP·청음 카페·재즈바'],
    summary:
      '스틱 끝의 타격감과 공간에 퍼지는 배음, LP 바의 따뜻한 음압에서 소리의 구조와 시간의 결을 듣는다.',
  },
  {
    id: 'strategy-play',
    code: '02',
    rowIndex: 1,
    labelEn: 'Strategy & Play',
    labelKo: '전략과 유희',
    elements: ['바둑', '오목', '게임 메커니즘', '전략적 사고'],
    summary:
      '흑과 백이 격자 위에 만드는 세력과 여백, 규칙 안에서 발현되는 선택의 연쇄를 관찰한다.',
  },
  {
    id: 'walking-offduty',
    code: '03',
    rowIndex: 2,
    labelEn: 'Walking & Off-Duty',
    labelKo: '산책과 여백',
    elements: ['청계천 야간 산책', '혼자만의 공간 탐방', '사유와 기록', '개인 데스크 연구실'],
    summary:
      '밤의 청계천을 걷고 조용한 데스크로 돌아와, 흩어진 단상을 노트에 적으며 구조를 다시 세운다.',
  },
];

export const DOMAINS: DomainAxis[] = [
  {
    id: 'representation-neuro',
    code: 'A',
    colIndex: 0,
    labelEn: 'Representation & Neuro-AI',
    shortEn: 'Neuro & Repr.',
    labelKo: '표현 학습 · 신경망',
    elements: ['잠재공간', '표현 학습', '그래프 신경망', '생물학적 신경망(초파리 커넥톰)'],
    summary:
      '생물학적 연결망과 인공 표현 공간이 정보를 압축하고 구조를 형성하는 원리를 탐구한다.',
  },
  {
    id: 'audio-multimodal',
    code: 'B',
    colIndex: 1,
    labelEn: 'Audio & Multimodal AI',
    shortEn: 'Audio & Modal',
    labelKo: '음향 · 멀티모달',
    elements: ['디지털 음향 신호 처리', '음향 질감 전이', '음악 생성·편집 에이전트'],
    summary:
      '파형과 스펙트럼의 미세한 질감을 다루고, 연주와 편집을 돕는 계산적 음향 도구를 구현한다.',
  },
  {
    id: 'security-ir-systems',
    code: 'C',
    colIndex: 2,
    labelEn: 'Security, IR & Systems',
    shortEn: 'Security & IR',
    labelKo: '보안 · 검색 · 시스템',
    elements: ['악성코드·바이너리 분석', '검색 엔진', '시스템 및 추론 인프라'],
    summary:
      '바이너리의 저수준 구조부터 검색 인덱스와 추론 파이프라인까지, 단단한 기반 시스템을 설계한다.',
  },
  {
    id: 'agents-embodied',
    code: 'D',
    colIndex: 3,
    labelEn: 'Agents & Embodied AI',
    shortEn: 'Agents & Control',
    labelKo: '에이전트 · 제어',
    elements: ['게임 행동 에이전트', '강화학습', '로보틱스 제어'],
    summary:
      '환경과 상호작용하며 정책을 학습하고, 추상적 전략을 물리적·가상적 행동으로 옮긴다.',
  },
];

export const MOODS: MoodPillar[] = [
  {
    id: 'rhythm',
    index: '01',
    figure: 'Fig. 01',
    titleEn: 'Rhythm',
    titleKo: '리듬과 브라스',
    caption: '드럼 심벌의 동심원 결, 타격의 여운과 음향 파형',
    imageSrc: new URL('../assets/images/mood_rhythm_cymbal_1795934349078.jpg', import.meta.url).href,
    imageAlt: '어두운 스튜디오 조명 아래 브론즈 드럼 심벌의 미세한 선반 무늬와 드럼스틱',
    primaryIntersectionId: '01-B',
  },
  {
    id: 'strategy',
    index: '02',
    figure: 'Fig. 02',
    titleEn: 'Strategy',
    titleKo: '격자와 국면',
    caption: '바둑판의 교차점 위에 놓인 흑백 돌의 긴장과 관계망',
    imageSrc: new URL('../assets/images/mood_strategy_goban_1795934349603.jpg', import.meta.url).href,
    imageAlt: '어두운 나무 바둑판 격자 위에 놓인 무광 흑돌과 백돌의 정적 구도',
    primaryIntersectionId: '02-D',
  },
  {
    id: 'research',
    index: '03',
    figure: 'Fig. 03',
    titleEn: 'Research',
    titleKo: '야간의 데스크',
    caption: '어두운 작업실의 다중 모니터, 차분하고 정밀한 실험 환경',
    imageSrc: new URL('../assets/images/mood_research_studio_1795934350917.jpg', import.meta.url).href,
    imageAlt: '밤의 어두운 연구실 책상 위 듀얼 모니터의 파형 그래프와 황동 스탠드 조명',
    primaryIntersectionId: '03-C',
  },
  {
    id: 'listening',
    index: '04',
    figure: 'Fig. 04',
    titleEn: 'Listening',
    titleKo: '어쿠스틱 청음',
    caption: '따뜻한 조명의 LP 바와 청음 공간, 절제된 어쿠스틱 밀도',
    imageSrc: new URL('../assets/images/mood_listening_vinyl_1795934352066.jpg', import.meta.url).href,
    imageAlt: '따뜻한 텅스텐 조명이 비추는 LP 청음실의 턴테이블과 우드 스피커',
    primaryIntersectionId: '01-A',
  },
  {
    id: 'walking',
    index: '05',
    figure: 'Fig. 05',
    titleEn: 'Walking',
    titleKo: '밤의 청계천',
    caption: '서울 청계천 야간 산책로, 물결에 번지는 고요한 도시의 여백',
    imageSrc: new URL('../assets/images/mood_walking_cheonggyecheon_1795934352307.jpg', import.meta.url).href,
    imageAlt: '늦은 밤 가로등 빛이 잔잔히 비치는 고요한 서울 청계천 산책로',
    primaryIntersectionId: '03-A',
  },
  {
    id: 'thinking',
    index: '06',
    figure: 'Fig. 06',
    titleEn: 'Thinking',
    titleKo: '노트와 스케치',
    caption: '종이 노트 위의 그래프와 오선, 미완성의 아이디어가 축적되는 감각',
    imageSrc: new URL('../assets/images/mood_thinking_notebook_1795934352884.jpg', import.meta.url).href,
    imageAlt: '어두운 책상 위 펼쳐진 아이보리 노트에 연필로 그린 노드 그래프와 오선 악보 스케치',
    primaryIntersectionId: '02-A',
  },
];

export const INTERSECTIONS: IntersectionNode[] = [
  // Row 0: Rhythm & Audio
  {
    id: '01-A',
    coordinate: '01 × A',
    hobbyId: 'rhythm-audio',
    domainId: 'representation-neuro',
    rowIndex: 0,
    colIndex: 0,
    stoneTone: 'ivory',
    moodId: 'listening',
    portalId: 'blog',
    titleKo: '생물학적 회로에서 듣는 음색의 잠재공간',
    subtitleEn: 'Connectome Topology to Acoustic Latent Space',
    synthesis:
      '초파리 커넥톰 같은 생물학적 신경망의 연결 패턴을 탐구하며, 청각 자극과 음색이 잠재공간 안에서 어떻게 군집되고 전이되는지 연결한다.',
    keywords: ['초파리 커넥톰', '잠재공간', '음색 표현', '청음 공간'],
  },
  {
    id: '01-B',
    coordinate: '01 × B',
    hobbyId: 'rhythm-audio',
    domainId: 'audio-multimodal',
    rowIndex: 0,
    colIndex: 1,
    stoneTone: 'black',
    moodId: 'rhythm',
    portalId: 'drum-editor',
    titleKo: '드럼의 리듬과 음향 질감의 계산적 구현',
    subtitleEn: 'Percussive Rhythm & Timbre Transfer',
    synthesis:
      '드럼을 연주하며 체감하는 미세한 다이내믹과 심벌의 잔향을 디지털 신호 처리, 음향 질감 전이, 그리고 직접 쓰는 커스텀 드럼 악보 에디터로 풀어낸다.',
    keywords: ['드럼 연주', '디지털 음향 신호 처리', '음향 질감 전이', '음악 편집 에이전트'],
  },
  {
    id: '01-C',
    coordinate: '01 × C',
    hobbyId: 'rhythm-audio',
    domainId: 'security-ir-systems',
    rowIndex: 0,
    colIndex: 2,
    stoneTone: 'ivory',
    moodId: 'research',
    portalId: 'archive',
    titleKo: '저지연 오디오 스트림과 음향 검색 인덱스',
    subtitleEn: 'Acoustic Retrieval & Low-Latency Pipeline',
    synthesis:
      '라이브 사운드와 방대한 LP 사운드의 결을 잃지 않고 실시간으로 처리·탐색하기 위한 음향 검색과 추론 인프라의 경계를 다듬는다.',
    keywords: ['라이브 사운드', '음향 검색', '실시간 파이프라인', '추론 인프라'],
  },
  {
    id: '01-D',
    coordinate: '01 × D',
    hobbyId: 'rhythm-audio',
    domainId: 'agents-embodied',
    rowIndex: 0,
    colIndex: 3,
    stoneTone: 'black',
    moodId: 'rhythm',
    portalId: 'drum-editor',
    titleKo: '박자와 그루브를 조율하는 상호작용 에이전트',
    subtitleEn: 'Interactive Groove & Temporal Control',
    synthesis:
      '합주에서 연주자 간 호흡을 맞추듯, 시간축 위의 미세한 타이밍과 강약을 읽고 응답하는 음악·행동 제어 에이전트를 구상한다.',
    keywords: ['리듬 인터랙션', '시간축 제어', '강화학습', '협주 에이전트'],
  },

  // Row 1: Strategy & Play
  {
    id: '02-A',
    coordinate: '02 × A',
    hobbyId: 'strategy-play',
    domainId: 'representation-neuro',
    rowIndex: 1,
    colIndex: 0,
    stoneTone: 'black',
    moodId: 'thinking',
    portalId: 'blog',
    titleKo: '국면의 위상과 그래프 표현 학습',
    subtitleEn: 'Board Topology & Graph Representation',
    synthesis:
      '바둑판 위의 돌이 이루는 국지적 형태와 전역적 세력의 관계를 그래프 신경망과 구조적 표현 학습의 시선으로 분해한다.',
    keywords: ['바둑', '오목', '그래프 신경망', '구조적 표현 학습'],
  },
  {
    id: '02-B',
    coordinate: '02 × B',
    hobbyId: 'strategy-play',
    domainId: 'audio-multimodal',
    rowIndex: 1,
    colIndex: 1,
    stoneTone: 'ivory',
    moodId: 'listening',
    portalId: 'archive',
    titleKo: '규칙 기반 생성과 멀티모달 인터랙티브 사운드',
    subtitleEn: 'Generative Rules & Multimodal Sound',
    synthesis:
      '게임 메커니즘의 상태 전이와 긴장감을 사운드 디자인과 멀티모달 생성 규칙으로 번역해 살아 움직이는 인터페이스를 실험한다.',
    keywords: ['게임 메커니즘', '상태 전이', '멀티모달 생성', '사운드 구조'],
  },
  {
    id: '02-C',
    coordinate: '02 × C',
    hobbyId: 'strategy-play',
    domainId: 'security-ir-systems',
    rowIndex: 1,
    colIndex: 2,
    stoneTone: 'black',
    moodId: 'strategy',
    portalId: 'archive',
    titleKo: '적대적 수읽기와 바이너리·탐색 구조 분석',
    subtitleEn: 'Adversarial Reasoning & Binary Analysis',
    synthesis:
      '상대의 의도를 역추적하는 수읽기의 감각을 악성코드·바이너리 분석과 정밀한 검색 시스템의 탐색 최적화로 확장한다.',
    keywords: ['전략적 사고', '악성코드·바이너리 분석', '검색 엔진', '역공학'],
  },
  {
    id: '02-D',
    coordinate: '02 × D',
    hobbyId: 'strategy-play',
    domainId: 'agents-embodied',
    rowIndex: 1,
    colIndex: 3,
    stoneTone: 'black',
    moodId: 'strategy',
    portalId: 'archive',
    titleKo: '게임 플레이에서 출발하는 행동 표현과 제어',
    subtitleEn: 'Game Behavioral Agents & Embodied Policy',
    synthesis:
      '게임을 플레이하며 마주한 의사결정의 맥락을 행동 표현 학습, 강화학습 에이전트, 그리고 물리 환경의 로보틱스 제어 문제로 이어간다.',
    keywords: ['게임 행동 에이전트', '강화학습', '로보틱스 제어', '전략적 탐색'],
  },

  // Row 2: Walking & Off-Duty
  {
    id: '03-A',
    coordinate: '03 × A',
    hobbyId: 'walking-offduty',
    domainId: 'representation-neuro',
    rowIndex: 2,
    colIndex: 0,
    stoneTone: 'ivory',
    moodId: 'walking',
    portalId: 'off-duty',
    titleKo: '산책의 여백에서 정리되는 연결의 직관',
    subtitleEn: 'Nocturnal Walks & Conceptual Topology',
    synthesis:
      '모니터에서 잠시 떨어져 밤의 청계천을 걸을 때 비로소 보이는 문제의 골격과 신경망 구조에 대한 단상을 종이 노트에 기록한다.',
    keywords: ['청계천 야간 산책', '사유와 기록', '개념 구조', '신경망 직관'],
  },
  {
    id: '03-B',
    coordinate: '03 × B',
    hobbyId: 'walking-offduty',
    domainId: 'audio-multimodal',
    rowIndex: 2,
    colIndex: 1,
    stoneTone: 'ivory',
    moodId: 'walking',
    portalId: 'off-duty',
    titleKo: '도시의 야간 소음과 혼자만의 공간 어쿠스틱',
    subtitleEn: 'Urban Soundscapes & Quiet Listening',
    synthesis:
      '밤의 물소리, 조용한 재즈바의 잔향, 혼자 머무는 공간의 공기감을 채집하듯 관찰하며 음향 모델이 놓치기 쉬운 질감을 다시 묻는다.',
    keywords: ['혼자만의 공간 탐방', '야간 음향 풍경', 'LP·청음 카페', '어쿠스틱 질감'],
  },
  {
    id: '03-C',
    coordinate: '03 × C',
    hobbyId: 'walking-offduty',
    domainId: 'security-ir-systems',
    rowIndex: 2,
    colIndex: 2,
    stoneTone: 'black',
    moodId: 'research',
    portalId: 'blog',
    titleKo: '개인 데스크 연구실과 오래 남는 개인 아카이브',
    subtitleEn: 'Personal Desk Lab & Knowledge Retrieval',
    synthesis:
      '개인 작업실의 도구와 흩어진 메모를 스스로 다시 꺼내 쓸 수 있는 검색 구조와 가벼운 디지털 아카이브 시스템으로 정돈한다.',
    keywords: ['개인 데스크 연구실', '검색 엔진', '시스템 설계', '아카이브 아키텍처'],
  },
  {
    id: '03-D',
    coordinate: '03 × D',
    hobbyId: 'walking-offduty',
    domainId: 'agents-embodied',
    rowIndex: 2,
    colIndex: 3,
    stoneTone: 'ivory',
    moodId: 'thinking',
    portalId: 'off-duty',
    titleKo: '관찰과 기록으로 다듬는 일상적 에이전트 스케치',
    subtitleEn: 'Field Notes toward Embodied Assistants',
    synthesis:
      '일상의 동선과 반복되는 사유의 리듬을 관찰하며, 과장되지 않고 조용히 곁에서 작동하는 에이전트의 형태를 노트에 스케치한다.',
    keywords: ['사유와 기록', '종이 노트 스케치', '일상적 에이전트', '인터랙션 설계'],
  },
];

export const PORTALS: ArchivePortal[] = [
  {
    id: 'blog',
    measure: 'I',
    title: 'Blog',
    pathLabel: 'illejivin.github.io/blog/',
    href: '/blog/',
    summaryKo: '표현 학습, 커넥톰, 시스템 설계에 관한 긴 호흡의 탐구 노트와 기술 에세이.',
    axisNote: 'Representation · Systems · Thinking',
    previewNote:
      '아카이브의 주요 기술 기록과 연구 메모가 모이는 블로그 본문으로 이동합니다.',
    moodId: 'thinking',
  },
  {
    id: 'archive',
    measure: 'II',
    title: 'Archive',
    pathLabel: 'illejivin.github.io/#board',
    href: '#board',
    summaryKo: '도메인별 실험 기록, 바이너리·검색·에이전트 구현 아티팩트 모음.',
    axisNote: 'Domains · Research · Strategy',
    previewNote:
      '세부 도메인 설명과 개별 프로젝트 기록을 순차적으로 채워 넣을 아카이브 인덱스입니다.',
    moodId: 'research',
  },
  {
    id: 'drum-editor',
    measure: 'III',
    title: 'Drum Editor',
    pathLabel: 'illejivin.github.io/blog/?tab=edit',
    href: '/blog/?tab=edit',
    summaryKo: '리듬을 직접 입력하고 마디 단위로 편집하기 위해 만든 커스텀 드럼 악보 에디터.',
    axisNote: 'Rhythm & Audio · Interactive Tool',
    previewNote:
      '기존 illejivin.github.io의 커스텀 드럼 악보 에디터(/blog/?tab=edit)로 바로 진입하는 관문입니다.',
    moodId: 'rhythm',
  },
  {
    id: 'off-duty',
    measure: 'IV',
    title: 'Off-Duty Log',
    pathLabel: 'illejivin.github.io/#mood-walking',
    href: '#mood-walking',
    summaryKo: '청계천 야간 산책, 혼자 찾은 청음 공간과 LP 바, 종이 노트의 짧은 단상.',
    axisNote: 'Walking · Listening · Off-Duty',
    previewNote:
      '개발 바깥의 시간과 공간에서 얻은 영감을 담백하게 기록하는 일상 로그 섹션입니다.',
    moodId: 'walking',
  },
];

export const DEFAULT_NODE_ID = '01-B';
