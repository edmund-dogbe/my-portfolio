import { memo } from 'react';
import Section from './Section';
import Link from './Link';
import ProjectThumb from './ProjectThumb';
import ProjectVisual from './ProjectVisual';
import ProjectLinks from './ProjectLinks';
import { FEATURED_PROJECTS, PROJECTS, projectHref } from '../data/projects';
import { ROUTES } from '../routing/navigation';

const [LEAD, ...OTHERS] = FEATURED_PROJECTS;

function StoryLink({ project, className }) {
  return (
    <Link to={projectHref(project.slug)} className={className}>
      Read the story <span aria-hidden="true">→</span>
      <span className="sr-only">: {project.title}</span>
    </Link>
  );
}

/** The first featured project: full width, words before the picture so phones reach the point sooner. */
function LeadProject({ project }) {
  const titleId = `featured-${project.slug}-title`;

  return (
    <article aria-labelledby={titleId}>
      <div className="grid gap-x-12 gap-y-4 lg:grid-cols-2 lg:items-end">
        <div>
          <p className="text-[0.9375rem] font-medium text-accent-strong">{project.capability}</p>
          <h3 id={titleId} className="mt-2 max-w-[16ch] text-[clamp(1.875rem,1.2rem+2.6vw,3.25rem)] text-ink">{project.title}</h3>
        </div>
        <p className="max-w-prose text-lg leading-relaxed text-ink-soft">{project.summary}</p>
      </div>

      <ProjectVisual project={project} className="mt-7 lg:mt-9" />

      <div className="mt-6 grid gap-x-12 gap-y-5 lg:grid-cols-2">
        <div className="max-w-prose">
          <p className="leading-relaxed text-ink">{project.highlight}</p>
          <p className="stack mt-3">{project.stack.slice(0, 6).join(' · ')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 self-start lg:justify-end">
          <StoryLink project={project} className="btn-primary" />
          <ProjectLinks project={project} variant="text" />
        </div>
      </div>
    </article>
  );
}

function ProjectCard({ project }) {
  const titleId = `featured-${project.slug}-title`;

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col overflow-hidden rounded-2xl border border-rule bg-paper-raised transition-colors duration-200 hover:border-rule-strong
        md:max-lg:grid md:max-lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]"
    >
      {/* Same destination as the case-study link, so it is hidden from keyboard and screen readers. */}
      <Link to={projectHref(project.slug)} tabIndex={-1} aria-hidden="true" className="block">
        <ProjectThumb project={project} className="aspect-[34/30] md:max-lg:aspect-auto md:max-lg:h-full" />
      </Link>

      <div className="flex flex-1 flex-col border-t border-rule p-6 md:max-lg:border-l md:max-lg:border-t-0">
        <h3 id={titleId} className="text-[1.375rem] leading-tight text-ink">{project.title}</h3>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">{project.summary}</p>
        {project.highlight && <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">{project.highlight}</p>}
        <p className="stack mt-4">{project.stack.slice(0, 5).join(' · ')}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-6 lg:flex-col lg:items-start">
          <StoryLink project={project} className="btn-secondary !min-h-[44px] !px-4 !text-sm" />
          <ProjectLinks project={project} variant="text" />
        </div>
      </div>
    </article>
  );
}

const FeaturedProjects = memo(function FeaturedProjects() {
  const moreCount = PROJECTS.length - FEATURED_PROJECTS.length;

  return (
    <Section
      id="work"
      open
      title="Work I’m proud to share"
      lede="Each project explains the problem, what I built, and why I built it that way."
    >
      <LeadProject project={LEAD} />

      <div className="mt-14 grid gap-6 sm:mt-20 lg:grid-cols-3">
        {OTHERS.map((project) => <ProjectCard key={project.slug} project={project} />)}
      </div>

      <div className="mt-10 flex flex-col gap-4 sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <p className="text-ink-muted">
          There are {moreCount} more to explore, from an AWS security scanner to a PostGIS mapping prototype.
        </p>
        <Link to={ROUTES.projects} className="btn-secondary shrink-0 self-start sm:self-auto">
          Browse all {PROJECTS.length} projects <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Section>
  );
});

export default FeaturedProjects;
