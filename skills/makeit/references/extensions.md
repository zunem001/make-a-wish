# Extend the picture and effects

Keep one timeline and let each shot choose the best art route. The studio supports original SVG, code-driven motion, existing footage, original image assets, and pre-rendered passes from a tool you can use. The project keeps the final captions and mix in one place.

## Code and assets

Define new art in your episode. Use SVG or a custom React component for editable paths, masks, particles, diagrams and character actions. Key random-looking variation to a fixed seed and draw from the local frame. Create a location for the action you need and use named anchors to place the camera, prop and contact. Use the existing rig where it suits the silhouette, or define your own. The cast and prop sheet can show every named form.

Build layered lighting and effects as part of the picture. For a useful visual test, compare the pre-reveal silhouette, the contact frame and the settled pose at phone size. A change of form, scale, perspective or time earns its place by clarifying the action.

## Bring in new visual tools

Render the visible shot from your tool. For example, render a Three.js or Blender camera move as local video, photograph a practical miniature, generate an original background as a still, or build a transparent image effect. Put cleared media in the studio's `public/` directory and reference it from the plan.

A shot such as this uses a whole video plate:

```json
{
  "id": "flyover",
  "picture": "plate",
  "frames": 60,
  "key": 24,
  "note": "The camera moves far enough to reveal the miniature's hidden street.",
  "plates": [
    {"kind": "video", "src": "film/flyover.mp4", "trim": 12, "fit": "cover"}
  ]
}
```

In an existing stage shot, leave the usual `place` and `camera` and add a plate over its editable art. Plates draw in array order. An image may have alpha. A transparent image with `blend: "screen"` can add light or particles; `"multiply"` can add texture. Video plates are muted so the mix and captions can follow the edit. The finished mix lives in the plan's audio field.

| Field | Use |
| --- | --- |
| `src`, `kind` | Path relative to `public/`, with kind `image` or `video`. |
| `from`, `frames` | Local shot start and duration. Omit both to cover the shot. |
| `trim` | Frames to skip from a video source at the composition clock. |
| `fit`, `opacity`, `blend` | Cover or contain, opacity from 0 to 1, and normal, screen or multiply. |

Render a board and short proof after importing media. Confirm aspect, color, visible text, the source's in and out frames and the main point of focus. For additional sizes, reframe or supply an alternate version. Carry asset provenance and licences with the editable source.
