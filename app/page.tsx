import BlogHeader from './BlogHeader';
import ScrollProgress from './blog/ScrollProgress';
import WorkspaceHome from './workspace/WorkspaceHome';
import graph from './workspace/graph.json';

export const metadata = {
  title: '워크스페이스 — IlleJiViN',
  description: 'IlleJiViN의 프로젝트와 블로그 글을 연결한 작업 지도.',
};

export default function Home() {
  return <main className="blog-page workspace-page"><ScrollProgress /><BlogHeader /><WorkspaceHome graph={graph} /></main>;
}
