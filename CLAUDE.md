@AGENTS.md

# fyndmypet backend

API of fyndmypet, a free, non-profit app that helps find lost pets: the guardian registers a pet and prints a QR code; whoever finds the pet scans it, opens a public page and contacts the guardian on WhatsApp. NestJS + MongoDB. The frontend lives in another repository (`Lukasrar/fyndmypet`).

The code still says `findmypet` (package, README, folder); the product name is `fyndmypet`.

## How to help here

- The owner writes the backend by hand to learn. Do not write backend code for them unless they ask for it.
- Go one small step at a time: explain the why in plain Portuguese before showing code, ask reasoning questions, and move on only when they say they understood or finished.
- A direct request ("give me a valid body", "what is this error?") gets a short direct answer, not a lesson.
- If they say they are confused: fewer technical terms, one thing at a time, redraw who calls whom, no new code.
- They sometimes pick the weaker option on purpose to practise. Name the trade-off and let them.
- Talk in informal, direct Portuguese. MVP first; write down what was postponed (TODO) instead of hiding it.
- Name security and privacy conflicts clearly so they can decide.
- Frontend work is done elsewhere from task cards. Do not implement it unless asked.

## Product rules (never break)

- Only pets have photos. The guardian has none.
- Public data about the guardian is name, city and WhatsApp only. Address, ZIP code, email and username are never public, including in generated images.
- Public contact is WhatsApp only: no call button, no public email.
- At most 10 active pets per guardian. Archived pets do not count.
- Archiving is a soft delete (`archivedAt`); never delete a pet. An archived pet's public QR returns 404.
- A resource that does not exist or belongs to someone else returns a generic 404. Invalid, revoked and archived tokens look the same.
- The owner comes from the JWT (`@CurrentUser()`), never from the body or URL. `owner` stays out of DTOs.
- Public responses are built field by field (allow list).
- No Web Push in v1. Do not promise notifications anywhere.
- Languages: `pt` and `en`. No dark mode in the MVP.
- Never put values from `.env` in code, chat or documents. Name the variables only.
- Ideas listed as future are not approved scope.

## Commands

- `npm run start:dev`: API with watch, port 3000 (not verified)
- `npm test`: unit tests with Vitest. Today 9 of 11 fail because the generated specs provide no dependencies
- `npm run lint`: oxlint with type information. Today 2 errors, 4 warnings
- `npm run build`: production build (not verified)

## Map

- `src/auth/`: signup, signin, refresh, password recovery, JWT guard and strategy
- `src/users/`: own profile and password change
- `src/pets/`: pet CRUD, photo (GridFS), QR token, lost status; also registers the photos and public controllers
- `src/public/`: routes without login (QR page, lost list, scan)
- `src/photos/`: serves a stored photo
- `src/qr-scan/`: scan model and service
- `src/moderation/`: photo moderation, in progress (empty service)
- `migrations/`: hand-written migrate-mongo migrations

## Read when needed

- [Overview](docs/context/overview.md): before discussing product, scope, design, the current task or new ideas
- [Architecture](docs/context/architecture.md): before changing routes, models, auth or photos
- [Development](docs/context/development.md): before setting up, testing, migrating or deploying

When sources disagree: the code, then the current rules above, then the history, then future ideas.
