import React, { useCallback, useEffect, useState, lazy, Suspense } from 'react';
import { useDetectorKey } from './lib/detector-key';

import CadPages from './components/CadPages';
import { CAD_PAGES } from './lib/prints';
import PrivacyPreferences from './components/PrivacyPreferences';
import SiteHeader from './components/SiteHeader';
import Hero from './components/Hero';
import Section from './components/Section';
import Labs from './components/Labs';
import Research from './components/Research';
import RoomPage from './components/RoomPage';
import { eegField } from './components/Rooms';
import Background from './components/Background';
import Projects from './components/Projects';
import Contact from './components/Contact';
import SiteFooter from './components/SiteFooter';

const Vault = lazy(() => import('./components/Vault'));
import { normalizeCode } from './lib/vault-crypto';

/**
 * The homepage: tightly scoped to Software Engineering & MSc ML Research,
 * with Notebooks & Labs in a compact 3-card strip above Contact.
 */
const Home: React.FC = () => {
  const [vaultOpen, setVaultOpen] = useState(false);
  const [vaultLoading, setVaultLoading] = useState(false);
  const [vaultTab, setVaultTab] = useState<'send' | 'receive'>('send');
  const [vaultToken, setVaultToken] = useState<string | undefined>(undefined);

  const openVault = useCallback((tab: 'send' | 'receive' = 'send') => {
    setVaultToken(undefined);
    setVaultTab(tab);
    setVaultLoading(true);
    setVaultOpen(true);
  }, []);

  const handleVaultReady = useCallback(() => {
    setVaultLoading(false);
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#vault=')) {
      setVaultToken(normalizeCode(hash));
      setVaultTab('receive');
      setVaultLoading(true);
      setVaultOpen(true);
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ tab?: 'send' | 'receive' }>).detail;
      openVault(detail?.tab ?? 'send');
    };
    window.addEventListener('vault:open', onOpen as EventListener);
    return () => window.removeEventListener('vault:open', onOpen as EventListener);
  }, [openVault]);

  const handleCloseVault = useCallback(() => {
    setVaultOpen(false);
    setVaultLoading(false);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#software"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:border-[3px] focus:border-ink focus:bg-paper focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <SiteHeader path="/" />

      <main className="flex-1">
        <div id="top" className="desk-top">
          <Hero />
          <Section
            id="software"
            theme="paper"
            variant="banner"
            title={<>Built from an idea.</>}
            standfirst="Flagship software systems, browser utilities, and developer tools."
          >
            <Projects vaultLoading={vaultLoading} onOpenVault={() => openVault('send')} />
          </Section>
        </div>

        <Section
          id="about"
          theme="paper"
          variant="rail"
          title={<>A bit of background.</>}
          standfirst="How I got here, what I research, and the tools I reach for."
        >
          <Background />
        </Section>

        <Section
          id="labs"
          theme="paper"
          variant="banner"
          title={<>Notebooks &amp; Labs.</>}
          standfirst="Ongoing research, hardware modeling, and interactive 3D experiments on this domain."
        >
          <Labs />
        </Section>

        <Contact />
      </main>

      <SiteFooter />

      {/* SECURE_VAULT — zero-knowledge secret sharing */}
      {vaultOpen && (
        <Suspense fallback={null}>
          <Vault
            open={vaultOpen}
            initialTab={vaultTab}
            initialToken={vaultToken}
            onClose={handleCloseVault}
            onReady={handleVaultReady}
          />
        </Suspense>
      )}
    </div>
  );
};

/** The research room: MSc EEG research and open sketchbook experiments. */
const ResearchRoom: React.FC = () => (
  <RoomPage
    path="/research/"
    theme="brut"
    label="MSc / BIUST"
    title="Research"
    intro="What I’m researching."
    texture={eegField()}
  >
    <Research />
  </RoomPage>
);

export default function App({ path = typeof window === 'undefined' ? '/' : window.location.pathname }: { path?: string }) {
  const normalized = path.endsWith('/') ? path : path + '/';
  const modelPage = normalized === '/models/' || CAD_PAGES.some(p => p.path === normalized);
  useDetectorKey();
  const page = normalized === '/research/' ? <ResearchRoom /> : modelPage ? <CadPages path={normalized} /> : <Home />;
  return <>{page}<PrivacyPreferences /></>;
}
