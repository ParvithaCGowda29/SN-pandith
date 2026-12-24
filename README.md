# AI driven mini ERP — BuLLM Golden UI

Built on the Golden UI template. Four agents for an Ayurvedic manufacturer, on one three-pane shell, with mock data throughout.

## Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints. `?demo` skips the sign-in page, `?demo=1&theme=dark` opens in dark.

## The shell

- **Left rail** — the four agents as an accordion, each opening onto its four steps. Icon-only when the rail is collapsed. A completed step carries the green circled tick.
- **Middle pane** — the BuLL mark and the empty state, smart tags above the ask bar, "Ask BuLLM" as the placeholder. Once the conversation starts the tags drop away and the run steps and review appear here.
- **Right pane** — the output: cards, grids, files and links, then the review card and the single approve button.

Panes can be swapped by dragging a header, and collapse to a hairline. Light and dark.

## The four agents and their steps

| Agent | Steps |
| --- | --- |
| Documents | Intake, Classify, Verify, Retrieve |
| Production | Dispense, Record, Test, Release |
| Stock and dispatch | Reconcile, Expiry, Trace, Dispatch |
| Compliance | Register, Assign, Watch, Evidence |

## Swapping the flow

Every agent, its steps, and the output for each step live in one file:

```
src/data.ts
```

Replace that file and the shell follows. Nothing in the panes or the components needs to change.

## Data

Mock only. Company, people, suppliers, distributors, licence numbers and document numbers are placeholders: Ayur Manufacturing, roles instead of names, PLACEHOLDER/25D/0000 style licence numbers, Unit 1 · Industrial Estate, Supplier A and Distributor A to E. The domain is real: Ayurvedic formulations, CoA parameters, QC tests, licence types, batch records.

## Stack

Vite, React, TypeScript, the Golden UI template's own component set. No new libraries beyond what the template already uses.
