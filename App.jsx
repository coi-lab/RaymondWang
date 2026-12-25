import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Github, Linkedin, Shuffle } from 'lucide-react';
import { projects } from './components/projects';
import { ProjectCard, ProjectDetail } from './components/ProjectsPage';
import { deal, gather, pickUp, swapHeld } from './components/cardMotion';

import EngineeringPortfolioPage from './components/EngineeringPortfolioPage';
import ResumePage from './components/ResumePage';

const tabs = [
  { id: 'projects', label: 'Projects' },
  { id: 'resume', label: 'Resume', component: ResumePage },
  { id: 'engineering-portfolio', label: 'Engineering Portfolio', component: EngineeringPortfolioPage },
];
const filters = ['All projects', 'PCB Design', 'Robotics', 'Data & Software', 'Digital Hardware'];
const projectHref = (project) => `#project/${project.id}`;
const getHash = () => window.location.hash;
const matchesCategory = (project, category) => (
  category === filters[0] || project.category === category || project.relatedCategories?.includes(category)
);

export default function App() {
  const [filter, setFilter] = useState(filters[0]);
  const [hash, setHash] = useState(getHash);
  const [order, setOrder] = useState(() => projects.map(({ id }) => id));
  const [dealt, setDealt] = useState(0);
  const [hinted, setHinted] = useState(null);
  const gridRef = useRef(null);
  const busy = useRef(false);
  const tab = tabs.find(({ id }) => hash === `#${id}`) ?? tabs[0];
  const DocumentView = tab.component;
  const projectId = hash.startsWith('#project/') ? hash.slice('#project/'.length) : '';
  const selected = projects.find((project) => (
    project.id === projectId || Object.hasOwn(project.legacyGalleryLinks ?? {}, projectId)
  ));

  useEffect(() => {
    const syncLocation = () => setHash(getHash());
    window.addEventListener('popstate', syncLocation);
    window.addEventListener('hashchange', syncLocation);
    return () => {
      window.removeEventListener('popstate', syncLocation);
      window.removeEventListener('hashchange', syncLocation);
    };
  }, []);

  useEffect(() => {
    document.title = `${tab.label} | Raymond Wang`;
    window.scrollTo(0, 0);
  }, [tab.label]);

  useLayoutEffect(() => {
    deal(gridRef.current);
  }, [dealt, tab.id]);

  // Gather the cards, change what is on the table, then deal again.
  async function redeal(change) {
    if (busy.current) return;
    busy.current = true;
    await gather(gridRef.current);
    change();
    setDealt((count) => count + 1);
    busy.current = false;
  }

  function shuffle() {
    redeal(() => setOrder((ids) => {
      const next = [...ids];
      for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    }));
  }

  async function openProject(project, card) {
    if (busy.current) return;
    busy.current = true;
    await pickUp(card);
    busy.current = false;
    window.history.pushState({ fromCatalog: true }, '', projectHref(project));
    setHash(projectHref(project));
  }

  // Shows the next or previous card on the table without closing the details.
  function stepProject(step) {
    const index = visibleProjects.findIndex(({ id }) => id === selected.id);
    const next = visibleProjects[(index + step + visibleProjects.length) % visibleProjects.length];
    window.history.replaceState(window.history.state, '', projectHref(next));
    swapHeld(gridRef.current?.querySelector(`[data-project="${next.id}"]`));
    setHash(projectHref(next));
  }

  function closeProject() {
    if (window.history.state?.fromCatalog) {
      window.history.back();
      return;
    }
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    setHash(getHash());
  }

  const visibleProjects = order
    .map((id) => projects.find((project) => project.id === id))
    .filter((project) => matchesCategory(project, filter));

  // A word in the intro that deals out one category. Pointing at it raises the matching cards.
  const categoryWord = (category, label) => (
    <button
      type="button"
      className="word"
      aria-pressed={filter === category}
      onClick={() => category !== filter && redeal(() => setFilter(category))}
      onMouseEnter={() => setHinted(category)}
      onMouseLeave={() => setHinted(null)}
    >
      {label}
    </button>
  );

  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main-content').focus();
        }}
      >
        Skip to content
      </a>
      <header className="site-header">
        <div className="page-width header-content">
          <nav className="site-tabs" aria-label="Main navigation">
            {tabs.map(({ id, label }) => (
              <a key={id} href={`#${id}`} aria-current={tab.id === id ? 'page' : undefined}>{label}</a>
            ))}
          </nav>
          <nav aria-label="External links" className="site-links">
            <a href="https://github.com/coi-lab" aria-label="GitHub"><Github size={17} /> <span>GitHub</span></a>
            <a href="https://www.linkedin.com/in/raymondwang27" aria-label="LinkedIn"><Linkedin size={17} /> <span>LinkedIn</span></a>
          </nav>
        </div>
      </header>
      <main className="page-width" id="main-content" tabIndex={-1}>
        {DocumentView ? (
          <DocumentView />
        ) : (
          <>
            <section className="intro" id="about" aria-labelledby="intro-title">
              <h1 id="intro-title">Projects</h1>
              <p>
                I’m <strong>Raymond Wang</strong>, an electrical engineering student at Georgia Tech. I build{' '}
                {categoryWord('PCB Design', 'circuit boards')}, {categoryWord('Robotics', 'robots')},{' '}
                {categoryWord('Data & Software', 'data tools')} and {categoryWord('Digital Hardware', 'digital hardware')}.
              </p>
              <div className="intro-tools">
                {categoryWord(filters[0], `Show all ${projects.length}`)}
                <button type="button" className="word" onClick={shuffle}><Shuffle size={16} aria-hidden="true" /> Shuffle</button>
                <p className="project-count" aria-live="polite">{visibleProjects.length} {visibleProjects.length === 1 ? 'project' : 'projects'}</p>
              </div>
            </section>
            <section className="catalog" aria-label="Project catalog">
              <div className="catalog-results">
                <div className="project-grid" ref={gridRef}>
                  {visibleProjects.map((project, index) => (
                    <ProjectCard key={project.id} project={project} raised={Boolean(hinted) && hinted !== filters[0] && filter === filters[0] && matchesCategory(project, hinted)} onOpen={openProject} traceVariant={index} />
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <footer className="page-width site-footer">
        <span>Raymond Wang</span>
      </footer>
      {selected && (
        <ProjectDetail
          project={selected}
          initialImageIndex={selected.legacyGalleryLinks?.[projectId] ?? 0}
          position={visibleProjects.indexOf(selected) + 1}
          total={visibleProjects.length}
          onStep={stepProject}
          onClose={closeProject}
        />
      )}
    </>
  );
}
