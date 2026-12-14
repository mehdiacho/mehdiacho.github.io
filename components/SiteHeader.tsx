import React from 'react';

interface SiteHeaderProps {
  /** Current normalized pathname (e.g. '/', '/research/', '/models/'). */
  path?: string;
}

const NAV_ITEMS = [
  { label: 'Work', href: '/#software', key: 'work' },
  { label: 'Experience', href: '/#about', key: 'experience' },
  { label: 'Labs', href: '/#labs', key: 'labs' },
  { label: 'Contact', href: '/#contact', key: 'contact' },
] as const;

/**
 * Single shared header used across /, /research/, /models/, and /models/*.
 * Keeps brand mark on the left and minimal navigation on the right, with
 * active-route indication when visiting the Research or Models notebooks.
 */
const SiteHeader: React.FC<SiteHeaderProps> = ({ path = '/' }) => {
  const isResearch = path.startsWith('/research');
  const isModels = path.startsWith('/models');
  const isLabsRoute = isResearch || isModels;
  const subLabel = isResearch ? 'Research' : isModels ? 'Models' : null;

  return (
    <header data-theme="brut" className="site-header">
      <div className="bleed site-header-inner">
        <div className="site-header-brand">
          <a href="/" className="site-brand-mark" aria-label="Mehdi Acho — Home">
            <span>M<i>.</i></span>
            <span className="site-brand-name">MEHDI ACHO</span>
          </a>
          {subLabel && (
            <span className="site-route-crumb" aria-current="page">
              <span aria-hidden="true">/</span> {subLabel}
            </span>
          )}
        </div>

        <nav className="site-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = item.key === 'labs' && isLabsRoute;
            return (
              <a
                key={item.key}
                href={item.href}
                className="site-nav-link"
                data-active={active ? 'true' : undefined}
                aria-current={active ? 'true' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default SiteHeader;
