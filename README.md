# Parallel Universe

A playable 3D hidden-object prototype: **The Still Room**. Drag to peer around the gilded frame, or use the angle slider / arrow keys. Click five misplaced keepsakes. Hints point toward an object and briefly enlarge it. Progress is stored on this browser; Enter again resets the puzzle. Sound is optional and plays collection tones.

## The gallery

The default screen is now a 3D gallery with three framed worlds. Swipe, use the previous/next buttons, or select a diamond to choose a frame. Tap the selected frame or Enter the frame to enter The Still Room. The Glass Garden and The Last Lullaby are visual teasers for future puzzles; their dialogs clearly state that they are not playable yet.

The Gallery button returns from the room without losing browser-local progress. The completion dialog also offers Return to gallery. A completed Still Room gains a gold seal and warm glow, the gallery count changes to 1 / 3, and its entry button becomes Revisit the frame. Replaying the puzzle clears that completion when Enter again is selected. Hash routes `#gallery` and `#still-room` support direct links and browser history. Screen transitions fade briefly; reduced-motion preferences disable that fade and gallery camera drift.

`node tools/gallery.cjs` verifies desktop and 9:16 gallery navigation/swiping, both teaser dialogs, room entry/return, a complete puzzle, persistence and completion markers. Room regression tools use the direct `#still-room` route.

## Play locally

### Portrait / phone controls

The phone layout is designed for portrait screens, including 9:16, with safe-area spacing for notches and home indicators. Swipe across the scene to peer horizontally and vertically. Pinch to zoom smoothly from 1× to 2.5×, or use the Peer Closer slider. Tap keepsakes to collect. Reset view restores the overview. Desktop users can also scroll over the scene to zoom.

While zoomed in, drag to pan the close-up horizontally and vertically. Two-finger movement pans while pinching. The angle slider, side buttons and optional motion controls still adjust the viewing perspective. Zooming back out recenters the pan; Reset view clears pan, angle and zoom. `node tools/camera-wall.cjs` checks zoomed panning at the angle limit, pan reversal/reset and the physical separation of the wallpaper from its backing. Those surfaces previously shared the exact same front depth, causing unintended z-fighting; the backing now sits behind the complete wall slab.

Motion off/on enables optional device-orientation controls over HTTPS. Permission is requested only when the button is tapped. Hold the phone comfortably when enabling it; Reset view recalibrates. Touching the room turns motion off so touch remains predictable. Missing sensors, denied permission, and unsupported browsers retain touch controls. This uses in-game touch gestures; browser edge navigation remains controlled by the phone/browser.

Validation: `node tools/smoke.cjs`, `node tools/collect.cjs`, and `node tools/mobile.cjs` with the local server running. Motion tests simulate sensor events and permission responses; physical iOS/Android motion feel still requires a device check.

From this folder run `python -m http.server 8766 --bind 127.0.0.1`, then visit http://127.0.0.1:8766. Serve over HTTP rather than opening index.html directly. The 3D engine is vendored in assets; Google Fonts is optional. Modern WebGL browser required.

## Blender

Open `blender/still_room.blend` in Blender 5.2. Regenerate with `"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --python blender/build_room.py`. The script creates named furniture, materials and FIND_ objects, then exports `assets/still_room.glb` and `assets/furniture.json`.

The browser now loads the Blender-authored desk and tufted chair from furniture.json, including evaluated bevels, turned legs, inset drawers and brass details. The JSON is a small static mesh interchange format used by src/room-detail.js; the complete GLB remains available for Blender/other engines. Procedural furniture is retained as a fallback if that download fails. Room architecture and props still use the browser scene in src/game.js; the companion Blender scene is not a complete visual match. Browser walnut, fabric and wallpaper surfaces are generated locally without external texture downloads.

`blender/gallery.blend` is an editable gallery companion with three frames, preview set pieces, and an instance of the room artwork. Regenerate using Blender with `--background --python blender/build_gallery.py` after generating still_room.blend. Runtime gallery art and navigation are in src/gallery.js; the native gallery scene is an art starting point rather than a rendered asset used by the browser.

## Art direction

Ornate gilded portals in a faded green gallery; miniature walnut furniture, oxblood upholstery, tarnished brass and subtle unease. The five original PNG references are preserved at the root. This first pass draws from their ornate framing; it does not yet use the reference images as finished frame textures.

## Mirrored saves

The working copy is D:\Parallel Universe. Significant passes are committed and pushed to https://github.com/tylerbailey216/Parallel-Universe. GitHub Actions publishes main to GitHub Pages when Pages is enabled for Actions. Expected play URL: https://tylerbailey216.github.io/Parallel-Universe/.

This is one evolving puzzle with no server accounts. The heart hides behind a projecting library pillar and the moth behind a hanging brass weight. Both require a side view; raycasts respect physical occlusion. Hints move to the relevant viewing side. The portrait and clock quietly change after a collection and a look away; replay resets the moment. This revised arrangement uses browser-local save key `parallel-universe-v2`, so older prototype completions do not pre-complete the new puzzle.

Run `node tools/discovery.cjs` to verify loaded Blender furniture, centered occlusion, side reveals, the look-away event and persistent progress at desktop and 9:16. Existing collection, touch and layout checks remain in tools/. Physical phone tuning remains an on-device follow-up.
