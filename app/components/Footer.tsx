import Link from 'next/link';
import { footerdata } from '../data/content';
import { KVK_NUMBER, KVK_URL } from '../lib/constants';

/** Compact footer for navigation, contact and legal information. */
export default function Footer() {
  return (
    <footer className="archive-footer">
      <div className="archive-footer__primary">
        <p>Jona Schlegel / archaeoINK</p>
        <a href="mailto:jonaschlegel@gmail.com">jonaschlegel@gmail.com</a>
      </div>
      <nav aria-label="Footer">
        <ul className="archive-footer__links">
          {footerdata.navLinks.map((item) => (
            <li key={`footer-${item.name}`}>
              {item.href.startsWith('http') ? (
                <a href={item.href} target="_blank" rel="noreferrer">
                  {item.name}
                </a>
              ) : (
                <Link href={item.href}>{item.name}</Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className="archive-footer__secondary">
        <span>© {new Date().getFullYear()} Jona Schlegel / archaeoINK</span>
        <span>Images unless otherwise credited: all rights reserved.</span>
        <Link href="/image-licensing">Image rights</Link>
        <a href={KVK_URL} target="_blank" rel="noreferrer">
          KVK {KVK_NUMBER}
        </a>
        <Link href="/imprint">Imprint</Link>
        <Link href="/terms-and-conditions">Terms</Link>
        <Link href="/privacy-policy">Privacy</Link>
      </div>
    </footer>
  );
}
