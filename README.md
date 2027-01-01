# Mohamed Yousif · Portfolio

"Digital alchemy." A scrolling portfolio résumé in flat monochrome manga style: warm paper, ink text, muted amber accents, original AI-generated manga artwork and a pixel-art falcon mark. Sections cover selected work, experience, skills & education, contact and **Paper Route**, an original runner game with a shared leaderboard.

![Portfolio hero: "Digital alchemy." headline over monochrome manga artwork](docs/screenshots/portfolio-hero.svg)

*The hero — "Digital alchemy." in flat monochrome manga style, with pixel icon nav and icon buttons. Live at [portfolio.findgallus.workers.dev](https://portfolio.findgallus.workers.dev).*

![Selected work section with project cards including Fright Nights AI image studio, Alice Cooper's Nightmare, Creator's Hub, Showcaller and Audit Room](docs/screenshots/portfolio-selected-work.svg)

*Selected work — project cards for the Fright Nights AI image studio, Alice Cooper's Nightmare, Creator's Hub, Showcaller, Audit Room and more.*

## Features

- **Pixel icon nav** (icons only on phones) with a slowly spinning pixel sun.
- **Icon buttons** in the hero: eye for work, envelope for contact.
- **Print styles** print the portfolio content without the artwork or game.
- **Paper Route.** Press Space or tap to jump over mail crates. Players can post a display name and score. The leaderboard shows the top 10 and keeps the best score per name, matched case-insensitively.

## How it's built

| Path | What it does |
|---|---|
| `public/index.html` | Portfolio content |
| `public/style.css` | Design, including print styles |
| (embedded) | Manga artwork and pixel falcon icon are embedded as data URIs in `public/index.html` / `public/style.css` |
| `public/runner.js` | The Paper Route game and leaderboard client |
| `worker/index.js` | Cloudflare Worker that serves the site and the `/api/runner` leaderboard |
| `static/lab/` | **The Lab** at `/lab/`: side-project tools, brand work and artist sites, served as Cloudflare static assets (`[assets]` in `wrangler.toml`). Linked from Selected work. |
| `drizzle/0000_leaderboard.sql` | D1 table for scores |
| `scripts/build.mjs` | Bundles the site into `dist/server/index.js` |
| `scripts/dev.mjs` | Local preview with Node's built-in SQLite standing in for D1 |

No dependencies or frameworks: plain HTML, CSS and JavaScript, plus one Worker.

## Run it locally

Needs Node.js 22.5 or later.

```bash
node scripts/dev.mjs
```

Then open http://localhost:8787. Local scores are saved in `.local/` (git-ignored).

## Deploy

Hosting is on Cloudflare Workers with a D1 database (`wrangler.toml`). Each push to `main` deploys through Cloudflare's GitHub integration.
