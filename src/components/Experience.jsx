import { memo, useState } from 'react';
import Section from './Section';
import m365connectLogo from '../assets/images/companies/m365connect.png';
import oneHealthLogo from '../assets/images/companies/onehealthtech.png';
import amalitechLogo from '../assets/images/companies/Amalitech.png';
import afarinickLogo from '../assets/images/companies/afarinick_company_limited_logo.jpg';
import graLogo from '../assets/images/companies/GRA.webp';
import knustLogo from '../assets/images/companies/knust.webp';
import hubbleMindLogo from '../assets/images/companies/hubblemind.webp';
import leratoLogo from '../assets/images/companies/lerato.webp';
import zidioLogo from '../assets/images/companies/zidio.avif';

const EXPERIENCES = [
  {
    id: 'afarinick',
    title: 'Software Engineer',
    company: 'Afarinick Company Limited',
    type: 'Full-time',
    duration: 'Sep 2026 – Present',
    location: 'Accra, Ghana · On-site',
    size: 'lead',
    description: 'I build and maintain application architecture, backend services, and business modules, with a steady focus on code quality and dependable systems.',
    skills: ['Software Engineering', 'Backend Development', 'System Architecture'],
    logo: afarinickLogo,
    logoText: 'AF',
  },
  {
    id: 'amalitech',
    size: 'medium',
    title: 'Software Engineering Team Lead',
    company: 'AmaliTech',
    type: 'Internship',
    duration: 'Aug 2026 – Sep 2026',
    location: 'Accra, Ghana · Remote',
    description: 'I led an intern engineering team through the build, turning architecture into clear tasks, reviewing pull requests, and helping the team deliver working services.',
    skills: ['Team Leadership', 'Backend Engineering', 'CI/CD', 'Code Review'],
    logo: amalitechLogo,
    logoText: 'AT',
  },
  {
    id: 'one-health',
    size: 'medium',
    title: 'Cloud & DevOps Engineer',
    company: 'One Health Global Technologies',
    type: 'Part-time',
    duration: 'Jul 2026 – Sep 2026',
    location: 'Accra, Ghana · Remote',
    description: 'I designed repeatable AWS infrastructure with Terraform, automated Docker delivery through GitHub Actions, and set up logging and alerts for the application.',
    skills: ['AWS', 'Terraform', 'Docker', 'GitHub Actions', 'ECS Fargate'],
    logo: oneHealthLogo,
    logoText: 'OH',
  },
  {
    id: 'knust',
    title: 'IT Technician',
    company: 'KNUST',
    duration: 'Oct 2024 – Sep 2025',
    location: 'Kumasi, Ghana',
    description: 'I helped staff solve day-to-day technical issues, supported Active Directory administration, and documented fixes so the next problem was easier to handle.',
    skills: ['IT Support', 'Active Directory', 'Troubleshooting', 'Documentation'],
    logo: knustLogo,
    logoText: 'KNUST',
  },
  {
    id: 'm365connect',
    title: 'Python Developer (Backend)',
    company: 'M365Connect',
    type: 'Internship',
    duration: 'Dec 2024 – Mar 2025',
    location: 'Germany · Remote',
    description: 'I built Django REST Framework endpoints for data exchange, automated structured data collection in Python, and improved ORM queries.',
    skills: ['Python', 'Django REST Framework', 'REST APIs', 'ORM', 'Automation'],
    logo: m365connectLogo,
    logoText: 'M365',
  },
  {
    id: 'hubble-mind',
    title: 'Data Science Intern',
    company: 'HubbleMind',
    type: 'Internship',
    duration: 'Nov 2024 – Dec 2024',
    description: 'I prepared health data and trained machine learning classifiers as part of a hands-on data science internship project.',
    skills: ['Data Preparation', 'Machine Learning', 'Python'],
    logo: hubbleMindLogo,
    logoClassName: 'object-cover',
    logoText: 'HM',
  },
  {
    id: 'lerato',
    title: 'POS Technician & IT Support',
    company: 'Lerato Consult',
    duration: 'Nov 2022 – Dec 2024',
    location: 'Greater Accra, Ghana',
    description: 'I installed and configured POS systems for shops and hospitality teams, then documented the support steps that kept them running.',
    skills: ['POS Configuration', 'IT Support', 'Troubleshooting', 'Business Technology'],
    logo: leratoLogo,
    logoClassName: 'object-cover object-top',
    logoText: 'LC',
  },
  {
    // Source: public/resume.pdf ("Python-based speech emotion recognition prototype").
    id: 'zidio',
    title: 'Data Science & Analytics Intern',
    company: 'Zidio Development',
    type: 'Internship',
    duration: 'Aug 2024 – Oct 2024',
    description: 'I built a Python-based speech emotion recognition prototype.',
    skills: ['Python', 'Data Science', 'Speech Emotion Recognition'],
    logo: zidioLogo,
    logoClassName: 'object-cover',
    logoText: 'ZD',
  },
  {
    id: 'gra',
    title: 'Data Entry, Returns Processing & IT Support Intern',
    company: 'Ghana Revenue Authority (GRA)',
    type: 'Internship',
    duration: 'Sep 2023 – Nov 2023',
    location: 'Accra, Ghana',
    description: 'I supported tax returns processing through careful record entry and administrative data work, while also helping with everyday office IT issues.',
    skills: ['Data Accuracy', 'Information Management', 'Returns Processing', 'Operational Workflows', 'IT Support'],
    logo: graLogo,
    logoText: 'GRA',
  },
];

const bySize = (size) => EXPERIENCES.filter((role) => role.size === size);
const LEAD = bySize('lead');
const MEDIUM = bySize('medium');
const EARLIER = bySize(undefined);

/** Logos are drawn for white, so they sit on a white tile in both themes. */
function Logo({ role, className }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-rule bg-white ${className}`}>
      {failed ? (
        <span aria-hidden="true" className="text-xs font-semibold text-neutral-600">{role.logoText}</span>
      ) : (
        <img src={role.logo} alt={`${role.company} logo`} width="96" height="64" loading="lazy" decoding="async"
          className={`h-full w-full ${role.logoClassName || 'object-contain p-1'}`} onError={() => setFailed(true)} />
      )}
    </span>
  );
}

function When({ role, className = '' }) {
  return (
    <p className={`text-sm text-ink-muted ${className}`}>
      <span className="font-semibold tabular-nums text-ink">{role.duration}</span>
      {role.location && <span className="block">{role.location}</span>}
    </p>
  );
}

/** Leaves out the type when the title already says it, as in “Data Science Intern”. */
const jobTitle = (role) => (!role.type || /\bIntern$/.test(role.title) ? role.title : `${role.title}, ${role.type}`);

/** Current job: the role recruiters ask about first, so it gets the most room. */
function LeadRole({ role }) {
  return (
    <li className="grid gap-x-12 gap-y-6 rounded-2xl border border-rule bg-paper-raised p-6 sm:p-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <Logo role={role} className="h-20 w-28" />
        <h3 className="mt-6 text-[clamp(1.625rem,1.2rem+1.6vw,2.375rem)] text-ink">{role.company}</h3>
        <p className="mt-2 text-lg font-medium text-ink-soft">{jobTitle(role)}</p>
      </div>
      <div className="lg:self-end">
        <p className="flex items-center gap-2 text-sm font-medium text-signal">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-signal" />Current role
        </p>
        <When role={role} className="mt-2" />
        <p className="mt-4 max-w-prose text-lg leading-relaxed text-ink-soft">{role.description}</p>
        <p className="stack mt-4">{role.skills.join(' · ')}</p>
      </div>
    </li>
  );
}

function MediumRole({ role }) {
  return (
    <li className="flex flex-col rounded-2xl border border-rule p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <Logo role={role} className="h-14 w-20" />
        <When role={role} className="text-right" />
      </div>
      <h3 className="mt-5 text-[1.375rem] text-ink">{role.company}</h3>
      <p className="mt-1 font-medium text-ink-soft">{jobTitle(role)}</p>
      <p className="mt-3 leading-relaxed text-ink-soft">{role.description}</p>
      <p className="stack mt-4">{role.skills.join(' · ')}</p>
    </li>
  );
}

function EarlierRole({ role }) {
  return (
    <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 py-5 lg:grid-cols-[3.5rem_minmax(0,4fr)_minmax(0,6fr)_10.5rem] lg:gap-x-6">
      <Logo role={role} className="h-10 w-14" />
      <div>
        <h3 className="text-base tracking-normal text-ink">{role.company}</h3>
        <p className="mt-0.5 text-sm text-ink-muted">{jobTitle(role)}</p>
      </div>
      <When role={role} className="col-start-2 lg:order-last lg:col-start-auto lg:text-right" />
      <p className="col-start-2 text-[0.9375rem] leading-relaxed text-ink-soft lg:col-start-auto">{role.description}</p>
    </li>
  );
}

const Experience = memo(function Experience() {
  return (
    <Section
      id="experience"
      title="Where I’ve worked"
      lede="My path has taken me from hands-on IT support to backend engineering, cloud delivery, team leadership, and data work."
    >
      <ul className="space-y-6">{LEAD.map((role) => <LeadRole key={role.id} role={role} />)}</ul>
      <ul className="mt-6 grid gap-6 md:grid-cols-2">{MEDIUM.map((role) => <MediumRole key={role.id} role={role} />)}</ul>
      <ul className="mt-10 divide-y divide-rule border-y border-rule">{EARLIER.map((role) => <EarlierRole key={role.id} role={role} />)}</ul>
    </Section>
  );
});

export default Experience;
