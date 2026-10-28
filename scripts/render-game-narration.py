"""Build frozen game audio with Piper; the website needs no TTS server."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile
import wave

from piper import PiperVoice, SynthesisConfig

parser = argparse.ArgumentParser()
parser.add_argument('--models', type=Path, required=True)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
lines = json.loads((root / 'public/game-narration-script.json').read_text(encoding='utf8'))
assert lines and len({(line['locale'], line['id']) for line in lines}) == len(lines)
models={'es':'es_ES-davefx-medium','en':'en_US-libritts_r-medium','fr':'fr_FR-siwis-medium','de':'de_DE-thorsten-medium','it':'it_IT-paola-medium'}
# Chinese uses device speech until a voice with confirmed usage rights is approved.
manifest = {locale:{} for locale in [*models, 'zh']}
previous = json.loads((root / 'lib/gameGuideAudio.json').read_text(encoding='utf8'))
for locale, model in models.items():
    voice = PiperVoice.load(str(args.models / (model + '.onnx')))
    out = root / 'public/game/araihan' / locale
    out.mkdir(parents=True, exist_ok=True)
    selected = [line for line in lines if line['locale'] == locale]
    for index, line in enumerate(selected, 1):
        assert re.fullmatch(r'[A-Za-z0-9-]+', line['id'])
        target = out / (line['id'] + '.mp3')
        source = f'/game/araihan/{locale}/{target.name}'
        if not target.exists() or previous.get(locale, {}).get(line['text']) != source:
            with tempfile.TemporaryDirectory() as temp:
                wav_path = Path(temp) / 'speech.wav'
                # Strip decorative symbols from speech, retaining the exact caption in the ledger.
                spoken = re.sub(r'[^\w\s.,:;!?¡¿’\-…。、，！？：；áéíóúüñÁÉÍÓÚÜÑ]', '', line['text'])
                with wave.open(str(wav_path), 'wb') as wav:
                    voice.synthesize_wav(spoken, wav, syn_config=SynthesisConfig(speaker_id=0, length_scale=1.05))
                with wave.open(str(wav_path), 'rb') as wav:
                    assert wav.getnframes() > wav.getframerate() // 4, line['id']
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav_path), '-codec:a', 'libmp3lame', '-b:a', '80k', str(target)], check=True)
        assert target.stat().st_size > 1000, target
        manifest[locale][line['text']] = source
        if index % 10 == 0 or index == len(selected):
            print(f'{locale}: {index}/{len(selected)}', flush=True)
    (root / 'lib/gameGuideAudio.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
