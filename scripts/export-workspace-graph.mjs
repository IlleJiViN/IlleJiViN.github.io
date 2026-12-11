import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, posix, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { FAILSAFE_SCHEMA, load } from 'js-yaml';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import { isHiddenProject } from '../app/blog/series.mjs';

const scopeNames = { school: '학교', personal: '개인 프로젝트', external: '외부 프로젝트' };
const areaNames = { research: '연구', dev: '개발', activity: '활동', system: '시스템' };
const visibilities = new Set(['public', 'private', 'hidden']);
const frontmatterPattern = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m;
const wikiLinkPattern = /(?<!\\)\[\[([^\]\n\r]+)\]\]/g;
const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const articleBase = new URL('https://workspace.invalid/blog/');

function normalize(value) {
  return value.trim().normalize('NFC').toLowerCase();
}

export function readProject({ path, text }) {
  const frontmatter = frontmatterPattern.exec(text);
  if (frontmatter?.index !== 0) return null;
  let properties;
  try {
    properties = load(frontmatter[1], { schema: FAILSAFE_SCHEMA });
  } catch {
    return null;
  }
  if (properties?.type !== 'project' || typeof properties.slug !== 'string') return null;
  const id = path.replace(/\.md$/i, '');
  const title = typeof properties.title === 'string' ? properties.title : posix.basename(id);
  const aliases = Array.isArray(properties.aliases) ? properties.aliases.filter(alias => typeof alias === 'string') : [];
  const scopes = Array.isArray(properties.scopes) ? properties.scopes.filter(scope => typeof scope === 'string' && Object.hasOwn(scopeNames, scope)) : [];
  const body = text.slice(frontmatter[0].length);
  return { id, title, aliases, slug: properties.slug, area: properties.area, scopes: [...new Set(scopes)], body };
}

function canPublishPost(post) {
  return Number.isSafeInteger(post?.id) && post.id > 0 &&
    typeof post.project === 'string' && post.project.trim() && !isHiddenProject(post.project) &&
    !/^비공개(?:\s|$)/.test(post.project.trim());
}

export function publishedPosts(posts) {
  return new Set(posts.filter(canPublishPost).map(post => post.id));
}

function previewImageUrl(src) {
  // oxlint-disable-next-line eslint/no-control-regex -- URL parsers silently discard some ASCII controls.
  if (typeof src !== 'string' || !src || /[\\\u0000-\u001f\u007f]/.test(src) || src.startsWith('#')) return null;
  // A relative image has the same path as it does in the article reader.
  const image = URL.parse(src, articleBase);
  if (!image || image.protocol !== 'https:' || image.username || image.password) return null;
  if (image.origin !== articleBase.origin) return image.href;
  if (image.pathname.startsWith('//')) return null;
  return image.pathname + image.search + image.hash;
}

function articlePreview(post) {
  const title = typeof post.title === 'string' ? post.title.trim() : '';
  if (!title) return undefined;
  const excerpt = typeof post.excerpt === 'string' ? post.excerpt.trim() : '';
  const preview = excerpt ? { title, excerpt } : { title };
  if (typeof post.body !== 'string') return preview;

  // GitHub attachments are already converted to Markdown during blog sync.
  // Follow the reader's parser so fenced code, raw HTML and broken references do not supply photos.
  renderToStaticMarkup(createElement(Markdown, {
    skipHtml: true,
    components: {
      img: ({ src, alt }) => {
        const safeSrc = previewImageUrl(src);
        if (!preview.image && safeSrc) preview.image = { src: safeSrc, alt: alt || '프로젝트 사진' };
        return null;
      },
    },
  }, post.body));
  return preview;
}

// Refresh only nodes already approved in the exported snapshot. The Pages
// build has no access to project notes or local visibility settings.
export function refreshWorkspaceGraph(graph, posts) {
  const postsByNodeId = new Map(posts.filter(canPublishPost).map(post => [`public:${post.id}`, post]));
  const nodes = [];
  for (const node of graph.nodes) {
    if (node.kind !== 'public') {
      nodes.push(node);
      continue;
    }
    const post = postsByNodeId.get(node.id);
    if (!post) continue;
    const current = { ...node };
    delete current.preview;
    const preview = articlePreview(post);
    if (preview) current.preview = preview;
    nodes.push(current);
  }
  const ids = new Set(nodes.map(node => node.id));
  const edges = graph.edges.filter(({ source, target }) => ids.has(source) && ids.has(target));
  return { nodes, edges };
}

function makeReferenceIndex(projects) {
  const references = new Map();
  for (const project of projects) {
    for (const spelling of [project.id, posix.basename(project.id), project.title, ...project.aliases]) {
      const name = normalize(spelling);
      if (!references.has(name)) references.set(name, project);
      else if (references.get(name) !== project) references.set(name, null);
    }
  }
  return references;
}

function linkTargets(project, references) {
  const body = project.body.replace(/<!--[\s\S]*?-->|%%[\s\S]*?%%/g, '')
    .replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*(?:\r?\n|$)/gm, '')
    .replace(/(`+).*?\1/g, '');
  const linked = new Set();
  for (const match of body.matchAll(wikiLinkPattern)) {
    const name = normalize(match[1].split(/[|#]/, 1)[0].replace(/\.md$/i, '')).replace(/^\/+/, '');
    if (!name) continue;
    const target = references.get(name) ?? (name.includes('/') ?
      references.get(normalize(posix.join(posix.dirname(project.id), name))) : undefined);
    if (target && target !== project) linked.add(target);
  }
  return linked;
}

export function createWorkspaceGraph(files, policy, posts) {
  if (!policy || typeof policy !== 'object' || Array.isArray(policy)) throw new Error('Expected an object keyed by project slug');

  const postsById = new Map(posts.filter(canPublishPost).map(post => [post.id, post]));
  const projects = files.map(readProject).filter(Boolean);
  const candidates = new Map();
  for (const project of projects) {
    if (candidates.has(project.slug)) throw new Error('Duplicate project slug in the vault');
    candidates.set(project.slug, project);
  }

  const publicNodes = new Map();
  const postIds = new Set();
  const privateAreas = new Set();
  for (const [slug, selection] of Object.entries(policy)) {
    if (!visibilities.has(selection?.visibility)) throw new Error('Unknown workspace visibility');
    if (selection.visibility === 'hidden') continue;
    const project = candidates.get(slug);
    if (!project || typeof project.area !== 'string' || !Object.hasOwn(areaNames, project.area)) throw new Error(`Unclassified workspace project: ${slug}`);

    if (selection.visibility === 'private') {
      privateAreas.add(project.area);
      continue;
    }

    const { title, description, postId } = selection;
    if (typeof title !== 'string' || !title.trim() || typeof description !== 'string' || !description.trim() ||
        !postsById.has(postId) || postIds.has(postId)) throw new Error(`Invalid public project or article: ${slug}`);
    postIds.add(postId);
    const preview = articlePreview(postsById.get(postId));
    publicNodes.set(project, {
      id: `public:${postId}`, title: title.trim(), kind: 'public', area: project.area,
      scopes: project.scopes, description: description.trim(), href: `/blog/?post=${postId}`,
      ...(preview ? { preview } : {}),
    });
  }

  const nodes = [
    ...Object.entries(scopeNames).map(([scope, title]) => ({ id: `scope:${scope}`, title, kind: 'scope' })),
    ...Object.entries(areaNames).map(([area, title]) => ({ id: `area:${area}`, title, kind: 'area', area })),
    ...[...publicNodes.values()].sort((a, b) => a.title.localeCompare(b.title)),
  ];
  const edges = [];
  for (const area of Object.keys(areaNames)) {
    if (!privateAreas.has(area)) continue;
    const id = `private:${area}`;
    nodes.push({ id, title: '????', kind: 'private', area });
    edges.push({ source: `area:${area}`, target: id });
  }

  const references = makeReferenceIndex(publicNodes.keys());
  const projectEdges = new Set();
  for (const [project, node] of publicNodes) {
    edges.push({ source: `area:${node.area}`, target: node.id });
    for (const scope of node.scopes) edges.push({ source: `scope:${scope}`, target: node.id });
    for (const target of linkTargets(project, references)) {
      const linkedNode = publicNodes.get(target);
      if (linkedNode) projectEdges.add([node.id, linkedNode.id].sort((a, b) => a.localeCompare(b)).join('|'));
    }
  }
  for (const edge of [...projectEdges].sort((a, b) => a.localeCompare(b))) {
    const [source, target] = edge.split('|');
    edges.push({ source, target });
  }
  return { nodes, edges };
}

export async function readVaultFiles(root, directory = root) {
  const files = [];
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === '90 템플릿') continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await readVaultFiles(root, path));
    if (entry.isFile() && /\.md$/i.test(entry.name)) {
      files.push({ path: relative(root, path).split(sep).join('/'), text: await readFile(path, 'utf8') });
    }
  }
  return files;
}

export async function exportWorkspaceGraph(vaultDir, policyPath, outputPath = join(projectRoot, 'app/workspace/graph.json')) {
  const [files, policy, posts] = await Promise.all([
    readVaultFiles(resolve(vaultDir)),
    readFile(policyPath, 'utf8').then(JSON.parse),
    readFile(join(projectRoot, 'app/blog/posts.json'), 'utf8').then(JSON.parse),
  ]);
  const graph = createWorkspaceGraph(files, policy, posts);
  await writeJsonAtomically(outputPath, graph);
  return graph;
}

export async function stageJsonFile(outputPath, value, mode = 0o644) {
  const path = resolve(outputPath);
  const temporaryPath = join(dirname(path), `.${basename(path)}.${randomUUID()}.tmp`);
  await mkdir(dirname(path), { recursive: true });
  try {
    await writeFile(temporaryPath, JSON.stringify(value, null, 2) + '\n', { flag: 'wx', mode });
  } catch (error) {
    await rm(temporaryPath, { force: true });
    throw error;
  }
  return {
    commit: () => rename(temporaryPath, path),
    discard: () => rm(temporaryPath, { force: true }),
  };
}

export async function writeJsonAtomically(path, value, mode) {
  const staged = await stageJsonFile(path, value, mode);
  try {
    await staged.commit();
  } finally {
    await staged.discard();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [vaultDir, policyPath, outputPath] = process.argv.slice(2);
  if (!vaultDir || !policyPath) {
    console.error('Usage: node scripts/export-workspace-graph.mjs <vault-dir> <policy.json> [output.json]');
    process.exitCode = 1;
  } else {
    const { nodes, edges } = await exportWorkspaceGraph(vaultDir, policyPath, outputPath);
    console.log(`Exported ${nodes.length} workspace nodes and ${edges.length} links`);
  }
}
