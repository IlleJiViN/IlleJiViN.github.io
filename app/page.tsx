import BlogHeader from './BlogHeader';
import WorkspaceHome from './workspace/WorkspaceHome';
import graph from './workspace/graph.json';

export const metadata = {
  title: '워크스페이스 — IlleJiViN',
  description: 'IlleJiViN의 프로젝트와 공개 글.',
};

export default function Home() {
  return <main className="workspace-page" id="workspace-top" tabIndex={-1}><BlogHeader showPostsLink /><WorkspaceHome graph={graph} /></main>;
}
