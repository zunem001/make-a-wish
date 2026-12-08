# Build a new What If episode

Scene episodes register in `studio/src/scene-index.tsx`. They can use frame-driven SVG, custom character rigs and still or video media layers on the same timeline.

## Plan the picture

1. Write the rule and the last image first. For narration or a sourced story, use the [story and sound workflow](stories-and-voice.md) to lock the premise and the read. Draw a map of the places the action actually needs.
2. Design a key view with a scale reference, stable key light and a recognizable shape for the hero prop. Review the picture in the requested portrait, square or landscape aspect.
3. Give each location a name, an anchor map and its own SVG art component. The stage occupies 1600×1000 SVG units. Define stable points such as a worktop, handrail endpoint, latch, reaction close-up or display detail. Share coordinates between the art and action when moving the anchor should move the object. Use paths, perspective lines and layered geometry to define the space.
4. Link each shot ID to the corresponding action. Each shot sees a local frame, duration, normalized progress, look and location. Put anticipation and contact on explicit frame cues. Use `rightHand` with a reachable world point when the existing rig needs to grip something. Key procedural effects on a fixed index and frame.

## Author and register

Create `studio/src/episodes/<slug>/` with `plan.json`, `locations.tsx`, `action.tsx` and `index.tsx`. See [Upfall](../studio/src/episodes/upfall/plan.json) for the contract and [its locations](../studio/src/episodes/upfall/locations.tsx) for implementation. Set the plan's unique `id`, call `defineEpisode(plan, places, actions)` and add its `Compositions` to `studio/src/scene-index.tsx`. A new location can live in its own episode.

| Field | How to use it |
| --- | --- |
| `width`, `height`, `fps` | Master canvas and frame clock. |
| `look` | `observatory` for graded dusk, `paper` for warm stock with grain, `blueprint` for a cyan technical palette, or `midnight` for amber lanterns on ink. Add more treatments in `stage.tsx`. A shot can override the default. |
| `place`, `needs`, `visible` | Name the location, required anchors and anchors that must be in frame at the storyboard key. |
| `frames`, `key`, `note` | Set the duration, local board frame and action the still needs to show. |
| `camera` | Start at `anchor`, optionally move to `to`; use `zoom`, `endZoom` and `rise` in scene units. Moves are `glide`, `hold` or `snap`. Framing keeps the view inside the authored stage and adapts to output aspect. |
| `audio`, `captions` | Use a mastered audio file inside `studio/public`. Add ordered `from` and `to` frame ranges with text; end frames are exclusive. SRT is exported automatically. Enable burned-in captions with `--captions`. |
| `assets` | Declare the character and item IDs and forms a shot may render. [Author new assets and attach them by ports](characters-and-items.md). |
| `plates` | Import local images and video as their own shots or overlays. [Extend the picture and effects](extensions.md). |

Install the pinned dependencies once with `npm ci` in `studio`, then use these commands there:

```sh
npm run typecheck
node scripts/scenes.mjs board --episode upfall --size 540x960 --out ../out/upfall/board
node scripts/scenes.mjs proof --episode upfall --start 243 --frames 88 --out ../out/upfall/proof
node scripts/scenes.mjs render --episode upfall --out ../out/upfall/master
```

For another treatment or crop, add `--look paper --size 960x540` and choose a fresh output directory. Deliberate shot treatments keep their own look. The output includes a report with frame count, size, fps, full decode and loudness for any audio. Board output includes numbered stills and a JSON map. To scrub new scenes in Remotion Studio, run `npx remotion studio src/scene-index.tsx`.

## Choose a specialist

Use the [zUn Signature catalog](https://github.com/zunem001/zunsignature/blob/v2.1.0/skills/zunsignature/references/skill-library.md) from your existing installation or as a reference. Pick the specialists whose work changes this script, set or cut.

- Use **premise workshop** to pick the first observable consequence and **scene craft** to turn that consequence into something the character does.
- Use **art direction** to define a silhouette, surface and color signal specific to this world. Use **cinematography** to map what becomes visible at each camera anchor.
- Use **motion graphics** for authored diagrams or path-driven transforms. Port the technique to the existing SVG layer; the source episode owns its animation clock.
- Use **sound design** to record or synthesize effects and place them on action cues. Use **delivery** to check each target crop, stereo master and caption boundary.
- A production can incorporate an established Three.js scene or external render through [the zUn editing workflow](https://github.com/zunem001/zunsignature/blob/v2.1.0/skills/zunsignature/references/studio.md). The What If runner itself targets editable SVG scenes.
