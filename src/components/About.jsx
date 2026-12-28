import { memo } from 'react';
import Section from './Section';
import ScribblePortrait from './ScribblePortrait';
import profilePic from '../assets/images/profile/profile-pic.webp';
import { PERSONAL_INFO } from '../config/constants';

const PRINCIPLES = [
  {
    title: 'Make infrastructure repeatable',
    body: 'I keep production resources in Terraform or AWS SAM so the setup can be reviewed, reproduced, and rolled back without relying on a trail of manual clicks.',
  },
  {
    title: 'Keep credentials short lived',
    body: 'When a pipeline deploys to AWS, I prefer OIDC federation. Each run gets temporary credentials, so there is no long-lived access key sitting in repository secrets.',
  },
  {
    title: 'Protect every tenant by default',
    body: 'I scope every query to its tenant and use constant-time comparisons for sensitive values where that protection matters.',
  },
  {
    title: 'Let tests stop bad changes',
    body: 'Tests and linting run in CI on every push. When the code depends on a database, the pipeline checks it against a real database service too.',
  },
];

const EDUCATION = [
  { what: 'BSc Applied Mathematics', where: 'KNUST, Kumasi', when: '2021 – 2024' },
  { what: 'Cloud Computing & AI Program (AWS)', where: 'Azubi Africa', when: '2026' },
];

const About = memo(function About() {
  return (
    <Section id="about" title="Curious about the whole system">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <ScribblePortrait src={profilePic} alt={`Portrait of ${PERSONAL_INFO.name}`} className="w-full max-w-[16rem] lg:max-w-none" />
        <div className="max-w-prose space-y-5 text-[1.0625rem] leading-[1.7] text-ink-soft lg:row-span-2">
          <p className="font-semibold text-ink text-[clamp(1.125rem,1rem+0.6vw,1.375rem)] leading-snug">
            {PERSONAL_INFO.bio}
          </p>
          <p>
            Applied Mathematics taught me to enjoy difficult problems and ask better questions. That habit stayed
            with me: I like systems with clear data flows, predictable behaviour, and reliability I can measure.
          </p>
          <p>
            I started in hands-on IT support, where I learned what breaks for real people and how valuable clear
            documentation can be. That led me into backend engineering and then the cloud. Through all of it, I’ve
            treated infrastructure as part of the product, not an afterthought.
          </p>
          <p>
            I’m also growing my geospatial skills alongside my software engineering work at Afarinick.
            Ghana Cocoa Belt lets me explore QGIS, coordinate systems, spatial joins, and geometry validation
            with synthetic farms. Asase GIS takes that learning into GeoDjango, PostGIS, and web mapping.
            I share these projects openly because the learning matters as much as the finished result.
          </p>
        </div>
        <div>
          <h3 className="text-lg text-ink">Education</h3>
          <ul className="mt-3 space-y-4 text-[0.9375rem]">
            {EDUCATION.map((item) => (
              <li key={item.what}>
                <span className="block font-medium text-ink">{item.what}</span>
                <span className="text-ink-muted">{item.where}, {item.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h3 className="mt-16 text-2xl text-ink sm:mt-20">How I work</h3>
      <ul className="mt-6 grid gap-x-12 gap-y-8 sm:grid-cols-2">
        {PRINCIPLES.map((item) => (
          <li key={item.title} className="border-t border-rule-strong pt-4">
            <h4 className="text-lg text-ink">{item.title}</h4>
            <p className="mt-2 max-w-prose text-[0.9375rem] leading-relaxed text-ink-muted">{item.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
});

export default About;
