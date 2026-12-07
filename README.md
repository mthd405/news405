# news_405

A daily newspaper written by a newsroom of agents, for a design studio.

**news_405** is the in-house paper of [mthd_405](https://mthd405.xyz), a small design, art direction and web studio in Argentina. Every morning three agents built with [eve](https://eve.dev) put together an issue about AI, design and web development, with a section of visual inspiration, in Spanish with an English switch. The team approves it from Telegram before it goes out.

Built for the [eve Builder Challenge](https://eve.dev/challenge).

## The newsroom

| Agent | What it does |
| --- | --- |
| **Editor** (root agent) | Decides what runs, checks every fact against the primary source, writes in Spanish and English, renders the issue and asks the team for the OK in Telegram. |
| **Cronista** (subagent) | Sweeps free sources: GitHub releases, changelogs and newsrooms over RSS, design and culture blogs, Hacker News, Reddit, Bluesky, and every link the team drops in the group. Looks for **crossings**: announcements from different places that say something together that none of them says alone. |
| **Curador** (subagent) | Reads the studio's own Are.na channels to learn its eye, then searches Are.na for new references that match. Always links and credits the original. |

## How it learns

- **The team's group is the strongest signal.** Anyone drops a link in the Telegram group during the day; the editor files it and it weighs more than anything the sweep finds.
- **Corrections become rules.** When someone says "this is mid" or "more web design, less crypto", the editor turns it into a general rule and saves it. Every agent reads the rules before choosing or writing. The paper started with six rules learned from its first five hand-made issues.
- **Nothing ships without a person.** `publicar_edicion` always requires approval; it shows up as buttons in Telegram.
- **Uncertainty is printed.** What can't be verified at the source is labeled, and pending facts carry over in the Corrections column until they're confirmed or dropped.

## What you can see

- `/eve/v1/diario`: today's issue (the design is the studio's: blackletter masthead and generative figures in 4×4 Bayer dithering, all drawn live on canvas).
- `/eve/v1/diario/redaccion`: the newsroom, live. Each agent's column shows what it's reading and deciding right now.
- `/eve/v1/diario/archivo`: every issue. 000 to 004 were made by hand before the agents; 005 on are theirs.

## Stack

eve 1.10 (root agent, two declared subagents, a cron schedule, a custom web channel and the Telegram channel, approval-gated tools), AI Gateway, Vercel Blob for issues, the team's link inbox, the rules and the activity log. Sources are free and public: no paid APIs besides the model.

```
agent/
  instructions.md            editorial profile and process
  agent.ts                   editor: model, spend cap per issue
  tools/                     inbox, rules, draft, publish (approval)
  subagents/cronista/        news sweep and verification
  subagents/curador/         Are.na curation
  schedules/edicion-diaria   07:00 Buenos Aires, every day
  channels/telegram.ts       the team's group
  channels/diario.ts         the paper on the web
  lib/                       sources, readers, Are.na, store, renderer
```

## Run it

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run probar-fuentes       # checks every source, no model calls
npm run vista-previa         # renders a sample issue to .data/
npm run dev                  # eve dev
```

Deploy with `npm run deploy` (eve deploy). Setup details are in `.env.example`.

---

Made by mthd_405, Buenos Aires.
