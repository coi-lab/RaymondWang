import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Cpu, Github, X } from 'lucide-react';
import BoardModel from './BoardModel';

export function ProjectCard({ project, onOpen }) {
  const covers = project.coverImages ?? project.gallery.slice(0, 1);
  const title = project.listingTitle ?? project.title;

  return (
    <article className="project-card">
      <a
        className="card-link"
        href={`#project/${project.id}`}
        aria-labelledby={`title-${project.id}`}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onOpen(project);
        }}
      >
        <div className={`card-image ${project.imageStyle ?? ''} ${covers.length ? '' : 'no-image'}`}>
          {covers.length ? (
            covers.map((cover) => (
              <img key={cover.src} src={cover.src} alt={cover.alt} loading={project.imageStyle ? 'eager' : 'lazy'} />
            ))
          ) : (
            <div className="no-image-message"><Cpu size={34} aria-hidden="true" /> Photo pending</div>
          )}
        </div>
        <div className="card-copy">
          <p className="card-category">{project.category}</p>
          <h3 id={`title-${project.id}`}>{title}</h3>
          <p className="card-description">{project.listingDescription ?? project.description}</p>
        </div>
        <div className="card-footer">
          <span className="card-date">{project.date}</span>
          <span className="card-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
        </div>
      </a>
    </article>
  );
}

function Paragraphs({ content }) {
  return [content].flat().filter(Boolean).map((paragraph) => <p key={paragraph}>{paragraph}</p>);
}

export function ProjectDetail({ project, initialImageIndex, onClose }) {
  const dialogRef = useRef(null);
  const [imageIndex, setImageIndex] = useState(initialImageIndex);
  const [showModel, setShowModel] = useState(false);
  const image = project.gallery[imageIndex];
  const model = image?.model ?? project.model;
  const details = project.details;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      className="project-dialog"
      ref={dialogRef}
      aria-labelledby="project-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="detail-shell">
        <div className="detail-toolbar">
          <span>Project details</span>
          <button className="close-button" type="button" onClick={onClose} aria-label="Close project" autoFocus>
            <X size={21} />
          </button>
        </div>
        <div className={`detail-overview ${image ? '' : 'without-gallery'}`}>
          {image && (
            <div className="detail-gallery">
              {showModel ? (
                <BoardModel model={model} />
              ) : (
                <a
                  className="detail-image"
                  href={image.src}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open full-size ${image.label.toLowerCase()} in a new tab`}
                >
                  <img src={image.src} alt={image.alt} />
                </a>
              )}
              {model && (
                <button
                  className="text-link model-toggle"
                  type="button"
                  onClick={() => setShowModel((isVisible) => !isVisible)}
                >
                  <Cpu size={16} aria-hidden="true" />
                  {showModel ? 'Return to image' : 'Rotate PCB in 3D'}
                </button>
              )}
              {project.gallery.length > 1 && (
                <div className="gallery-options" role="group" aria-label="Project images">
                  {project.gallery.map((item, index) => (
                    <button
                      type="button"
                      key={item.src}
                      aria-pressed={!showModel && imageIndex === index}
                      onClick={() => {
                        setImageIndex(index);
                        setShowModel(false);
                      }}
                    >
                      <img src={item.src} alt="" />
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="detail-copy">
            <p className="card-category">{project.category} <span aria-hidden="true">/</span> {project.date}</p>
            <h2 id="project-title">{project.listingTitle ?? project.title}</h2>
            <Paragraphs content={details?.overview ?? details?.tldr?.summary ?? project.listingDescription ?? project.description} />
            <ul className="project-tags" aria-label="Technologies">
              {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
            {project.githubUrl && (
              <a className="text-link" href={project.githubUrl}><Github size={17} /> View on GitHub <ArrowUpRight size={15} /></a>
            )}
            {project.videoUrl && <a className="text-link" href={project.videoUrl}>Watch demo <ArrowUpRight size={15} /></a>}
          </div>
        </div>
        {(details?.tldr?.highlights || details?.system || details?.intro || details?.sections || details?.results || details?.conclusion) && (
          <details className="build-notes">
            <summary>Build notes</summary>
            <div className="notes-content">
              {details.tldr?.highlights && (
                <section>
                  <h3>Highlights</h3>
                  <ul>{details.tldr.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                </section>
              )}
              <Paragraphs content={details.intro ?? details.system} />
              {details.sections?.map((section) => (
                <section key={section.title}>
                  <h3>{section.title}</h3>
                  <Paragraphs content={section.body} />
                  {section.imageUrl && (
                    <figure>
                      <img src={section.imageUrl} alt={section.caption ?? section.title} loading="lazy" />
                      {section.caption && <figcaption>{section.caption}</figcaption>}
                    </figure>
                  )}
                </section>
              ))}
              {details.results && (
                <section>
                  <h3>Results</h3>
                  <ul>{details.results.map((result) => <li key={result}>{result}</li>)}</ul>
                </section>
              )}
              {details.conclusion && (
                <section>
                  <h3>Takeaways</h3>
                  <Paragraphs content={details.conclusion} />
                </section>
              )}
            </div>
          </details>
        )}
      </div>
    </dialog>
  );
}
