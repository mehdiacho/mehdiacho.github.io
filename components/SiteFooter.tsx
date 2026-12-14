import React from 'react';

import { PROFILE } from '../constants';

/**
 * Unified footer used across /, /research/, /models/, and /models/*.
 * Kept lean: brand mark, Elsewhere links, Contact details, and copyright.
 */
const SiteFooter: React.FC = () => (
  <footer data-theme="brut" className="desk-footer border-t border-rule">
    <div className="bleed grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-3">
      <div>
        <p className="font-mark text-xl tracking-[0.12em] text-ink">MEHDI ACHO</p>
        <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-ink-soft">
          Software Engineer &amp; MSc ML Researcher.
        </p>
      </div>

      <div>
        <h2 className="label text-ink-faint">Elsewhere</h2>
        <ul className="mt-3 list-none space-y-2 p-0">
          <li>
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-ink-soft underline decoration-rule underline-offset-4 transition-colors hover:text-blue"
            >
              GitHub
            </a>
          </li>
          <li>
            <a
              href={PROFILE.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-ink-soft underline decoration-rule underline-offset-4 transition-colors hover:text-blue"
            >
              LinkedIn
            </a>
          </li>
          <li>
            <a
              href="https://v2.mehdiacho.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-ink-soft underline decoration-rule underline-offset-4 transition-colors hover:text-blue"
            >
              Desk Twin
            </a>
          </li>
        </ul>
      </div>

      <div>
        <h2 className="label text-ink-faint">Contact</h2>
        <p className="mt-3 text-sm text-ink-soft">
          <a
            href={`mailto:${PROFILE.email}`}
            className="underline decoration-rule underline-offset-4 transition-colors hover:text-blue"
          >
            {PROFILE.email}
          </a>
        </p>
        <p className="mt-2 font-label text-[11px] text-ink-faint">
          {PROFILE.location}
          <br />
          {PROFILE.coordinates}
        </p>
      </div>
    </div>
    <div className="bleed border-t border-rule py-5 font-label text-xs text-ink-faint">
      © {new Date().getFullYear()} Mehdi Acho
    </div>
  </footer>
);

export default SiteFooter;
