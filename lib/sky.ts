/**
 * Pure helpers for the hero sky. Everything is computed from the clock: no APIs,
 * no location lookup. Sun times are a seasonal approximation for northern India.
 */

export type SkyPhase = 'dawn' | 'day' | 'dusk' | 'night';

export interface SkyState {
  /** Hours since IST midnight, fractional. */
  hours: number;
  label: string;
  phase: SkyPhase;
  body: 'sun' | 'moon';
  /** 0 → rising edge, 1 → setting edge of the arc. */
  progress: number;
  /** Moon cycle position 0..1 (0 new, 0.5 full) and lit fraction 0..1. */
  moonCycle: number;
  moonLit: number;
}

const SYNODIC_DAYS = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const TWILIGHT = 0.75; // hours either side of sunrise/sunset

function istParts(date: Date) {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const start = Date.UTC(ist.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((ist.getTime() - start) / 86_400_000);
  const hours = ist.getUTCHours() + ist.getUTCMinutes() / 60;
  const label = `${String(ist.getUTCHours()).padStart(2, '0')}:${String(ist.getUTCMinutes()).padStart(2, '0')}`;
  return { dayOfYear, hours, label };
}

function sunTimes(dayOfYear: number) {
  // Later sunrise / earlier sunset around the winter solstice.
  const season = Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365);
  return { rise: 6.25 + 0.6 * season, set: 18.25 - 0.6 * season };
}

export function getSky(date = new Date()): SkyState {
  const { dayOfYear, hours, label } = istParts(date);
  const { rise, set } = sunTimes(dayOfYear);

  const moonCycle = ((((date.getTime() - KNOWN_NEW_MOON) / 86_400_000) % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS / SYNODIC_DAYS;
  const moonLit = (1 - Math.cos(2 * Math.PI * moonCycle)) / 2;

  const isDay = hours >= rise && hours < set;
  let progress: number;
  if (isDay) {
    progress = (hours - rise) / (set - rise);
  } else {
    const nightLength = 24 - (set - rise);
    const sinceSet = hours >= set ? hours - set : hours + 24 - set;
    progress = sinceSet / nightLength;
  }

  let phase: SkyPhase = isDay ? 'day' : 'night';
  if (Math.abs(hours - rise) < TWILIGHT) phase = 'dawn';
  else if (Math.abs(hours - set) < TWILIGHT) phase = 'dusk';

  return { hours, label, phase, body: isDay ? 'sun' : 'moon', progress, moonCycle, moonLit };
}

export function moodFor(hours: number, moods: { from: number; text: string }[]) {
  const sorted = [...moods].sort((a, b) => a.from - b.from);
  return [...sorted].reverse().find((mood) => hours >= mood.from)?.text ?? sorted[sorted.length - 1].text;
}
