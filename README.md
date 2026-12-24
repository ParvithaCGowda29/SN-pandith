# AI driven mini ERP — three-pane UI

A working UI for an Ayurvedic manufacturer: one shell, four workflows, mock data throughout.

## Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints (http://localhost:5173). `npm run build` produces a static build in `dist/`.

## What is here

- **Left pane** — the four workflows: Documents, Production, Stock and dispatch, Compliance. The active one opens to show its steps and where the run has got to.
- **Middle pane** — the conversation. The MD asks; the assistant answers from the plant's records, shows the step progress, and stops at an approval card. The ask field is docked at the bottom.
- **Right pane** — the output: the record, tables, versions and the missing papers.

## Swapping the flow

Every workflow and its steps live in one file:

```
src/data/workflows.ts
```

Each entry holds the name, the steps, the messages, the progress rows, the approval and the output blocks. The shell, the panes, the assistant and the approval behaviour read from that file and do not need to change. Replace the file and the UI follows.

## Data

All data is mock: formulations, batch records, CoA parameters, QC tests, licence types, expiry lots, orders. Company name, people, suppliers, distributors, licence numbers and document numbers are placeholders. Nothing here connects to a real system.

## Stack

Vite, React, TypeScript. No other runtime libraries.

## Deploy

Any static host. `npm run build` then serve `dist/`. Vite is configured with a relative base, so it also works from a subfolder.
