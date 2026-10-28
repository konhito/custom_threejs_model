"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import styles from "./ParityPreview.module.css";

const ParityStage = dynamic(() => import("./ParityStage"), { ssr: false });

const stops = [
  {
    id: "parity-welcome",
    title: "A smaller guide. A wider world.",
    body: "I’m Parity. I can help you find your way around the Nahiara universe.",
  },
  {
    id: "parity-forest",
    title: "A good guide pays attention.",
    body: "I follow along as you explore, then point out a detail when there’s something worth noticing.",
  },
  {
    id: "parity-bloom",
    title: "Every path has a story.",
    body: "Books, flowers, pollinators, and places connect here. We can take them one at a time.",
  },
  {
    id: "parity-finish",
    title: "That’s the whole idea.",
    body: "I’ll stay close while you explore. Pick any path that catches your eye.",
  },
];

const bubblePositions = [
  styles.bubbleLowerRight,
  styles.bubbleUpperRight,
  styles.bubbleBloom,
  styles.bubbleUpperRight,
];

export default function ParityPreview() {
  const [activeStop, setActiveStop] = useState(0);
  const [messageOpen, setMessageOpen] = useState(true);
  const [flightReplay, setFlightReplay] = useState(0);

  useEffect(() => {
    const nodes = stops.map(({ id }) => document.getElementById(id)).filter(Boolean);
    let scheduled = false;

    const measure = (scrollY = window.scrollY) => {
      scheduled = false;
      const marker = scrollY + window.innerHeight * 0.42;
      let nextIndex = 0;
      nodes.forEach((node, index) => {
        if (node.offsetTop <= marker) nextIndex = index;
      });
      setActiveStop((current) => current === nextIndex ? current : nextIndex);
    };

    const scheduleMeasure = (scrollY) => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => measure(scrollY));
    };

    const onNativeScroll = () => scheduleMeasure(window.scrollY);
    const onLenisScroll = (event) => scheduleMeasure(event.detail?.scroll ?? window.scrollY);
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("aquamundi:lenis-scroll", onLenisScroll);
    measure();

    return () => {
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("aquamundi:lenis-scroll", onLenisScroll);
    };
  }, []);

  useEffect(() => {
    if (activeStop === 0) return;
    setMessageOpen(true);
    const timer = window.setTimeout(() => setMessageOpen(false), 5200);
    return () => window.clearTimeout(timer);
  }, [activeStop]);

  const goToStop = useCallback((index) => {
    const next = Math.max(0, Math.min(stops.length - 1, index));
    document.getElementById(stops[next].id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMessageOpen(true);
  }, []);

  const copy = stops[activeStop] ?? stops[0];

  return (
    <div className={`${styles.page} ${messageOpen ? styles.withMessage : ""}`}>
      <ParityStage activeStop={activeStop} replay={flightReplay} />

      <header className={styles.header}>
        <a className={styles.wordmark} href="/" aria-label="AquaMundi home">
          <span className={styles.wordmarkMark} aria-hidden="true">✳</span>
          <span>AquaMundi</span>
        </a>
        <div className={styles.headerRight}>
          <span className={styles.previewBadge}><span /> Field guide preview</span>
          <a className={styles.backLink} href="/experience-lab">Experience Lab <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <main>
        <section id="parity-welcome" className={`${styles.section} ${styles.hero}`}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>A little flower angel, finding her way</p>
            <h1>A smaller guide.<br /><em>A wider world.</em></h1>
            <p className={styles.lede}>
              Meet Parity: a tiny, living companion who welcomes new visitors and gently points them toward the parts of AquaMundi they might love.
            </p>
            <div className={styles.heroActions}>
              <button className={styles.primaryButton} type="button" onClick={() => goToStop(1)}>
                Follow her first flight <span aria-hidden="true">↘</span>
              </button>
              <span className={styles.scrollHint}>Or scroll and let her keep up</span>
            </div>
          </div>
          <div className={styles.heroNote} aria-hidden="true">
            <span className={styles.noteRing} />
            <span className={styles.noteText}>Grown for<br />curiosity</span>
            <span className={styles.noteNumber}>01 / 04</span>
          </div>
          <span className={styles.sideNote} aria-hidden="true">AQUAMUNDI · A LIVING ARCHIVE</span>
        </section>

        <section id="parity-forest" className={`${styles.section} ${styles.forest}`}>
          <div className={styles.forestCopy}>
            <p className={styles.kickerLight}>A guide who notices</p>
            <h2>She follows<br />your curiosity.</h2>
            <p>
              Parity stays small while you read. When a new part of the site comes into view, she glides over, takes a look, and offers one useful nudge.
            </p>
            <button className={styles.lightButton} type="button" onClick={() => goToStop(2)}>
              See the next stop <span aria-hidden="true">↘</span>
            </button>
          </div>
          <div className={styles.forestAside}>
            <span className={styles.asideLine} />
            <p>Not a pop-up to get through.</p>
            <p className={styles.asideLarge}>A small presence<br />with good timing.</p>
            <span className={styles.asideFoot}>OBSERVES THE PAGE · WAITS FOR YOU</span>
          </div>
        </section>

        <section id="parity-bloom" className={`${styles.section} ${styles.bloom}`}>
          <div className={styles.bloomHeading}>
            <p className={styles.kicker}>One universe, many paths</p>
            <h2>Follow the threads<br />that connect life.</h2>
          </div>
          <div className={styles.paths}>
            <article className={styles.pathItem}>
              <span className={styles.pathIndex}>01</span>
              <div><h3>Stories</h3><p>Meet the characters and places of Nahiara.</p></div>
              <span className={styles.pathGlyph} aria-hidden="true">↗</span>
            </article>
            <article className={styles.pathItem}>
              <span className={styles.pathIndex}>02</span>
              <div><h3>Flowers</h3><p>Discover the blooms that bring ecosystems to life.</p></div>
              <span className={styles.pathGlyph} aria-hidden="true">↗</span>
            </article>
            <article className={styles.pathItem}>
              <span className={styles.pathIndex}>03</span>
              <div><h3>Pollinators</h3><p>Follow the tiny travelers carrying the future.</p></div>
              <span className={styles.pathGlyph} aria-hidden="true">↗</span>
            </article>
          </div>
          <p className={styles.bloomFoot}>Parity moves with the page; the paths stay yours to choose.</p>
        </section>

        <section id="parity-finish" className={`${styles.section} ${styles.finish}`}>
          <div className={styles.finishCopy}>
            <p className={styles.kicker}>A first hello, not a full tour</p>
            <h2>Curiosity can<br /><em>take it from here.</em></h2>
            <p>That’s Parity’s first little flight. A real voice can come later; for now, her movement and timing do the introducing.</p>
            <button className={styles.primaryButton} type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              Fly back to the beginning <span aria-hidden="true">↗</span>
            </button>
          </div>
          <span className={styles.finishStamp} aria-hidden="true">stay<br />curious</span>
        </section>
      </main>

      <div className={styles.buddyLabel}>
        <span className={styles.liveDot} aria-hidden="true" /> Parity is exploring
        <button className={styles.replayButton} type="button" onClick={() => setFlightReplay((count) => count + 1)}>
          Replay flight <span aria-hidden="true">↗</span>
        </button>
      </div>

      <aside
        className={`${styles.message} ${bubblePositions[activeStop] ?? bubblePositions[0]} ${messageOpen ? styles.messageVisible : styles.messageHidden}`}
        aria-live="polite"
        aria-label="Parity's message"
      >
        <button className={styles.closeMessage} type="button" aria-label="Dismiss Parity's message" onClick={() => setMessageOpen(false)}>×</button>
        <span className={styles.messageLabel}>Parity says</span>
        <h2>{copy.title}</h2>
        <p>{copy.body}</p>
        {activeStop === 0 ? (
          <button className={styles.messageAction} type="button" onClick={() => goToStop(1)}>
            Show me around <span aria-hidden="true">↗</span>
          </button>
        ) : activeStop < stops.length - 1 ? (
          <button className={styles.messageAction} type="button" onClick={() => goToStop(activeStop + 1)}>
            Next stop <span aria-hidden="true">↗</span>
          </button>
        ) : (
          <button className={styles.messageAction} type="button" onClick={() => setMessageOpen(false)}>
            I’ll explore <span aria-hidden="true">↗</span>
          </button>
        )}
        <span className={styles.bubbleTail} aria-hidden="true" />
      </aside>

      <div className={styles.progress} aria-label={`Preview stop ${activeStop + 1} of ${stops.length}`}>
        {stops.map((stop, index) => (
          <button
            key={stop.id}
            type="button"
            className={index === activeStop ? styles.progressActive : ""}
            aria-label={`Go to preview stop ${index + 1}`}
            aria-current={index === activeStop ? "step" : undefined}
            onClick={() => goToStop(index)}
          />
        ))}
      </div>
    </div>
  );
}
