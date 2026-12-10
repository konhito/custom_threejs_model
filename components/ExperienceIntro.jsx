"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import Snowfall from "react-snowfall";
import Navigation from "./Navigation";
import PollinatorConference from "./PollinatorConference";
import ImageGallery from "./ImageGallery";
import { BentoDemo } from "./BentoDemo";
import CurvedLoop from "./CurvedLoop";
import FieldOutro from "./FieldOutro";
import PageLoader from "./PageLoader";
import { MusicToggleButton } from "./MusicToggleButton";
import { useTranslation } from "../lib/useTranslation";
import styles from "./ExperienceIntro.module.css";

const IntroCanvas = dynamic(() => import("./ExperienceIntroGLB"), { ssr: false });
const Globe = dynamic(() => import("./Globe"), { ssr: false });

export default function ExperienceIntro() {
  const [showCinematic, setShowCinematic] = useState(null);
  const [cinematicReady, setCinematicReady] = useState(false);
  const [mountainReady, setMountainReady] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [opened, setOpened] = useState(false);
  const [progress, setProgress] = useState(0);
  const [globeVisible, setGlobeVisible] = useState(false);
  const globeSectionRef = useRef(null);
  const { t, isLoading: translationsLoading } = useTranslation();
  const markCinematicReady = useCallback(() => setCinematicReady(true), []);

  useEffect(() => {
    if (opened) return;
    const timeout = window.setTimeout(() => setOpened(true), 12000);
    return () => window.clearTimeout(timeout);
  }, [opened]);
  useEffect(() => {
    if (opened || showCinematic !== false) return;
    let active = true;
    const mountain = new Image();
    mountain.src = "/experience/mountain-mobile.webp";
    const settle = () => { if (active) setMountainReady(true); };
    mountain.decode().then(settle, settle);
    return () => { active = false; };
  }, [opened, showCinematic]);
  useEffect(() => {
    if (opened || translationsLoading) return;
    let active = true;
    Promise.allSettled([
      document.fonts.load('2rem "Agustina Signature"', t("home.brandName")),
      document.fonts.load('600 3rem "Cormorant Garamond"', `${t("home.heroTitle")} ${t("home.heroTitleLine2")}`),
      document.fonts.load('italic 1.2rem "Cormorant Garamond"', t("home.heroSubtitle")),
    ]).then(() => { if (active) setFontsReady(true); });
    return () => { active = false; };
  }, [opened, t, translationsLoading]);
  useEffect(() => {
    if (!translationsLoading && fontsReady && (showCinematic ? cinematicReady : showCinematic === false && mountainReady)) {
      setOpened(true);
    }
  }, [cinematicReady, fontsReady, mountainReady, showCinematic, translationsLoading]);
  useEffect(() => {
    const desktop = window.matchMedia("(width > 700px) and (height > 500px)");
    const update = () => setShowCinematic(desktop.matches);
    update();
    desktop.addEventListener("change", update);
    return () => desktop.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!showCinematic) return;
    const readNativeProgress = (scrollY = window.scrollY) => {
      const introDistance = Math.max(1, window.innerHeight * 2.2);
      // Keep reporting after the intro ends so the held cloud can crossfade
      // into the globe section instead of cutting away at the section boundary.
      const nextProgress = Math.max(0, scrollY / introDistance);
      window.dispatchEvent(new CustomEvent("aquamundi:intro-scroll", { detail: { progress: nextProgress } }));
      return nextProgress;
    };
    const onLenisScroll = (event) => setProgress(readNativeProgress(event.detail?.scroll));
    const onNativeScroll = () => setProgress(readNativeProgress());
    window.addEventListener("aquamundi:lenis-scroll", onLenisScroll);
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    setProgress(readNativeProgress());
    return () => {
      window.removeEventListener("aquamundi:lenis-scroll", onLenisScroll);
      window.removeEventListener("scroll", onNativeScroll);
    };
  }, [showCinematic]);
  useEffect(() => {
    if (!showCinematic) return;
    const section = globeSectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setGlobeVisible(entry.isIntersecting));
    observer.observe(section);
    return () => observer.disconnect();
  }, [showCinematic]);
  const introFade = Math.min(1, Math.max(0, (progress - 0.04) / 0.16));
  const snowFade = Math.min(1, Math.max(0, (progress - 0.92) / 0.18));
  // The cloud has its own scroll interval before the globe section begins.
  const sceneFade = Math.min(1, Math.max(0, (progress - 1.02) / 0.28));
  const sceneOpacity = globeVisible ? 0 : 1 - sceneFade;
  return (
    <>
      <PageLoader isLoading={!opened} />
      {showCinematic && <div className={styles.snow} aria-hidden="true" style={{ opacity: (1 - snowFade) * sceneOpacity }}>
        <Snowfall snowflakeCount={150} color="#dceaf4" radius={[0.25, 1.35]} speed={[0.12, 0.55]} wind={[-0.15, 0.2]} />
      </div>}
      <Navigation />
      <div className="fixed bottom-6 left-6 z-50">
        <MusicToggleButton autoPlay />
      </div>
      <main id="main-content" tabIndex={-1}>
      <section className={styles.experience}>
        {showCinematic && <div className={styles.canvas} style={{ opacity: sceneOpacity }}><IntroCanvas onReady={markCinematicReady} /></div>}
        <header className={styles.chrome} style={showCinematic ? { opacity: sceneOpacity } : undefined}>
          {!translationsLoading && <a href="/" className={styles.wordmark} aria-label={t("nav.homeAriaLabel")}>
            {t("home.brandName")}
          </a>}
        </header>
        {!translationsLoading && <div className={`${styles.copy} ${styles.introCopy}`} style={showCinematic ? { opacity: (1 - introFade) * sceneOpacity, transform: `translate(-50%, ${introFade * -2}vh)` } : undefined}>
          <p className={styles.heroEyebrow}>{t("home.heroSubtitle")}</p>
          <h1 className={styles.heroHeading}>
            <span>{t("home.heroTitle")}</span>{" "}
            <span>{t("home.heroTitleLine2")}</span>
          </h1>
          <a className={styles.gameLink} href="/game">{t("home.cardGameCta")} <span aria-hidden="true">→</span></a>
        </div>}
        <div className={styles.spacer} aria-hidden="true" />
      </section>

      <div className={styles.cloudBridge} aria-hidden="true" />

      <div className="relative min-h-screen bg-white">
        <div aria-label={translationsLoading ? undefined : t("home.experienceAriaLabel")} className="home-experience relative">
          <PollinatorConference />
          <section ref={globeSectionRef} id="globe-section" className="home-archive-section relative w-full py-20 md:py-28">
            <div className="min-h-[70vh] flex items-center justify-center">
              <div className="relative w-[92%] max-w-[1320px] h-[78vh] max-h-[820px] overflow-hidden rounded-[14px] bg-[#eaf0e9]">
                <Globe showOvalBorder={false} showBackground animateEntry={false} />
              </div>
            </div>
          </section>
          <section className="home-archive-loop relative w-full">
            <CurvedLoop marqueeText={t("home.marqueeText")} speed={2} curveAmount={160} direction="left" interactive className="font-serif" />
          </section>
          <section className="home-library-section relative w-full py-20 md:py-28">
            {!translationsLoading && <div className="landing-section-heading">
              <p>{t("home.booksName")}</p>
              <h2>{t("landing.bookTitle")}</h2>
              <span>{t("home.booksDesc")}</span>
            </div>}
            <ImageGallery />
          </section>
          <section className="home-paths-section relative w-full pb-20 md:pb-28">
            {!translationsLoading && <div className="landing-section-heading">
              <p>{t("home.exploreName")}</p>
              <h2>{t("landing.continueJourney")}</h2>
              <span>{t("landing.journeyText")}</span>
            </div>}
            <BentoDemo />
          </section>
        </div>
        <FieldOutro />
      </div>
      </main>
    </>
  );
}
