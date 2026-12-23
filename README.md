# Interfaces

Run `flint shard start iface`. Read [[init-iface]] first. The skills require an Orbh CLI that lists `interface`.

- Use [[sk-iface-compose]] to give a person one live canvas.
- Use [[sk-iface-respond]] to answer a question or update one card.
- Use [[sk-iface-template]] to design, check, and publish a reusable Card Template.
- See [[knw-iface-cards]] for the SVG pen and runtime, [[knw-iface-templates]] for JSON, templates, and commands, and [[knw-iface-swarm]] for claims and handoffs.

Edit this shard source, run `flint shard build interfaces`, and check `flint shard start iface`.

`assets/dev-ast-iface-frame.html` is the frame of a freeform card. `scripts/dev-check-card.js` draws a card in it.
It comes from `apps/nuu-artifacts` of the `main` repository. Write it again after each change of that frame:

```bash
pnpm exec tsx scripts/card-frame.mjs "<this folder>/assets/dev-ast-iface-frame.html"
```
