import { useState } from 'react';

/** Realistic image for a project card, with a typographic panel if it is missing or broken. */
function ProjectThumb({ project, className = '' }) {
  const { showcase } = project;
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-paper-sunk ${className}`}>
      {showcase && !failed ? (
        <img
          src={showcase.src}
          alt={showcase.alt}
          width={showcase.width}
          height={showcase.height}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div aria-hidden="true" className="flex h-full flex-col justify-end p-6">
          <span className="font-display text-[clamp(2rem,1.4rem+2vw,3rem)] leading-none text-ink/80">{project.shortTitle}</span>
        </div>
      )}
    </div>
  );
}

export default ProjectThumb;
