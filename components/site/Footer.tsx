import Link from 'next/link';
import Uptime from '@/components/fun/Uptime';
import DeployLog from '@/components/site/DeployLog';
import { getBuildInfo } from '@/lib/build-info';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <span>
          © {new Date().getFullYear()} Priyansh Jha · <Link href="/colophon/">Colophon</Link>
        </span>
        <Uptime />
        <span>
          Press <kbd className="kbd">⌘K</kbd> and type <em>“ship it”</em>
        </span>
      </div>
      <div className="wrap footer__deploy">
        <DeployLog info={getBuildInfo()} />
      </div>
    </footer>
  );
}
