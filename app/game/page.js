"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import GameBoard from "@/components/game/GameBoard";
import FlowerFormation from "@/components/game/FlowerFormation";
import PageLoader from "@/components/PageLoader";
import GameCompanion, { preloadAraihanCharacter } from "@/components/game/AraihanGuide";
import companionStyles from "@/components/game/AraihanGuide.module.css";
import { hasAllPetals } from "@/lib/gameRules.mjs";
import { countriesData } from "@/lib/gameData";
import { useTranslation, getCurrentLocale, locales } from "@/lib/useTranslation";
import { useGameLoader } from "@/hooks/useGameLoader";
import { useGamePersistence } from "@/hooks/useGamePersistence";
import { useGameHandlers } from "@/hooks/useGameHandlers";
import { useGameAudio } from "@/hooks/useGameAudio";
import { useGameAssets } from "@/hooks/useGameAssets";
import { useGameShare } from "@/hooks/useGameShare";
import MuteButton from "@/components/game/MuteButton";
import GameBackground from "@/components/game/GameBackground";
import GameIntroScreen from "@/components/game/GameIntroScreen";
import GlobeAnimation from "@/components/game/GlobeAnimation";
import VictoryScreen from "@/components/game/VictoryScreen";
import FlowerDetailsReveal from "@/components/game/FlowerDetailsReveal";
import PollinatorQuiz from "@/components/game/PollinatorQuiz";
import { playGuideAudio, preloadGuideAudio } from "@/lib/gameSpeech.mjs";
import guideAudio from "@/lib/gameGuideAudio.json";

export default function GamePage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { preloadAraihanCharacter(); }, []);
  const { locale, isLoading: translationsLoading } = useTranslation();
  useEffect(() => {
    // Keep narration responsive: once the game route is open, preload every
    // line for the selected language concurrently without delaying gameplay.
    preloadGuideAudio(locale, guideAudio);
  }, [locale]);
  const searchParams = useSearchParams();
  useEffect(() => {
    const requestedLocale = searchParams?.get("lang");
    if (locales.includes(requestedLocale) && getCurrentLocale() !== requestedLocale) {
      document.cookie = `NEXT_LOCALE=${requestedLocale};path=/;max-age=86400;samesite=lax`;
      window.location.reload();
    }
  }, [searchParams]);
  useEffect(() => {
    document.documentElement.lang = locale;
    return () => { document.documentElement.lang = "en"; };
  }, [locale]);

  // Core game state
  const [gameState, setGameState] = useState("intro");
  const [petalsCollected, setPetalsCollected] = useState(0);
  const [hasGuardian, setHasGuardian] = useState(false);
  const [collectedPetals, setCollectedPetals] = useState([]);
  const [quizMessage, setQuizMessage] = useState("");
  const [welcomeNarrationStarted, setWelcomeNarrationStarted] = useState(false);
  const welcomeNarrationStop = useRef(null);
  const stopWelcomeNarration = useCallback(() => {
    welcomeNarrationStop.current?.();
    welcomeNarrationStop.current = null;
  }, []);
  useEffect(() => stopWelcomeNarration, [stopWelcomeNarration]);

  // Hooks
  const { isLoading } = useGameLoader();
  const { markIntroSeen, completedFlowers, addCompletedFlower, selectedCountry, setSelectedCountry } = useGamePersistence();
  const { isMuted, toggleMute } = useGameAudio();
  const { isLoadingAssets, showStartButton, handleStartButtonClick } = useGameAssets({ selectedCountry, setGameState });
  const { isSharing, handleShare } = useGameShare({ selectedCountry });
  const {
    lastCardType,
    lastCardData,
    cardEvent,
    handlePetalCollected,
    handleMinionRevealed,
    handleGuardianActivated,
    handleFlowerComplete,
    handleFlowerDetailsComplete,
    handleQuizComplete,
    handleRestart,
    handleCardTypeChange,
  } = useGameHandlers({
    selectedCountry,
    setSelectedCountry,
    hasGuardian,
    setHasGuardian,
    setPetalsCollected,
    setCollectedPetals,
    setGameState,
    setShowIntro: markIntroSeen,
    addCompletedFlower,
    countriesData,
    locale,
  });

  useEffect(() => {
    if (gameState !== "playing" || !hasAllPetals(petalsCollected)) return;
    const timer = setTimeout(() => setGameState("flowerFormation"), 1800);
    return () => clearTimeout(timer);
  }, [gameState, petalsCollected]);

  // Check for country parameter in URL
  useEffect(() => {
    if (locale === "es") setSelectedCountry(countriesData.find(c => c.id === "SPAIN"));
  }, [locale, setSelectedCountry]);

  useEffect(() => {
    const countryParam = searchParams?.get('country');
    if (countryParam && !isLoading && (locale !== "es" || countryParam === "SPAIN")) {
      const country = countriesData.find(c => c.id === countryParam);
      if (country) {
        setSelectedCountry(country);
        setGameState(searchParams.get('view') === 'quiz' ? 'quiz' : 'flowerDetails');
      }
    }
  }, [searchParams, isLoading, locale, setSelectedCountry]);

  if (!mounted || translationsLoading) return <PageLoader isLoading />;

  const startGame = () => {
    stopWelcomeNarration();
    const narration = playGuideAudio({
      Audio: window.Audio,
      audioSrc: `/game/araihan/${locale}/welcome.mp3`,
      onStatus: status => { if (status === "retry") setWelcomeNarrationStarted(false); },
    });
    welcomeNarrationStop.current = narration.stop;
    setWelcomeNarrationStarted(narration.started);
    markIntroSeen();
    handleStartButtonClick();
  };

  return (
    <div className={`${companionStyles.page} min-h-screen relative overflow-x-hidden overflow-y-auto ${gameState === "playing" ? "bg-[#174538] text-white" : gameState === "completed" ? "text-black" : "bg-black text-white"}`}>
      <PageLoader isLoading={isLoading} />

      <GameBackground isLoading={isLoading} />

      {showStartButton && gameState === "intro" && <GameIntroScreen onStart={startGame} />}

      {gameState === "intro" && <MuteButton isMuted={isMuted} onToggle={toggleMute} gameState={gameState} isLoadingAssets={isLoadingAssets} />}

      {!isLoading && gameState !== "intro" && <GameCompanion gameState={gameState} petalsCollected={petalsCollected} cardType={lastCardType} cardData={lastCardData} cardEvent={cardEvent} quizMessage={quizMessage} isMuted={isMuted} onToggleMute={toggleMute} skipInitialNarration={welcomeNarrationStarted} stopInitialNarration={stopWelcomeNarration} />}

      <div className={`${companionStyles.scenes} relative z-10 container mx-auto px-2 py-2 md:py-4 ${gameState === "playing" ? "min-h-screen" : "h-screen"} flex flex-col`}>

        {gameState === "playing" && selectedCountry && (
          <div className="w-full flex-1 flex flex-col overflow-visible">
            <GameBoard
              country={selectedCountry}
              petalsCollected={petalsCollected}
              hasGuardian={hasGuardian}
              isMuted={isMuted}
              onToggleMute={toggleMute}
              onPetalCollected={handlePetalCollected}
              onMinionRevealed={handleMinionRevealed}
              onGuardianActivated={handleGuardianActivated}
              onCardTypeChange={handleCardTypeChange}
              onPetalsCollectedUpdate={setCollectedPetals}
            />
          </div>
        )}

        {gameState === "flowerFormation" && selectedCountry && (
          <FlowerFormation
            country={selectedCountry}
            onComplete={handleFlowerComplete}
            collectedPetals={collectedPetals}
          />
        )}

        {gameState === "flowerDetails" && selectedCountry && (
          <FlowerDetailsReveal
            country={selectedCountry}
            onComplete={handleFlowerDetailsComplete}
          />
        )}

        {gameState === "quiz" && selectedCountry && (
          <PollinatorQuiz
            country={selectedCountry}
            onComplete={handleQuizComplete}
            onGuideMessage={setQuizMessage}
          />
        )}

        {gameState === "globeAnimation" && <GlobeAnimation country={selectedCountry} />}

        {gameState === "completed" && selectedCountry && (
          <VictoryScreen
            selectedCountry={selectedCountry}
            completedFlowers={completedFlowers}
            onRestart={handleRestart}
            onShare={handleShare}
            isSharing={isSharing}
          />
        )}
      </div>
    </div>
  );
}
