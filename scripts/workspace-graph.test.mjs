import assert from 'node:assert/strict';
import test from 'node:test';
import { createWorkspaceGraph, refreshWorkspaceGraph } from './export-workspace-graph.mjs';
import { parsePost } from './sync-blog.mjs';

function note(name, slug, area, body = '', scopes = '[personal]') {
  return { path: `02 프로젝트/${name}.md`, text: `---\ntype: project\nslug: ${slug}\narea: ${area}\nscopes: ${scopes}\n---\n${body}\n` };
}

const posts = [
  { id: 1, project: 'Approved public project' },
  { id: 2, project: 'Another public project' },
  { id: 3, project: 'portfolio' },
  { id: 4, project: '비공개 프로젝트' },
];

test('exports approved fields and links with one anonymous placeholder per private area', () => {
  const first = note('Internal title', 'first', 'research', '[[Second|기록]] [[Secret research]] [[Hidden project]]', '\n  - school\n  - personal');
  const second = note('Second', 'second', 'dev', '[[Internal title]]');
  const files = [
    first,
    second,
    note('Secret research', 'private-one', 'research', '[[Second]]'),
    note('Private research draft', 'private-two', 'research', 'Confidential body', '[external]'),
    note('Hidden project', 'hidden', 'activity', 'Confidential hidden body'),
    note('Default hidden project', 'default', 'system', '[[Internal title]]'),
  ];
  const policy = {
    first: { visibility: 'public', title: 'Approved project', description: 'Approved summary', postId: 1, secret: 'Never export policy extras' },
    second: { visibility: 'public', title: 'Second project', description: 'Second summary', postId: 2 },
    'private-one': { visibility: 'private' },
    'private-two': { visibility: 'private' },
    hidden: { visibility: 'hidden' },
  };

  const graph = createWorkspaceGraph(files, policy, posts);
  assert.deepEqual(graph.nodes.filter(node => node.kind === 'private'), [{ id: 'private:research', title: '????', kind: 'private', area: 'research' }]);
  assert.deepEqual(graph.nodes.find(node => node.id === 'public:1'), {
    id: 'public:1', title: 'Approved project', kind: 'public', area: 'research',
    scopes: ['school', 'personal'], description: 'Approved summary', href: '/blog/?post=1',
  });
  assert.deepEqual(graph.edges.filter(edge => edge.source.startsWith('public:')), [{ source: 'public:1', target: 'public:2' }]);
  assert.deepEqual(graph.edges.filter(edge => edge.target.startsWith('private:')), [{ source: 'area:research', target: 'private:research' }]);
  const served = JSON.stringify(graph);
  for (const secret of ['Secret research', 'Private research draft', 'Hidden project', 'hidden body', 'private-one', 'private-two', 'Internal title', 'policy extras']) {
    assert.equal(served.includes(secret), false);
  }

  const sameVisibility = { ...policy };
  delete sameVisibility['private-two'];
  assert.deepEqual(createWorkspaceGraph(files, sameVisibility, posts), graph);
});

test('public nodes require a post that the existing reader can display', () => {
  const files = [note('A', 'a', 'research')];
  for (const postId of [3, 4, 999]) {
    assert.throws(() => createWorkspaceGraph(files, { a: { visibility: 'public', title: 'A', description: 'A description', postId } }, posts), /Invalid public project or article/);
  }
  assert.throws(() => createWorkspaceGraph(files, { a: { visibility: 'pubilc' } }, posts), /Unknown workspace visibility/);
});

test('public preview uses the linked article title, summary, and first renderable safe image', () => {
  const files = [
    note('Vault-only project title', 'selected', 'research', '![Vault-only image](/internal.png)'),
    note('Private project', 'private', 'research', '![Vault-only image](/internal.png)'),
  ];
  const policy = {
    selected: { visibility: 'public', title: 'Project name', description: 'Project summary', postId: 21 },
    private: { visibility: 'private', postId: 22 },
  };
  const body = [
    'Article body excluded from preview.',
    '',
    '~~~md',
    '![Code image](/code-example.png)',
    '~~~',
    '',
    '<img src="/raw-html.png">',
    '',
    '![Rejected image](javascript:hello)',
    '![Unsecured image](http://example.com/image.png)',
    '[![First photo][cover]](https://example.com/details)',
    '![Later photo](/later.jpg)',
    '',
    '[cover]: <images/blue (2).jpg> "Photo title"',
  ].join('\n');
  const articles = [
    { id: 21, project: 'Approved', title: 'Linked article title', excerpt: 'Linked article summary', body },
    { id: 22, project: 'Approved', title: 'Unlinked article title', body: '![Unlinked photo](/unlinked.jpg)' },
    // An excluded entry with the same ID must never supply preview fields.
    { id: 21, project: 'portfolio', title: 'Hidden article title' },
  ];
  const graph = createWorkspaceGraph(files, policy, articles);

  assert.deepEqual(graph.nodes.find(node => node.kind === 'public').preview, {
    title: 'Linked article title',
    excerpt: 'Linked article summary',
    image: { src: '/blog/images/blue%20(2).jpg', alt: 'First photo' },
  });
  assert.equal(graph.nodes.find(node => node.kind === 'private').preview, undefined);
  assert.doesNotMatch(JSON.stringify(graph), /Vault-only|Article body excluded|unlinked\.jpg|later\.jpg|Hidden article title/);
});

test('public preview for an article without images remains text only', () => {
  const files = [note('A', 'a', 'research')];
  const policy = { a: { visibility: 'public', title: 'A', description: 'Project summary', postId: 1 } };
  const graph = createWorkspaceGraph(files, policy, [{
    id: 1, project: 'Approved', title: 'No photos', body: 'A text-only article.',
  }]);
  assert.deepEqual(graph.nodes.find(node => node.kind === 'public').preview, { title: 'No photos' });
});

test('issue sync refreshes approved previews, removes closed articles, and keeps graph visibility settings', () => {
  const files = [
    note('First', 'first', 'research', '[[Second]]'),
    note('Second', 'second', 'dev'),
    note('Private', 'private', 'dev'),
  ];
  const policy = {
    first: { visibility: 'public', title: 'Project one', description: 'Approved summary', postId: 1 },
    second: { visibility: 'public', title: 'Project two', description: 'Approved summary', postId: 2 },
    private: { visibility: 'private', postId: 3 },
  };
  const issue = {
    user: { login: 'IlleJiViN' }, state: 'open', labels: ['blog'], created_at: '2026-12-11T00:00:00Z',
    title: 'Previously public title', body: '### 프로젝트\n\nApproved\n\n### 본문\n\n![Old photo](/old.jpg)',
  };
  const base = createWorkspaceGraph(files, policy, [1, 2, 3].map(number => parsePost({ ...issue, number })));
  const published = [
    parsePost({ ...issue, number: 1, title: 'Updated title', body: '### 프로젝트\n\nApproved\n\n### 본문\n\nNo photos.' }),
    parsePost({ ...issue, number: 2, state: 'closed' }),
    parsePost({ ...issue, number: 3, title: 'Unlinked article' }),
  ].filter(Boolean);
  const refreshed = refreshWorkspaceGraph(base, published);

  assert.deepEqual(refreshed.nodes.find(node => node.id === 'public:1').preview, { title: 'Updated title' });
  assert.deepEqual(refreshed.nodes.filter(node => node.kind === 'public').map(node => node.id), ['public:1']);
  assert.deepEqual(refreshed.nodes.filter(node => node.kind === 'private'), [{ id: 'private:dev', title: '????', kind: 'private', area: 'dev' }]);
  assert.doesNotMatch(JSON.stringify(refreshed), /public:2|Previously public title|Old photo|Unlinked article/);
  assert.ok(base.nodes.some(node => node.id === 'public:2'), 'refresh does not change the committed snapshot in place');
});
