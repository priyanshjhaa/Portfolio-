export type Theme = 'light' | 'dark';

export const themeStorageKey = 'portfolio-theme';

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

/** Light comes from the hero's sun or moon when it is on screen, otherwise from the control that was used. */
function lightSource(trigger?: Element | null) {
  const navBottom = document.querySelector('.nav')?.getBoundingClientRect().bottom ?? 0;
  const orb = document.querySelector('.sky__orb')?.getBoundingClientRect();
  const orbVisible = orb && orb.top + orb.height / 2 > navBottom && orb.bottom < window.innerHeight;
  const box = orbVisible ? orb : trigger?.getBoundingClientRect();
  if (!box || !box.width) return { x: window.innerWidth / 2, y: navBottom };
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

let running: ViewTransition | null = null;

/**
 * Sunrise / sunset. Going light, daylight spreads out of the sun or moon; going dark,
 * it is drawn back in. Browsers without view transitions, and visitors who prefer
 * reduced motion, get an instant switch.
 */
export function toggleTheme(trigger?: Element | null) {
  const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
  try {
    window.localStorage.setItem(themeStorageKey, next);
  } catch {
    /* storage unavailable: the switch still works for this visit */
  }

  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme(next);
    return;
  }

  running?.skipTransition();

  const root = document.documentElement;
  const { x, y } = lightSource(trigger);
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const sunrise = next === 'light';

  const horizon = document.createElement('div');
  horizon.className = 'horizon';
  horizon.setAttribute('aria-hidden', 'true');
  horizon.style.setProperty('--horizon-x', `${x}px`);
  horizon.style.setProperty('--horizon-y', `${y}px`);

  root.dataset.horizon = sunrise ? 'sunrise' : 'sunset';
  const transition = document.startViewTransition(() => {
    applyTheme(next);
    document.body.append(horizon);
  });
  running = transition;
  const animations: Animation[] = [];

  transition.ready
    .then(() => {
      const timing: KeyframeAnimationOptions = {
        duration: sunrise ? 1300 : 1150,
        easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
        fill: 'both',
      };
      const order = <T,>(frames: T[]) => (sunrise ? frames : [...frames].reverse());
      const edge = root.animate(
        { clipPath: order([`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]) },
        { ...timing, pseudoElement: `::view-transition-${sunrise ? 'new' : 'old'}(root)` },
      );
      const glow = horizon.animate({ '--horizon-r': order(['0px', `${radius}px`]) } as PropertyIndexedKeyframes, timing);
      // Ease the glow in and out so it never pops at the orb or the far corner.
      const fade = horizon.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.78 }, { opacity: 0 }], {
        duration: timing.duration,
        fill: 'both',
      });
      animations.push(edge, glow, fade);
      // Share one clock so the glow stays exactly on the edge.
      edge.startTime = glow.startTime = fade.startTime = document.timeline.currentTime;
    })
    .catch(() => {
      /* skipped (rapid toggling, hidden tab): the theme has still been applied */
    });

  transition.finished.finally(() => {
    // Filled pseudo-element animations outlive their transition and would clip the next one.
    animations.forEach((animation) => animation.cancel());
    horizon.remove();
    if (running !== transition) return;
    running = null;
    delete root.dataset.horizon;
  });
}
