import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import type { ThemeId } from '../data/themes';
import WorkstationView from '../components/WorkstationView';

function Name() {
  const [take, replay] = useState(0);
  return <h1 aria-label="Joel Laggui Jr.">
    <button className="build-name" type="button" aria-label="Replay name animation" onClick={() => replay(t => t + 1)}>
      {['Joel', 'Laggui', 'Jr.'].map(word =>
        <span aria-hidden="true" className="build-word" key={word + take}>
          {[...word].map((letter, i) => <span key={i} style={{ animationDelay: `calc(var(--delay) + ${i * 95}ms)` }}>{letter}</span>)}
          <i><svg viewBox="0 0 24 28" fill="currentColor"><path d="M2 2L22 16 13 18 8 26Z" stroke="var(--editor)" strokeWidth="1.6" strokeLinejoin="round"/></svg></i>
        </span>)}
    </button>
  </h1>;
}

export default function HomePage({ theme = 'studio' }: { theme?: ThemeId }) {
  return <div className="home-page content-page">
    <section className="home-hero">
      <div className="home-hero__copy">
        <p className="shell-prompt"><span>joel@studio</span> ~ $ whoami</p>
        <Name />
      </div>
      <WorkstationView theme={theme} />
      <div className="hero-actions">
        <Link className="button button--primary" to="/projects">View projects <FiArrowRight /></Link>
        <Link className="text-link" to="/contact">Contact me <FiArrowUpRight /></Link>
      </div>
    </section>
  </div>;
}
