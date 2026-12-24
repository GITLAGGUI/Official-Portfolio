import Portrait from '../components/Portrait';
import { useState } from 'react';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { evidenceItems } from '../data/achievements';
import { resume } from '../utils/studio';
import Pagination from '../components/Pagination';
import type { ThemeId } from '../data/themes';
import './AboutPage.css';

const interests = [
  ['AI automation', 'AI & automation'],
  ['Deep learning & computer vision', 'AI & data'],
  ['Ethical hacking & threat hunting', 'Security'],
  ['Web development', 'Development'],
  ['Web scraping', 'AI & data', 'scraping'],
  ['Video editing & motion', 'Video & design'],
];

export default function AboutPage({ theme = 'studio' }: { theme?: ThemeId }) {
  const [kind, setKind] = useState<'certificate' | 'gallery'>('certificate'); const [page, setPage] = useState(1);
  const entries = evidenceItems.filter((item) => item.kind === kind); const pages = Math.ceil(entries.length / 4);
  return <div className="content-page about-page">
    <header className="about-intro">
      <div className="about-intro__portrait">
        <Portrait theme={theme} variant="about" />
        <span><i className="availability-dot" /> Philippines · GMT+8</span>
      </div>
      <div>
        <p className="eyebrow">About me</p>
        <h1>Hi, I’m Joel.</h1>
        <p>I’m a developer and ethical hacker from the Philippines. When I catch myself doing the same thing twice, I start wondering how much of it I could automate.</p>
        <p>I build AI workflows and write Python scripts to collect and clean data. I’m especially drawn to deep learning and computer vision. I like looking at the images a model gets wrong and figuring out why.</p>
        <p>I hunt for bugs in web apps and APIs through bug bounty programs. On the red team, I test account permissions. On the blue team, I follow clues in network logs to trace suspicious activity.</p>
        <div className="about-actions">
          <a className="button button--primary" href={resume} target="_blank" rel="noreferrer">My resume <FiDownload /></a>
          <Link className="text-link" to="/contact">Say hello <FiArrowUpRight /></Link>
        </div>
      </div>
    </header>
    <section id="skills" className="about-disciplines">
      <div className="section-top"><h2>What I do</h2><Link to="/tools?view=skills">Workflow skills <FiArrowUpRight /></Link></div>
      <div>{interests.map(([title, category, query], index) => {
        const params = new URLSearchParams({ category });
        if (query) params.set('q', query);
        return <Link key={title} to={`/tools?${params}`}><span>0{index + 1}</span><h3>{title}</h3><FiArrowUpRight /></Link>;
      })}</div>
    </section>
    <section id="achievements" className="achievements-section"><div className="section-top"><h2>Certificates & gallery</h2><div className="project-filters"><button aria-pressed={kind === 'certificate'} onClick={() => { setKind('certificate'); setPage(1); }}>Certificates</button><button aria-pressed={kind === 'gallery'} onClick={() => { setKind('gallery'); setPage(1); }}>Gallery</button></div></div><div className="achievement-grid">{entries.slice((page - 1) * 4, page * 4).map((item) => <a key={`${item.title}-${item.image}`} href={item.href} target="_blank" rel="noreferrer" data-kind={item.kind} aria-label={`Open ${item.title}`}><article><div className="achievement-image"><img src={item.image} alt={item.kind === 'certificate' ? `${item.title} certificate or event record` : item.title} loading="lazy" /></div>{item.kind === 'certificate' && <div><h3>{item.title}</h3><p>{item.detail}</p></div>}</article></a>)}</div><Pagination page={page} pages={pages} label="Certificate and gallery pages" onChange={setPage} /></section>
  </div>;
}
