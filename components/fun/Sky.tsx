'use client';

import { useEffect, useState } from 'react';
import { skyMoods } from '@/lib/data';
import { toggleTheme } from '@/lib/theme';
import { getSky, moodFor, type SkyState } from '@/lib/sky';

// The arc is a quadratic curve whose x is linear in t, so the body can be placed with plain percentages.
const PEAK = -0.2;
const arcY = (t: number) => (1 - t) ** 2 + 2 * t * (1 - t) * PEAK + t ** 2;

// Deterministic star field (no hydration mismatch, no randomness between renders).
const STARS = Array.from({ length: 16 }, (_, i) => ({
  x: ((i * 61.8) % 100).toFixed(2),
  y: ((i * 37) % 90) + 6,
  delay: (i % 7) * 0.9,
  big: i % 5 === 0,
}));

function Moon({ cycle }: { cycle: number }) {
  // Shadow disc slides across the lit disc: waxing lights the right side, waning the left.
  const offset = (cycle < 0.5 ? -1 : 1) * 2 * 9 * (cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2);
  return (
    <svg viewBox="-10 -10 20 20" className="sky__moon" aria-hidden="true">
      <defs>
        <mask id="sky-moon-mask">
          <rect x="-10" y="-10" width="20" height="20" fill="white" />
          <circle cx={offset} cy="0" r="9" fill="black" />
        </mask>
      </defs>
      <circle r="9" className="sky__moon-dark" />
      <circle r="9" className="sky__moon-lit" mask="url(#sky-moon-mask)" />
    </svg>
  );
}

/**
 * A thin horizon across the top of the hero. A sun or moon travels along it with
 * the real time in India; hover, focus or tap it for a tiny
 * weather-station readout. Clicking it switches the theme: the sun is the light switch.
 */
export default function Sky() {
  const [sky, setSky] = useState<SkyState | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => setSky(getSky());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (sky) document.documentElement.dataset.sky = sky.phase;
  }, [sky]);

  const t = sky ? Math.min(0.97, Math.max(0.03, sky.progress)) : 0.5;
  const mood = sky ? moodFor(sky.hours, skyMoods) : '';
  const reading = sky
    ? sky.body === 'moon'
      ? `moon ${Math.round(sky.moonLit * 100)}%`
      : `sun ${Math.round(sky.progress * 100)}% across`
    : '';

  return (
    <div className={`sky${sky ? ` sky--${sky.phase} is-ready` : ''}`}>
      <div className="sky__wash" aria-hidden="true" />
      {sky?.phase === 'night' && (
        <div className="sky__stars" aria-hidden="true">
          {STARS.map((star, i) => (
            <i key={i} className={star.big ? 'is-big' : undefined} style={{ left: `${star.x}%`, top: `${star.y}%`, animationDelay: `${star.delay}s` }} />
          ))}
        </div>
      )}

      <div className="sky__band">
        <svg className="sky__arc" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M0,100 Q500,${PEAK * 100} 1000,100`} vectorEffect="non-scaling-stroke" />
        </svg>

        {sky && (
          <div
            className={`sky__body sky__body--${sky.body}${t > 0.72 ? ' is-right' : ''}${t < 0.28 ? ' is-left' : ''}${open ? ' is-open' : ''}`}
            style={{ left: `${t * 100}%`, top: `calc(var(--sky-h) * ${arcY(t).toFixed(4)})` }}
          >
            <button
              type="button"
              className="sky__orb"
              aria-label={`IST ${sky.label}, ${reading}. Priyansh: ${mood}. Switch theme`}
              onClick={(event) => {
                // Touch has no hover, so a tap also opens the readout.
                if ((event.nativeEvent as PointerEvent).pointerType === 'touch') setOpen(true);
                toggleTheme(event.currentTarget);
              }}
              onBlur={() => setOpen(false)}
            >
              {sky.body === 'moon' ? <Moon cycle={sky.moonCycle} /> : <span className="sky__sun" aria-hidden="true" />}
            </button>
            <p className="sky__readout" aria-hidden="true">
              <span>IST {sky.label}</span>
              <span>{reading}</span>
              <span>
                priyansh: <strong>{mood}</strong>
              </span>
              <span className="sky__hint">press to switch the light</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
