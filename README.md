# Make a Wish

**One brief. An original film.** Use `/makeit` to take an idea through story, visual design, animation, voice, sound and a checked video master. The agent can draw every scene in code or bring in its own images, footage, 3D and effects on the same timeline.

![Three Make a Wish films showing a girl with a glass jar, a book returning to a moth keeper, and rain rising into a glasshouse](showcase/three-films.jpg)

[Watch The Sound She Let Go](https://github.com/zunem001/make-a-wish/releases/download/v1.0.0/the-sound-she-let-go.mp4) · [Watch The Midnight Return](https://github.com/zunem001/make-a-wish/releases/download/v1.0.0/the-midnight-return.mp4) · [Watch Upfall](https://github.com/zunem001/make-a-wish/releases/download/v1.0.0/upfall.mp4)

## Install

### Claude Code and Codex

From your own project folder with Git and Node.js 22.20+:

```sh
npx --yes skills add zunem001/make-a-wish --skill makeit -a claude-code -a codex -y
```

Open a fresh agent session. Type **`/makeit`** in Claude Code or **`$makeit`** in Codex. Add `-g` to install for all your projects.

### OpenCode and the ZIP installer

Extract the [release ZIP](https://github.com/zunem001/make-a-wish/releases/download/v1.0.0/make-a-wish-v1.0.0.zip), open a terminal in the extracted folder, and run `python makeit.py install` with Python 3.10+. It installs the skills for Claude Code, Codex and OpenCode, including OpenCode's native `/makeit` command. Use `--agent opencode` for OpenCode alone and `--project /path/to/project` for a project install.

For literal `/makeit` in a terminal backed by a signed-in Codex CLI, run `python makeit.py "/makeit TEST a paper short about a broken compass"`. For another agent, point it to [the portable skill](skills/makeit/SKILL.md) with its folders intact and give it the same brief. A chat-only agent can write the script and scene plan. Video exports use a workspace with shell and render tools.

## Make a film

```text
/makeit A 25-second portrait film about a lighthouse that can hear wishes.
Make the lantern and its keeper original. Use warm ink, a close narrator,
and one bell that earns its place. Deliver 9:16 and 16:9.
```

| Request | Output |
| --- | --- |
| Topic or FULL | Playable film, editable source and requested variants |
| TEST | A finished excerpt that proves the core animation, reveal or mix |
| BRIEF | Timed script or beats, visual direction, source notes and a shot plan |

Choose the exact aspect, size, duration or language. Give the agent a style, an asset or a story constraint, or let it choose. The included studio has frame-based SVG scenes, custom cast and items, image and video layers, storyboards, narration timing, captions, and a professional audio pass. Agents can add their own React/SVG effects or composite a locally rendered layer. [Build a new scene](skills/makeit/references/new-episode.md) · [Add an art or media route](skills/makeit/references/extensions.md) · [Mix voice and effects](skills/makeit/references/pro-audio.md)

## Render a demo without an agent

Install Node/npm, FFmpeg and FFprobe, with Chrome or Chromium available. From a Git checkout or the extracted ZIP:

```sh
cd skills/makeit/studio
npm ci --ignore-scripts
node scripts/scenes.mjs render --episode glass-jar --audio pro --captions --out ./out/glass-jar
```

Use `--episode midnight-return` or `--episode upfall` for the other films. Omit `--audio pro` for those two. Add `--size 1920x1080` for an alternate frame or use `board` in place of `render` to export the shot stills to a fresh folder. The sample voices and scores ship with the project. New productions can work with authorized tools or local recordings.

To start an editable production in its own folder, run `python skills/makeit/scripts/workspace.py path/to/new-project` from the checkout. Then work in the new project's `studio/` folder.

[Code licence](LICENSE) · [Media and dependency credits](skills/makeit/CREDITS.md)
