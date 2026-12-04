# AI Workspace
Create. Build. Repeat.

A local-first, dependency-free prompt dashboard for video, music, coding and productivity. Search by title, tool, tag or prompt text, filter categories, expand or copy prompts and save favourites in your browser. No AI API is called and no account is required.

## Run
Requires Node.js 22 or later.
```sh
npm ci
npm test
npm start
```
Open http://127.0.0.1:3000. For GitHub Codespaces run `HOST=0.0.0.0 npm start`, then open port 3000 from the Ports panel; keep port visibility private. For PowerShell set `$env:HOST='0.0.0.0'` before starting only if network access is needed. Default binding is loopback.

## Prompt library
- [Video](data/video.json): scene direction, characters, storyboards, clipping and quality.
- [Music](data/music.json): style prompts, lyrics, vocals, arrangements and mixing.
- [Coding](data/coding.json): app design, debugging, repository audits, APIs and agents.
- [Productivity](data/productivity.json): blank reporting, correspondence, research, planning and compliance.

Edit the JSON files to add prompts. Each record needs a globally unique slug ID, title, matching category, tool, array of tags and prompt. Braced words are placeholders to replace in your chosen AI tool. The dashboard does not generate media or execute prompts.

## Security and privacy
This repository is public. Do not commit secrets, personal details, client notes, health information or private uploads. Favourites are IDs stored in localStorage on this browser, not synced. No analytics, remote fonts or third-party scripts. See [SECURITY.md](SECURITY.md). For sensitive workflows use a separate approved private system.

## Development
`npm run dev` reloads the server on changes. `npm test` checks prompt schema, server routes and security headers. CI runs these checks on pushes and pull requests. See [ATTRIBUTIONS.md](ATTRIBUTIONS.md) and [LICENSE](LICENSE). The original demo remains in main/history until a merge is chosen.
