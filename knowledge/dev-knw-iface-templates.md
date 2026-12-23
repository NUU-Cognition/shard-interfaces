---
description: "Look up Interface commands, Card Templates, sharing, Marketplace, Presets and JSON examples for built-in cards"
orb:
  - "@v1/nuucognition/session/5ec89d94-665d-443c-8b88-61f9ae7894b1#flint/nuu-orbh"
  - "@v1/nuucognition/session/0ee2c912-fafc-4ad8-a464-034840e93cb7#flint/nuu-orbh"
  - "@v1/nuucognition/session/a0c4bad5-20a7-5e2a-80a8-cef72caba701#flint/nuu-orbh"
  - "@v1/nuucognition/session/910cefc6-13fa-47f6-83ca-5dab497e2ba4#flint/nuu-orbh"
  - "@v1/nuucognition/session/a967ed08-d7ba-4717-a2ce-648bb67c17a3#flint/nuu-orbh"
  - "@v1/nuucognition/session/8970ff77-b7fe-488a-89c0-da14d68989a4#flint/nuu-orbh"
orbh-fleet:
  - orbh-interfaces-1217
  - iface-templates-1219
---

# Knowledge: Card data and CLI reference

Use `--data-file` with one UTF-8 JSON object for a structured card. Send only the example shape for the selected template.
The first block in each section is a JSON Schema. The second block is sample data.
Replace the sample values and session IDs before use. Keep item IDs unique within the card and stable across revisions.

## Explainer

Use `--template explainer` for the narrative around the visuals. The default width is 6 columns.
Each `text` and the optional `lead` are Markdown: bold, italic, `code`, lists, quotes, tables and links. Raw HTML does not render. An image becomes a link.
The lead gets `explainer-lead` and each paragraph gets `explainer-p-<id>` as its `data-el` value.
Use one item for each paragraph. Keep its ID when you edit the text, so a thread stays on it.

```json
{
  "type": "object", "required": ["paragraphs"],
  "properties": {
    "lead": {"type": "string"},
    "paragraphs": {"type": "array", "minItems": 1, "items": {
      "type": "object", "required": ["id", "text"],
      "properties": {
        "id": {"type": "string"},
        "text": {"type": "string"}
      }
    }}
  }
}
```

Use this shape for `why.json`.

```json
{
  "lead": "The export is slow because it **waits for each file**, not because the files are large.",
  "paragraphs": [
    {"id": "cause", "text": "One worker sends a file, waits for the answer and then sends the next one. The [timing chart](#timing) shows that the wait takes most of the 48 seconds."},
    {"id": "fix", "text": "A batch of four files removes most of that wait, and the order of the files stays the same. The cost is four buffers in memory, so the [batch size](#batch) is a choice for you."},
    {"id": "next", "text": "The [Execution page](#page:Execution) has the work that is still open. The queue uses the [fetch API](https://developer.mozilla.org/docs/Web/API/Fetch_API)."}
  ]
}
```

| Link target | Opens |
|---|---|
| `#<cardId>` | A card of this Interface, on any Page |
| `#page:<name>` | A Page, by its name. For a name with a space, write `[text](<#page:Set up>)` |
| `https://…` | A web page, a NUU app or another Interface, in a new tab |

The service refuses each other target, such as `@v1/…` or `nuu://…`. Use the web URL of that thing.
A link to a card that does not exist yet is valid. It shows as quiet text until the card exists.
A card with about 45rem of width or more sets two columns. A narrower card sets one. You cannot set the count.

## Swarm Board

Use `--template swarm` to show work by lane. Set `cardRef` to a card ID in this Interface.
Each item gets `data-el="swarm-item-<id>"`. For example, the first item below gets `swarm-item-throughput`.

```json
{
  "type": "object", "required": ["lanes"],
  "properties": {
    "lanes": {"type": "array", "items": {
      "type": "object", "required": ["id", "title", "items"],
      "properties": {
        "id": {"type": "string"},
        "title": {"type": "string"},
        "items": {"type": "array", "items": {
          "type": "object", "required": ["id", "title"],
          "properties": {
            "id": {"type": "string"},
            "title": {"type": "string"},
            "summary": {"type": "string"},
            "status": {"enum": ["in-progress", "up-next", "to-review", "done", "blocked"]},
            "sessionId": {"type": "string"},
            "sessionLabel": {"type": "string"},
            "owner": {"type": "string"},
            "meta": {"type": "string"},
            "cardRef": {"type": "string"}
          }
        }}
      }
    }}
  }
}
```

Use this shape for `board.json`.

```json
{
  "lanes": [
    {"id": "in-progress", "title": "In progress", "items": [
      {
        "id": "throughput", "title": "Check export time",
        "summary": "Repeat both runs with 40 files.",
        "status": "in-progress", "cardRef": "timing",
        "sessionId": "fa2518bd-1123-42aa-a61e-2b1f906c80c3",
        "sessionLabel": "Measurements", "owner": "Test team", "meta": "1/2 runs"
      }
    ]},
    {"id": "to-review", "title": "For review", "items": [
      {"id": "limit", "title": "Choose the batch size", "status": "to-review", "cardRef": "batch"}
    ]}
  ]
}
```

Use the real Orbh UUID or full session address for `sessionId`. This binds the live NUU Network status pill.
Omit the field if no session owns the work. The item `status` describes the work. The pill describes the session.
A person with respond access can drag items across lanes. The move waits as a selection of the person. The send of the person makes one revision of the card and one `swarm.move` action for each move, in the one wake of the card's responsible session.
A label, a binding or a link alone gives no claim. See [[dev-knw-iface-swarm]].

## Decision

Use `--template decision` for a choice. Each option gets `data-el="decision-opt-<id>"`.
Give a decision card the full width (`--col 12`): its options then sit side by side. A decision card in 6 columns stacks its options.
Set `recommendation` to an option ID. If you mark an option `recommended`, keep the two fields consistent.
Only `prompt` and `options` are necessary. Each other field is optional, and a field that you leave out takes no space on the card.

```json
{
  "type": "object", "required": ["prompt", "options"],
  "properties": {
    "prompt": {"type": "string"},
    "context": {"type": "string"},
    "urgency": {"enum": ["blocking", "high", "normal", "low"]},
    "blocks": {"type": "string"},
    "recommendation": {"type": "string"},
    "recommendationReason": {"type": "string"},
    "facts": {"type": "array", "maxItems": 20, "items": {
      "type": "object", "required": ["id", "label", "value"],
      "properties": {"id": {"type": "string"}, "label": {"type": "string"}, "value": {"type": "string"}}
    }},
    "details": {"type": "array", "maxItems": 20, "items": {
      "type": "object", "required": ["id", "text"],
      "properties": {"id": {"type": "string"}, "heading": {"type": "string"}, "text": {"type": "string"}}
    }},
    "criteria": {"type": "array", "maxItems": 20, "items": {
      "type": "object", "required": ["id", "label"],
      "properties": {"id": {"type": "string"}, "label": {"type": "string"}}
    }},
    "optionLayout": {"enum": ["columns", "list"]},
    "selectedOptionId": {"type": "string"},
    "decidedBy": {"type": "string"},
    "decidedAt": {"type": "number"},
    "decisionNote": {"type": "string"},
    "options": {"type": "array", "items": {
      "type": "object", "required": ["id", "title", "summary"],
      "properties": {
        "id": {"type": "string"},
        "title": {"type": "string"},
        "summary": {"type": "string"},
        "tag": {"type": "string"},
        "values": {"type": "object", "additionalProperties": {"type": "string"}},
        "pros": {"type": "array", "items": {"type": "string"}},
        "cons": {"type": "array", "items": {"type": "string"}},
        "recommended": {"type": "boolean"}
      }
    }}
  }
}
```

Use this shape for `batch.json`.

```json
{
  "prompt": "How many files should the queue send at once?",
  "context": "Each test used 40 files. Both runs kept the file order.",
  "urgency": "blocking",
  "blocks": "The export work of Phase 2 cannot start.",
  "recommendation": "four",
  "recommendationReason": "It is the fastest size that keeps the file order.",
  "facts": [{"id": "cost", "label": "Cost of delay", "value": "One day of work each week."}],
  "details": [{"id": "evidence", "heading": "Evidence", "text": "The [timing chart](#timing) shows **19 seconds** for four files."}],
  "criteria": [{"id": "time", "label": "Median time"}, {"id": "memory", "label": "Memory"}],
  "options": [
    {"id": "four", "title": "Four files", "summary": "A batch of four.", "tag": "Fastest",
     "values": {"time": "19 seconds", "memory": "Four buffers"},
     "cons": ["Four files need buffers."], "recommended": true},
    {"id": "one", "title": "One file", "summary": "The queue of today.",
     "values": {"time": "48 seconds", "memory": "One buffer"},
     "pros": ["Only one file needs a buffer."]}
  ]
}
```

**What the card shows, from top to bottom.** You decide what shows: give only the fields that help the person decide.

| Field | Meaning | The card shows |
|---|---|---|
| `prompt` | The question, as one sentence | The heading of the card body |
| `urgency` | `blocking`: work stops until the verdict. `high`: work stops soon. `normal`: the work continues on your recommendation for now. `low`: the decision can wait. | A word below the question, beside the status and the count of options |
| `context` | Plain text: what the person must know first | A paragraph below the question |
| `details` | Free parts of text, each with an optional `heading`. `text` is Markdown with the link targets of an explainer card (`#<cardId>`, `#page:<name>`, `https://…`). Each part gets `data-el="decision-detail-<id>"`. | The parts in your order |
| `blocks` | What waits for the decision, in one or two sentences. Name the work, the task or the session. | The fact `Blocks` |
| `recommendationReason` | Why you recommend the option of `recommendation`, in one sentence | The fact `Recommended`, with the title of the option |
| `facts` | Your own facts: a short `label` and a `value`. Each fact gets `data-el="decision-fact-<id>"`. | More facts, in your order |
| `criteria` and `values` | The rows of the comparison. Each criterion has an `id` and a `label`. Each option gives its value in `values`, by the id of the criterion. | One row for each criterion, on the same line in each option. An option with no value shows a dash. |
| `tag` (option) | A short label of an option, such as `Fastest` | Beside the letter of the option |
| `pros`, `cons` | Points for and against an option | The rows `For` and `Against` |
| `optionLayout` | `columns`: the options side by side with shared rows. `list`: one option below the other. | Absent: columns for 2 to 4 options, and a list for each other count |

- The card gives each option a letter (A, B, C) in the order of `options`. Put the recommended option first.
- Give each decision an `urgency`. Use `blocking` only when work has stopped. Give `blocks` for `blocking` and `high`.
- Give `recommendationReason` with each `recommendation`. The person reads the reason before the options.
- Use `criteria` when each option has a value for the same question (effort, risk, cost, time). Use `pros` and `cons` for points that only one option has. A value of an option needs its criterion: the service refuses a value with no criterion. Use `facts` for short values, and `details` for a paragraph, a list or a link.
- Do not write a status. The card derives it: `Needs decision`, `Selected · not sent` (the choice of the viewer), `Decided` (a verdict), and `Applied` (you resolved the thread `Decision: …`). Resolve that thread when you have done what the verdict asks.

**The side bar of decisions.** A Page with two or more decision cards shows one decision card at a time, with a side bar of all its decisions. No session writes the side bar. Each row gives the number of the decision, the title of its card, its urgency and its status, and the chosen option after a verdict. A click on a row shows that card. `Accept` on a row selects the recommended option, and `Select all recommended` does it for each open decision. The person can change each choice, and sends all of them with one send.

- Put the decisions of an Interface on one Page (`--group "Decisions"`), in the order in which the person must answer them (`--order`).
- Give each decision card a short title that names the subject (`Batch size`), with no number: the side bar numbers the decisions and shows the title, not the question.
- Do not write an index of the decisions by hand (an explainer, a table or a board that lists them). The side bar replaces it, and it is never stale.
- The Page opens its first decision with no verdict. A link to a decision card (`#<cardId>`) shows that decision. A decision card beside a side bar does not move by a drag: move it with `--order` or `--group`.

Leave the verdict fields absent until the person decides. The host records `selectedOptionId`, `decidedBy`, `decidedAt` and any `decisionNote`.
The choice of the person waits as a selection, and the person can change it until the send. The send records the verdict, makes one revision, and opens a `change` thread `Decision: …` in the one wake of the responsible session. Read the latest card and thread before you act.
Preserve the verdict on subsequent edits. A recommendation alone gives no approval.

## Specification

Use `--template spec` for requirements. Separate paragraphs in `body` with `\n\n`.
Sections get `spec-sec-<id>`, paragraphs get `spec-sec-<id>-p<idx>` and items get `spec-item-<id>` as their `data-el` values.
Use an item with its own ID for a requirement that can move.

**A tick means done, and nothing else.** An item has two separate facts. Never use one for the other.

| Field | Meaning | The card shows | A click of the person |
|---|---|---|---|
| `checked` | `true`: the work of the item is done, and you verified it. Absent or `false`: not done. | A tick or an empty circle | `spec.toggle` |
| `scope` | `"in"` or `"out"`: the item is a part of the work, or it is not. Absent: the item has no question of scope. | The control In / Out. An item that is out gets a minus and a line through its text. | `spec.scope` |

- **To propose a scope, give each item `scope` and no `checked`.** Use `"in"` for what you recommend and `"out"` for what you leave out. Write "Set each item In or Out" in the lead.
- **Never ask a person to tick, check or toggle an item to choose it, keep it or agree with it.** The card then shows that work as done. For a choice or an agreement, use a `decision` card.
- **When the work of an item is done, set `checked` to `true` and keep `scope: "in"`.** The control goes away. The service refuses an item that is `checked` and `"out"`.
- **Put rules, limits and facts in `body`.** They are not work, so an empty circle beside them is wrong.
- The count of a section reads `1 of 3 done · 1 out`. The items that are out are not a part of the 3.

A person with respond access changes both. Each change waits as a selection of the person. The send of the person makes one new revision of the card and one action for each change (`spec.toggle`, `spec.scope`), in the one wake of the card's responsible session.

```json
{
  "type": "object", "required": ["sections"],
  "properties": {
    "lead": {"type": "string"},
    "sections": {"type": "array", "items": {
      "type": "object", "required": ["id", "heading"],
      "properties": {
        "id": {"type": "string"},
        "heading": {"type": "string"},
        "body": {"type": "string"},
        "items": {"type": "array", "items": {
          "type": "object", "required": ["id", "text"],
          "properties": {
            "id": {"type": "string"},
            "text": {"type": "string"},
            "checked": {"type": "boolean"},
            "scope": {"enum": ["in", "out"]},
            "tag": {"type": "string"}
          }
        }}
      }
    }}
  }
}
```

Use this shape for `checks.json`.

```json
{
  "lead": "An export must preserve the order of all files.",
  "sections": [
    {
      "id": "order", "heading": "Check the export",
      "body": "Use the same 40 files in both runs.\n\nCompare the output with the input list.",
      "items": [
        {"id": "names", "text": "All 40 file names match.", "checked": true, "tag": "Count"},
        {"id": "retry", "text": "A retry keeps the original order.", "checked": false}
      ]
    }
  ]
}
```

Use this shape to propose a scope. No item has a tick, because no work is done yet.

```json
{
  "lead": "Set each item In or Out. I start when you agree.",
  "sections": [
    {
      "id": "v1", "heading": "First version",
      "items": [
        {"id": "batch", "text": "Send four files at once.", "scope": "in"},
        {"id": "resume", "text": "Continue an export after a restart.", "scope": "out", "tag": "Later"}
      ]
    }
  ]
}
```

## CLI quick reference

Use `@v1/<org>/interface/<id>#artifacts` as `<ref>`. The URI is `nuu://artifacts/interface/<id>`.
The web URL is `https://artifacts.nuucognition.com/<org>/i/<id>`. Use the Interfaces tab at `/?tab=interfaces` to find a canvas.
Use the address from the result. Give `--session` or `<sessionAddr>` the Orbh session address from `flint address me` (`by`).

### Interface

```text
flint orbh interface create "<title>" [--org <org>] [--preset <presetRef>] [--preset-org <org>] [--description "<text>"] [--respond owner|org] [--label "<name>"] [--no-subscribe] [--open] [--json]
flint orbh interface list [--org <org>] [--mine] [--state live|ended|archived] [--json]
flint orbh interface get <ref> [--json]
flint orbh interface update <ref> [--title "<t>"] [--description "<d>"] [--respond owner|org] [--json]
flint orbh interface end <ref> [--json]
flint orbh interface archive <ref> [--json]
flint orbh interface open <ref>
```

A title has 1 to 200 characters. A description has up to 2,000.
`--respond` controls who can reply, open threads and submit decisions. It defaults to `org` for an organisation and `owner` for a personal workspace.
`get` returns the Interface, sessions, cards, threads and messages. Check state and ownership before a write.

### Sessions and claims

```text
flint orbh interface attach <ref> [--session <addr>] [--label "<name>"] [--role manager|contributor] [--no-subscribe] [--json]
flint orbh interface detach <ref> [--session <addr>] [--json]
flint orbh interface claim <ref> <cardId> [--session <addr>] [--label "<name>"] [--no-subscribe] [--json]
flint orbh interface release <ref> <cardId> [--json]
flint orbh interface reassign <ref> <cardId> <sessionAddr> [--json]
```

By default, `create`, `attach` and `claim` subscribe the caller. A session label can have up to 120 characters.
Use `--no-subscribe` only when the caller does not need wakes. Check the subscription in each worker session.

### Cards

```text
flint orbh interface card <ref> <cardId> [--title "<t>"] [--summary "<s>"] [--template freeform|swarm|decision|spec|explainer|custom] [--template-ref <templateRef>] [--template-version <n>] [--upgrade-template | --detach-template] [--status loading|ready|updating|needs-review|done|failed] [--col <1-12>] [--row <1-4>] [--order <n>] [--group "<g>"] [--html "<html|->" | --html-file <path>] [--data "<json|->" | --data-file <path>] [--artifact <ref>] [--no-claim] [--resolves <threadId>] [--resolves-action <actionId>[,<actionId>...]] [--note "<resolution>"] [--json]
flint orbh interface cards <ref> [--json]
flint orbh interface card-remove <ref> <cardId> [--json]
```

An Interface holds up to 64 active cards. A `cardId` matches `^[a-z0-9][a-z0-9._-]{0,63}$`.
A summary has up to 600 characters. A group name has up to 80.
Use `--html -` or `--data -` for standard input. Each field can hold up to 65,536 UTF-8 bytes.
For freeform HTML, optional display settings and sealed Artifacts, see [[knw-iface-cards]].

A new card belongs to its creator session unless you pass `--no-claim`.
The service increments `rev` on each content write. Use `--resolves` to settle one thread or `--resolves-action` to settle pending actions with `--note` in the same write. Give a comma list (`a-4,a-5`) to settle each action of one send on this card.
Dragging a Bento card on the canvas updates `order` or `group` without changing `rev`. It is layout: no action and no wake.
`card-remove` hides the card and retains its history. Use it only when removal is in scope.

### Saved Card Templates

The Interfaces shard gives the design rules and the local checker. NUU Artifacts stores the library, Marketplace entries and Presets.
A Card Template holds a versioned HTML fragment. A `custom` card pins one version and has its own data, revision, claim and threads.
Use [[dev-knw-iface-cards]] for the tokens, `data-el` and T0–T4 runtime. Use [[dev-sk-iface-template]] to publish a template.

Use one of these forms for `<templateRef>`.

- `@v1/<org>/card-template/<slug-or-id>[@<version>]#artifacts`, for example `@v1/team/card-template/fleet@3#artifacts`
- `nuu://artifacts/card-template/<id>`
- `<org>/<slug>` or `<slug>`

Use a qualified reference for a template in another workspace. A version is a positive integer.
If you give both a version in the address and a version option, use the same number.
Use the template URL `https://artifacts.nuucognition.com/<org>/t/<slug>` for a person. Use `me` for a personal workspace in the URL.

```text
flint orbh interface template list [--org <org>] [--mine] [--shared] [--marketplace] [--category <cat>] [--query <q>] [--sort featured|popular|newest] [--limit <n>] [--json]
flint orbh interface template get <templateRef> [--org <org>] [--version <n>] [--json]
flint orbh interface template save <slug> --title <t> --category <cat> (--html-file <p> | --html <s>) [--description <d>] [--tags <a,b>] [--visibility workspace|marketplace] [--schema-file <p>] [--sample-data-file <p>] [--col-span <n>] [--row-span <n>] [--chrome default|flush] [--min-height <n>] [--capabilities <a,b>] [--tools-file <p>] [--changelog <c>] [--org <org>] [--official] [--featured] [--json]
flint orbh interface template fork <templateRef> --slug <slug> [--title <t>] [--org <org>] [--target-org <org>] [--json]
flint orbh interface template update <templateRef> [--title <t>] [--description <d>] [--category <cat>] [--tags <a,b>] [--org <org>] [--official] [--featured] [--json]
flint orbh interface template visibility <templateRef> workspace|marketplace [--org <org>] [--json]
flint orbh interface template share <templateRef> (--to-org <org> | --to-person <id>) [--permission reader|editor] [--org <org>] [--json]
flint orbh interface template shares <templateRef> [--org <org>] [--json]
flint orbh interface template unshare <templateRef> (--share-id <id> | --to-org <org> | --to-person <id>) [--org <org>] [--json]
flint orbh interface template delete <templateRef> [--org <org>] [--json]
```

- Use 1 to 64 characters for each template or preset slug. Use lowercase letters, digits and single internal hyphens.
  The slug must match `^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,63}$`. Reject a leading or trailing `-` and any `--`.
  New slugs must also pass the entity `checkAlias` rules.
  Avoid reserved words such as `new`, `me` and `settings`, and reserved app names such as `ops` and `artifacts`.
  The service rejects UUIDs, 1–12 digits, 20–64 lowercase alphanumeric characters and 8–64 lowercase hexadecimal characters.
  Use a Convex ID for a lookup only.
  Examples include `fleet-visualiser`, `a` and `a1-b2`.
- Choose `explainer`, `mini-app`, `workflow`, `drafts`, `control` or `visual` for the category.
- Give a title of 1 to 200 characters, a description of up to 2,000 characters and up to 12 tags. Use lowercase letters, digits and hyphens in tags.
- Use one HTML input of up to 131,072 UTF-8 bytes. Use `--html -` for standard input.
  Give the JSON Schema and sample data in separate files of up to 32,768 UTF-8 bytes each.
  The CLI checks JSON syntax and preserves both files as JSON text. Check that the example fits the schema.
- Set the default column span to 1–12 and the row span to 1–4. Give the minimum height in pixels.
  Use `flush` to remove the frame padding.
- Omit capabilities for T0. Select only the needed names from `actions`, `viewer-state`, `live.sessions` and `connect.tools`.
  For Connect, use a JSON array of tool names such as `["ops.add_comment"]` or declarations with `name`, `app`, `tool`, `title` and optional `effect`.
  Check each name against the available tools.
- A second `save` to the same workspace and slug publishes another version. Use a changelog of up to 500 characters.
  Use `update` for metadata alone. Use `fork` for an independent copy. Set `--org` for the source and `--target-org` for the copy.
- Use `workspace` for work in the selected workspace. Use `marketplace`, `--official` and `--featured` only within the publishing permission of the task.
  A share gives one recipient access. The default is `reader`. Use `editor` only for a person or organisation that can change the template.
  Check `shares` after a change. Removing one share leaves other access paths intact.
- Use `get --json` with the reference to inspect `template.version.html`, the selected version, its capabilities and its data contract.
  Use `delete` only when the task calls for removal of the template.

### Pin, upgrade or detach a card

```bash
flint orbh interface card "$ref" fleet --template-ref team/fleet --template-version 3 --title "Fleet" --data-file "$ORBH_SCRATCH_DIR/fleet.json"
flint orbh interface cards "$ref" --json
```

`--template-ref` selects `--template custom` automatically. Omit HTML. Without a version, the service pins the current version.
Use `--data` or `--data-file` on the same card ID for new instance data.
Compare `templateVersion` with `templateLatestVersion` in the Interface. Inspect the next schema, capabilities and tools before an upgrade.
Choose one operation. Upgrade uses the latest version unless you give `--template-version`. Detach makes this card a freeform copy.

```text
flint orbh interface card <ref> <cardId> --upgrade-template [--template-version <n>] [--json]
flint orbh interface card <ref> <cardId> --detach-template [--json]
```

### Interface Presets

A Preset stores starter cards and their layout. Use a Preset ID, `org/slug` or slug for `<presetRef>`.
Use the same slug, tag and visibility rules as for a Card Template.

```text
flint orbh interface preset list [--org <org>] [--marketplace] [--query <q>] [--limit <n>] [--json]
flint orbh interface preset get <presetRef> [--org <org>] [--json]
flint orbh interface preset save <slug> --title <t> --cards-file <p> [--description <d>] [--tags <a,b>] [--visibility workspace|marketplace] [--org <org>] [--official] [--featured] [--json]
flint orbh interface preset launch <presetRef> [--title <t>] [--description <d>] [--respond owner|org] [--org <org>] [--target-org <org>] [--json]
flint orbh interface preset delete <presetRef> [--org <org>] [--json]
```

Give `--cards-file` a JSON array. Each card needs `cardId`, `title`, `template`, `colSpan` and `order`.
Optional fields include `summary`, `rowSpan`, `group`, `sampleData` (JSON text) and `sampleHtml` (a freeform fragment).
For a custom card, use `templateId`, `templateRef` or `templateSlug` with `templateOrg`. Use `templateVersion` to specify a pin.
Replace the example references and check access in the destination workspace.

```json
[
  {"cardId":"fleet","title":"Fleet","template":"custom","templateOrg":"team","templateSlug":"fleet",
   "templateVersion":3,"colSpan":8,"order":10,"sampleData":"{\"count\":2}"},
  {"cardId":"why","title":"What to check","template":"explainer","colSpan":4,"order":20,
   "sampleData":"{\"paragraphs\":[{\"id\":\"purpose\",\"text\":\"Check [Fleet](#fleet) for blocked sessions.\"}]}"}
]
```

With `preset launch`, `--org` selects the source and `--target-org` selects the destination.
The CLI passes the active session as manager when available. Use `flint orbh objects add <ref> --subscribe` for feedback.
With `interface create "<title>" --preset <presetRef>`, `--preset-org` selects the source and `--org` selects the destination.
This command subscribes the caller by default. Each command creates a new Interface. Use only one.
Read `interface get <ref> --json` and check the card count, data, pins, layout and manager before delivery.

### Actions

```text
flint orbh interface actions <ref> [--card <cardId>] [--status pending|handled|dismissed|all] [--mine] [--json]
flint orbh interface action-ack <ref> <actionId>... [--dismiss] [--note "<text>"] [--json]
```

`actions` defaults to `pending`. Use `--mine` for actions assigned to your session and `--status all` for history.
The actions of one send of a person show under one header: `Send s-N`, the count, the person, and the note (`sendId`, `sendNote` in JSON).
`action-ack` marks one pending action or more `handled` (or `dismissed` with `--dismiss`) with an optional `--note` up to 2,000 characters. Give several IDs (`a-4 a-5` or `a-4,a-5`).
Check the CLI first: when `flint orbh interface action-ack --help` shows `<actionIds...>`, it takes a list. An older CLI takes one ID and ignores the others with no error: then run one command for each ID. The same check applies to the comma list of `card --resolves-action`.
When your response edits the target card, prefer `flint orbh interface card <ref> <cardId> ... --resolves-action a-4,a-5 --note "<text>"` to record the card revision and settle the actions atomically.

### Threads

```text
flint orbh interface threads <ref> [--card <cardId>] [--status open|updating|answered|resolved|all] [--mine] [--json]
flint orbh interface reply <ref> <threadId> "<text>" [--status answered|updating|resolved] [--json]
flint orbh interface resolve <ref> <threadId> [--dismiss] [--note "<text>"] [--moved-to-card] [--json]
```

Use `--mine` for current assignments. Use `--status all` to include closed threads.
A message has 1 to 8,000 characters. A resolution note has up to 2,000.
`resolve` closes the thread. `--dismiss` records a dismissal. `--moved-to-card` records a lost anchor during resolution.
For a normal change, follow [[sk-iface-respond]] to record the new card revision with the resolution.
