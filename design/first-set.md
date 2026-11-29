# First set: eight chambers

The first three chambers are playable. Rooms 4-8 below are design proposals, not playable routes. Keep the ornate frame worlds, subdued light and quiet dread; detail should make an object believable before making it suspicious. No monsters, chase sequences or jump scares are needed. The current Three.js browser renderer and Blender asset pipeline support this scope; an Unreal migration is not required for this pass.

## Current room priorities

1. Still Room: preserve the portrait/padlock sequence, completed portrait, clock hand shift and moth side discovery. Add credible dial markings, case mouldings, writing materials and joinery. Keep the clue-bearing paper readable among decorative papers.
2. Glass Garden: make the bench, planter labels and fountain feel constructed. Strengthen the beetle/snail/seed silhouettes next. Keep decorative labels distinguishable from the three interactive symbol tags.
3. Last Lullaby: finish mattress piping, stitching, lamp seams and chest hardware. Next refine the folded bird and slipper. Preserve the empty room and restrained mobile change; details must not block the crib finial or curtain clasp.

## Five proposed rooms

| Room | Mood and physical setting | Five discoveries in order | Cumulative test and connection |
| --- | --- | --- | --- |
| 4. The Dead Letter Office | An orderly Victorian sorting room, pale paper, worn brass, shelves addressed to nobody. | Postmark die → sealed envelope → sorting slide → study docket → return receipt. | Sort five delivery marks. The sorting slide quietly releases a second compartment in the Still Room desk. Its docket reads: “The unanswered desk now has a reply.” Retrieve the receipt there, then return to finish the office. |
| 5. The Supper Room | A dining table laid with care, empty chairs, a small serving hatch, low amber light. | Place card → napkin clasp → silver serving key → menu strip → glass stopper. | Reconstruct five courses from journal evidence. Introduce a linked pair of mechanisms inside one room; no additional backtrack this round. The final hatch provides the Bath House admission token. |
| 6. The Bath House | Cream tile, still water, quiet pipes and folded towels. Nothing suggests who used them. | Admission token → valve handle → waterline gauge → conservatory seal → drain medallion. | Arrange five waterline marks. A valve opens a small compartment in the Glass Garden fountain; a fern-stamped seal and the clue “Where leaves drink from an empty bowl” identify the return destination. Its medallion completes this round. |
| 7. The Sealed Archive | Cloth-bound ledgers, drawer indexes, green lamps and spaces where volumes should be. | Index tab → ledger key → ribbon spool → nursery inventory → archivist seal. | Reconcile five inventory entries. The spool releases a second tray in the nursery cabinet. A moon-and-cradle inventory names the destination in words; the returned seal completes the archive. Never relock an earlier completed room. |
| 8. The Departure Hall | An empty station waiting room contained in a frame, a timetable with no destination, packed trunks. | Ticket blank → luggage tag → timetable fragment → punched ticket → departure seal. | Five local discoveries followed by the set's cumulative test, using earlier rooms' journal marks. Provide a readable index of recovered evidence, not a memory exam. Optional older-room inspections can supply extra context; avoid a mandatory tour through all seven rooms. The departure seal ends the first set. |

Keep five linked discoveries plus one cumulative test in every room. Start cross-room play with one return destination at a time. Avoid mutually dependent locks, inaccessible destinations and requirements that depend on an optional reset. Earlier stages remain freely explorable in their solved states.

## Shared unlock contract

`src/world-locks.js` stores unlocks independently of the active room. A future action can return:

```js
{
  message: 'The unanswered desk now has a reply.',
  unlock: {
    id: 'dead-letter-office/study-return-compartment',
    source: 'dead-letter-office',
    room: 'still-room',
    clue: 'The unanswered desk now has a reply.'
  }
}
```

The game records it once and plays the default metallic unlock cue. It does not navigate or expose destination IDs in UI. The destination checks `worldLocks.isUnlocked(id)` when created/entered and may subscribe for live updates. Unlocks persist when their target room is not loaded. Restoring a save is silent. Local room restart removes only that room's local unlock records; cross-room records remain until a deliberate set-wide reset is implemented. Existing finds, completed-room access and journals retain their current storage keys.

Every real lock uses `soundscape.cue('lock')`; `cue('unlock')` is an alias. `completeChamber()` uses the same clip. Default asset: `mixkit-gear-metallic-lock-sound-2858.wav`. Priority feedback bypasses ambient cooldown and fades the background bed, while honoring mute, zero volume, hidden tabs and route cancellation. Repeated inspections and wrong answers do not sound like an unlock.

## Next build milestone

Build Room 4 as one complete vertical slice before adding the other four: its five discoveries, one return to the Still Room, final test, journal entries, saved remote compartment, restart behavior, portrait preservation and phone navigation. Verify that the clue alone identifies the return room, and offer a layered hint if the player gets stuck. Only add it to the gallery once its complete mouse/touch playthrough passes. Keep rooms 5-8 out of live navigation until each is playable.
