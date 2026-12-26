# Release Desk

A responsive Next.js tracker for a music and film studio. Use Node 22 or newer. Run `npm ci` then `npm run dev`. Open the local address in the terminal. For production run `npm run build` then `npm start`.

If an inherited Bun shim breaks npm scripts on Windows, run `node node_modules/next/dist/bin/next dev --webpack` directly. For production use `node node_modules/next/dist/bin/next build --webpack` and `node node_modules/next/dist/bin/next start`.

Nine fictional releases are dated relative to the first visit. Click a row to edit the release or attach a direct audio or video URL. Last Train Home includes an original 24-second instrumental demo. Data stays in local storage for the current browser and origin.

Upcoming includes unfinished releases, with overdue dates flagged. Past contains releases explicitly marked Released. The overview covers the full catalog. Search, tabs and filters narrow the list. Next 7 and 30 days include today.

Built with Next.js, TypeScript, Inter and Lucide. Artwork generated with ImageGen and the instrumental with Sound.
