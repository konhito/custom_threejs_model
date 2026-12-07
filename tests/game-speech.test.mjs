import test from 'node:test';
import assert from 'node:assert/strict';
import { playGuideAudio, speakGuide } from '../lib/gameSpeech.mjs';

function fixture(voices = [{lang:'es-ES',localService:true}]) {
  const statuses = [];
  const synthesis = { cancels:0, cancel(){this.cancels++;}, getVoices:()=>voices, speak(utterance){this.utterance=utterance;} };
  const timers = new Map();
  return { synthesis, statuses, timers, options:{ synthesis, Utterance:class {constructor(text){this.text=text;}}, text:'¡Hola!', locale:'es', onStatus:status=>statuses.push(status), schedule:callback=>{timers.set(1,callback);return 1;}, clear:id=>timers.delete(id) } };
}

test('narration uses the requested language and responds to playback', () => {
  const {synthesis,statuses,timers,options}=fixture();
  const stop=speakGuide(options);
  assert.equal(synthesis.utterance.lang,'es-ES');
  synthesis.utterance.onstart();
  assert.equal(statuses.at(-1),'speaking');
  assert.equal(timers.size,0);
  synthesis.utterance.onend();
  assert.equal(statuses.at(-1),'ready');
  stop();
  assert.equal(synthesis.cancels,2);
  synthesis.utterance.onerror({error:'network'});
  assert.equal(statuses.at(-1),'ready');
});

test('a late-loading voice list still speaks with the requested language', () => {
  const {synthesis,statuses,options}=fixture([]);
  speakGuide(options);
  assert.equal(synthesis.utterance.lang,'es');
  assert.equal(synthesis.utterance.voice,undefined);
  assert.equal(statuses.at(-1),'ready');
});

test('a populated voice list without the requested language never falls back to English', () => {
  const {synthesis,statuses,options}=fixture([{lang:'en-US'}]);
  speakGuide(options);
  assert.equal(statuses.at(-1),'unavailable');
  assert.equal(synthesis.utterance,undefined);
});

test('blocked playback and network errors expose a retry action', () => {
  const {synthesis,statuses,timers,options}=fixture();
  const stop=speakGuide(options);
  timers.get(1)();
  assert.equal(statuses.at(-1),'retry');
  synthesis.utterance.onerror({error:'not-allowed'});
  assert.equal(statuses.at(-1),'retry');
  stop();
  assert.equal(timers.size,0);
});

test('bundled narration works without device voices and stops on mute or navigation', () => {
  const {statuses,timers,options}=fixture([]);
  let player;
  class Audio {
    constructor(src){this.src=src;player=this;}
    play(){return Promise.resolve();}
    pause(){this.paused=true;}
  }
  const stop=speakGuide({...options,Audio,audioSrc:'/game/araihan/es/welcome.mp3'});
  assert.equal(player.src,'/game/araihan/es/welcome.mp3');
  player.onplaying();
  assert.equal(statuses.at(-1),'speaking');
  player.onended();
  assert.equal(statuses.at(-1),'ready');
  stop();
  assert.equal(player.paused,true);
  assert.equal(timers.size,0);
  player.onerror();
  assert.equal(statuses.at(-1),'ready');
});

test('welcome narration can begin directly from the Play tap on mobile', () => {
  let player;
  class Audio {
    constructor(src) { this.src = src; player = this; }
    play() { this.played = true; return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const narration = playGuideAudio({ Audio, audioSrc: '/game/araihan/en/welcome.mp3' });
  assert.equal(narration.started, true);
  assert.equal(player.played, true);
  narration.stop();
  assert.equal(player.paused, true);
});
