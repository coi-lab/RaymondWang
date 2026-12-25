import React, { useEffect, useState } from 'react';
import { Github, Linkedin } from 'lucide-react';
import { projects } from './components/projects';
import { ProjectCard, ProjectDetail } from './components/ProjectsPage';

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

  function openProject(project) {
    window.history.pushState({ fromCatalog: true }, '', projectHref(project));
    setHash(projectHref(project));
  }

  function closeProject() {
    if (window.history.state?.fromCatalog) {
      window.history.back();
      return;
    }
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    setHash(getHash());
  }

  const visibleProjects = projects.filter((project) => matchesCategory(project, filter));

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
          <a href="#projects" className="identity">
            Raymond Wang
          </a>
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
              <p>I’m Raymond, an electrical engineering student at Georgia Tech. I build circuit boards, robots, and data tools.</p>
            </section>
            <section className="catalog" aria-label="Project catalog">
              <aside className="filter-rail" aria-labelledby="filter-title">
                <h2 id="filter-title">Category</h2>
                <div className="filters" role="group" aria-labelledby="filter-title">
                  {filters.map((category) => (
                    <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>
                      <span>{category}</span>
                      <span className="filter-count" aria-hidden="true">
                        {projects.filter((project) => matchesCategory(project, category)).length}
                      </span>
                    </button>
                  ))}
                </div>
              </aside>
              <div className="catalog-results">
                <p className="project-count" aria-live="polite">{visibleProjects.length} projects</p>
                <div className="project-grid">
                  {visibleProjects.map((project, index) => (
                    <ProjectCard key={project.id} project={project} onOpen={openProject} traceVariant={index} />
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
          key={projectId}
          project={selected}
          initialImageIndex={selected.legacyGalleryLinks?.[projectId] ?? 0}
          onClose={closeProject}
        />
      )}
    </>
  );
}
