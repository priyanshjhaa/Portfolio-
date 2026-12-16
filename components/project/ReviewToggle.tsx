'use client';

import { useEffect, useState } from 'react';

const KEY = 'portfolio-review-notes';

/** Switches the case study between "clean" and "with my review comments". */
export default function ReviewToggle({ count }: { count: number }) {
  const [on, setOn] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved preference after hydration
    if (localStorage.getItem(KEY) === 'off') setOn(false);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.review = on ? 'on' : 'off';
    return () => {
      delete document.documentElement.dataset.review;
    };
  }, [on]);

  if (!count) return null;

  return (
    <button
      type="button"
      className="review-toggle"
      role="switch"
      aria-checked={on}
      onClick={() => {
        const next = !on;
        setOn(next);
        localStorage.setItem(KEY, next ? 'on' : 'off');
      }}
    >
      <span className="review-toggle__track" aria-hidden="true">
        <span className="review-toggle__thumb" />
      </span>
      <span>
        {on ? 'With' : 'Without'} my review comments <span className="review-toggle__count">· {count}</span>
      </span>
    </button>
  );
}
