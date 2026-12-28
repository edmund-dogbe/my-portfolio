import { useState, memo } from 'react';
import { FaCopy, FaCheck } from 'react-icons/fa';
import Section from './Section';
import { trackSocialClick, trackResumeDownload } from '../utils/analytics';
import { PERSONAL_INFO, SOCIAL_LINKS, RESUME } from '../config/constants';
import { useToastContext } from '../context/ToastContext';

const Contact = memo(function Contact() {
  const [copied, setCopied] = useState(false);
  const { success } = useToastContext();
  const linkedin = SOCIAL_LINKS.find((link) => link.platform === 'LinkedIn');
  const github = SOCIAL_LINKS.find((link) => link.platform === 'GitHub');

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopied(true);
      trackSocialClick('email_copy');
      success('Email address copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PERSONAL_INFO.email}`;
    }
  };

  const channels = [
    { name: 'LinkedIn', detail: linkedin.handle, href: linkedin.url, onClick: () => trackSocialClick('linkedin_contact') },
    { name: 'GitHub', detail: github.handle, href: github.url, onClick: () => trackSocialClick('github_contact') },
    { name: 'Résumé', detail: 'PDF', href: RESUME.path, onClick: () => trackResumeDownload() },
  ];

  return (
    <Section
      id="contact"
      title="Let’s talk about your role or project."
      lede={`${PERSONAL_INFO.availability} I’m based in ${PERSONAL_INFO.location} (${PERSONAL_INFO.timezone}) and comfortable working remotely.`}
    >
      <p className="text-ink-muted">The quickest way to reach me is by email</p>
      <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
        <a
          href={`mailto:${PERSONAL_INFO.email}`}
          onClick={() => trackSocialClick('email_contact')}
          className="font-display text-ink text-[clamp(1.125rem,0.8rem+2.2vw,2.5rem)] leading-tight break-words [overflow-wrap:anywhere]
            underline decoration-ink/30 decoration-1 underline-offset-[6px] hover:text-accent-strong hover:decoration-accent transition-colors"
        >
          {PERSONAL_INFO.email}
        </a>
        <button
          type="button"
          onClick={copyEmail}
          className="btn-secondary self-start sm:self-auto shrink-0 !min-h-[44px] !px-4 !text-sm"
          aria-label={copied ? 'Email address copied' : 'Copy email address'}
        >
          {copied ? <FaCheck size={11} aria-hidden="true" /> : <FaCopy size={11} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <ul className="mt-14 max-w-2xl border-t border-rule">
        {channels.map((channel) => (
          <li key={channel.name} className="border-b border-rule">
            <a
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={channel.onClick}
              className="group grid grid-cols-[6rem_minmax(0,1fr)_auto] items-baseline gap-4 py-4 min-h-[44px]"
            >
              <span className="text-ink group-hover:text-accent-strong transition-colors">{channel.name}</span>
              <span className="truncate text-[0.9375rem] text-ink-muted">
                <span className="sr-only"> </span>{channel.detail}<span className="sr-only"> (opens in a new tab)</span>
              </span>
              <span aria-hidden="true" className="text-ink-muted group-hover:text-accent-strong group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
});

export default Contact;
