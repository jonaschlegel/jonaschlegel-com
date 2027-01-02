'use client';

import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import './services.css';
import { useRef, useState, useSyncExternalStore } from 'react';
import CalendlyButton from '../components/CalendlyButton';
import adventuressCover from '../images/archive/adventuress-cover.jpg';
import necessaryReunions from '../images/archive/necessary-reunions.png';
import romanBurial from '../images/archive/roman-burial.jpg';
import surinameTijdmachine from '../images/archive/suriname-tijdmachine.jpg';

type ProjectExample = {
  name: string;
  slug: string;
  image: StaticImageData;
};

const services = [
  {
    number: '01',
    title: 'Illustration',
    description:
      'I illustrate finds, excavation sites and journal covers. For the Roman burial at Ovilava, I worked from the excavation records and the published research.',
    examples: [
      {
        name: 'Roman burial, Ovilava',
        slug: 'roman-burial',
        image: romanBurial,
      },
      {
        name: 'Adventuress cover',
        slug: 'adventuress-cover',
        image: adventuressCover,
      },
    ] satisfies ProjectExample[],
  },
  {
    number: '02',
    title: 'Web development',
    description:
      'I build websites for research teams and museums. I have worked on a map viewer for Kerala and a search interface for Surinamese records.',
    examples: [
      {
        name: 'Suriname Tijdmachine',
        slug: 'suriname-tijdmachine',
        image: surinameTijdmachine,
      },
      {
        name: 'Necessary Reunions',
        slug: 'necessary-reunions',
        image: necessaryReunions,
      },
    ] satisfies ProjectExample[],
  },
] as const;

const projectTypes = [
  'Illustration',
  'Web development',
  'Both',
  'Not sure yet',
] as const;

const timelines = [
  'Flexible',
  '1 to 3 months',
  '3 to 6 months',
  'Urgent (under 1 month)',
] as const;

function ProjectPair({ examples }: { examples: readonly ProjectExample[] }) {
  return (
    <div className="service-plates">
      {examples.map((example) => (
        <Link key={example.slug} href={`/projects/${example.slug}`}>
          <figure>
            <Image
              src={example.image}
              alt=""
              sizes="(max-width: 760px) 52vw, 32vw"
            />
            <figcaption className="book-note">{example.name}</figcaption>
          </figure>
        </Link>
      ))}
    </div>
  );
}

// Only offer the interactive draft once its submit handler is available.
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
export default function ServicesContent({ canSend }: { canSend: boolean }) {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const requestId = useRef<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectType: '',
    timeline: '',
    description: '',
    website: '',
  });
  const [submissionStatus, setSubmissionStatus] = useState<
    'idle' | 'sending' | 'success' | 'error' | 'draft'
  >('idle');

  const draft = [
    formData.name,
    formData.email,
    formData.projectType,
    formData.timeline,
    formData.description,
  ].join('\n\n');
  const emailLink =
    'mailto:jonaschlegel@gmail.com?subject=Project%20enquiry&body=' +
    encodeURIComponent(draft);
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSend) {
      setSubmissionStatus('draft');
      return;
    }
    setSubmissionStatus('sending');

    try {
      requestId.current ??= crypto.randomUUID();
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': requestId.current,
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify(formData),
      });

      const result: unknown = await response.json();
      if (
        !response.ok ||
        !result ||
        typeof result !== 'object' ||
        !('ok' in result) ||
        result.ok !== true
      ) {
        throw new Error('Delivery failed');
      }

      requestId.current = null;
      setSubmissionStatus('success');
      setFormData({
        name: '',
        email: '',
        projectType: '',
        timeline: '',
        description: '',
        website: '',
      });
    } catch {
      setSubmissionStatus('error');
    }
  };

  return (
    <div className="archive-page services">
      <header className="services-heading">
        <h1>Services</h1>
        <a href="#contact" className="book-note">
          Project enquiries <span aria-hidden="true">↓</span>
        </a>
      </header>
      {services.map((service) => (
        <section
          key={service.number}
          className="service-spread"
          aria-labelledby={`service-${service.number}`}
        >
          <div>
            <h2 id={`service-${service.number}`}>{service.title}</h2>
            <p>{service.description}</p>
          </div>
          <ProjectPair examples={service.examples} />
        </section>
      ))}
      <section id="contact" className="service-enquiry">
        <div>
          <h2>Project enquiries</h2>
          <p>
            Email me about your project and deadline. I usually reply within a
            few working days.
          </p>
          <a className="service-email" href="mailto:jonaschlegel@gmail.com">
            jonaschlegel@gmail.com
          </a>
          <CalendlyButton text="Book a call" />
        </div>
        {ready && (
          <form
            onSubmit={handleSubmit}
            onChange={() => {
              requestId.current = null;
              setSubmissionStatus('idle');
            }}
            className="book-sheet"
          >
            {!canSend && (
              <p className="service-draft">
                Send the completed draft from your email app.
              </p>
            )}
            <fieldset
              disabled={submissionStatus === 'sending'}
              className="min-w-0 space-y-6"
            >
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      website: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="book-label">
                    Name
                  </label>
                  <input
                    id="name"
                    required
                    autoComplete="name"
                    value={formData.name}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                    className="book-control"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="book-label">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        email: event.target.value,
                      }))
                    }
                    className="book-control"
                  />
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="projectType" className="book-label">
                    Project type
                  </label>
                  <select
                    id="projectType"
                    required
                    value={formData.projectType}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        projectType: event.target.value,
                      }))
                    }
                    className="book-control"
                  >
                    <option value="" disabled>
                      Choose a type
                    </option>
                    {projectTypes.map((type) => (
                      <option key={`project-type-${type}`} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="timeline" className="book-label">
                    Timeline
                  </label>
                  <select
                    id="timeline"
                    required
                    value={formData.timeline}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        timeline: event.target.value,
                      }))
                    }
                    className="book-control"
                  >
                    <option value="" disabled>
                      Choose a timeframe
                    </option>
                    {timelines.map((timeline) => (
                      <option key={`timeline-${timeline}`} value={timeline}>
                        {timeline}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="description" className="book-label">
                  Project description
                </label>
                <textarea
                  id="description"
                  aria-describedby="description-limit"
                  required
                  rows={6}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  className="book-control"
                />
              </div>

              <p className="service-count" id="description-limit">
                {formData.description.length.toLocaleString('en-GB')} / 5,000
                characters
                {formData.description.length > 5000 &&
                  canSend &&
                  ' · Shorten your message or email it directly.'}
              </p>
            </fieldset>
            <button
              disabled={
                (canSend && formData.description.length > 5000) ||
                submissionStatus === 'sending'
              }
              className="book-action"
            >
              {submissionStatus === 'sending'
                ? 'Sending…'
                : canSend
                  ? 'Send enquiry'
                  : 'Prepare email'}
            </button>
            <div className="text-sm" aria-live="polite">
              {submissionStatus === 'success' && (
                <p className="my-0 font-semibold text-primary-green">
                  Thank you. Your message has been sent.
                </p>
              )}
              {(submissionStatus === 'error' ||
                submissionStatus === 'draft') && (
                <div>
                  <p>
                    {submissionStatus === 'error'
                      ? 'Delivery is unconfirmed. Your draft is below.'
                      : 'Your draft is ready. Send it from your email app.'}
                  </p>
                  <a
                    href={
                      emailLink.length < 1800
                        ? emailLink
                        : 'mailto:jonaschlegel@gmail.com'
                    }
                    className="underline"
                  >
                    {emailLink.length < 1800
                      ? 'Open draft in your email app'
                      : 'Copy the draft below into an email to jonaschlegel@gmail.com'}
                  </a>
                  <textarea
                    aria-label="Email draft"
                    readOnly
                    value={draft}
                    rows={6}
                    className="book-control mt-3"
                    onFocus={(e) => e.currentTarget.select()}
                  />
                </div>
              )}
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
