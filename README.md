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

## Personal workspace
- Create, edit and delete your own prompts, or duplicate any starter prompt without changing the original.
- Track projects with a category, status, next action and notes.
- Save character profiles with fixed appearance and continuity notes.
- Export personal records as versioned JSON; import validates the file and asks before replacing personal records. Favourites and starter prompts are not part of the backup. Export before switching devices or clearing site data.

All personal records remain in browser localStorage and are not encrypted or synced. The server still accepts only read requests. Avoid sensitive material; backups are plaintext.

## Security and privacy
This repository is public. Do not commit secrets, personal details, client notes, health information or private uploads. Favourites and personal records are stored in localStorage on this browser, not synced. No analytics, remote fonts or third-party scripts. See [SECURITY.md](SECURITY.md). For sensitive workflows use a separate approved private system.

## Development
`npm run dev` reloads the server on changes. `npm test` checks prompt schema, server routes and security headers. CI runs these checks on pushes and pull requests. See [ATTRIBUTIONS.md](ATTRIBUTIONS.md) and [LICENSE](LICENSE). The original demo remains in main/history until a merge is chosen.

## Tool directory and workflow builder
The directory contains 12 descriptive starter entries in [data/tools.json](data/tools.json). Provider pricing and availability are not live-verified. Search by name or purpose, filter by category or cost, and duplicate or create tools with your own cost labels and HTTPS links.

Four [starter workflows](data/workflows.json) cover music videos, short-form clips, original songs and application features. Duplicate a template or build a workflow with up to 50 ordered steps. Each step has a title, tool name, instructions and optional prompt reference. Mark steps complete, reset or duplicate checklists. These are manual production plans; no external service is called. Removing a linked personal prompt leaves a visible missing-reference indicator.

Version 2 JSON backups include personal tools and workflows as well as the three earlier lists. Version 1 files migrate automatically with empty new lists. Import replaces all personal lists; export first if needed. Favourites remain separate. Existing browser data uses the same storage key.
