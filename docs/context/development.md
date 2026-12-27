# Development

## Setup

Node (24 used here), npm, MongoDB (Atlas free in use). `npm install`, then copy `.env.example` to `.env`.

Variables: `MONGODB_URI` (include the database name, or it falls into `test`), `JWT_SECRET`, `AZURE_CONTENT_SAFETY_ENDPOINT`, `AZURE_CONTENT_SAFETY_KEY`, `AZURE_VISION_ENDPOINT`, `AZURE_VISION_KEY`. Optional and not in the example: `PORT`, `FRONTEND_URL`.

## Run, test and release

- `npm run start:dev`: watch mode (not verified)
- `npm test`: unit specs (run 2026-12-27: 2 pass, 9 fail for missing providers)
- `npm run test:e2e`: boots the whole app, so it needs a database (not verified)
- `npm run test:cov`: coverage (not verified)
- `npm run lint`: (run 2026-12-27: 2 errors, 4 warnings)
- `npm run format`: Prettier on `src` and `test` (not verified)
- `npm run build`, `npm run start:prod`: (not verified)
- `npx migrate-mongo status` / `up` / `down`: uses `migrate-mongo-config.js` and `.env` (not verified)

Release: backend and frontend run on Render free. There is no CI or Render config in the repository. `npm run deploy` (`nest deploy`) is not how it is deployed, as far as known.

## Conventions

- Branches named after the card (`feature/BE-15`), merged into `main` by pull request. Commit messages mostly `feat: ...`.
- Prettier: single quotes, trailing commas.
- DTOs with `class-validator`.
- Mongo migrations are written by hand: the tool orders them, the author defines their meaning. Make `up` safe to repeat.

## Pitfalls

- Render free sleeps after about 15 minutes and takes about 1 minute to wake. Not a bug.
- `FRONTEND_URL` must be the exact origin, without a trailing slash.
- Frontend on Render: `/*` to `/index.html` as Rewrite, never Redirect (a cached 301 breaks `/p/:code`).
- Browser geolocation needs HTTPS.
- A DTO may carry `undefined` fields; filter them before `Object.assign`.
- A Mongoose query without `await` is always truthy, so the 404 never fires. `populate` is async too.
- Upload mimetype can lie; `sharp` failing is the real format check.
- Content Safety image input: 50x50 to 2048x2048, up to 4 MB.
