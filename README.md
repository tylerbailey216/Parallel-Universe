# Parallel Universe

Three playable framed 3D hidden-object puzzles: **The Still Room**, **The Glass Garden**, and **The Last Lullaby**. Drag to peer around each frame, or use the angle slider / arrow keys. Find five misplaced keepsakes in each room. Each room saves progress independently in this browser. Sound starts off; optional environmental audio leaves long stretches of silence.

## Growing difficulty and atmosphere

The Still Room teaches observation and side views. The Glass Garden adds a visual symbol sequence: read the plaque and tap the botanical tags in that order to release the clockwork seed's cover. The Last Lullaby adds dependencies: find the key and paper instructions, wind the moon-marked music box, then look away and return to reveal its final keepsake. Completion offers Next frame to follow this curve; every room remains freely accessible from the gallery.

Hints become more specific on repeated requests, eventually helping with the viewing angle and object size. They do not automatically solve mechanisms. Wrong choices have readable feedback without timers or punishment sounds. Mechanism progress uses `parallel-garden-mechanism-v1` and `parallel-lullaby-mechanism-v1`; existing finds are retained, including previously collected gated keepsakes. Replay resets only the selected room.

Sound is opt-in on each visit. The sound settings button opens a volume control; only that preference is remembered. Four supplied WAVs provide filtered, softly positioned creaks, a small metallic sound and a quiet mechanical lock cue. Ambient opportunities are 45–90 seconds apart, sometimes remain silent, and stop after three sounds per room visit. Clips never overlap and stop when muted, the room changes or the tab is hidden. Collection tones have been removed. Every required clue also exists visually or in text.

The four longer supplied clips now provide intermittent atmosphere: industrial hum in the gallery, a low drone in the Still Room, machine hum in the Glass Garden, and a subdued bass pulse in the nursery. These are quiet filtered passages, not continuous music loops. Sound begins with 6–10 seconds of silence; passages last at most 42 seconds with up to 8-second fades, followed by 35–70 seconds of silence. Some opportunities remain silent. Longer recordings use varying excerpts. Short effects and atmosphere never overlap. Room changes fade the old bed out over 0.6 seconds; mute, zero volume and hidden tabs stop it immediately. Slow in/out envelopes supply tension without a sudden payoff. Headphone and physical-phone listening remains a tuning follow-up.

`assets/audio/*.m4a` are mono 32 kHz AAC copies (about 1.6 MB total), loaded only after opt-in and only for the current area. Original WAVs remain unchanged. Regenerate with `python tools/prepare_atmosphere.py` using FFmpeg on PATH. `node tools/atmosphere.cjs` checks scheduling, fades, quiet levels, cancellation and decoding races; `node tools/atmosphere-browser.cjs` checks real browser decoding and playback of all four beds.

`node tools/soundscape.cjs` checks audio scheduling and cancellation. `node tools/progression.cjs` plays the full difficulty curve on desktop and touch, checks intermediate saves and the ending, decodes the real WAVs, and checks phone audio settings. The original audio files remain unchanged. Blender companion scenes and GLB exports include the new tags, cover and music box. A dedicated materials, lighting and ornate-frame polish pass remains on the art agenda.

## The gallery

The default screen is a 3D gallery with three playable framed worlds. Swipe, use the previous/next buttons, or select a diamond to choose a frame. Tap the selected frame or Enter the frame to play. Each frame now previews its actual puzzle room.

The Gallery button returns from a room without losing browser-local progress. The completion dialog also offers Return to gallery. Each completed room gains a gold seal and warm glow, the gallery count increases to 3 / 3, and its entry button becomes Revisit the frame. When all three are complete, the gallery closes with “Three worlds remember you. The house has gone quiet.” The hint button becomes Replay this room after completion, opening the replay dialog; Enter again resets only that room. Hash routes `#gallery`, `#still-room`, `#glass-garden` and `#last-lullaby` support direct links and browser history. Screen transitions fade briefly; reduced-motion preferences disable that fade and gallery camera drift.

`node tools/gallery.cjs` verifies desktop and 9:16 gallery navigation/swiping, all three room entries, room return, a complete puzzle, persistence and completion markers. Room regression tools use the direct `#still-room` route.

The Glass Garden is a brighter conservatory with a botanical silver frame, planting bench, tiled floor, dry fountain and five keepsakes: amber beetle, silver snail, glass feather, clockwork seed and fallen star. The snail and feather are hidden by foreground objects until viewed from the side. After a collection and a look away, a group of plant shadows quietly changes direction. This is an intentional story event; walls and glass panels remain stable. Its independent save key is `parallel-garden-v1`; existing Still Room saves are preserved. `node tools/garden.cjs` verifies touch/desktop collection, occlusion, completion, replay, the shadow moment and independent room saves.

The Last Lullaby is a moonlit nursery with a rose-metal frame, ivory crib, curtains, toy chest, warm lamp and hanging mobile. Its five keepsakes are a music-box key, porcelain button, paper bird, tiny slipper and unwinding moon. The button and bird require side views. After a collection and a look away, the mobile quietly faces the other way. Its independent save key is `parallel-lullaby-v1`. `node tools/lullaby.cjs` checks desktop/touch collection, occlusion, the mobile change, independent replay/save behavior and the all-three gallery ending.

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

`blender/glass_garden.blend` and `assets/glass_garden.glb` are generated with `blender/build_garden.py`. They contain editable conservatory architecture, botanical frame, plants, bench, fountain and named FIND_ marker objects. The browser garden is currently procedural in src/garden.js; these native assets are a companion for later art refinement, rather than the loaded runtime geometry.

`blender/last_lullaby.blend` and `assets/last_lullaby.glb` are generated with `blender/build_lullaby.py`. They contain editable nursery architecture, frame, crib, curtains, chest, lamp, mobile and named FIND_ marker objects. Runtime nursery art is procedural in src/lullaby.js; these native assets are a companion art source.

## Art direction

Ornate gilded portals in a faded green gallery; miniature walnut furniture, oxblood upholstery, tarnished brass and subtle unease. The five original PNG references are preserved at the root. This first pass draws from their ornate framing; it does not yet use the reference images as finished frame textures.

The frame refinement adds raised leaf reliefs, curling corner scrolls, stepped dark channels, fine pearl borders and crest details. The Still Room uses aged gilding, the garden verdigris silver, and the nursery rose metal with a lunar crest. These are 3D geometry in `src/frame-art.js`, inspired by the supplied carved-frame references. Repeated ornament is instanced and fixed mouldings are batched by material. The gallery previews share the same artwork; their oversized exterior backdrops are excluded so they do not cover the gallery wall.

The garden has softer daylight fill and textured limestone/terracotta. The nursery has quieter moonlight fill and grain, fabric and plaster variation. Materials are generated locally; no extra image downloads are needed. This is a frame and surface refinement, with further furniture, botanical forms and physical-device performance tuning still ahead.

The garden now uses folded, tapered leaf geometry with restrained midribs, varied blade angles and rolled terracotta rims. These replace the original stacked oval leaves. `src/botanical.js` supplies the browser plants; the editable garden Blender scene and GLB have been regenerated with corresponding sculpted leaves.

Static opaque detail is combined by material and shadow settings in `src/static-batch.js`, including the Blender furniture after loading. Collectibles, mechanism controls, the clock hand, mobile, portrait eyes, transparent surfaces and named wall/backing meshes keep independent identities. Geometry, UVs and normals are preserved; puzzle occlusion still uses the visible 3D surfaces. Exterior backdrops remain separate so gallery previews can hide them correctly. The Blender sources remain individually editable.

At a fresh 405 × 720 portrait view, renderer calls (including shadows) changed from 985 to 128 in the Still Room, 469 to 160 in the garden, and 482 to 82 in the nursery. These are rendering-work measurements, not physical-phone frame-rate claims. Garden triangles also fell from 92,640 to 75,728 with the new foliage. `node tools/art-review.cjs` reports current counts and checks a 220-call room budget at portrait and desktop sizes. `node tools/discovery.cjs` verifies loaded/batched furniture and the actual side-view reveals; progression, camera, gallery and mobile regression tools check the player-facing behavior. Device frame rate, thermal behavior and speaker/headphone balance still need a physical phone check.

Open `blender/frame_studies.blend` for the editable three-frame art kit, or regenerate with Blender `--background --python blender/build_frame_studies.py`. Its GLB is `assets/frame_studies.glb`. Native materials include procedural aged-metal bump; this companion kit is an art source, while the browser uses the JavaScript geometry. `node tools/art-review.cjs` captures all four scenes on desktop and portrait and reports render counts. Full progression and camera regression checks remain applicable.

## Mirrored saves

The working copy is D:\Parallel Universe. Significant passes are committed and pushed to https://github.com/tylerbailey216/Parallel-Universe. GitHub Actions publishes main to GitHub Pages when Pages is enabled for Actions. Expected play URL: https://tylerbailey216.github.io/Parallel-Universe/.

These are three evolving puzzles with no server accounts. In The Still Room, the heart hides behind a projecting library pillar and the moth behind a hanging brass weight. Both require a side view; raycasts respect physical occlusion. Hints move to the relevant viewing side. The portrait and clock quietly change after a collection and a look away; replay resets the moment. This revised arrangement uses browser-local save key `parallel-universe-v2`, so older prototype completions do not pre-complete that puzzle.

Run `node tools/discovery.cjs` to verify loaded Blender furniture, centered occlusion, side reveals, the look-away event and persistent progress at desktop and 9:16. Existing collection, touch and layout checks remain in tools/. Physical phone tuning remains an on-device follow-up.
