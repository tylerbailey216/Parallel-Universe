# Parallel Universe

A playable 3D hidden-object prototype: **The Still Room**. Drag to peer around the gilded frame, or use the angle slider / arrow keys. Click five misplaced keepsakes. Hints point toward an object and briefly enlarge it. Progress is stored on this browser; Enter again resets the puzzle. Sound is optional and plays collection tones.

## Play locally

### Portrait / phone controls

The phone layout is designed for portrait screens, including 9:16, with safe-area spacing for notches and home indicators. Swipe across the scene to peer horizontally and vertically. Pinch to zoom smoothly from 1× to 2.5×, or use the Peer Closer slider. Tap keepsakes to collect. Reset view restores the overview. Desktop users can also scroll over the scene to zoom.

Motion off/on enables optional device-orientation controls over HTTPS. Permission is requested only when the button is tapped. Hold the phone comfortably when enabling it; Reset view recalibrates. Touching the room turns motion off so touch remains predictable. Missing sensors, denied permission, and unsupported browsers retain touch controls. This uses in-game touch gestures; browser edge navigation remains controlled by the phone/browser.

Validation: `node tools/smoke.cjs`, `node tools/collect.cjs`, and `node tools/mobile.cjs` with the local server running. Motion tests simulate sensor events and permission responses; physical iOS/Android motion feel still requires a device check.

From this folder run `python -m http.server 8766 --bind 127.0.0.1`, then visit http://127.0.0.1:8766. Serve over HTTP rather than opening index.html directly. The 3D engine is vendored in assets; Google Fonts is optional. Modern WebGL browser required.

## Blender

Open `blender/still_room.blend` in Blender 5.2. Regenerate with `"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --python blender/build_room.py`. The script creates named furniture, materials and FIND_ objects, then exports assets/still_room.glb. This is an editable companion blockout; the current browser scene is procedural in src/game.js. GLB integration and detailed sculpted assets are future art passes.

## Art direction

Ornate gilded portals in a faded green gallery; miniature walnut furniture, oxblood upholstery, tarnished brass and subtle unease. The five original PNG references are preserved at the root. This first pass draws from their ornate framing; it does not yet use the reference images as finished frame textures.

## Mirrored saves

The working copy is D:\Parallel Universe. Significant passes are committed and pushed to https://github.com/tylerbailey216/Parallel-Universe. GitHub Actions publishes main to GitHub Pages when Pages is enabled for Actions. Expected play URL: https://tylerbailey216.github.io/Parallel-Universe/.

This is the initial vertical slice: one puzzle, procedural art, no server accounts. Future passes can expand the gallery and replace blockout props with Blender-authored assets.
