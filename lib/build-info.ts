import { execSync } from 'node:child_process';

/**
 * Read once at build time (server only). Uses local git history when available and
 * falls back to the env vars Vercel provides on shallow clones. Never runs in the browser.
 */
export interface BuildCommit {
  hash: string;
  date: string;
  subject: string;
}

export interface BuildInfo {
  builtAt: string;
  branch: string;
  /** Short hash of the exact commit this build came from (may be a merge commit). */
  head: string;
  commits: BuildCommit[];
  repo: string;
}

const REPO = 'https://github.com/priyanshjhaa/Portfolio-';

function fromGit(): BuildCommit[] {
  try {
    const raw = execSync("git log -n 8 --no-merges --format='%h%x1f%cI%x1f%s'", { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return raw
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [hash, date, subject] = line.split('\x1f');
        return { hash, date, subject };
      });
  } catch {
    return [];
  }
}

function fromEnv(): BuildCommit[] {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA;
  if (!sha) return [];
  return [{ hash: sha.slice(0, 7), date: new Date().toISOString(), subject: (process.env.VERCEL_GIT_COMMIT_MESSAGE ?? '').split('\n')[0] }];
}

function branchName() {
  if (process.env.VERCEL_GIT_COMMIT_REF) return process.env.VERCEL_GIT_COMMIT_REF;
  try {
    return execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return 'main';
  }
}

function headHash() {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

let cached: BuildInfo | null = null;

export function getBuildInfo(): BuildInfo {
  if (!cached) {
    const git = fromGit();
    cached = {
      builtAt: new Date().toISOString(),
      branch: branchName(),
      head: headHash() || git[0]?.hash || '',
      commits: git.length ? git : fromEnv(),
      repo: REPO,
    };
  }
  return cached;
}
