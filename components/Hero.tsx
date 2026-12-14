import React, { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../constants';

const HERO_DIRECTORY = [
  { key: 'work', title: 'Work', href: '#software', line: 'Apps, systems & tools.' },
  { key: 'experience', title: 'Experience', href: '#about', line: 'BIUST & Spectrum Analytics.' },
  { key: 'labs', title: 'Notebooks & Labs', href: '#labs', line: 'Research, CAD & Desk Twin.' },
  { key: 'contact', title: 'Contact', href: '#contact', line: PROFILE.email },
];

/**
 * The first screen: name and sharp positioning on the left, streamlined
 * primary directory on the right.
 *
 * The ambient drone is mounted by lib/hero-drone.ts strictly inside empty
 * canvas space so it never overlaps text or navigation links.
 */
export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setSupported('speechSynthesis' in window);
    return () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  }, []);

  useEffect(() => {
    let stop: (() => void) | undefined, gone = false;
    import('../lib/hero-drone').then(m => { if (!gone && hero.current) stop = m.mountDrone(hero.current); });
    return () => { gone = true; stop?.(); };
  }, []);

  const pronounce = () => {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance('Meh dee');
    utterance.lang = 'en-GB'; utterance.rate = .8;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => { setSpeaking(false); setMessage('Audio unavailable here. Pronounced MEH-dee.'); };
    setMessage(''); setSpeaking(true); speechSynthesis.speak(utterance);
  };

  return (
    <section data-theme="brut" className="hero" ref={hero}>
      <div className="bleed hero-grid">
        <div className="hero-who">
          <h1 className="hero-name"><small className="hero-hi">Hi, I’m </small><span>Mehdi.</span></h1>
          <div className="name-pronunciation" data-speaking={speaking}>
            <span>MEH-dee</span>
            <button
              type="button"
              disabled={!supported || speaking}
              onClick={pronounce}
              aria-label="Hear Mehdi pronounced, synthetic voice"
              title="Synthetic pronunciation"
            >
              <span className="hero-wave" aria-hidden="true"><i /><i /><i /><i /></span>
              <span>{speaking ? 'Playing…' : 'Hear it'}</span>
            </button>
            <span className="pronunciation-note">synthetic voice</span>
          </div>
          <span className="sr-only" role="status">{message}</span>
          <p className="hero-intro">
            Software engineer and MSc Computer Science researcher building full-stack systems,
            developer tools, and graph neural networks for EEG.
          </p>
        </div>

        <nav className="hero-index" aria-label="On this page">
          {HERO_DIRECTORY.map((item, i) => (
            <a
              key={item.key}
              href={item.href}
              data-det={item.title.toLowerCase()}
              style={{ '--i': i } as React.CSSProperties}
            >
              <b>{item.title}</b>
              <span>{item.line}</span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
