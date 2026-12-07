const guideAudioPreloads = new Map();

/**
 * Begins downloading every Araihan line for one language at once. The browser
 * keeps the responses in its HTTP cache, so later narration can start without
 * waiting for a network request. This is intentionally called only from /game.
 */
export function preloadGuideAudio(locale, guideAudio) {
  const audioSources = Object.values(guideAudio?.[locale] || {});
  if (!audioSources.length || typeof window === 'undefined' || typeof fetch === 'undefined') {
    return Promise.resolve([]);
  }

  const cacheKey = `${locale}:${audioSources.length}`;
  if (guideAudioPreloads.has(cacheKey)) return guideAudioPreloads.get(cacheKey);

  const preload = Promise.allSettled(
    audioSources.map(src => fetch(src, { cache: 'force-cache' }))
  );
  guideAudioPreloads.set(cacheKey, preload);
  return preload;
}

export function playGuideAudio({ Audio, audioSrc, onStatus = () => {} }) {
  if (!audioSrc || !Audio) return { started: false, stop: () => {} };
  const audio = new Audio(audioSrc);
  let active = true;
  const notify = status => { if (active) onStatus(status); };
  audio.onplaying = () => notify('speaking');
  audio.onended = () => notify('ready');
  audio.onerror = () => notify('retry');
  notify('ready');
  try {
    audio.play()?.catch(() => notify('retry'));
  } catch {
    notify('retry');
  }
  return {
    started: true,
    stop: () => { active = false; audio.pause(); audio.src = ''; },
  };
}

export const GUIDE_SPEECH_EVENT = 'aquamundi:guide-speak';

export function requestGuideSpeech({ text, locale, audioSrc }) {
  if (typeof window === 'undefined' || !text) return;
  window.dispatchEvent(new CustomEvent(GUIDE_SPEECH_EVENT, {
    detail: { text, locale, audioSrc },
  }));
}

export function speakGuide({ synthesis, Utterance, Audio, audioSrc, text, locale, onStatus, schedule = setTimeout, clear = clearTimeout }) {
  if (audioSrc && Audio) {
    synthesis?.cancel();
    const audio = new Audio(audioSrc);
    let active = true;
    const notify = status => { if (active) onStatus(status); };
    const watchdog = schedule(() => notify('retry'), 5000);
    audio.onplaying = () => { clear(watchdog); notify('speaking'); };
    audio.onended = () => { clear(watchdog); notify('ready'); };
    audio.onerror = () => { clear(watchdog); notify('retry'); };
    notify('ready');
    try { audio.play()?.catch(() => { clear(watchdog); notify('retry'); }); }
    catch { clear(watchdog); notify('retry'); }
    return () => { active = false; clear(watchdog); audio.pause(); audio.src = ''; };
  }
  if (!synthesis || !Utterance) { onStatus('unavailable'); return () => {}; }
  synthesis.cancel();
  const language = locale.replace('_', '-').split('-')[0];
  const availableVoices = synthesis.getVoices();
  const voices = availableVoices.filter(voice => voice.lang.replace('_', '-').split('-')[0] === language);
  const voice = voices.find(voice => voice.localService) || voices[0];
  if (availableVoices.length && !voice) { onStatus('unavailable'); return () => {}; }
  const utterance = new Utterance(text);
  // Some mobile browsers load their voice list after the first tap. Keep the
  // requested language on the utterance and let the browser choose its native
  // voice instead of dropping this narration as unavailable.
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang || language;
  utterance.rate = 0.95;
  let active = true;
  const notify = status => { if (active) onStatus(status); };
  const watchdog = schedule(() => notify('retry'), 5000);
  utterance.onstart = () => { clear(watchdog); notify('speaking'); };
  utterance.onend = () => { clear(watchdog); notify('ready'); };
  utterance.onerror = event => {
    clear(watchdog);
    if (event.error !== 'canceled' && event.error !== 'interrupted') notify('retry');
  };
  notify('ready');
  try { synthesis.speak(utterance); } catch { clear(watchdog); notify('retry'); }
  return () => { active = false; clear(watchdog); synthesis.cancel(); };
}
