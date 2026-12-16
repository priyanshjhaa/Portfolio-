'use client';

import { useEffect, useState } from 'react';
import { contact, projects, stackLayers } from '@/lib/data';

const XRAY_EVENT = 'portfolio:xray';

/** Toggle the designer's x-ray view (grid, section outlines, labels). Used by ⌘K → "sudo x-ray". */
export function toggleXray() {
  window.dispatchEvent(new Event(XRAY_EVENT));
}

const ascii = String.raw`
            APIs
   Sprout ───┼─── Atlas
        ╲    │    ╱
         ╲ ┌─┴─┐ ╱
           │ PJ│
         ╱ └─┬─┘ ╲
        ╱    │    ╲
  CodeMap ───┼─── Execute
             AI
`;

declare global {
  interface Window {
    hire?: () => string;
    stack?: () => string;
    __devLayer?: boolean;
  }
}

function greet() {
  if (window.__devLayer) return;
  window.__devLayer = true;

  const accent = 'color:#e08463;font-weight:600';
  const muted = 'color:#8c867b';
  const ink = 'color:inherit';

  window.hire = () => {
    const subject = encodeURIComponent('hire() from the console');
    const body = encodeURIComponent('Hi Priyansh,\n\nFound you through the devtools. Would love to talk about a role.\n\n');
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    return '✓ opening your mail client. Talk soon.';
  };

  window.stack = () => {
    console.table(
      Object.fromEntries(
        stackLayers.map((layer) => [layer.label, layer.tools.map((tool) => tool.name).join(' · ')]),
      ),
    );
    return `${projects.length} systems shipped with this. Run hire() if any of it looks familiar.`;
  };

  console.log(`%c${ascii}`, 'color:#8c867b;font-family:monospace;line-height:1.25');
  console.log(
    '%cLooking under the hood? %cGood sign.\n\n%cType %chire()%c to skip the line, or %cstack()%c for the toolbox.\nSource → %cgithub.com/priyanshjhaa/Portfolio-%c\nPsst: open ⌘K and type %csudo%c.',
    accent,
    ink,
    muted,
    accent,
    muted,
    accent,
    muted,
    ink,
    muted,
    accent,
    muted,
  );
}

/** Mounted once per page: the console greeting plus the x-ray overlay. */
export default function DevLayer() {
  const [xray, setXray] = useState(false);
  const [size, setSize] = useState('');

  useEffect(() => {
    greet();
    const onToggle = () => setXray((value) => !value);
    window.addEventListener(XRAY_EVENT, onToggle);
    return () => window.removeEventListener(XRAY_EVENT, onToggle);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!xray) {
      delete root.dataset.xray;
      return;
    }
    root.dataset.xray = 'on';
    const measure = () => setSize(`${window.innerWidth}×${window.innerHeight}`);
    measure();
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setXray(false);
    window.addEventListener('resize', measure);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('keydown', onKey);
    };
  }, [xray]);

  if (!xray) return null;

  return (
    <>
      <div className="xray" aria-hidden="true">
        <div className="xray__cols wrap">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
      <p className="xray__hud" role="status">
        <span>x-ray</span> {size} · 12 col ·{' '}
        <button type="button" onClick={() => setXray(false)}>
          esc to exit
        </button>
      </p>
    </>
  );
}
