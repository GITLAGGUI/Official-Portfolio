import { studioAction } from '../utils/studio';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { getProjectBySlug } from '../data/projects';
import ProjectCard from '../components/ProjectCard';
import ToolsStrip from '../components/ToolsStrip';
import type { ThemeId } from '../data/themes';
import WorkstationView from '../components/WorkstationView';

export default function HomePage({ theme = 'studio' }: { theme?: ThemeId }) {
  const featured = ['riceguardai', 'leadmaps', 'bug-bounty', 'video-editing']
    .map(getProjectBySlug).filter((item): item is NonNullable<typeof item> => !!item);
  return <div className="home-page content-page">
    <div className="home-intro">
    <section className="home-hero">
      <div className="home-hero__copy">
        <p className="shell-prompt"><span>joel@studio</span> ~ $ whoami</p>
        <h1>Joel Laggui Jr<span>.</span></h1>
        <p className="hero-role">Full-stack developer &amp; security researcher</p>
        <p className="hero-bio">I build web apps, train vision models to spot rice disease, and test how APIs handle access between accounts.</p>
      </div>
      <WorkstationView theme={theme} />
      <div className="hero-actions">
        <Link className="button button--primary" to="/projects">View projects <FiArrowRight /></Link>
        <Link className="text-link" to="/contact">Contact me <FiArrowUpRight /></Link>
      </div>
    </section>
    </div>
    <div className="work-surface">
    <section id="selected-work" className="home-selected" aria-label="Selected work" data-reveal-skip>
      <header><h2>Selected work</h2><Link to="/projects?category=security">Security projects <FiArrowUpRight /></Link></header>
      <div className="home-projects">{featured.map((project) => <ProjectCard key={project.slug} project={project} compact priority />)}</div>
    </section>
    <ToolsStrip compact featured />
    <nav className="home-collections" aria-label="Explore work by discipline">
      <Link to="/projects?category=web">Websites &amp; SaaS <FiArrowUpRight /></Link>
      <Link to="/projects?category=data">AI &amp; data <FiArrowUpRight /></Link>
      <Link to="/projects?category=security">Security <FiArrowUpRight /></Link>
      <Link to="/projects?category=video">Video &amp; motion <FiArrowUpRight /></Link>
    </nav>
    <button className="open-shell" onClick={() => studioAction('terminal')}><span>joel@studio</span> ~ $ Open terminal</button>
    </div>
  </div>;
}
