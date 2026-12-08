# Author characters and items

Give each design a stable ID, an identifying shape and a job in the film. Name the states that affect what the viewer sees. For example, an anxious book unfolds brass shoes, presents its brass return token, and goes back onto the shelf with a fresh stamp. Its cover and bookmark stay recognizable across these actions.

## Define reusable art

Keep the scene art and the cast or props in separate files. Export an `AssetLibrary` from the episode. A library entry supplies `kind` (`character` or `item`), its display `name`, local `bounds` as `[x,y,width,height]`, a map of named `forms`, and an SVG `art` component. The component receives the form's name, episode palette, local shot frame and a phase value for authored motion. Different identities can use different geometry and rigs. Keep common features inside each asset's art function across its poses and forms.

Each form can specify `ports` as local SVG points, for example `{ grip: [10,-30], base: [0,0] }`. Keep the coordinates beside the drawing that uses them. In the shot plan, declare assets and their permitted forms:

```json
{"assets":[{"id":"keeper","forms":["stamping"]},{"id":"moon-stamp","forms":["ready","pressed"]}]}
```

Give the library to `defineEpisode(plan, places, actions, library)`. In the shot action use `context.asset(id, form, pose)` to get an instance and render `<Asset instance={instance} look={context.look} frame={context.frame} />`. The pose's `at` is a world point and its optional fields are `angle` in degrees, `scale`, `flip` (horizontal) and `phase`. The scene preflight checks IDs, permitted forms and static port bounds. The action fails on an undeclared form or missing port.

## Attach at the point that matters

```tsx
const moth = c.asset('keeper', 'stamping', {at: [855, 650], scale: .89});
const stamp = attachAsset(
  c.asset('moon-stamp', 'ready', {at: [0, 0], angle: -10}),
  'handle',
  assetPoint(moth, 'grip'),
);
```

`assetPoint` converts a local port to a stage coordinate through the instance transform. `attachAsset` positions one port at a given stage point. For a stamp hit, switch the target from an eased approach to the book's seal when the stamp lands. For a handoff, hold both items on the same point during contact and transfer ownership at an explicit frame. An animated contour or limb that moves away from its registered point needs a form or pose that places the port at the intended geometry. Check the first held frame, contact and release in the proof.

## Review the designs

```sh
node scripts/scenes.mjs assets --episode midnight-return --out ../out/midnight-return/cast-and-props
node scripts/scenes.mjs board --episode midnight-return --out ../out/midnight-return/board
node scripts/scenes.mjs proof --episode midnight-return --start 345 --frames 115 --out ../out/midnight-return/stamp-proof
```

The sheet shows each form. The board's shot records list the permitted forms for each shot, so visual continuity can be compared against the art. Render a widescreen or vertical variant to check that the size difference between cast and object still reads. The sample provides an original [book and moth cast](../studio/src/episodes/midnight-return/cast.tsx), [two hero objects](../studio/src/episodes/midnight-return/props.tsx) and [the clocked contact in the action](../studio/src/episodes/midnight-return/action.tsx).
