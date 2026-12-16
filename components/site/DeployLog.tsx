'use client';

import { useEffect, useRef, useState } from 'react';
import type { BuildInfo } from '@/lib/build-info';

function ago(iso: string, now: number) {
  const seconds = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (seconds < 3600) return `${Math.max(1, Math.round(seconds / 60))}m ago`;
  if (seconds < 86_400) return `${Math.round(seconds / 3600)}h ago`;
  return `${Math.round(seconds / 86_400)}d ago`;
}

/** Footer deploy readout; opens a tiny git log of the site's own recent commits. */
export default function DeployLog({ info }: { info: BuildInfo }) {
  const [now, setNow] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- relative time needs the visitor's clock, after hydration
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  if (!info.head) return null;

  return (
    <div className="deploy" ref={ref}>
      <button type="button" className="deploy__line" aria-expanded={open} aria-controls="deploy-log" onClick={() => setOpen((value) => !value)}>
        <span className="deploy__tri" aria-hidden="true">
          ▲
        </span>
        deployed {now ? ago(info.builtAt, now) : 'recently'} · <span className="deploy__hash">{info.head}</span> · {info.branch}
      </button>

      <div id="deploy-log" className={`deploy__log${open ? ' is-open' : ''}`} hidden={!open}>
        <p className="deploy__cmd">
          <span>$</span> git log --oneline -{info.commits.length}
        </p>
        <ol>
          {info.commits.map((commit) => (
            <li key={commit.hash}>
              <a href={`${info.repo}/commit/${commit.hash}`} target="_blank" rel="noopener noreferrer">
                {commit.hash}
              </a>
              <span className="deploy__subject">{commit.subject}</span>
              <time dateTime={commit.date}>{now ? ago(commit.date, now) : ''}</time>
            </li>
          ))}
        </ol>
        <a className="deploy__more" href="/colophon/">
          How this site is built →
        </a>
      </div>
    </div>
  );
}
