'use client';

import { useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { navLinks } from '../data/content';

/** Quiet archive navigation that keeps the artwork visually dominant. */
export default function Navbar() {
  const masthead = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const header = masthead.current;
    if (!header) return;
    const update = () =>
      document.documentElement.style.setProperty(
        '--masthead-height',
        header.offsetHeight + 'px',
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const pathname = usePathname();

  const isCurrent = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header ref={masthead} className="archive-masthead">
      <Link
        href="/"
        className="archive-wordmark"
        aria-label="Jona Schlegel home"
      >
        <span>Jona Schlegel</span>
        <small>Archaeology, illustration and web development</small>
      </Link>
      <nav aria-label="Primary">
        <ul className="archive-navigation">
          {navLinks.map((item) => (
            <li key={`navigation-${item.name}`}>
              <Link
                href={item.href}
                aria-current={isCurrent(item.href) ? 'page' : undefined}
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
