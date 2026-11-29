# Parallel Universe — demo milestones

Checked items describe implemented demo features, not a promise that all art is final. Each significant pass gets a dated entry and is committed with its source assets, then published to GitHub Pages.

## FIRST — Visual refinement

- [x] Upgrade existing ornate frames — carved trim, layered gilding and corner ornament in the three playable chambers.
- [x] Refine room materials and lighting — wood, velvet, wallpaper, supported books and corrected wall/shadow separation. Further art passes remain welcome.
- [x] Polish Blender-to-browser asset integration — editable furniture and prop sources, exported runtime geometry and static batching.
- [ ] Test this latest pass on physical mobile devices — browser touch emulation passes; the player previously reported a successful phone test. A fresh real-device check remains open.

## NEXT — Psychological immersion

- [x] Introduce one living portrait — a restrained, saved completion-state transformation; no traps or eye-tracking.
- [x] Expand look-away environmental events — clock hand, conservatory shadows and nursery mobile.
- [ ] Make the gallery change between visits — completion seals exist; a distinct visit-dependent change is still pending.
- [ ] Refine spatial environmental audio — sparse beds and panned cues exist; room/object-based acoustic placement is still pending.

## LAST — Interconnected realities

- [ ] Introduce one cross-room puzzle — saved remote-unlock infrastructure exists; no playable cross-room chain yet.
- [ ] Implement persistent gallery transformations — saved completion seals exist; broader transformations remain pending.
- [ ] Unlock a secret fourth frame — Dead Letter Office is planned, not playable.
- [ ] Establish an overarching narrative mystery — room-level clues exist; the connecting story remains pending.

## Milestone log

### 2026-11-29 — Crescent artifact refinement

- [x] Replace the Still Room's ring-and-ball moon with a continuous solid crescent, softly beveled with real thickness.
- [x] Use the same recognizable crescent for the nursery's unwinding moon.
- [x] Match the Still Room's editable Blender source and exported companion scene.
- [x] Preserve collectible size, position, clue sequence and saved progress.

Next milestone: a complete Dead Letter Office vertical slice, with a clue-driven return to the Still Room, saved remote unlock, and a discoverable fourth frame. Keep the remaining four proposed chambers in design until that round trip works with mouse and touch.

### 2026-11-29 ? Pickup feedback, mobile clock and modeled entrance

- [x] Add metallic key pickup and paper pickup feedback throughout the current chambers, with mute/volume support.
- [x] Use the supplied clock recording for the Still Room atmosphere.
- [x] Expand clock interaction to its full case and tolerate natural finger movement.
- [x] Replace photographic entrance layers with two Blender-built 3D room compositions based on the new landscape/portrait artworks.
- [x] Keep the chair fixed; add full room rotation, pan and closer zoom, with separate phone controls.
- [x] Retain subtle randomized light/shadow/title effects, reduced-motion mode and saved-progress navigation.
- [ ] Check this redesigned entrance and clock on physical phones; browser touch coverage is automated.

The Dead Letter Office remains the next content milestone; this pass prioritizes the requested sound and mobile presentation fixes.

### 2026-11-29 - Independent splash doorway lights

- [x] Add independent left/right doorway lights in desktop and portrait entrance rooms.
- [x] Vary illuminated durations and dark waits; keep them separate from ceiling flicker, shadows, title changes and audio.
- [x] Add restrained warm/cool light spill without moving the chair or changing gameplay.
- [x] Disable both in Motion: still; restart irregular waits when effects resume.
- [x] Check independent cycles, still/resume, entrance resets and desktop/phone layouts.

### 2026-11-29 - Quieter, abrupt doorway lighting

- [x] Replace fades with immediate ON/OFF transitions.
- [x] Shorten each illumination to a single brief glimpse.
- [x] Add long random waits and a shared quiet period so left/right events cannot cluster.

### 2026-11-29 - Remove the second light cycle and refresh cached modules

- [x] Keep the overhead lamp steady; remove its separate frequent fading cycle.
- [x] Restrict lighting events to the rare, abrupt doorway switches.
- [x] Version entrance/lighting module imports so refreshed pages request this release without clearing progress.

### 2026-11-29 - Audible, continuous Still Room clock

- [x] Remove random skips and long silence gaps from the first room clock.
- [x] Start its loop promptly after Sound on at a clearer level.
- [x] Keep the clock running under pickups and sparse cues; duck it during unlock/open feedback.
- [x] Retain sparse ambience elsewhere and mute, volume, hidden-tab and room-exit controls.
- [x] Version the audio module and measure real browser output on desktop/phone layouts.
