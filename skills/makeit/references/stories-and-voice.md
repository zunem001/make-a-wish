# Story, voice and sound

Start with the image the viewer meets, the question it raises, and the final image that answers it. Choose the most specific version of the premise. Give someone a concrete want, a cost or a deadline, and a decision that changes the outcome. Write the opening and closing before drafting the middle.

## Pick a story lane

**Hypothetical.** Establish one fictional rule and show it working. Give the consequence a face, an object or a place. A quiet opening can still create an urgent question. In *The Sound She Let Go*, a laugh in a jar draws us in. The decision to open it gives the closing jar a new meaning. Verify any real claim you use and keep the invented premise clear.

**True short.** Find the event or mechanism first. Put the sources beside each factual claim and establish independence by reading both. Name where sources disagree. Qualify or omit disputed claims and identify dramatization. The story validator checks for two source hosts for each verified claim and a supported turn or reveal. Editorial review establishes whether those sources actually support the script. Use the pace, title and visuals the brief asks for. The supplied flagship prompt's rapid 60-second shape is one option for a true Short.

## Check the draft

- Read the beats in order. Connect each with **because**, **but** or **so** and write why it belongs there. If a beat simply follows the last, replace it with a consequence or a new obstacle.
- Read the last sentence of each beat. Each should open a question, raise the cost or make the viewer wait for an action to finish. Hold the full answer until the picture can show it.
- Put evidence before explanation. Show the boat approaching the rocks before explaining the price of summoning the bell. Give the reveal one clear action and the closing one new picture.
- Read the script at performance pace. Record where to lean in, where to give a short line room and what to leave quiet. Keep the narrator in one perspective. Shorten lines that require a breath or flatten the question.
- Judge the first image, hook, causal chain, pull, turn, payoff and closing image. Rerun the weakest beat after a change. Keep the scoring notes with the project when they help explain a revision.

## Lock the voice and conform the edit

Create a story JSON with the title, profile, fps, premise, central question, opening and payoff images, and beats. Copy the structure of [the included story](../studio/src/episodes/glass-jar/story.json). On each beat, declare the spoken `line`, the `picture`, a `read` note for the performer, the incoming causal `link` and the question or consequence that `opens` at its end. `speed` and `pauseMs` are optional. A pronunciation spelling can go in `say` while keeping the audience-facing caption in `line`. For factual claims, put the IDs in `claims` on the relevant beats and the sources, statement and status in `facts`. Record any qualification in `framing` and speak it where required.

Run from the directory containing the skill's SKILL.md, which is `skills/makeit` in a Git checkout. `--take-dir` accepts one WAV named after each beat ID. For an offline synthetic read, use `--model` and `--voices` with local Kokoro ONNX files, and choose a stock voice with `--voice`. The shipped example includes a final mix so it renders without the model. Python needs NumPy and SciPy for the audio commands. The local synthetic path also needs the optional kokoro-onnx package. [Model and voice files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)

```sh
python scripts/story.py validate studio/src/episodes/glass-jar/story.json
python scripts/story.py narrate studio/src/episodes/glass-jar/story.json --take-dir /path/to/recorded-takes --out out/my-narration
python scripts/story.py conform studio/src/episodes/glass-jar/story.json --timing out/my-narration/timing.json --draft studio/src/episodes/glass-jar/draft.json --out out/my-plan.json
```

In the draft picture plan, match each shot ID to the corresponding beat. Use `keyRatio` to choose a board frame as a fraction of the locked shot. Conform converts it to a local frame and places caption cues over the measured take. Use the conformed file as the episode's `plan.json`. Its captions use phrase-level timing. When a brief needs word highlighting, align the actual approved take first. A text word count is useful for estimating duration before a read.

## Sound that leaves room for the story

For a professional pass with licensed or seeded effects, editable scoring, speech balance and an encoded delivery gate, use [the professional voice and sound pass](pro-audio.md).

Build separate voice, ambience or music, and effects tracks. Choose one sound the viewer can recognize when it returns. Use a short attack to announce a change, and let the atmosphere carry quieter stretches. In a calm cut, the strongest moment can be the gap before an answer. Spot the important effects against the picture and speech, and move competing effects into pauses.

```sh
python scripts/narration_mix.py out/my-narration --bed out/bed.wav --effects out/effects.wav --out out/my-mix
```

The mixer keeps narration in the center, ducks the bed and effects during speech, and masters the stereo mix with two-pass FFmpeg loudness normalization. The report flags speech windows where combined background energy comes within the chosen margin. Listen to the sensitive words after fixing flags. Place the mix in the episode's public audio path, render, then inspect the final MP4's decoded loudness, peak, pacing and captions. Keep a clean voice, bed and effects with the editable project.
