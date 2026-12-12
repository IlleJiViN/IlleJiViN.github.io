import { Heading } from '@astryxdesign/core/Heading';
import { ArrowUp, ArrowUpRight, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import FieldArtwork from './FieldArtwork';

type WorkspaceNode = {
  id: string;
  title: string;
  kind: string;
  area?: string;
  href?: string;
  description?: string;
  preview?: { title: string; excerpt?: string; image?: { src: string; alt: string } };
};

export function workspaceSectionId(area: string) {
  return `workspace-area-${area}`;
}

function FieldArticle({ node }: { node: WorkspaceNode }) {
  const [failed, setFailed] = useState(false);
  const cover = failed ? undefined : node.preview?.image;
  const title = node.preview?.title ?? node.title;
  const excerpt = node.preview?.excerpt ?? node.description;
  return (
    <article className="workspace-field-article">
      <a href={node.href} className="workspace-field-link">
        <figure className="workspace-field-cover">
          {cover ? (
            // oxlint-disable-next-line next/no-img-element -- Match the reader's original published attachments.
            <img src={cover.src} alt={cover.alt} width={480} height={220} loading="lazy"
              decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
          ) : <FieldArtwork title={node.title} />}
        </figure>
        <header className="workspace-field-note-heading">
          <p className="workspace-field-project">{node.title}</p>
          <ArrowUpRight aria-hidden="true" size="1.25em" />
        </header>
        <Heading level={3} className="workspace-field-note-title" weight="normal">{title}</Heading>
        {excerpt && <p className="workspace-field-excerpt">{excerpt}</p>}
      </a>
    </article>
  );
}

export default function WorkspaceFields({ nodes, viewing }: { nodes: WorkspaceNode[]; viewing: string | null }) {
  const fields = nodes.filter((node): node is WorkspaceNode & { area: string } => node.kind === 'area' && Boolean(node.area));

  return (
    <section className="workspace-fields" aria-label="분야별 프로젝트">
      {fields.map((field, index) => {
        const id = workspaceSectionId(field.area);
        const articles = nodes.filter(node => node.area === field.area && node.kind === 'public' && node.href);
        const privateNode = nodes.find(node => node.area === field.area && node.kind === 'private');

        return (
          <section key={id} id={id} tabIndex={-1} className="workspace-field" data-viewing={field.area === viewing}
            data-compact={!articles.length} aria-labelledby={`${id}-title`}>
            <header className="workspace-field-heading">
              <small aria-hidden="true">{String(index + 1).padStart(2, '0')}</small>
              <Heading level={2} id={`${id}-title`} className="workspace-field-title" weight="normal">{field.title}</Heading>
            </header>
            <section className="workspace-field-content" aria-label={`${field.title} 프로젝트`}>
              {articles.length > 0 && (
                <ul className="workspace-field-notes">
                  {articles.map(node => <li key={node.id}><FieldArticle node={node} /></li>)}
                </ul>
              )}
              {privateNode && (
                <p className="workspace-field-private">
                  <LockKeyhole size="1.1em" aria-hidden="true" />
                  <strong>{privateNode.title}</strong>
                  <small>비공개</small>
                </p>
              )}
              {articles.length === 0 && !privateNode && <p className="workspace-field-empty">공개 글이 없어요.</p>}
            </section>
          </section>
        );
      })}
      <footer className="workspace-end">
        {/* oxlint-disable-next-line next/no-html-link-for-pages -- The statically exported blog loads its reader separately. */}
        <a href="/blog/">글 목록 <ArrowUpRight size="1em" aria-hidden="true" /></a>
        <a href="#workspace-top">그래프로 돌아가기 <ArrowUp size="1em" aria-hidden="true" /></a>
      </footer>
    </section>
  );
}
