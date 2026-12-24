import { useLayoutEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiArrowUpRight, FiSearch } from 'react-icons/fi';
import ProjectCard from '../components/ProjectCard';
import Pagination from '../components/Pagination';
import ToolsStrip from '../components/ToolsStrip';
import { getProjectBySlug, projects } from '../data/projects';
import { studioAction } from '../utils/studio';
import '../projects-showcase.css';

const featured = ['riceguardai', 'leadmaps', 'bug-bounty', 'video-editing']
  .map(getProjectBySlug).filter((project): project is NonNullable<typeof project> => project !== undefined);
const archive = projects.filter((project) => !featured.includes(project));
const pageSize = 6;
const filters = [
  { id: 'all', label: 'All work', categories: [] as string[] },
  { id: 'security', label: 'Security', categories: ['Security'] },
  { id: 'web', label: 'Websites & SaaS', categories: ['SaaS', 'Web product', 'Commerce', 'Mobile', 'Web application', 'Web design', 'Frontend study', 'Web animation'] },
  { id: 'hospitality', label: 'Resorts & hospitality', categories: ['Web product', 'Web design'] },
  { id: 'automation', label: 'Automation', categories: ['AI automation', 'Workflow automation', 'Developer tool', 'Desktop utility'] },
  { id: 'data', label: 'AI & data', categories: ['Computer vision', 'Data engineering', 'NLP and data science', 'Data application', 'Data visualization'] },
  { id: 'video', label: 'Video & motion', categories: ['Video & motion', 'Web animation'] },
];
export default function ProjectsPage() {
  const [params, setParams] = useSearchParams();
  const root = useRef<HTMLDivElement>(null);
  const filter = filters.find((item) => item.id === params.get('category')) ?? filters[0];
  const query = params.get('q') ?? '';
  const search = query.trim().toLowerCase();
  const browsing = filter.id === 'all' && !search;
  // The unfiltered first page is the selection. Searches always include those four projects.
  const visible = browsing ? archive : projects.filter((project) => {
    if (filter.categories.length && !filter.categories.includes(project.category)) return false;
    return [project.title, project.subtitle, project.category, project.role, project.summary, ...project.stack]
      .join(' ').toLowerCase().includes(search);
  });
  const firstRegularPage = browsing ? 2 : 1;
  const total = browsing ? projects.length : visible.length;
  const pages = Math.max(1, firstRegularPage - 1 + Math.ceil(visible.length / pageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get('page'))) || 1));
  const selected = browsing && page === 1;
  const start = (page - firstRegularPage) * pageSize;
  const cards = selected ? featured : visible.slice(start, start + pageSize);
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.delete('page');
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  useLayoutEffect(() => {
    root.current?.closest('.editor-scroll')?.scrollTo({ top: 0, behavior: 'instant' });
  }, [page, filter.id]);

  return <div className="content-page projects-page" ref={root}>
    <header className="compact-page-header">
      <h1>Projects<span>{projects.length}</span></h1>
      <label className="compact-search"><FiSearch /><input aria-label="Search projects" value={query} placeholder="Find a project…" onChange={(event) => update('q', event.target.value)} /></label>
    </header>
    <div className="project-filters" role="group" aria-label="Filter projects">
      {filters.map((item) => <button key={item.id} aria-pressed={filter.id === item.id} onClick={() => update('category', item.id === 'all' ? '' : item.id)}>{item.label}</button>)}
    </div>
    {selected ? <section id="selected-work" className="home-selected" aria-label="Selected work" data-reveal-skip>
      <header><h2>Selected work</h2><Link to="/projects?category=security">Security projects <FiArrowUpRight /></Link></header>
      <div className="project-grid">{cards.map((project) => <ProjectCard key={project.slug} project={project} compact priority />)}</div>
    </section> : <>
      <div className="project-results">
        <span>{total} {total === 1 ? 'project' : 'projects'}</span>
        {!browsing && <button onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
        <a href="https://github.com/GITLAGGUI?tab=repositories" target="_blank" rel="noreferrer">Source archive ↗</a>
      </div>
      <section className="project-grid" aria-label="Projects">{cards.map((project) => <ProjectCard key={project.slug} project={project} compact />)}</section>
      {!cards.length && <p className="empty-state">No projects match. Try another search.</p>}
    </>}
    <Pagination page={page} pages={pages} label="Project pages" onChange={(value) => update('page', String(value))} />
    {selected && <>
      <ToolsStrip compact featured />
      <nav className="home-collections" aria-label="Explore work by discipline">
        {filters.filter(({ id }) => ['web', 'data', 'security', 'video'].includes(id)).map(({ id, label }) =>
          <Link key={id} to={`/projects?category=${id}`}>{label} <FiArrowUpRight /></Link>)}
      </nav>
      <footer className="project-shortcuts">
        <button className="open-shell" onClick={() => studioAction('terminal')}><span>joel@studio</span> ~ $ Open terminal</button>
        <a href="https://github.com/GITLAGGUI?tab=repositories" target="_blank" rel="noreferrer">Source archive ↗</a>
      </footer>
    </>}
  </div>;
}
