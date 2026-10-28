# Araihan pilot voice recordings

These are synthetic pilot recordings, pending creative review. They are not a recording or imitation of Matias or another project contributor.

- Engine used locally to render MP3s: [Piper](https://github.com/OHF-Voice/piper1-gpl). The website distributes the rendered audio, not the engine or model.
- Spanish: [`es_ES-davefx-medium`](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_ES/davefx/medium). The upstream model card lists its dataset as CC0.
- English: [`en_US-libritts_r-medium`](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/libritts_r/medium), speaker 0. Based on [LibriTTS-R](https://www.openslr.org/141/), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribution: LibriTTS-R dataset contributors and the Rhasspy Piper voice-model contributors. Recordings are synthesized adaptations of the voice model using the Nahiara pilot scripts.
- Captions and source scripts: `/game-narration-script.json`. The text-to-file ledger is `lib/gameGuideAudio.json` in the source project.

Voice performance and pronunciation need a human listening review on the event devices before publication.

## Additional language previews

- French: [`fr_FR-siwis-medium`](https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/siwis/medium), SIWIS dataset contributors, CC BY 4.0. Synthetic adaptations of the voice model for the translated game-guide scripts.
- German: [`de_DE-thorsten-medium`](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/medium), Thorsten Voice dataset, CC0.
- Italian: [`it_IT-paola-medium`](https://huggingface.co/rhasspy/piper-voices/tree/main/it/it_IT/paola/medium), Paola Persico's Voice-Dataset-Italian; the dataset README lists CC0-1.0.
- Chinese, local preview only: [`zh_CN-huayan-medium`](https://huggingface.co/rhasspy/piper-voices/tree/main/zh/zh_CN/huayan/medium). Its upstream model card lists the dataset license as unknown. Do not publish these Chinese recordings until usage rights are confirmed or they are replaced with an approved voice.

General narration is sourced from `gameGuide` in each language JSON. Detailed quiz narration is bundled for the existing English question banks and Spanish Spain pilot. Other locales use their translated general quiz instructions and answer feedback; their country question banks have not been translated by this change.
