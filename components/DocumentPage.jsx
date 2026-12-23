import React from 'react';
import { Download, ExternalLink } from 'lucide-react';

export default function DocumentPage({ title, filename }) {
  const documentUrl = `${import.meta.env.BASE_URL}documents/${filename}`;

  const previewUrl = documentUrl.replace(/\.pdf$/i, '-preview.jpg');

  return (
    <section className="document-page" aria-labelledby="document-title">
      <header className="document-header">
        <h1 id="document-title">{title}</h1>
        <div className="document-actions">
          <a className="document-download" href={documentUrl} download={filename}>
            <Download size={18} aria-hidden="true" />
            Download {title} (PDF)
          </a>
          <a className="text-link" href={documentUrl} target="_blank" rel="noopener noreferrer">
            Open PDF <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
      </header>
      <a
        className="document-preview"
        href={documentUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${title} PDF in a new tab`}
      >
        <img src={previewUrl} alt={`First page of the ${title.toLowerCase()}`} />
      </a>
    </section>
  );
}
