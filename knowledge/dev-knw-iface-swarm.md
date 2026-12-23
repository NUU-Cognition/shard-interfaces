---
description: "Coordinate a Swarm Board, bind live status, route wakes by claim and transfer open threads when a worker leaves"
orb:
  - "@v1/nuucognition/session/0ee2c912-fafc-4ad8-a464-034840e93cb7#flint/nuu-orbh"
orbh-fleet: orbh-interfaces-1217
---

# Knowledge: The Swarm Board and card claims

One manager keeps the canvas coherent. Each worker owns a card and the conversations on that card.
The manager can also work alone. Use the same rules for an Interface with one session.

## What each link does

| Link | Effect |
|---|---|
| Interface attachment | Adds an active manager or contributor to the Interface. |
| Object subscription | Delivers `orbh:objects` events to that Orbh session. |
| Claim on a card | Assigns open and new threads on the card to one session. |
| Swarm item `sessionId` | Shows live NUU Network status for that session. |
| Swarm item `cardRef` | Takes the reader to a card on this canvas. |

A person can ask about a board item. That thread belongs to the **board**.
To ask the worker, follow `cardRef` and open the thread on the worker's card.
Changing `sessionId` or moving an item to a new lane leaves the claim in place.

## Manager

1. Create the Interface with [[sk-iface-compose]]. Keep the returned address as `ref`. Check `managerSession` and the subscription.
2. Plan one writer per card. Give each worker its card ID, scope, Interface address and handoff point.
   Reserve a new card with `--no-claim` if the worker will claim it. A card without a claimant routes feedback to you.
3. Make a `swarm` card across all 12 columns. Keep the board claim. Use the JSON shape in [[knw-iface-templates]].
   Replace each sample `sessionId` with the worker's Orbh UUID or address. If it is unknown, omit the field.
4. Verify the assignments with `get`. Update the board when work changes lane or owner. Live status changes need no board write.

```bash
flint orbh interface card "$ref" timing --template freeform --title "Export time" \
  --status loading --col 6 --order 20 --no-claim \
  --html '<p data-el="pending">The test team is measuring both runs.</p>'
flint orbh interface card "$ref" board --template swarm --title "Export checks" \
  --status ready --col 12 --order 10 --data-file "$ORBH_SCRATCH_DIR/board.json"
flint orbh interface get "$ref" --json
```

Use these commands only for new cards. If a card exists, check its current claimant and revision first.

## Worker

Run the following commands in the session that will handle the feedback.
Set `ref` to the Interface address from the manager. The example assigns `timing` to this session.
Check that the card is free or already yours before you claim it. Report a conflicting claim to the manager.

```bash
flint address me
flint orbh interface attach "$ref" --role contributor --label "Measurements"
flint orbh interface get "$ref" --json
```

```bash
flint orbh interface claim "$ref" timing
flint orbh objects list
flint orbh interface cards "$ref" --json
flint orbh interface threads "$ref" --mine
```

Check `claimedBy` against your `by` address. Verify that `objects list` shows `link+subscribe` on this Interface.
`create`, `attach` and `claim` subscribe the **caller** by default. A manager cannot assume that a remote worker has subscribed.
If the item is missing, run `flint orbh objects add "$ref" --subscribe` in the worker session. Check again.

Use [[knw-iface-cards]] to prepare `timing.html`. Publish the measurements only after you verify them.
Send the manager the card ID, revision and any outstanding threads.

```bash
flint orbh interface card "$ref" timing --status ready --html-file "$ORBH_SCRATCH_DIR/timing.html"
```

## Which session wakes

The owner receives a separate push subscription for each session. Orbh checks for changes to the work assigned to that session.
For a worker, these include changes to its claims and the status or messages of its active threads.
The manager also sees changes to the overall open count and Interface state.

| Event | Responsible session |
|---|---|
| A person asks on `timing` while B claims it | B gets the thread. C, which holds only `checks`, gets no wake for that question. |
| A person comments on the unclaimed `batch` card | The manager gets the thread. |
| B releases `timing` or detaches | The manager takes the open threads that B left. |
| The manager assigns `timing` to C | C takes its open threads and subsequent feedback. |
| A person sends selections on `timing` (B) and `batch` (unclaimed) | B gets one wake with the actions of `timing`. The manager gets one wake with the actions of `batch`. Both share one send id. |

Read `flint orbh interface threads <ref> --mine` and `flint orbh interface actions <ref> --mine` on each `orbh:objects` wake. Use [[sk-iface-respond]].
A wake can cover several changes. A claim or state change can also leave no actionable thread.
Check the current assignment before each reply or edit. The manager checks unassigned threads with `get`.

The session bar shows attached sessions. The card header shows the claimant. The board pill follows the bound session.
Open the session drawer for the work state, phase, progress and blockers when available.
An offline or unlinked session has no reliable live status. Check the claim separately.

## Release or transfer

**Worker finishing normally.** Give the manager the last revision, remaining threads and next action.
Release each card that you still own. Detach after the last handoff. This returns outstanding work to the manager.

```bash
flint orbh interface release "$ref" timing
flint orbh interface detach "$ref"
```

**Planned transfer.** Have the receiving session attach and check its subscription first.
The manager or owner uses the receiving session's full address as `nextSession`.
The transfer moves the claim and open threads together. The former worker stops writing and does not release the new claim.

```bash
flint orbh interface reassign "$ref" timing "$nextSession"
flint orbh interface get "$ref" --json
flint orbh interface threads "$ref" --card timing --status all --json
```

**Worker already finished.** Check the actual attachment. A terminal Orbh session can no longer handle a wake.
If a stale claim remains, the manager reassigns it to an active worker or to the manager.
If the worker detached, check that the manager received its open threads. Do not depend on a status pill to perform the transfer.
Update the board binding. The receiving session reads `threads --mine` immediately, even if no new message arrived.
