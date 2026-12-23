---
description: "Design, check and publish one version of a Card Template to NUU Artifacts"
orb:
  - "@v1/nuucognition/session/a967ed08-d7ba-4717-a2ce-648bb67c17a3#flint/nuu-orbh"
orbh-fleet: iface-templates-1219
---

> [!important] THIS FILE IS AN INSTRUCTION. WHEN REFERENCED IT IS MEANT TO BE TAKEN AS AN ACTION.

Run `flint shard start iface` if you haven't already.

# Skill: Publish a Card Template

Publish one reusable HTML fragment with its data contract to NUU Artifacts.

# Input

- The task, intended readers, workspace, slug, title and category
- The data fields, example values and any required interaction
- The permitted visibility and, for a revision, the template and the requested change

# Actions

1. **Check the destination.** Read [[dev-knw-iface-cards]] and [[dev-knw-iface-templates]].
   Run `flint orbh interface template save --help`. Set `org` and `slug` from the task.
   Use 1 to 64 characters for each template or preset slug. Use lowercase letters, digits and single internal hyphens.
   The slug must match `^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,63}$`. Reject a leading or trailing `-` and any `--`.
   New slugs must also pass the entity `checkAlias` rules.
   Avoid reserved words such as `new`, `me` and `settings`, and reserved app names such as `ops` and `artifacts`.
   The service rejects UUIDs, 1–12 digits, 20–64 lowercase alphanumeric characters and 8–64 lowercase hexadecimal characters.
   Use a Convex ID for a lookup only. For example, use `fleet-visualiser` as a slug.
   Check `flint orbh interface template list --org "$org" --query "$slug" --json`.
   For an existing slug, read `flint orbh interface template get "$slug" --org "$org" --json`.
   Continue only if the task permits a new version of that template. Keep its current visibility unless the task requests a change.
   For a new template, use `workspace` unless the task permits Marketplace publication.

2. **Design the card.** Choose one visual that answers the reader's question.
   Use the monochrome tokens, readable contrast and one stable `data-el` per meaningful target.
   Keep the fragment self-contained. Store it as `card.html` in `$ORBH_SCRATCH_DIR`.
   Put the JSON Schema in `schema.json` and a small example in `sample.json`. Use synthetic values.
   Remove private names, identifiers and secrets from every file. Check the sample against the schema.
   Render with `window.iface.onData`. Give the card an empty state. Keep controls usable without a network connection.
   Use only the capabilities the design needs. Keep T2 preferences separate from shared data.
   Restrict T4 to declared tools and deliberate actions. Review each requested tool before publication.

3. **Check the fragment.** Run the checker on the actual file.

   ```bash
   files="$ORBH_SCRATCH_DIR"
   flint shard iface check-card --html-file "$files/card.html"
   ```

   Fix each script or contrast error and run the check again. Exit 2 means that the check did not run.
   Publish only after exit 0. The checker uses empty data and local runtime substitutes.
   Check the sample view, both themes, labels and controls in a preview when available. Record any untested states.

4. **Save one version.** Set `title`, `category` and `visibility` to the selected values.
   The example uses T0 and a half-width layout. Adjust the spans and omit file options for unused fields.
   Add `--capabilities` only for the features you use. Include `--tools-file` for Connect tools.
   Include `--changelog` for a revision. Keep any existing schema, tools and capabilities that the new version still needs.

   ```bash
   flint orbh interface template save "$slug" --org "$org" --title "$title" \
     --category "$category" --visibility "$visibility" --html-file "$files/card.html" \
     --schema-file "$files/schema.json" --sample-data-file "$files/sample.json" \
     --col-span 6 --row-span 1 --json
   ```

   Keep the returned address, URL and version. If the result is uncertain, read the template before you retry.
   Another successful save creates another version.

5. **Verify the result.** Set `address` and `version` from the reply.
   Run `flint orbh interface template get "$address" --version "$version" --json`.
   Check the slug, workspace, visibility, HTML, schema, sample data, layout, capabilities and tools.
   When the task includes an Interface, use `--template-ref "$address" --template-version "$version"` on the intended card.
   Verify its pin and data. Leave other cards at their existing versions.

# Output

- The workspace, slug, template address, URL, version and visibility
- The capabilities, tools, checker result, read-back result and any untested states
- The Interface address and card ID when the task includes a card
