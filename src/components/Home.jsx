import { memo } from 'react';
import { PERSONAL_INFO, RESUME } from '../config/constants';
import { trackResumeDownload, trackSocialClick } from '../utils/analytics';
import GlobeExperience from './GlobeExperience';

const Home = memo(function Home() {
  return (
    <section id="home" aria-label="Introduction" className="hero-plane relative overflow-hidden">
      <div className="shell relative pt-[5.5rem] pb-8 sm:pt-32 sm:pb-10 lg:pt-36">
        <div className="hero-grid">
          <div className="hero-copy min-w-0">
            <p className="text-rise text-[0.8125rem] font-medium text-ink-muted sm:text-base">{PERSONAL_INFO.name} · Software engineer in {PERSONAL_INFO.location}</p>
            <h1 className="hero-title text-rise">I build software people{'\u00a0'}can rely on<span className="text-accent">.</span></h1>
            <p className="text-rise mt-5 max-w-[57ch] sm:mt-6 text-base sm:text-lg leading-relaxed text-ink-soft">{PERSONAL_INFO.intro}</p>
            {/* Repeats the introduction, so phones skip it and reach the work sooner. */}
            <p className="mt-5 hidden text-sm text-ink-muted sm:block">
              <span className="whitespace-nowrap">Backend &amp; cloud</span> <span className="mx-2 text-accent" aria-hidden="true">/</span> <span className="whitespace-nowrap">Web applications</span> <span className="mx-2 text-accent" aria-hidden="true">/</span> <span className="whitespace-nowrap">Data &amp; GIS</span>
            </p>
            <div className="hero-actions text-rise mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-3">
              <a
                href={RESUME.path}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackResumeDownload()}
                className="btn-primary"
                aria-label="See my résumé, PDF (opens in a new tab)"
              >
                See my résumé <span aria-hidden="true">↗</span>
              </a>
              <a
                href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent('Project enquiry')}`}
                onClick={() => trackSocialClick('hero_project_enquiry')}
                className="btn-secondary"
              >
                Let&apos;s build something <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 text-sm sm:mt-6 sm:gap-y-2">
              <a href="#work" className="link inline-flex min-h-[44px] items-center">See what I&apos;ve built <span className="ml-2" aria-hidden="true">↓</span></a>
              <span className="text-ink-muted">Available for roles, contract work, and thoughtful collaborations</span>
            </div>
          </div>
          <GlobeExperience />
        </div>
      </div>
    </section>
  );
});
export default Home;
