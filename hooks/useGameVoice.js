"use client";

import { useEffect, useRef, useState } from 'react';
import { speakGuide } from '@/lib/gameSpeech.mjs';
import guideAudio from '@/lib/gameGuideAudio.json';

export function useGameVoice({ message, locale, enabled, isMuted, repeat, skipInitialNarration = false, stopInitialNarration }) {
  const [status, setStatus] = useState('ready');
  const [voiceVersion, setVoiceVersion] = useState(0);
  const shouldSkipInitialNarration = useRef(skipInitialNarration);
  useEffect(() => {
    const synthesis = window.speechSynthesis;
    const update = () => setVoiceVersion(version => version + 1);
    synthesis?.addEventListener('voiceschanged', update);
    return () => synthesis?.removeEventListener('voiceschanged', update);
  }, []);
  useEffect(() => {
    if (!enabled || isMuted || !message) return;
    if (shouldSkipInitialNarration.current) {
      shouldSkipInitialNarration.current = false;
      return;
    }
    stopInitialNarration?.();
    return speakGuide({ synthesis: window.speechSynthesis, Utterance: window.SpeechSynthesisUtterance, Audio: window.Audio, audioSrc: guideAudio[locale]?.[message], text: message, locale, onStatus: setStatus });
  }, [message, locale, enabled, isMuted, repeat, voiceVersion, stopInitialNarration]);
  useEffect(() => {
    let active = true;
    import('@/lib/soundUtils').then(({ default: sound }) => {
      if (!active || !sound.ambientGain || !sound.audioContext) return;
      const volume = isMuted ? 0 : sound.volume * (enabled && status === 'speaking' ? 0.03 : 0.15);
      sound.ambientGain.gain.setTargetAtTime(volume, sound.audioContext.currentTime, 0.15);
    });
    return () => { active = false; };
  }, [enabled, status, isMuted]);
  return enabled && !isMuted ? status : 'ready';
}
