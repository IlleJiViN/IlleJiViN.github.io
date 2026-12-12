import { Heading } from '@astryxdesign/core/Heading';
import { ArrowUpRight } from 'lucide-react';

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
  const cover = node.preview?.image;
  const title = node.preview?.title ?? node.title;
  const excerpt = node.preview?.excerpt ?? node.description;

  return (
    <article className="workspace-field-article">
      <a href={node.href} className="workspace-field-link">
        {cover && (
          // oxlint-disable-next-line next/no-img-element -- The static blog uses published attachment URLs directly.
          <img className="workspace-field-cover" src={cover.src} alt={cover.alt} width={480} height={270}
            loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true; }} />
        )}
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

export default function WorkspaceFields({ nodes }: { nodes: WorkspaceNode[] }) {
  const fields = nodes.filter((node): node is WorkspaceNode & { area: string } => node.kind === 'area' && Boolean(node.area));

  return (
    <section className="workspace-fields" aria-label="분야별 프로젝트">
      {fields.map(field => {
        const id = workspaceSectionId(field.area);
        const articles = nodes.filter(node => node.area === field.area && node.kind === 'public' && node.href);
        const privateNode = nodes.find(node => node.area === field.area && node.kind === 'private');

        return (
          <section key={id} id={id} tabIndex={-1} className="workspace-field" aria-labelledby={`${id}-title`}>
            <header className="workspace-field-heading">
              <Heading level={2} id={`${id}-title`} className="workspace-field-title" weight="normal">{field.title}</Heading>
            </header>
            <section className="workspace-field-content" aria-label={`${field.title} 프로젝트`}>
              {articles.length > 0 && (
                <ul className="workspace-field-notes">
                  {articles.map(node => <li key={node.id}><FieldArticle node={node} /></li>)}
                </ul>
              )}
              {privateNode && (
                <p className="workspace-field-private" data-standalone={articles.length === 0}>
                  <strong>{privateNode.title}</strong>
                  <small>비공개 작업</small>
                </p>
              )}
              {articles.length === 0 && !privateNode && <p className="workspace-field-empty">공개 글이 없어요.</p>}
            </section>
          </section>
        );
      })}
    </section>
  );
}
