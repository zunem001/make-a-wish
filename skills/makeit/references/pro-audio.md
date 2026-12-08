# Professional voice and sound pass

Lock the picture, narration performance and captions first. Keep the approved take intact and work from its clean stem. For new narration, use [the story and voice workflow](stories-and-voice.md) to audition a short passage, direct its emphasis and pauses, and conform the edit to the selected read. Synthetic voices respond to their supported controls such as pronunciation, pace and punctuation. Delivery notes guide a human performance.

## Spot effects against the clock

Mark visible contacts, decisions and reveals. Use the cut, the actual speech gap or the visible action as the cue. In the cue sheet, specify a global `frame` or a `shot` and local `offset`, plus the asset ID, gain, pan and a brief note. Generated cues can override their seed, pitch and duration. The event frame identifies the sound's sync point, so a swell can start before its picture cue. Put the effect's attack in a speech gap when it helps the reveal.

The [source library](../audio/library/index.json) contains original seeded recipes and four CC0 Kenney recordings. The [licence log](../audio/library/licences.csv) records origin, terms and whether credit is required. Add a locally cleared recording to the index and licence log together. Preserve its SHA-256 and identify a sync sample after decoding at 48 kHz. Compare distinct candidates at comparable loudness when the choice affects the story.

The editor can inspect the hashed recording or generated seed in the cue report. One sound can carry an entire transition. Scene entrances, breaths and pauses can carry the rest.

## Compose the bed and shape the voice

Author an instrumental bed with room for conversation. The score file specifies beats, MIDI pitches, holds, pan and level for felt tones and soft pads. The renderer writes both parts and the combined music stem, with the original tempo and key in its report. An approved external music stem can use the same mix command.

The professional mix uses gentle voice filtering, de-essing and compression. The music leaves space in the speech band and ducks around narration. Speech-to-music balance, duck depth and effect headroom are measured on the resulting stems. Fixed gain and an oversampled lookahead limiter set the master level. The default profile targets −14 LUFS and checks the WAV and final AAC encode against the loudness and peak limits. Use the target your delivery calls for. Review flagged voice windows and adjust the specific cue or gain that caused them. Tune the amount of ducking with `--duck-db` and the overall effects stem with `--effect-db`.

## Reproduce the sample pass

From the folder containing SKILL.md (`skills/makeit` in a Git checkout), use the locked voice directory produced by the [narration step](stories-and-voice.md#lock-the-voice-and-conform-the-edit). For a clean demo render, select the supplied mix in Remotion with `--audio pro`.

```sh
python scripts/pro_audio.py cues studio/src/episodes/glass-jar/sound-cues.json --plan studio/src/episodes/glass-jar/plan.json --out out/glass-jar/pro-cues
python scripts/pro_audio.py score studio/src/episodes/glass-jar/score.json --plan studio/src/episodes/glass-jar/plan.json --out out/glass-jar/pro-score
python scripts/pro_audio.py mix out/glass-jar/final-narration --bed out/glass-jar/pro-score/music.wav --fx out/glass-jar/pro-cues/sfx.wav --out out/glass-jar/pro-mix
python scripts/pro_audio.py deliver out/glass-jar/master/film.mp4 --mix out/glass-jar/pro-mix --out out/glass-jar/pro-master
```

Choose fresh output directories for each pass. The mixer saves a 48 kHz, 24-bit PCM master and the editable voice, music and effects stems. The delivery command stream-copies the picture, checks that the video packets match, verifies the final duration and measurements, and carries over the companion SRT. The JSON report records every gate.

### Compare reference audio

When you have an approved clip and corresponding voice and background stems, run `python scripts/pro_audio.py reference clip.mp4 --voice voice.wav --background background.wav --out out/reference`. Compare the encoded loudness, true peak, median balance and lower-decile balance against the same measurements for your work. Record whether the stems came from the original edit or from separation. Separation artefacts can affect the measurements. The supplied audio prompt's example reference numbers are useful context for a fast Short. Direction and thresholds can differ for a quiet fable or documentary.
