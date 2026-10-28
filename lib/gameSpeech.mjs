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
  const voices = synthesis.getVoices().filter(voice => voice.lang.replace('_', '-').split('-')[0] === language);
  const voice = voices.find(voice => voice.localService) || voices[0];
  if (!voice) { onStatus('unavailable'); return () => {}; }
  const utterance = new Utterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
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
