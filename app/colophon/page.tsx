import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navigation from '@/components/site/Navigation';
import Footer from '@/components/site/Footer';
import RevealObserver from '@/components/site/RevealObserver';
import AmbientField from '@/components/motion/AmbientField';
import { getBuildInfo } from '@/lib/build-info';

export const metadata: Metadata = {
  title: 'Colophon — how this site is built | Priyansh Jha',
  description: 'The stack, type, decisions and trade-offs behind this portfolio, written as an incident-free postmortem.',
  alternates: { canonical: '/colophon/' },
};

const stack = [
  ['Framework', 'Next.js 16 (App Router), statically exported'],
  ['UI', 'React 19, TypeScript, one hand-written token stylesheet'],
  ['Motion', 'Motion for scroll-linked parallax; everything else is CSS'],
  ['Type', 'Newsreader (display), Geist (body), Geist Mono (labels)'],
  ['Share cards', 'Rendered at build time with next/og'],
  ['Hosting', 'Vercel, static files only'],
  ['Tracking', 'None. No analytics, no cookies'],
];

const decisions = [
  {
    title: 'Static export over a server',
    body: 'Every page is a file. It is fast and has nothing to patch, but there are no runtime APIs, so the hero sky and deploy times are worked out in your browser.',
  },
  {
    title: 'Tokens, not a component library',
    body: 'Colours, depth and motion live as CSS variables in one file. Light and dark themes are two sets of values, not two designs.',
  },
  {
    title: 'Motion that waits to be noticed',
    body: 'Slow ambient fields, one-time reveals, no autoplaying attention grabs. With reduced motion turned on, all of it stops and every word stays visible.',
  },
  {
    title: 'Honest status over impressive status',
    body: 'Projects without a public deployment say so, and offer a walkthrough instead of a dead link.',
  },
];

const changes = [
  'Mobile load: the largest element takes about five seconds on a throttled phone connection. The hero is carrying too much.',
  'The case-study margin notes are a first draft of my own voice. They will get sharper.',
  'Some older components still trip the React Compiler lint rules. They work, but they are not how I would write them today.',
];

export default function ColophonPage() {
  const info = getBuildInfo();

  return (
    <>
      <AmbientField />
      <Navigation />
      <main id="main" className="colophon">
        <div className="wrap">
          <Link href="/" className="cs-back">
            <ArrowLeft aria-hidden="true" /> Home
          </Link>

          <header className="colophon__head" data-reveal>
            <p className="eyebrow">
              <span className="eyebrow__index">PM-001</span> postmortem · severity: none
            </p>
            <h1 className="display colophon__title">
              How this site <em>is built.</em>
            </h1>
            <p className="lede">
              An incident-free postmortem: what went into this portfolio, the decisions behind it, and what I would change next.
            </p>
          </header>

          <section className="cs-block" data-reveal>
            <h2 className="cs-block__label">
              <span className="eyebrow__index">01</span> Summary
            </h2>
            <div className="cs-block__content">
              <p>
                A personal site was built to read like the work it shows: calm surfaces, explicit decisions, and a few details that only reward the curious.
                No users were harmed. Some were mildly delighted.
              </p>
            </div>
          </section>

          <section className="cs-block" data-reveal>
            <h2 className="cs-block__label">
              <span className="eyebrow__index">02</span> Stack
            </h2>
            <div className="cs-block__content">
              <dl className="colophon__specs">
                {stack.map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="cs-block" data-reveal>
            <h2 className="cs-block__label">
              <span className="eyebrow__index">03</span> Decisions
            </h2>
            <div className="cs-block__content colophon__decisions">
              {decisions.map((decision) => (
                <article key={decision.title}>
                  <h3>{decision.title}</h3>
                  <p>{decision.body}</p>
                </article>
              ))}
            </div>
          </section>

          {info.commits.length > 0 && (
            <section className="cs-block" data-reveal>
              <h2 className="cs-block__label">
                <span className="eyebrow__index">04</span> Timeline
              </h2>
              <div className="cs-block__content">
                <ol className="colophon__timeline">
                  {info.commits.map((commit) => (
                    <li key={commit.hash}>
                      <time dateTime={commit.date}>
                        {new Date(commit.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}
                      </time>
                      <a href={`${info.repo}/commit/${commit.hash}`} target="_blank" rel="noopener noreferrer">
                        {commit.hash}
                      </a>
                      <span>{commit.subject}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}

          <section className="cs-block" data-reveal>
            <h2 className="cs-block__label">
              <span className="eyebrow__index">{info.commits.length > 0 ? '05' : '04'}</span> What I’d change
            </h2>
            <div className="cs-block__content">
              <ul className="colophon__actions">
                {changes.map((change) => (
                  <li key={change}>
                    <span className="colophon__box" aria-hidden="true" />
                    {change}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </main>
      <Footer />
      <RevealObserver />
    </>
  );
}
