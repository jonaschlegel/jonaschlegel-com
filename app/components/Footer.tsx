'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { footerdata } from '../data/content';
import { KVK_NUMBER, KVK_URL } from '../lib/constants';

/** Compact footer for navigation, contact and legal information. */
export default function Footer() {
  // Services already has a contact anchor on the enquiry form.
  const onServices = usePathname() === '/services';
  return (
    <footer className="archive-footer" id={onServices ? undefined : 'contact'}>
      <div className="archive-footer__primary">
        <h2 className="book-note">Contact</h2>
        <a
          className="archive-footer__email"
          href="mailto:jonaschlegel@gmail.com"
        >
          jonaschlegel@gmail.com
        </a>
        <div className="archive-footer__actions">
          <Link href="/services#contact">Project enquiries</Link>
          <a
            href="https://calendly.com/jonaschlegel"
            target="_blank"
            rel="noreferrer"
          >
            Book a call<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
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
        <span>All rights reserved unless otherwise credited.</span>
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
