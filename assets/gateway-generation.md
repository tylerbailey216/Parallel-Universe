# Photographic gateway

Source artwork: `The Still Room_ Parallel Universe.png` in the project root, preserved unchanged. The provided artwork is a still image. The presentation is a live, layered WebGL cinematic rather than a fixed video file: room plate, transparent foreground chair, soft contact shadow and a faint, independently timed presence shadow. Its small camera movement is 2.5D parallax (up to 3.5 degrees each way), not a reconstruction of unseen parts of the photographed room.

The room and chair assets below were prepared with the built-in image generation tool. Both layers are packed into `blender/gateway.blend`; regenerate the editable companion with `blender/build_gateway.py`. The browser owns the title, controls, lighting dips, shadows, randomized timing and audio. The source artwork's text is rebuilt as responsive HTML so it stays readable on phone screens.

## Room layer: gateway-room.png

Final prompt:

> Edit this exact monochrome cinematic room photograph as a clean background plate for an interactive title screen. Preserve the room geometry, perspective, wall wood panels, ceiling lamp, grain, lighting pool, atmosphere and entire image framing/aspect ratio. Remove ALL lettering/text/typography and dividing lines from the entire image, including title, subtitle, Demo and lower advice. Remove only the folding chair and its cast shadow from the center floor, reconstructing the empty floor naturally. Keep the ceiling light and its pool of light on the empty floor. No figures, no ghosts, no new objects, no text. Photorealistic grayscale, restrained ominous empty room, exact original camera composition. Do not brighten the dark room. Output landscape 16:9.

## Chair layer: gateway-chair.png

Final prompt (transparent background enabled):

> Extract only the empty vintage metal folding chair from this exact image as a photorealistic grayscale game foreground cutout with a genuinely transparent background. Preserve the chair's original shape, viewing angle (front with slight left side visible), aged gray metal, dark seat and tubular legs, full chair including all feet. No room, no floor, no typography, no added objects, no people. Center the full chair with a small transparent margin. No cast floor shadow because that will be a separate real-time layer. Match the dim original overhead lighting and grain. Single chair only, upright portrait composition.

## Live treatment

Light dips, shadows, title mutations and audio have separate random schedules. One title letter at a time may fade, invert or briefly become a near-match, restoring within roughly 2-5 seconds. Buttons and accessible title text stay unchanged. Automatic visuals pause in Motion: still, which is the default with prefers-reduced-motion. Hidden tabs suspend the visual timeline and stop audio; audio always requires opt-in. Intro ambient sounds continue beyond the three-cue limit used in puzzle rooms, separated by long randomized intervals and silent opportunities. No effect unlocks anything or requires the player to react.
