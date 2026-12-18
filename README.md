# 61 Harte Street: Next.js starter kit

1. Unzip this folder somewhere you keep projects and open it in a terminal.
2. Replace the photos in `public/images/` with your originals, following `PHOTOS.md`. You can also do this after the build.
3. Start Claude Code in this folder and paste in everything below the line in `CLAUDE_CODE_PROMPT.md`.
4. When it's finished, push to GitHub and import the repo in Vercel. No settings are needed.

What's here:

- `CLAUDE_CODE_PROMPT.md`: the build prompt.
- `CLAUDE.md`: conventions Claude Code reads automatically in later sessions.
- `reference/`: the finished design as a single HTML page, the source of truth. View it with `npx serve reference`.
- `content/property.ts`: every piece of content and setting, typed.
- `public/`: photos (placeholders for now), the walkthrough video and the map.
- `PHOTOS.md`: which photo goes where and how to export them.
- `scripts/encode-walkthrough.sh`: encodes a new walkthrough video. `scripts/style-map.py`: how the map was recoloured.
