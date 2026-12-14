import React from 'react';
import type { SectionTheme } from './Section';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

/**
 * Shared subpage shell using the global SiteHeader and SiteFooter.
 */
export default function RoomPage({ path, theme, label, title, intro, texture, children }: {
  path: string;
  theme: SectionTheme;
  label: string;
  title: string;
  intro?: string;
  /** A CSS image for the room's signature texture, laid behind the title. */
  texture?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader path={path} />
      <main className="flex-1">
        <section
          data-theme={theme}
          aria-labelledby="room-heading"
          className={`section-screen room-sheet${texture ? ' has-tex' : ''}`}
          style={texture ? { '--room-tex': texture } as React.CSSProperties : undefined}
        >
          <div className="bleed pb-24 pt-14">
            <p className="label text-accent">{label}</p>
            <h1 id="room-heading" className="h-section mt-5 text-ink">
              {title}<i className="room-stop">.</i>
            </h1>
            {intro && <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-ink-soft">{intro}</p>}
            <div className="mt-12">{children}</div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
