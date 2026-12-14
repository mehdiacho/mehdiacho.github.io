import React from 'react';
import { Loader2 } from 'lucide-react';

import { useProjects } from '../lib/projects-store';
import { Project } from '../types';

/**
 * Titles are stored SHOUTED_WITH_UNDERSCORES — that was the terminal theme's
 * voice, and they are edited in Firestore, so they cannot simply be renamed
 * in this repo. They are formatted for display instead: underscores become
 * spaces, and the handful of names that are not plain words are spelled out.
 */
const NAME_OVERRIDES: Record<string, string> = {
  YAP: 'Yap',
  TETHER: 'Tether',
  DITHER: 'Dither',
  MACHINE_STRIKE: 'Machine Strike',
  GRIDS_TO_GRAPHS: 'Grids to Graphs',
  FPX_NOW: 'FPX Now',
  FILMARR: 'Filmarr',
  KINKEEP: 'Kin Keep',
  SECURE_VAULT: 'Secure Vault',
  HIGHRISE: 'Highrise',
  FISH_PLAYER: 'Fish Player',
  BLACKWALL: 'Prints',
  DRAFTING_TABLE: 'Drafting Table',
  TALLY: 'Tally',
  BIBVERIFY: 'BibVerify',
  AISTUDIO_SYNC: 'AI Studio Sync',
  A_TESTERS: 'A-Testers',
  SMARTSPEND: 'SmartSpend',
  MMILA: 'Mmila',
  AGENTIC_BROWSER: 'Agentic Browser',
};

const prettyTitle = (title: string): string => {
  const known = NAME_OVERRIDES[title];
  if (known) return known;
  if (/[a-z]/.test(title)) return title.replace(/_/g, ' ');
  const words = title.replace(/_/g, ' ').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/** Engineering-signal order for flagship projects. */
const FLAGSHIP_ORDER = ['P21', 'P09', 'P03', 'P06'];

/** Smaller utilities demoted into the compact row beneath the flagship stack. */
const SMALLER_TOOL_IDS = new Set(['P12', 'P14']);

const isSmallerTool = (p: Project): boolean => {
  if (SMALLER_TOOL_IDS.has(p.id)) return true;
  const name = prettyTitle(p.title).toLowerCase();
  return name === 'prints' || name === 'tally';
};

/** Every way into a project: its own call to action, the deploy and the source. */
const ProjectLinks: React.FC<{ project: Project; vaultLoading: boolean; onLaunchVault: () => void }> = ({
  project,
  vaultLoading,
  onLaunchVault,
}) => {
  const links: React.ReactNode[] = [];
  if (project.action) {
    links.push(
      project.action.vault ? (
        <button
          key="action"
          type="button"
          onClick={onLaunchVault}
          disabled={vaultLoading}
          aria-busy={vaultLoading}
          className="work-launch-btn"
        >
          {vaultLoading ? (
            <>
              <Loader2 size={14} className="work-spinner" aria-hidden="true" />
              <span>Loading…</span>
            </>
          ) : (
            project.action.text
          )}
        </button>
      ) : (
        <a key="action" href={project.action.href} target="_blank" rel="noopener noreferrer">
          {project.action.text} &rarr;
        </a>
      )
    );
  }
  if (project.link) {
    links.push(
      <a key="visit" href={project.link} target="_blank" rel="noopener noreferrer">
        Visit &rarr;
      </a>
    );
  }
  if (project.github) {
    links.push(
      <a key="source" href={project.github} target="_blank" rel="noopener noreferrer">
        Source &rarr;
      </a>
    );
  }
  if (project.private && !project.github) {
    links.push(
      <span key="private" title="Private repository, happy to walk through it">
        Source on request
      </span>
    );
  }
  return links.length ? <div className="work-links">{links}</div> : null;
};

/**
 * Flagship projects ordered by engineering signal, followed by a compact
 * single-row "Smaller tools" strip for lightweight utilities.
 */
const Projects: React.FC<{ vaultLoading?: boolean; onOpenVault?: () => void }> = ({
  vaultLoading = false,
  onOpenVault,
}) => {
  const { projects } = useProjects();

  const handleLaunchVault = () => {
    if (onOpenVault) {
      onOpenVault();
    } else {
      window.dispatchEvent(new CustomEvent('vault:open', { detail: { tab: 'send' } }));
    }
  };

  const live = projects.filter((p) => p.status === 'live');
  if (live.length === 0) return null;

  const smallerTools = live.filter(isSmallerTool);
  const featured = live
    .filter((p) => !isSmallerTool(p))
    .sort((a, b) => {
      const ai = FLAGSHIP_ORDER.indexOf(a.id);
      const bi = FLAGSHIP_ORDER.indexOf(b.id);
      if (ai !== -1 && bi !== -1) return ai - bi;
      if (ai !== -1) return -1;
      if (bi !== -1) return 1;
      return (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER);
    });

  return (
    <>
      <ol className="work-rows">
        {featured.map((project) => {
          const title = prettyTitle(project.title);
          return (
            <li key={project.id} className="work-row" data-det="project">
              <div className="work-cover">
                <img src={project.poster ?? project.image} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="work-body">
                <h3>{title}</h3>
                <p>{project.pitch}</p>
                {project.stack.length > 0 && (
                  <ul className="work-stack" aria-label="Built with">
                    {project.stack.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                )}
              </div>
              <ProjectLinks
                project={project}
                vaultLoading={vaultLoading}
                onLaunchVault={handleLaunchVault}
              />
            </li>
          );
        })}
      </ol>

      {smallerTools.length > 0 && (
        <div className="smaller-tools">
          <p className="label text-accent">Smaller tools</p>
          <ul className="smaller-tools-list">
            {smallerTools.map((tool) => {
              const title = prettyTitle(tool.title);
              const href = tool.link ?? tool.action?.href;
              return (
                <li key={tool.id} className="smaller-tool-item">
                  <div className="smaller-tool-info">
                    <h3>{title}</h3>
                    <p>{tool.pitch}</p>
                  </div>
                  <div className="smaller-tool-links">
                    {href && (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        Open &rarr;
                      </a>
                    )}
                    {tool.github && (
                      <a href={tool.github} target="_blank" rel="noopener noreferrer">
                        Source &rarr;
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
};

export default Projects;
