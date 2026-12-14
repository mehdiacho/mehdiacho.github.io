import React from 'react';

interface LabCard {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  external?: boolean;
}

const LABS: LabCard[] = [
  {
    index: '01',
    eyebrow: 'ML Research',
    title: 'Research Notebook',
    description: 'Graph neural networks on EEG inner-speech decoding and open research ideas.',
    href: '/research/',
    cta: 'Open notebook →',
  },
  {
    index: '02',
    eyebrow: 'Parametric CAD',
    title: 'Model Notebook',
    description: 'Parametric CAD, caliper surveys, and interactive 3D fabrication blueprints.',
    href: '/models/',
    cta: 'Open notebook →',
  },
  {
    index: '03',
    eyebrow: 'Interactive 3D',
    title: 'Desk Twin',
    description: 'Interactive 3D browser model of my home desk and homelab setup.',
    href: 'https://v2.mehdiacho.dev/',
    cta: 'Launch 3D view ↗',
    external: true,
  },
];

/**
 * Compact 3-column "Notebooks & Labs" strip above Contact.
 * Uses the unified paper card system without clashing halftone textures or
 * empty WIP placeholder modals.
 */
const Labs: React.FC = () => (
  <div className="labs-grid">
    {LABS.map((lab) => (
      <a
        key={lab.index}
        href={lab.href}
        className="lab-card"
        {...(lab.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        <div className="lab-card-meta">
          <span className="label text-accent">{lab.index} / {lab.eyebrow}</span>
        </div>
        <h3>{lab.title}</h3>
        <p>{lab.description}</p>
        <span className="lab-card-cta">{lab.cta}</span>
      </a>
    ))}
  </div>
);

export default Labs;
