# Parallel Universe

Three framed 3D puzzle chambers with quiet dread: **The Still Room**, **The Glass Garden**, and **The Last Lullaby**. Each round contains **five linked discoveries followed by a cumulative chamber test**. The next chamber opens when that test is solved.

## The framed 3D entrance

Opening the root URL or `#intro` enters a real modeled room inspired by the supplied `The Still Room_ Parallel Universe-1.png` (landscape) and `-2.png` (portrait). Both references remain unchanged. An ornate dark frame encloses plaster walls, empty door recesses, an overhead light and a fixed folding chair. No photographic chair layers or chair animations are used. Separate landscape/portrait geometry switches with viewport shape; text reflows independently, with a touch dock beneath the phone frame. Drag/arrow controls rotate up to 35 degrees each way, pan to inspect the room, and pinch/wheel zoom up to 2.4x. Reset restores the centered view.

Faint shadows, isolated title-letter mutations and optional ambient audio retain independent random schedules. The overhead lamp stays steady; lighting events come only from the rare abrupt doorway switches. The left and right doorways also switch their lights independently: a sudden 0.35?1.2 second glimpse with no fade, separated by long irregular dark waits. Initial waits are 90?210 seconds, and a shared 90?240 second quiet period prevents the other doorway from immediately answering. Warm/cool doorway glow spills onto nearby surfaces; it does not trigger sounds or move the chair. Motion: still turns both doorway lights off and resumes with fresh waits when enabled again. Motion: still disables automatic effects and defaults on for reduced-motion preferences. Sound remains opt-in. Enter the Still Room preserves progress; Choose a frame opens the gallery. Direct room links work as before.

`blender/gateway.blend` contains both editable 3D compositions. Regenerate with `blender/build_gateway.py`; its evaluated geometry exports to `assets/gateway-geometry.json` and batches by material in the browser. The shared carved-frame kit supplies the fine ornament. Previous photographic assets are retained as source history, but no longer load in the entrance.

## How the rounds work

The room begins with one oblique, readable clue. Future objects are concealed and their names/icons are absent from the checklist. A recovered object supplies information or a tool for the next mechanism: a key opens a drawer, a letter points to a clock, a fastening releases another trace. Interaction points blend with the furniture, and collectible materials have less metallic contrast. Hit targets remain generous; difficulty comes from connections and perspective rather than microscopic objects or darkness.

The journal records every recovered clue and its engraved mark. Five recovered traces do not finish the round on their own. The lower frame latch, or **Test the chamber**, opens a five-mark ordering test. It draws on all five journal entries. Wrong answers retain progress. Repeated whispers provide a clearer route, and the final test has optional order assistance. No timers, penalties or audio-only clues are required.

The Still Room teaches a key/drawer/letter chain, ending with an iron key used on the padlock held in a Victorian portrait. Its appearance stays fixed during the puzzle. Only after the final test succeeds does she appear with a Victorian updo, strapless evening gown, elaborate necklace and closed eyes. That completed portrait persists across visits and reloads until Restart this room restarts the room. Both textures are packed into the Blender source. The Glass Garden adds the existing botanical symbol mechanism and a test that rearranges the discoveries. The nursery links its cabinet, curtain, crib and winding box, retaining the look-away/return reveal and ending with a reversed-order test. Three rooms are currently playable; the proposed eight-room first set is documented in [design/first-set.md](design/first-set.md). The five proposed rooms are not yet live routes.

The gallery previews all three worlds. A new player can enter only the first chamber; later frames open after the preceding test. Direct hash routes respect those unlocks. Once a chamber has opened, replaying another chamber does not revoke access. Five finds without the test do not earn a completion seal. All three completed tests produce the gallery ending.

The completion dialog offers **Return to room** to keep exploring without changing finds, journal, completion, opened mechanisms or the solved portrait. **Room unlocked** reopens those choices. Restart is a separate, explicitly labeled action. The clock retains its subtle one-time hand shift after looking away and back once a trace has been found; it resets when that room restarts. The moth now has shaped forewings and hindwings, muted bands and spots, a segmented body and feathered antennae in both browser and Blender sources.

## Saves and replay

Finds still use `parallel-universe-v2`, `parallel-garden-v1` and `parallel-lullaby-v1`. The garden/nursery's original mechanism keys remain intact. New chain state uses `parallel-chain-v1-<room-id>`; established access uses `parallel-chambers-unlocked-v1`.

Existing partial finds are retained and their journal entries are reconstructed. The old Still Room heart becomes the drawer letter at the same save index; the former glass eye becomes the iron key at its existing index and mark. Existing completed chambers are grandfathered as completed rather than forcing a repeat. To play the new chain from a completed room, choose **Room unlocked**, then **Restart this room**. Replay clears only that chamber's finds, journal, mechanisms and test completion; other rooms and established access remain saved.

## Play locally and controls

Run `python -m http.server 8766 --bind 127.0.0.1` from this folder and visit http://127.0.0.1:8766. Serve over HTTP, rather than opening index.html directly. The Three.js engine is vendored in assets; Google Fonts is optional. A modern WebGL browser is required.

Desktop: drag to change viewpoint, scroll or use Peer Closer to zoom, and click to inspect. Phone: swipe to peer, pinch to zoom from 1× to 2.5×, and tap. When zoomed, drag pans the close-up; the viewing-angle controls still adjust perspective. Reset view restores the overview. Optional motion controls request sensor permission only when enabled; touch remains available if permission/sensors are absent. The layout supports portrait/9:16 and safe-area insets, with a scrollable clue area and journal on small screens.

Walls and backing meshes remain physically separated to prevent the earlier z-fighting glitch. Static decoration is batched by material and shadow settings; controls, covers, collectibles, story animations and named architecture remain independent. `src/rounds.js` contains the round graphs and physical mechanisms; `src/round-ui.js` contains the journal and final-test inspection UI.

## Atmosphere

Sound starts off on each page visit. The sound settings retain only volume. Sparse creaks, a metallic sound and quiet mechanical cues alternate with long silences. The Still Room uses a continuous ticking clock. Gallery industrial hum, garden machine hum and nursery bass pulse remain intermittent filtered beds. Beds begin after 6–10 seconds, play for at most 42 seconds with up to 8-second fades, then leave 35–70 seconds of silence. Some opportunities remain silent. Ambient effects and intermittent beds do not overlap; unlocking fades those beds down and takes priority. The clock starts promptly after Sound on, loops at a clearer level, and stays present under pickups and sparse cues. Unlock/open feedback briefly ducks the clock instead of stopping it. Room changes fade the old bed; mute, zero volume and hidden tabs stop it.

Small AAC copies in `assets/audio/` reduce mobile downloads; only the current area's bed loads after opt-in. Originals remain unchanged. Regenerate with `python tools/prepare_atmosphere.py` and FFmpeg on PATH. Physical phone play has been reported positively by the project owner; measured device frame rate, thermal behavior and headphone/speaker balance remain device-specific tuning checks.

Unlock records in `parallel-world-locks-v1` are independent of the active room. Future puzzle actions can identify a destination room and a clue without navigating there or exposing a marker. Saved remote changes survive reloads and local room replays. `src/world-locks.js` and the design document describe the event contract; the current puzzles still use their existing local sequences.

## Blender and art

The first room now uses joined bookcase construction: a thin backing, side posts, shelf boards and 28 supported books with covers, spines and aged page blocks. Small chamfers retain the blocky style while catching light. The retired heart-puzzle pillar and recess have been removed from both browser and Blender versions. Invisible selection targets no longer cast shadows. The clock's small winding socket sits on its wooden body below the unobstructed dial; the portrait's interaction uses the painted padlock keyhole, with no additional socket covering the image. The portrait texture is packed into the Blender room and exported GLB. Generation details: `assets/victorian-padlock-portrait.md`.

Left/right peeks use a centered, mirrored orbit up to 35 degrees each way at every zoom. The camera stays outside the frame; solid walls and furniture still obscure objects naturally. On desktop the clue panel has its own space beside the scene, so it cannot cover the room. Phone swipe, pinch, pan and optional motion controls remain available.

The root reference PNGs remain preserved. Frame geometry draws on their carved scrollwork, stepped mouldings and foliage. Each chamber retains its gilded, botanical or lunar finish. Browser wood, fabric, plaster and metal variation are generated locally.

- `blender/prop_details.blend`: editable 88-part kit with clock dial/casework, inkwell/quill, conservatory bench and fountain trim, mattress piping/stitches, chest hardware and lamp seams. Regenerate with `blender/build_prop_details.py`; `assets/prop-details.json` loads into all three rooms and batches to at most four meshes per room. `assets/prop_details.glb` is the companion export.
- `blender/still_room.blend`: editable room/furniture source; regenerate with `blender/build_room.py`. Runtime desk/chair meshes load from `assets/furniture.json`, then batch by material. The complete GLB is also retained.
- `blender/glass_garden.blend`: conservatory, sculpted leaves and puzzle prop markers; regenerate with `blender/build_garden.py`.
- `blender/last_lullaby.blend`: nursery, mobile, music box and prop markers; regenerate with `blender/build_lullaby.py`.
- `blender/gallery.blend`: gallery companion source; regenerate with `blender/build_gallery.py`.
- `blender/frame_studies.blend`: separately editable frame kit; regenerate with `blender/build_frame_studies.py`.
- `blender/chamber_mechanisms.blend`: named action/cover/latch placement blockout for the three linked rounds, with `assets/chamber_mechanisms.glb`; regenerate with `blender/build_chamber_mechanisms.py`.

Run builders with Blender 5.2: `"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --background --python <builder-path>`. Companion scenes are editable art sources, not complete loaded runtime scenes. Garden/nursery architecture, folded leaves and new mechanism geometry currently run in JavaScript. The mechanism kit is a placement blockout; final circular clasps, sockets and live states are in `src/rounds.js`.

## Validation

Every lock now uses `mixkit-gear-metallic-lock-sound-2858.wav`: the clock, painted padlock, drawers, cabinets, garden specimen, music box and chamber tests. `soundscape.cue('lock')`, its `unlock` alias and `completeChamber()` all use this same priority feedback. It fades the atmosphere down, bypasses ambient cooldown and respects Sound off, zero volume and hidden tabs. Wrong answers and repeated inspections do not replay an unlock. The older medieval clip remains backed up as an unused source asset. Already-unlocked drawers, containers, clock/portrait mechanisms, specimen controls, the music box and the solved threshold instead use `mixkit-microwave-door-opens-1818.wav` via `cue('open')`. Earlier opened mechanisms remain inspectable after their collectible is found. Opening feedback is rate limited to prevent rapid-tap overlap; it never resets progress or sounds like a new unlock. The same clip can also occur quietly in the gateway ambient mix.

With the local server running:

- `npm test` or `node tools/linked-chambers.cjs`: real mouse/touch play through all five traces and final tests in all three chambers; checks future concealment, side occlusion, wrong-answer feedback, mid-chain saves, journal, unlocks, ending and old-save migration.
- `node tools/solved-room.cjs` and `node tools/clock-unease.cjs`: saved-state return/revisit/reload, explicit restart, moth structure/close-up review and the restored clock hand shift.
- `node tools/gateway.cjs` and `node tools/gateway-audio.cjs`: root introduction, desktop/phone layout, bounded view movement, independent effects, title restoration, still/reduced-motion mode, sound opt-in, navigation and indefinite idle audio.
- `node tools/world-locks.cjs` and `node tools/unlock-feedback.cjs`: local/remote persistence, replay isolation and the metallic default on actual clock, portrait, specimen and music-box actions with mouse/touch.
- `node tools/round-state.cjs`: replay isolation, established access, journal reset, layered hints and 360×640 control layout.
- `node tools/art-review.cjs`: all four scenes on desktop/portrait, with a 220-call room rendering budget. Its visual-review fixture explicitly unlocks chambers without granting finds.
- `node tools/camera-wall.cjs` and `node tools/mobile.cjs`: close-up pan, wall separation, swipe/pinch/reset and simulated motion/permission fallback.
- `node tools/view-refinement.cjs`: mirrored camera endpoints, frame clearance, supported books, invisible-target shadows and desktop panel separation, with close-up screenshots at three screen sizes.
- `node tools/portrait.cjs`: portrait texture, painted padlock target, iron-key discovery and static appearance after turning away and back on desktop/portrait.
- `node tools/chamber-completion.cjs`: actual final-test sound in all three rooms, recent-cue priority, mute/zero volume, completed portrait persistence and replay reset on desktop/portrait.
- `node tools/soundscape.cjs`, `node tools/atmosphere.cjs` and `node tools/atmosphere-browser.cjs`: scheduling/cancellation, fades and real AAC playback on desktop/portrait.

The former per-room discovery/progression entry points now use the shared linked-chamber playthrough, so they exercise the current sequential rules rather than the old unordered collection fixtures. Earlier `collect*` and smoke scripts are prototype fixtures; use the checks above for this version.

## Mirrored versions

The current demo checklist and milestone log live in [design/demo-milestones.md](design/demo-milestones.md). The Still Room and nursery moon collectibles now use a solid beveled crescent instead of a ring covered by a sphere; the editable Still Room Blender source and companion GLB match that refinement. `node tools/crescent.cjs` checks both collectibles and produces desktop/phone silhouette review images.

The working copy is `D:\Parallel Universe`. Significant passes are committed and pushed to https://github.com/tylerbailey216/Parallel-Universe. GitHub Actions publishes main to https://tylerbailey216.github.io/Parallel-Universe/. Source/art originals and derived runtime assets are backed up together.

## Pickup feedback and clock touch access

All collected key objects use `mixkit-keys-moving-1558.wav`. Paper, books, notes, letters, money and bills use `mixkit-paper-slide-1530.wav`; future items can explicitly set `pickupSound` to `key` or `paper`. Pickup feedback has its own voice and can play over the quiet atmosphere. It respects Sound off, zero volume and hidden tabs, and does not interrupt the bed. Lock/unlocked-container sounds retain their distinct meanings.

The Still Room atmosphere now uses `mixkit-wall-clock-tick-tock-1060.wav` as a continuous environmental loop after Sound on, with no random skipping or long silence gaps. A small `assets/audio/still-clock.m4a` browser copy reduces the clock download; the original WAV and study drone remain backed up. The whole clock case, including its dial, accepts taps; its small socket remains the visual clue. Touch tolerates 12 pixels of incidental finger movement before interpreting a gesture as a drag. `node tools/pickup-clock.cjs` exercises actual touch pickups, muted feedback and multiple clock-case tap positions. `node tools/gateway.cjs` covers both modeled compositions, phone layouts, effects and navigation.

The entrance lighting modules use a versioned import map in `index.html`, including the entry module, so a refresh requests the lighting release consistently. Bump the release token when changing these scripts; dynamic imports and the entry point resolve to the same module instance. No saves or settings are cleared.

`node tools/clock-bed.cjs` checks prompt loop scheduling, clock/cue coexistence, ducking and cancellation. `node tools/clock-audio-browser.cjs` measures actual output through a Web Audio analyser on desktop/phone layouts and checks cue loading, clock continuity and mute. Sound still starts off each page visit; volume remains saved.
