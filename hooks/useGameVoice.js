"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { playGuideAudio, speakGuide } from '@/lib/gameSpeech.mjs';

export function useGameVoice({ message, locale, enabled, isMuted, repeat, skipInitialNarration = false, stopInitialNarration }) {
  const [status, setStatus] = useState('ready');
  const [voiceVersion, setVoiceVersion] = useState(0);
  const shouldSkipInitialNarration = useRef(skipInitialNarration);
  const directMessage = useRef(null);
  const narrationStop = useRef(null);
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
    if (directMessage.current === message) {
      directMessage.current = null;
      return;
    }
    narrationStop.current?.();
    stopInitialNarration?.();
    let active = true;
    let stop = () => {};
    import('@/lib/gameGuideAudio.json').then(({ default: guideAudio }) => {
      if (!active) return;
      stop = speakGuide({ synthesis: window.speechSynthesis, Utterance: window.SpeechSynthesisUtterance, Audio: window.Audio, audioSrc: guideAudio[locale]?.[message], text: message, locale, onStatus: setStatus });
      narrationStop.current = stop;
    });
    return () => { active = false; stop(); };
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
  const speakImmediately = useCallback((text, audioSrc) => {
    narrationStop.current?.();
    stopInitialNarration?.();
    directMessage.current = text;
    const narration = playGuideAudio({ Audio: window.Audio, audioSrc, onStatus: setStatus });
    narrationStop.current = narration.stop;
  }, [stopInitialNarration]);
  return { status: enabled && !isMuted ? status : 'ready', speakImmediately };
}
