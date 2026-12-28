import { memo } from 'react';
import Section from './Section';
import Link from './Link';
import { PROJECTS, projectHref } from '../data/projects';

/**
 * What a client or employer can ask for, the tools behind it, and where to see it.
 * `evidence` lists project slugs; every service needs at least one real piece of evidence.
 */
const SERVICES = [
  {
    title: 'Backend systems & APIs',
    body: 'I design dependable APIs, authentication flows, integrations, data models, and background jobs that are clear to maintain and ready to grow.',
    tools: ['Python', 'FastAPI', 'Django', 'Node.js + Express', 'SQLAlchemy 2.0', 'Pydantic', 'REST API design', 'Auth and rate limiting', 'PostgreSQL', 'MongoDB', 'pytest and moto'],
    evidence: ['file-service', 'yencare', 'kora', 'renal-route'],
  },
  {
    title: 'Cloud, DevOps & deployment',
    body: 'I set up AWS infrastructure, containerise applications, automate delivery, and add the monitoring and documentation a team needs to run them confidently.',
    tools: ['Terraform', 'AWS SAM', 'ECS Fargate', 'Lambda', 'API Gateway', 'DynamoDB', 'S3 + CloudFront (OAC)', 'VPC and ALB', 'AWS WAF', 'CloudWatch', 'IAM OIDC federation', 'GitHub Actions', 'Docker', 'Linux and Bash'],
    evidence: ['event-connect', 'file-service', 'terraformed', 'serverless-api', 'smart-task'],
  },
  {
    title: 'Web applications',
    body: 'I build responsive web products with thoughtful user journeys, dependable APIs, sensible permissions, and validation that helps people recover from mistakes.',
    tools: ['JavaScript', 'React', 'Progressive web apps', 'API integration', 'LLM provider adapters', 'Playwright'],
    evidence: ['yencare', 'kora', 'renal-route'],
  },
  {
    title: 'Data, automation & GIS',
    body: 'I turn operational and spatial data into useful pipelines, checks, analysis, automations, and maps, with the limits made clear from the start.',
    tools: ['PostGIS + GeoDjango', 'QGIS + GeoPackage', 'Spatial joins and geometry validation', 'CRS transformation and area measurement'],
    evidence: ['ghana-cocoa-belt', 'asase-gis'],
  },
  {
    title: 'Business systems & IT support',
    body: 'I configure and support everyday technology, write procedures people can actually follow, and troubleshoot the systems staff and customers depend on.',
    tools: ['Active Directory', 'POS configuration', 'Troubleshooting', 'Documentation'],
    evidence: [],
  },
];

const bySlug = Object.fromEntries(PROJECTS.map((project) => [project.slug, project]));

function evidenceLinks({ evidence }) {
  if (evidence.length === 0) return [{ label: 'Professional experience', to: '/#experience' }];
  return evidence.map((slug) => ({ label: bySlug[slug].shortTitle, to: projectHref(slug) }));
}

const Services = memo(function Services() {
  return (
    <Section
      id="services"
      title="Ways I can help"
      lede="Whether you need a product built, a cloud setup made dependable, or everyday systems made easier to run, I can help from the first idea to life after launch."
    >
      {/* Skills used to be its own section; old links to it still land here. */}
      <span id="skills" className="block" />
      <ul className="divide-y divide-rule border-y border-rule">
        {SERVICES.map((service) => (
          <li key={service.title} className="grid gap-x-12 gap-y-4 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,2fr)] lg:py-10">
            <div>
              <h3 className="text-[clamp(1.375rem,1.2rem+0.6vw,1.75rem)] text-ink">{service.title}</h3>
              <p className="mt-3 max-w-prose leading-relaxed text-ink-soft">{service.body}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Tools</p>
              <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-muted">{service.tools.join(', ')}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">See it in</p>
              <p className="mt-0.5 flex flex-wrap gap-x-5 text-[0.9375rem] lg:block">
                {evidenceLinks(service).map((item) => (
                  <span key={item.to} className="lg:block">
                    <Link to={item.to} className="inline-block py-1 text-accent-strong underline decoration-accent/40 underline-offset-4 hover:decoration-accent">{item.label}</Link>
                  </span>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
});

export default Services;
