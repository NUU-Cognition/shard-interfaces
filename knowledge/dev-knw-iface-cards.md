---
description: "Design monochrome Interface Cards with stable data-el targets and use the window.iface v2 runtime from T0 to T4"
orb:
  - "@v1/nuucognition/session/0ee2c912-fafc-4ad8-a464-034840e93cb7#flint/nuu-orbh"
  - "@v1/nuucognition/session/a0c4bad5-20a7-5e2a-80a8-cef72caba701#flint/nuu-orbh"
  - "@v1/nuucognition/session/3ed55ddd-c16e-4928-ad80-c4c4a417c8fd#flint/nuu-orbh"
  - "@v1/nuucognition/session/a967ed08-d7ba-4717-a2ce-648bb67c17a3#flint/nuu-orbh"
  - "@v1/nuucognition/session/8970ff77-b7fe-488a-89c0-da14d68989a4#flint/nuu-orbh"
orbh-fleet:
  - orbh-interfaces-1217
  - iface-templates-1219
---

# Knowledge: Freeform Interface Cards

A `freeform` card takes an HTML fragment in `card.html`. You have full HTML, CSS, inline SVG, Canvas, and JavaScript inside the sandboxed frame.
The host supplies the card shell, title, collapsible metadata, claimant Orb, highlight control, and thread pins. Start directly with the visual.

## Open form, monochrome ink-on-paper style

**The form of the diagram is completely open. The style stays monochrome `exd` ink on paper.**
Choose or invent whatever freeform visual lets the person grasp the subject fastest with the lowest cognitive load.

- **Do not default to generic box-and-arrow grids.** Identical rectangles hide hierarchy, scale, sequence, and cause. Ask what mental model the reader needs, then invent the picture that gives it directly.
- **Invent bespoke visual forms for the subject.** Examples: a spatial cutaway or layered stack, an interactive step-through simulation or slider, a timeline or sequence lane, a live state machine you can click through, a proportional scale or latency bar, a dense dot/small-multiples chart, an annotated wireframe, or a custom hand-crafted SVG scene.
- **Keep the `exd` ink-on-paper look.** Use `--paper`, `--ink`, `--g1`, `--g2`, and `--g3`, with `--sans` for prose and `--mono` for labels and tabular numbers. Use white space, line weight (`hair`, `thin`, `heavy`), dashes, hatching, dots, and inverted ink contrast instead of colored fills, drop shadows, or decorative colored pills.
- **Make complex mechanics interactive when it cuts cognitive load.** Inline scripts run safely in the sandbox, so you can add lens switches, step buttons, hover details, or parameter sliders to reveal one layer at a time instead of dumping everything at once.
- **Draw a tick only for work that is done or a check that passed.** Do not use a tick for "in scope", "chosen" or "recommended". Write that word, or use another mark.
- **Keep words supportive.** Put short, concrete labels directly on the visual. Let spatial layout and marks show relationships rather than explaining them in paragraphs.

## Targets that survive a revision

Give every meaningful visual part (diagram node, path, label, metric, step button, row, or panel) a stable `data-el="<id>"`.
Use a key from the subject, such as `push-wake-path` or `export-limit`. Avoid row numbers, changing values, and random IDs.
An ID must occur only once in the card. A different card has its own set of IDs.

The person can highlight any element with `data-el` or comment on the whole card. The host places the numbered pin.
Keep the same ID after a move or a text edit. If the meaning changes, use a new ID.
When an element disappears in a later revision, the host moves its thread to the card (`moved-to-card`).
See [[dev-sk-iface-respond]] for `moved-to-card`.

## Theme tokens and optional `window.g` helpers

The host injects the monochrome `exd` CSS variables (auto-switching for light and dark themes) and optional `window.g` helpers before your markup runs. **Use the tokens for the look; treat `window.g` as an optional shortcut, never a constraint.**

| Token | Meaning (auto-switches between light and dark) |
|---|---|
| `--paper` | Matches the surrounding NUU UI `--card` surface (`#ffffff` light / `#171717` dark) |
| `--ink` | High-contrast primary foreground text and strokes |
| `--g1` | Secondary text and notes |
| `--g2` | Hairline rules and guides |
| `--g3` | Soft surface fill |
| `--mono` | Monospace font for labels, code, and tabular numbers |
| `--sans` | Body and heading sans-serif font |

The frame also supplies optional CSS utilities (`.kicker`, `.muted`, `.mono`, `.num`, `.grid`, `.rule`), SVG classes (`.ln`, `.hair`, `.thin`, `.heavy`, `.dash`, `.ink`, `.paper`, `.soft`, `.hatch`, `.dots`), and optional `window.g` helpers:

| Optional `window.g` call | What it builds |
|---|---|
| `g.svg(w, h, { title })` | Responsive `SVGSVGElement` with defs `#exd-arrow`, `#exd-hatch`, `#exd-cross`, `#exd-dots`. |
| `g.group(parent, id)` | `SVGGElement` with `data-el`. |
| `g.box(parent, id, x, y, w, h, options)` | Quick rectangular node with wrapped `title`/`subtitle` and `data-el`. |
| `g.join(parent, id, from, to, options)` | Connector line/arrow between nodes or coordinates. |
| `g.text(parent, id, x, y, str, options)` | Wrapped `SVGTextElement` with `data-el`. |
| `g.line(parent, id, x1, y1, x2, y2, options)` | `SVGLineElement` with optional `dashed` or `arrow`. |
| `g.badge(parent, id, x, y, text, options)` | Small mono SVG tag with `data-el`. |

You never have to use `window.g`. Writing custom `<svg viewBox="...">`, rich HTML/CSS geometry, interactive controls, or `<canvas>` with `data-el` attributes in the `--paper`/`--ink`/`--g1`..`--g3` palette often produces far clearer visuals.

## Text that a person can read

Black text on black, or white text on white, is the most frequent defect of a card. It often shows in only one theme or one tab.

| Background | Text color |
|---|---|
| `--paper` or `--g3` | `--ink`, or `--g1` for secondary text |
| `--ink` | `--paper` |
| `.hatch`, `.dots` or `.cross` | `--ink` with the class `halo` |

- **Set both colors in one rule.** A rule that sets a background also sets the text color. Do this for each state too: selected, `:hover`, `:checked` and `[aria-pressed="true"]`.
- **Check the children.** A label with its own color does not follow the new color of its parent. Give the label `color: inherit`, or change both.
- **Use the tokens, not fixed colors.** `#fff`, `white`, `#000` and `black` disappear in one of the two themes.
- **Never use `--g2` or `--g3` for text.** They are for lines and fills. Their contrast on `--paper` is about 2 or less.
- **Set the color of an SVG label on the label.** Use `fill="var(--paper)"`, `style="fill:var(--paper)"` or the class `inv`. A `style` or a class on a `<g>` does not reach its text.

**Check each card before you send it:**

```bash
flint shard iface check-card --html-file "$ORBH_SCRATCH_DIR/flow.html"   # A fragment, before you publish it
flint shard iface check-card <ref> [<cardId>]                            # The cards of an Interface
```

The command draws the card in Chrome in both themes. It points at each control and clicks it. It measures each text against its real background.
It names the `data-el`, the two colors, the theme and the step for each text with a contrast under 3. Exit 1 means that you must fix the card.
It also reports an error in the script of the card. Exit 2 means that the check did not run: say so in your result.

It cannot judge a text on an image, a gradient, a pattern or a `::before` fill. Look at those yourself.
The live frame also repairs a text with a contrast under 1.5. Do not depend on it: it chooses only `--ink` or `--paper`, and it needs a moment.

## Example: interactive visual in monochrome ink-on-paper

Save the fragment in `$ORBH_SCRATCH_DIR` and send it with `--html-file`. Every interactive control and visual mark carries a stable `data-el`.

```html
<style>
  .wrap { display: grid; gap: 14px; font-family: var(--sans); color: var(--ink); }
  .bar-row { display: grid; grid-template-columns: 140px 1fr 56px; align-items: center; gap: 12px; }
  .track { height: 10px; border: 1px solid var(--g2); background: var(--paper); overflow: hidden; }
  .fill { height: 100%; background: var(--g1); transition: width .2s ease; }
  .fill.fast { background: var(--ink); }
  .controls { display: flex; gap: 6px; flex-wrap: wrap; }
  .controls button { font: 500 11.5px/1.2 var(--mono); padding: 4px 10px; border: 1px solid var(--g2); background: var(--paper); color: var(--g1); }
  .controls button[aria-pressed="true"] { border-color: var(--ink); background: var(--ink); color: var(--paper); }
</style>
<div class="wrap" data-el="export-explorer">
  <div class="controls" data-el="workload-picker">
    <button type="button" data-el="mode-40" aria-pressed="true" onclick="pick(40,48,19)">40 files</button>
    <button type="button" data-el="mode-200" aria-pressed="false" onclick="pick(200,235,62)">200 files</button>
  </div>
  <div class="bar-row" data-el="serial-row">
    <span>Serial (1 worker)</span>
    <div class="track"><div id="b1" class="fill" style="width:100%"></div></div>
    <span id="v1" class="mono num">48 s</span>
  </div>
  <div class="bar-row" data-el="batch-row">
    <span>Batch (4 workers)</span>
    <div class="track"><div id="b2" class="fill fast" style="width:40%"></div></div>
    <span id="v2" class="mono num">19 s</span>
  </div>
</div>
<script>
  function pick(n, s1, s2) {
    document.getElementById("v1").textContent = s1 + " s";
    document.getElementById("v2").textContent = s2 + " s";
    document.getElementById("b2").style.width = Math.round((s2 / s1) * 100) + "%";
    document.querySelector('[data-el="mode-40"]').setAttribute("aria-pressed", String(n === 40));
    document.querySelector('[data-el="mode-200"]').setAttribute("aria-pressed", String(n === 200));
  }
</script>
```

## Mini-app runtime in window.iface v2

The shard defines how to draw a card, target its elements and check a fragment.
NUU Artifacts stores the HTML, data schema, sample data and capabilities for each saved version.
The host loads that version in a `custom` card. It supplies the current card data to the frame.
A `freeform` card carries its own HTML. Both use the theme tokens and `data-el` rules above.

The host injects a frozen `window.iface` object before your fragment runs.
Read `cardId` and `cardRev` for the instance. Read `templateSlug` and `templateVersion` when the host supplies them.
Inspect `capabilities` before you show a control. Each name enables one feature. Request each feature separately.
Use the host API inside the sandbox. Keep all content inline. Never send raw messages to the parent.

| Tier | Capability | API and result |
|---|---|---|
| T0 | Always | `data` holds the parsed JSON from the card or `{}`. `onData(fn)` calls `fn(data)` immediately and on each `iface:data` push. The frame stays mounted. |
| T1 | `actions` | `act(name, payload?, { summary? })` requests work. `onActions(fn)` gives the action list for this card. |
| T2 | `viewer-state` | `state.load(key?)`, `state.save(key, value)` and `state.clear(key?)` return promises. Await each operation. |
| T3 | `live.sessions` | `onLive("sessions", fn)` gives filtered snapshots. `openSession(sessionId)` opens Orbh Chat or sends `interface.open-session` to the Ops host. |
| T4 | `connect.tools` | `await use(tool, input)` requests a declared tool. The result contains only `{ ok, code? }`. |

**T0.** Register each listener once. Update the existing nodes so focus, local controls and thread targets survive a data push.
Use `textContent` for untrusted data. Handle empty input. Give each example a useful fallback.

```html
<p data-el="count">No data</p>
<script>
  const output = document.querySelector('[data-el="count"]');
  window.iface.onData(data => {
    const n = data?.count;
    output.textContent = Number.isFinite(n) ? String(n) + ' sessions' : 'No data';
  });
</script>
```

**T1.** The host limits each action record to `actionId`, `name`, `status`, `summary`, `resolutionNote` and `createdAt`.
The status is `draft` (the person did not send it yet), `pending`, `handled` or `dismissed`. A `draft` action has the key of the selection as its `actionId`.
Show the current status. A successful call to `act` does not mean that the session got the action or completed the work.
Follow the action rules below.

**T2.** Use a short key such as `filters` for a JSON value of up to 64,000 bytes.
The host keeps state private to the viewer, Interface, card and author. It sends requests on the channel for this frame.
Use state for preferences. Use card data for shared facts. Handle absent state and failed promises.
For example, await `window.iface.state.save("filters", { active: true })`. Read with `await window.iface.state.load("filters")`.
Reset with `await window.iface.state.clear("filters")`.

**T3.** Use `sessionId` as the key. Handle empty snapshots and missing fields.
The host can supply these fields for each session.

```text
sessionId, label, workState, mode, phase, progress, blockers, contextPercent,
model, profile, runtime, computerName, computerOnline, flintName, fleetHandle,
fleetName, parentId, live, isEnded, updatedAt
```

Call `openSession` from a deliberate click on a session. Keep session details out of Marketplace samples.

**T4.** Declare `connect.tools` and the allowed tools when you save the version.
Call `window.iface.use(tool, input)` only after a deliberate user action. The host waits 800 ms before it enables confirmation.
Handle cancellation, a refused request and an unavailable tool. Never assume that the card can read the tool output.

**Local check.** The checker supplies `{}` for data and empty arrays for actions and sessions.
It keeps viewer state in memory for one frame. It never opens a session or runs a tool.
A tool returns `{ ok: false, code: "offline" }`. A check tests the fallback view, script errors and contrast.
Test actual data updates, permissions, persistence, session links and confirmation in an authorised live Interface.

## Interactive action hooks (`window.iface.act`)

Freeform cards keep the action hook. Select `actions` for a saved Card Template.

| Member | Purpose |
|---|---|
| `window.iface.act(name, payload?, { summary? })` | Keeps the action as a selection of the person (`draft`). The next send of the person makes it a pending action (`a-1`, `a-2`, ...) for the card's responsible Orbh session, in the one wake of that send. |
| `window.iface.cardId` | The stable `cardId` of this card. |
| `window.iface.cardRev` | The current revision number of this card. |

Follow these rules when you wire `window.iface.act`:

- Use a short dot-separated `name` matching `/^[a-z0-9][a-z0-9._:-]{0,79}$/i`, such as `export.run` or `lens.pin`.
- Pass a JSON-serializable `payload` up to 16,384 UTF-8 bytes and an optional one-line `summary` up to 400 characters.
- Trigger `window.iface.act` only from deliberate person actions (button clicks, form submits, slider commits). Never call it in loops or on load.
- The frame keeps the same `sandbox="allow-scripts"` and `connect-src 'none'` isolation. The host ignores `window.iface.act` during Highlight Mode and refuses writes for read-only viewers.
- Do not write "sent" or "the session got it" after a call. The person sends all selections together with **Send to sessions**, and can remove a selection before that.
- An Interface allows at most 100 pending actions at once, and one person keeps at most 100 selections. Treat every payload as untrusted data on the agent side.

```html
<button type="button" data-el="run-batch-4"
  onclick="window.iface.act('export.run', { batch: 4 }, { summary: 'Run export with batch size 4' })">
  Run batch of 4
</button>
```

## Frame and size

- Send a freeform fragment with `--html-file`. Omit `<html>`, `<head>` and `<body>`. The UTF-8 limit is 65,536 bytes for `html` and separately for `data`.
- For a saved template, allow up to 131,072 UTF-8 bytes of HTML. Use `--template-ref` to select it. See [[dev-knw-iface-templates]].
- Optional freeform `data` accepts `minHeight` as a number and `chrome` as `"default"` or `"flush"`. Example data is `{"minHeight":160,"chrome":"flush"}`.
- The host wraps the fragment in a sandboxed `srcDoc` frame. A `ResizeObserver` tracks content height as text wraps or a script draws.
  Keep content in normal flow. Avoid `100vh` and fixed frame heights. Give SVG a viewBox and allow it to scale.
- The live frame has an opaque origin, `sandbox="allow-scripts"`, `connect-src 'none'` and `img-src data:`. It disables WebRTC peer connections. Use inline data and code. Do not use network requests, forms, cookies, browser storage or the parent page.
  Keep secrets out of the fragment. Use a new card revision for persistent changes.
- For heavy media, refer to a sealed NUU Artifact with `--artifact`. Keep the Interface and the Artifact addresses separate.

## Check the result

Read the card with `flint orbh interface get <ref> --json`. Check its ID, revision and content.
Run `flint shard iface check-card <ref> <cardId>` for a freeform card if you did not check the fragment before.
In the live view, check light and dark themes, narrow and wide columns, label spacing and the bottom edge.
Highlight a label, a box and an arrow separately. Check that the intended element takes each pin.
Report which checks you ran. A successful upload alone cannot show clipping or overlap.
