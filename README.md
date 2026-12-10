# news_405

**[news405.vercel.app](https://news405.vercel.app)**

Our news, our criteria. news_405 reads 150+ sources (outlets, official accounts and X) every few hours, keeps only what we care about, and a newsroom of [eve](https://eve.dev) agents edits it, translates it and connects related stories into threads you can follow over time. Every story leads back to its original source.

Made by [mthd_405](https://mthd405.xyz), Buenos Aires. Built for the eve Builder Challenge.

## How it works

1. **Read.** Free, public sources: RSS, official newsrooms, GitHub releases, Hacker News and a list of X accounts. No paid APIs.
2. **Curate with rules.** What gets in is decided by fixed rules, not by a model: facts only (someone launched, bought, sued, closed), no opinion, lists, deals or sponsored posts. Every discarded story says why. When several outlets tell the same story, it becomes one story and you see who published first.
3. **Write with agents.** eve agents edit, translate, title, connect and order what the rules kept, using only what the source says.
4. **Place and connect.** Each story goes on a globe, in the city where it happens or where its protagonist is based. Related stories are joined into threads, and every story ends with its connections.

The page says when it was last updated and shows when the newsroom is working.

## The newsroom

| Agent | Model | What it does |
| --- | --- | --- |
| **Editor** | Sonnet for the cut, Haiku for the rest | Writes each story in Spanish and English from the source text: brief, facts, sources, who is involved. A check rejects first person, sales language and emojis. |
| **Buscador** | Haiku | Finds the original source, or another readable outlet, for stories with little text. |
| **Traductor** | Haiku | Translates the fixed data: cities, owners, account bios. |
| **Titulero** | Haiku | Rewrites headlines in a neutral third person. |
| **Conector** | Haiku | Reads the month's stories, joins the related ones into threads and places the ones without a city. |
| **Redactor** | Haiku | Writes the article for each thread. |
| **Jefe de redacción** | Sonnet | Orders today's cut. |

A workflow tool (`armar_diario`) coordinates them every three hours by day, with a cap on every step per run. Sources are read on their own schedules, without a model.

## Stack

eve 1.10 (root agent, subagents, a workflow tool, schedules, a custom web channel), Vercel AI Gateway, Vercel Blob. The front page is plain HTML, CSS and a canvas globe.

```
agent/
  agent.ts                   root agent (runs the armado)
  subagents/                 editor, buscador, traductor, titulero, conector, redactor, jefe
  tools/armar_diario.ts      the workflow that coordinates the newsroom
  schedules/                 armado (every 3 h), sources and X readers
  channels/diario.ts         the site
  lib/                       sources, curation rules, store, globe, front page
```

## Run it

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run vista-previa         # local preview on http://localhost:4050, no model calls
npm run dev                  # eve dev
```

Deploy with `npm run deploy` (eve deploy).
