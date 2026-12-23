---
description: "Create an Interface, publish its cards across focused Pages, assign sessions and give the person the live URL"
orb:
  - "@v1/nuucognition/session/5ec89d94-665d-443c-8b88-61f9ae7894b1#flint/nuu-orbh"
  - "@v1/nuucognition/session/0ee2c912-fafc-4ad8-a464-034840e93cb7#flint/nuu-orbh"
  - "@v1/nuucognition/session/a0c4bad5-20a7-5e2a-80a8-cef72caba701#flint/nuu-orbh"
  - "@v1/nuucognition/session/910cefc6-13fa-47f6-83ca-5dab497e2ba4#flint/nuu-orbh"
  - "@v1/nuucognition/session/3ed55ddd-c16e-4928-ad80-c4c4a417c8fd#flint/nuu-orbh"
orbh-fleet: orbh-interfaces-1217
---

> [!important] THIS FILE IS AN INSTRUCTION. WHEN REFERENCED IT IS MEANT TO BE TAKEN AS AN ACTION.

Run `flint shard start iface` if you haven't already.

# Skill: Compose an Interface

Give a person one live Bento Canvas with independently editable Interface Cards organized into calm, focused Pages.

# Input

- The purpose, title, organisation or personal workspace, and who may respond
- The facts to show and the decisions or feedback that the person needs to give
- The responsible sessions and any agreed card IDs, if available

# Actions

1. **Check the destination.** Run `flint orbh interface --help`. Check that it lists `create`, `card` and `threads`.
   Confirm the workspace and access from the task. Use `flint orbh interface list --org "$org" --mine` to check for an existing canvas.
   If the task names an existing Interface, read it with `get` and keep its address. Do not duplicate it.

2. **Plan pages and visual forms.** Put the key visual or decision first. Give each independent topic a stable `cardId`.
   Put the decisions on one Page, each as a `decision` card of 12 columns with `urgency`, `blocks` and `recommendationReason`. The Page shows them one at a time with a side bar of all its decisions.
   Split multi-topic work into focused **Pages** using `--group "<Page Name>"` (two or more names render a clean page switcher with no vertical section dividers).
   For every `freeform` card, keep the monochrome `exd` ink-on-paper style while inventing whatever visual form (bespoke SVG scene, cutaway, spatial map, timeline, interactive stepper, or dense data drawing) minimizes cognitive load and maximizes understanding. Do not default to generic box-and-arrow grids.
   Write an `explainer` card for each Page that explains something. It gives the reasons around the visuals and links to them.
   Prepare fragments following [[dev-knw-iface-cards]] and template JSON following [[dev-knw-iface-templates]]. Save them in `$ORBH_SCRATCH_DIR`. Replace all sample data.
   Run `flint shard iface check-card --html-file <path>` on each fragment. Fix each text that it names before you publish.

3. **Create the Interface once.** In this example, `org` is the agreed organisation slug.
   Use `--respond org` only when members may respond. Use `--respond owner` for owner-only responses.

   ```bash
   flint orbh interface create "Export review" --org "$org" \
     --description "Compare export times and choose a batch size." \
     --respond org --label "Export manager" --json
   ```

   Keep the address `@v1/<org>/interface/<id>#artifacts` from the result as `ref`. Keep the live URL.
   The caller becomes the manager and subscribes automatically. Check `flint orbh objects list`.
   If the response is lost, check `list` and `get` before you try again.

4. **Publish each card once.** Use `--group` to place cards on focused Pages (for example `"Overview"` and `"Execution"`).

   ```bash
   files="$ORBH_SCRATCH_DIR"
   flint orbh interface card "$ref" flow --template freeform --title "How batching cuts export latency" \
     --col 6 --order 10 --group "Overview" --status ready --html-file "$files/flow.html"
   flint orbh interface card "$ref" why --template explainer --title "Why the export waits" \
     --col 6 --order 15 --group "Overview" --status ready --data-file "$files/why.json"
   flint orbh interface card "$ref" batch --template decision --title "Batch size" \
     --col 12 --order 20 --group "Overview" --status ready --data-file "$files/batch.json"
   flint orbh interface card "$ref" checks --template spec --title "Verification checks" \
     --col 6 --order 30 --group "Overview" --status ready --data-file "$files/checks.json"
   flint orbh interface card "$ref" board --template swarm --title "Worker lanes" \
     --col 12 --order 40 --group "Execution" --status ready --data-file "$files/board.json"
   ```

5. **Assign the work.** New cards default to the creator's claim. The example leaves `timing` free for a worker.
   Give the worker the Interface address and the card ID. The worker runs the following commands in its own session.

   ```bash
   flint orbh interface attach "$ref" --role contributor --label "Measurements"
   flint orbh interface claim "$ref" timing
   flint orbh objects list
   flint orbh interface threads "$ref" --mine
   ```

   For a single session, omit `--no-claim` and the worker commands.
   For multiple sessions, check the board bindings and handoffs in [[knw-iface-swarm]].

6. **Check and deliver.** Run `flint orbh interface get "$ref" --json`.
   Check the live state, manager, response policy, card IDs, order, revisions, claims and board links.
   Use `flint orbh interface open "$ref"` when you can inspect the view.
   Check narrow widths, both themes, highlight targets, the links of each explainer card and session status. State which checks you ran.
   Give the person the live URL, the first card to read and the action to take.
   For example, “Open Batch size to choose an option. Highlight a time in Export time to ask about a run.”

# Output

- The Interface address and live URL `https://artifacts.nuucognition.com/<org>/i/<id>`
- The card IDs, revisions, claims, checks and any work that remains
