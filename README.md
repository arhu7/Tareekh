# Tareekh · Rewrite the Mughal Empire

A MERN web app that turns the Mughal Empire (1526–1857) into a playable chronicle. Users travel through 29 real milestones, choose one of 2–3 hand-written alternate outcomes for any of them to make a "What If?" branch, and watch a **Butterfly Effect Ripple Meter** show how the empire's Treasury, Territory and Stability change from that point to 1857. Branches can be published, shared by link and voted on as the *wildest* or *most realistic*.

It grew out of the DSA project's C++ *Time Travel Simulation*: the doubly linked list of events, the history stack (Back) and the keyword search are kept on the **Chronicle** page.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 19, React Router 7, Vite 7, hand-written CSS (no UI kit), SVG charts |
| Backend | Node.js, Express 5, JWT auth (jsonwebtoken) with bcrypt password hashing |
| Database | MongoDB via Mongoose (in-memory MongoDB fallback for development) |

## Run it

```bash
cd tareekh
npm run setup      # installs root, server and client dependencies
npm run dev        # API on http://localhost:5050, web app on http://localhost:5180
```

Open **http://localhost:5180**.

- **No MongoDB installed?** Leave `MONGO_URI` empty and the server starts an in-memory MongoDB. It is seeded on every start, and anything you publish is lost when the server stops.
- **With MongoDB** (local or Atlas): copy `server/.env.example` to `server/.env` and set `MONGO_URI` and `JWT_SECRET`. The database is seeded only when it is empty; `npm run seed` wipes and re-seeds it.
- **Demo account:** `chronicler` / `chronicler123` (owner of the three sample branches).
- **Production build:** `npm run build`, then `npm start`. Express serves the built app from `client/dist` on port 5050.

## Features

- **Chronicle**: event detail with impact chips, Next/Previous (linked list), Back (history stack), search, keyboard travel (← → B), a timeline rail grouped by era, and the canonical Ripple Meter.
- **Forge**: no free text. At each turning point the user picks "As history recorded" or one of 2–3 scripted outcomes (Options A/B/C). Each option shows its impact and the later events it **leads to**. A live simulation runs on the server, an epilogue explains how the story ends, and the branch is published under the name of one of the chosen options. Drafts are saved in the browser.
- **Gallery**: public branches sorted by most voted, wildest, most realistic or newest, plus your own.
- **Timeline page**: verdict, legacy score compared with history, the branch-vs-history chart, the alternate chronicle with "Your choice" and "Consequence of …" events marked, plus an epilogue, voting, share link, and edit/delete for the author.
- **Dynasty**: built from the project datasets: the Ages of India strip (`Indian_Rulers_Dataset.xlsx`), all Mughal emperors and the rivals or allies whose records mention the Mughals (`monarchs_asia.csv`).
- **Credits**: every image with artist, license and source.

## The ripple model

`server/src/lib/ripple.js`. Each event changes three stats (0–100 index). The empire's curve is the running total of impacts. A branch records only how it **differs** from history (the "divergence" of each chosen or consequence event). Each divergence is applied from its year onward and **grows with time**, up to double its size after 150 years: a simple, explainable butterfly effect. The Legacy score is the mean of the three stats in 1857; the verdict compares it with history's.

### The scenario tree

Every hand-written outcome is the root of a tree. A few years after it, a follow-up decision appears with three options; each option opens another decision, three levels deep:

| Level | Nodes | What it is |
|---|---|---|
| 0 | 60 | hand-written alternate outcomes (`seed/choices.js`) |
| 1 | 180 | first follow-up decision |
| 2 | 540 | second follow-up decision |
| 3 | 1,620 | third follow-up decision: one complete path each |
| **Total** | **2,400 scenarios** | 780 decisions, 1,620 complete paths |

Follow-ups come from a library of 36 hand-written dilemmas (`seed/scenarioTree.js`), each with three options. The generator adapts every dilemma to its branch: the era (early, high or late empire), who rules in that branch and from which capital, a region, a rival and a port, and the tone of the previous choice (war, wealth, faith, reform, diplomacy, fracture, culture). A war is likely to be followed by the victorious generals' demands, a debased coin by famine or revolt. The same path always produces the same scenario.

The tree is stored in the **scenarios** collection with the materialized-path pattern: `path` is `root/child/grandchild`, `parent` is the parent's path. A user's pick is `{ event, choice: "dara-wins/survey-partial/newcity-canals" }`; the server cuts any path back to the part that exists. Each step taken becomes its own event in the branch, and each step's epilogue is added to the ending.

The **Tree** page (`/tree`) shows every event's whole tree, with a "Play" link on each node that opens that path in the Forge.

### Hardcoded scenarios

`server/src/seed/choices.js` holds 60 scripted choices across the 29 events. Each choice has an impact, **consequences** (new events it inserts later in history) and **overrides** (later canonical events it rewrites), plus an epilogue. `resolveChoices()` in `ripple.js` turns a list of picks into rewrites and inserted events. If a later event is overridden by an earlier choice but the user also picks an option there, the explicit pick wins.

The intended next step, outside this lab's scope, is to let users write free-text rewrites and have an LLM predict the consequences instead of using scripted scenarios.

## API

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | – | returns `{ token, user }` |
| GET | `/api/auth/me` | ✓ | current user |
| GET | `/api/events?q=&era=` | – | canonical events, keyword search |
| GET | `/api/events/ripple` | – | canonical simulation |
| GET | `/api/events/:idOrSlug` | – | one event plus previous/next |
| GET | `/api/rulers` | – | dataset rulers: `{ mughals, contemporaries, eras }` |
| GET | `/api/scenarios` | – | size of the scenario tree |
| GET | `/api/scenarios/:eventSlug` | – | one event's whole tree, nested (`?root=` for one outcome) |
| POST | `/api/timelines/simulate` | – | simulate an unsaved branch; body `{ choices: [{ event, choice }] }` |
| GET | `/api/timelines?sort=top\|wild\|realistic\|new&mine=1` | optional | list branches |
| GET | `/api/timelines/:slug` | optional | one branch plus its simulation |
| POST | `/api/timelines` | ✓ | publish |
| PUT / DELETE | `/api/timelines/:slug` | author | edit / delete |
| POST | `/api/timelines/:slug/vote` `{ kind }` | ✓ | toggle a wild/realistic vote |
| GET | `/api/about` | – | Mughal Empire intro (Wikipedia, CC BY-SA) |

## Collections

- **events**: canonical milestones (`year`, `title`, `description`, `emperor`, `location`, `era`, `image`, `impact`, `choices[]` with `consequences[]`, `overrides`, `epilogue`)
- **scenarios**: the scenario tree, one document per node (`event`, `path`, `parent`, `depth`, `year`, `question`, `name`, `label`, `title`, `description`, `impact`, `tone`, `epilogue`)
- **timelines**: user branches (`choices[]` of `{ event, choice }` picks, where `choice` is a tree path, `votes.wild[]`, `votes.realistic[]`, cached `stats`, `slug`)
- **users**: `username`, `passwordHash` (bcrypt hash only, hidden from queries by default)
- **rulers**: imported from the two datasets

## Assets

`npm run assets` re-downloads the artwork. It takes each article's lead image through the Wikipedia API (the Commons API is blocked on some networks), converts it to WebP, saves it to `client/public/assets` and writes attribution to `credits.json`. Paintings are public-domain Mughal miniatures; photographs are CC BY-SA / GFDL, credited on the Credits page.

The app loads the artwork from hosted copies on Postimages, listed in `client/src/lib/images.js` and `server/src/lib/images.js`. Any image missing from those lists falls back to the local file in `client/public/assets`.

## Security

- **bcrypt password hashing** (`server/src/lib/password.js`): passwords are never stored, only salted bcrypt hashes (`$2b$12$…`). Each hash gets its own random salt, and the cost factor (`BCRYPT_ROUNDS`, default 12) makes every guess slow for anyone who steals the database. If the cost is raised, older hashes are upgraded automatically at the user's next sign-in.
- **Password rules**: 8 to 72 bytes (bcrypt ignores anything past 72 bytes, so longer passwords are refused rather than silently cut), not one repeated character, and not containing the username.
- **No user enumeration**: signing in with an unknown username still runs one bcrypt comparison against a dummy hash, so it takes as long as a wrong password and gives the same message.
- **Brute-force lockout**: 8 failed sign-ins for one username from one address lock that pair out for 15 minutes (HTTP 429).
- **Hash never leaves the server**: `passwordHash` has `select: false` and is left out of every JSON response; the model rejects anything that is not a valid bcrypt hash.
- **JWT sessions**: signed with `JWT_SECRET`, valid for 7 days; write routes require a valid token, and only an author can edit or delete their chronicle.

