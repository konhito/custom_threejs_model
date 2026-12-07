"use client";
import { useState, useCallback, useRef } from "react";
import { collectPetal, replayCountry } from "@/lib/gameRules.mjs";

export function useGameHandlers({ selectedCountry, setSelectedCountry, hasGuardian, setHasGuardian, setPetalsCollected, setCollectedPetals, setGameState, setShowIntro, addCompletedFlower, countriesData, completedFlowers }) {
  const petalNumbers = useRef([]);
  const [lastCardType, setLastCardType] = useState(null);
  const [lastCardData, setLastCardData] = useState(null);
  const [cardEvent, setCardEvent] = useState(0);

  const handlePetalCollected = useCallback((number) => {
    petalNumbers.current = collectPetal(petalNumbers.current, number);
    setPetalsCollected(petalNumbers.current.length);
  }, [setPetalsCollected]);

  const handleMinionRevealed = useCallback(() => {
    if (hasGuardian) {
      setHasGuardian(false);
      return "protected";
    }
    petalNumbers.current = [];
    setPetalsCollected(0);
    setCollectedPetals([]);
    return "reset";
  }, [hasGuardian, setHasGuardian, setPetalsCollected, setCollectedPetals]);

  const handleGuardianActivated = useCallback(() => {
    setHasGuardian(true);
  }, [setHasGuardian]);

  const handleFlowerComplete = useCallback(() => {
    // After flower formation animation, go to detail reveal
    setGameState("flowerDetails");
  }, [setGameState]);

  const handleFlowerDetailsComplete = useCallback(() => {
    // After detail reveal, go to quiz
    setGameState("quiz");
  }, [setGameState]);

  const handleQuizComplete = useCallback((score, total, isPerfect) => {
    if (selectedCountry) {
      if (typeof window !== "undefined") {
        import("@/lib/soundUtils").then((m) => m.default.play("victory")).catch(() => {});
      }
      addCompletedFlower(selectedCountry.id);
      setGameState("globeAnimation");
      setTimeout(() => setGameState("completed"), 4000);
    }
  }, [selectedCountry, addCompletedFlower, setGameState]);

  const handleRestart = useCallback(() => {
    const newCountry = replayCountry(countriesData, selectedCountry?.id, completedFlowers);

    setSelectedCountry(newCountry);
    setGameState("playing");
    petalNumbers.current = [];
    setPetalsCollected(0);
    setHasGuardian(false);
    setCollectedPetals([]);
    setShowIntro(false);
    setLastCardType(null);
    setLastCardData(null);
  }, [selectedCountry, setSelectedCountry, countriesData, completedFlowers, setGameState, setPetalsCollected, setHasGuardian, setCollectedPetals, setShowIntro]);

  const handleCardTypeChange = useCallback((type, data) => {
    setCardEvent(event => event + 1);
    setLastCardType(type);
    setLastCardData(data);
  }, []);

  return {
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
  };
}
