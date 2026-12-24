# Golden UI template

The golden BuLLM UI shell, with every product-specific string replaced by a
placeholder. Use it as the starting point for any new BuLLM app: copy it,
rename, and swap the placeholders (Skill 1..10, Step 1..4, Tag 1..9, "Agent -
Product", the product logo slot) for real content.

## What is inside

- Exact golden theme tokens, light and dark (src/theme.css) - do not restyle.
- Topbar shell, three-pane grid with pane swap and collapse.
- Left rail: Add files button, skill accordion with automated/human mode icons.
- Middle pane: BuLLM Assistant with "How can BuLLM help you today?", smart
  tags and the composer.
- Right pane: Output panel with the waiting state, uploaded files card
  (scanning > scanned), action bar with Start, run steps with Status Marks,
  and review screens.
- Login card: Welcome back, showcase panel, invite-only note.

## Run

```
npm install
npm run dev
```

Sign in with the demo credential: digibull@gmail.com / digibull123

## Build

```
npm run build
```
