"use client";

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { RotateCcw, Volume2, VolumeX, CircleHelp } from 'lucide-react';
import { useTranslation } from '@/lib/useTranslation';
import { getGuideMessage } from '@/lib/gameGuide.mjs';
import { useGameVoice } from '@/hooks/useGameVoice';
import styles from './AraihanGuide.module.css';

const loadAraihanCharacter = () => import('./AraihanCharacter');
const AraihanCharacter = dynamic(loadAraihanCharacter, { ssr: false });

// Start the same module request used by the dynamic component as soon as /game mounts.
export const preloadAraihanCharacter = () => loadAraihanCharacter();

export default function GameCompanion({ gameState, petalsCollected, cardType, cardData, cardEvent, quizMessage, detailMessage, isMuted, onToggleMute, skipInitialNarration, stopInitialNarration }) {
  const { locale, messages } = useTranslation();
  const copy = messages.gameGuide;
  const [repeat, setRepeat] = useState(0);
  const [helpContext, setHelpContext] = useState(null);
  const dockRef = useRef(null);

  useEffect(() => {
    const dock = dockRef.current;
    const page = dock.closest(`.${styles.page}`);
    if (!page) return;

    const resize = () => page.style.setProperty('--game-guide-height', `${dock.offsetHeight}px`);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(dock);
    return () => {
      observer.disconnect();
      page.style.removeProperty('--game-guide-height');
    };
  }, []);

  const minionName = copy.cardNames[cardData?.id] || copy.minion;
  const context = (gameState === "flowerDetails" && detailMessage) || getGuideMessage({ state: gameState, cardType, petalCount: petalsCollected, quizMessage, copy, minionName, countryId: cardData?.country?.id });
  const message = helpContext === context ? copy.rules : context;
  const { status, speakImmediately } = useGameVoice({ message, locale, enabled: gameState !== 'intro', isMuted, repeat: `${repeat}:${cardEvent}`, skipInitialNarration, stopInitialNarration });

  return <aside ref={dockRef} className={styles.dock} data-lenis-prevent aria-label={`Araihan · ${copy.subtitle}`}>
    <div className={styles.inner}>
      <div className={styles.avatar} aria-hidden="true"><AraihanCharacter speaking={status === 'speaking'} reaction={gameState === 'flowerFormation' || gameState === 'completed' ? 'complete' : cardType} reactionEvent={cardEvent}/></div>
      <div className={styles.content}>
        <div className={styles.title}><h2>Araihan</h2><span>{status === 'speaking' ? copy.speaking : copy.subtitle}</span></div>
        <p key={message} className={styles.message} tabIndex={0} aria-live={isMuted ? 'polite' : 'off'}>{message}</p>
        <div className={styles.controls}>
          <button type="button" onClick={() => { setRepeat(value => value + 1); if (isMuted) onToggleMute(); }}><RotateCcw size={16}/>{copy.replay}</button>
          <button type="button" onClick={onToggleMute} aria-pressed={isMuted}>{isMuted ? <VolumeX size={16}/> : <Volume2 size={16}/>}{isMuted ? copy.unmute : copy.mute}</button>
          <button type="button" onClick={() => { setHelpContext(context); if (isMuted) onToggleMute(); speakImmediately(copy.rules, `/game/araihan/${locale}/rules.mp3`); setRepeat(value => value + 1); }}><CircleHelp size={16}/>{copy.help}</button>
        </div>
        {(status === 'unavailable' || status === 'retry') && <p role="status" className={styles.status}>{copy[status]}</p>}
      </div>
    </div>
  </aside>;
}
