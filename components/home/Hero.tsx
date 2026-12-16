import { ArrowDownRight, Github } from 'lucide-react';
import { contact, heroContent } from '@/lib/data';
import DotField from '@/components/fun/DotField';
import HeroTerminal from '@/components/fun/HeroTerminal';
import Magnetic from '@/components/fun/Magnetic';
import Marquee from '@/components/fun/Marquee';
import ScrambleText from '@/components/fun/ScrambleText';
import SystemGraph from '@/components/fun/SystemGraph';
import Sky from '@/components/fun/Sky';
import Parallax from '@/components/motion/Parallax';

const tickerItems = [
  'TypeScript',
  'Next.js',
  'Go',
  'PostgreSQL',
  'pgvector',
  'Redis + BullMQ',
  'NestJS',
  'LLM tool loops',
  'Approval gates',
  'Cited evidence',
  'Tenant isolation',
  'Docker',
  'Observability',
  'Idempotency',
];

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Parallax className="hero__field" distance={60} fadeTo={0}>
        <DotField />
      </Parallax>
      <Sky />
      <div className="wrap hero__wrap">
        <div className="hero__grid">
          <div data-reveal>
            <p className="status status--live">{contact.availability}</p>
            <h1 id="hero-title" className="display hero__title">
              I make <span className="hero__complex">complex</span> systems feel{' '}
              <em>
                <ScrambleText text="clear." delay={500} />
              </em>
            </h1>
            <p className="lede hero__intro">{heroContent.description}</p>
            <HeroTerminal />

            <div className="hero__actions">
              <Magnetic>
                <a className="btn btn--primary" href="#work">
                  See selected work <ArrowDownRight aria-hidden="true" />
                </a>
              </Magnetic>
              <Magnetic>
                <a className="btn" href={`mailto:${contact.email}`}>
                  Email me
                </a>
              </Magnetic>
              <Magnetic>
                <a className="btn" href={contact.github} target="_blank" rel="noopener noreferrer">
                  <Github aria-hidden="true" /> GitHub
                </a>
              </Magnetic>
            </div>

            <dl className="hero__meta">
              <div>
                <dt className="sr-only">Role</dt>
                <dd>
                  <strong>Full-stack product engineer</strong>
                </dd>
              </div>
              <div>
                <dt className="sr-only">Focus</dt>
                <dd>Developer tools · AI workflows · SaaS</dd>
              </div>
              <div>
                <dt className="sr-only">Location</dt>
                <dd>{contact.location}</dd>
              </div>
            </dl>
          </div>

          <Parallax className="hero__graph-layer" distance={36}>
            <div className="hero__graph" data-reveal>
              <SystemGraph />
            </div>
          </Parallax>
        </div>

      </div>

      <Marquee items={tickerItems} label="Tools and practices I work with" />
    </section>
  );
}
