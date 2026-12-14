import React from 'react';

import { PROFILE } from '../constants';

/**
 * The closing bookend on the dark speckled desk.
 * Uses the unified geometric display typeface (Grotesk) for visual continuity
 * with the hero and section headings.
 */
const Contact: React.FC = () => (
  <section id="contact" data-theme="brut" aria-labelledby="contact-heading" className="contact-section scroll-mt-20">
    <div className="bleed py-20 lg:py-24">
      <p className="label text-accent">Gaborone, Botswana</p>

      <h2
        id="contact-heading"
        className="font-display mt-6 text-[clamp(3rem,10.5vw,8.5rem)] font-bold uppercase leading-[0.9] tracking-[-0.04em] text-ink"
      >
        Let&rsquo;s build it<span className="text-accent">.</span>
      </h2>

      <div className="mt-14 grid gap-12 border-t-[3px] border-ink pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
        <p className="m-0 max-w-[48ch] text-xl leading-relaxed text-ink-soft">
          Want to talk about a project, collaborate on ML research, or ask about
          something here? Write to me and I&rsquo;ll get back to you.
        </p>

        <a href={`mailto:${PROFILE.email}`} className="contact-cta" data-det="email">
          <span className="label">Email me</span>
          <b>{PROFILE.email}</b>
        </a>
      </div>
    </div>
  </section>
);

export default Contact;
