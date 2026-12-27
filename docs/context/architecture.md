# Architecture

## Components

- **App** (`src/app.module.ts`, `src/main.ts`): config, Mongoose, throttler; global `ValidationPipe` (whitelist, forbid unknown, transform); CORS for one origin, `FRONTEND_URL`.
- **Auth** (`src/auth/`): uses `UsersService`; JWT through Passport. Guard applied per controller or route, not globally.
- **Users** (`src/users/`): hashes passwords with bcrypt inside the service.
- **Pets** (`src/pets/`): `PetsService` holds pet rules, GridFS photos and public reads. `PetsModule` also registers `PhotosController` and `PublicController`.
- **QrScan** (`src/qr-scan/`): service exported to `PetsModule`.
- **Moderation** (`src/moderation/`): registered, still empty.

## Routes

No global prefix. Request and response details are in `README.md`.

| Route | Login |
|---|---|
| `POST /auth/signup`, `signin`, `refresh`, `forgot-password` | no |
| `GET /auth/whoami` | yes |
| `GET`, `PATCH /users/my-data`; `PATCH /users/my-data/password` | yes |
| `POST`, `GET /pets` (`?archived=true`); `GET`, `PATCH`, `DELETE /pets/:id` | yes |
| `POST /pets/:id/photo`, `qr/revoke`, `mark-lost`, `unmark-lost` | yes |
| `GET /pets/:id/scans` (newest 50) | yes |
| `GET /public/pets/:code`, `GET /public/lost-pets`, `POST /public/pets/:code/qr-scan` | no |
| `GET /photos/:photoId` | no |

## Data

- **User**: name, username (unique), email (unique), password hash, phoneNumber (E.164), city, zipCode, language. All required in the schema; the DTO lets `language` be omitted and signup defaults it to `en`.
- **Pet**: required name, species (`dog|cat`), sex (`M|F`), color; optional breed, yearsOld, size (`S|M|L|XL`), description, reward. System: owner, publicToken (16 random bytes, base64url, unique), photoId, lostSince, lastSeenLocation, lastSeenAt, archivedAt.
- **QrScan**: pet (not the token, so history survives revocation), latitude, longitude (nullable), createdAt.
- **Photos**: GridFS bucket `petPhotos`; `contentType` in file metadata.

## Main flows

1. Signup returns the user without a token; signin (email + password) returns access token (15 min), refresh token (30 days) and the user without the hash. `refresh` returns a new access token.
2. Forgot password: one call matches username, email and ZIP code and sets the new password; generic 401; 5 requests per 15 min per IP, in memory.
3. Create pet: refused with 422 at 10 active pets.
4. Photo: JPEG or PNG up to 5 MB, resized with `sharp` to fit 1024x1024, stored, old one deleted after the new one is saved.
5. QR: the public read returns an allow list; the scan is a separate call, so link previews do not create scans and location can arrive later. It takes the token, never a pet id.
6. Lost: `mark-lost` keeps the original `lostSince`; `unmark-lost` clears the three fields.

## Planned but not in the code

- Signin accepting email or username; a DTO for signin and refresh (today they are not validated).
- Pet weight and health/behaviour notes (in the design, not in the schema).
- WebP upload; lower photo quality or size (target 100 to 200 KB, because Atlas free has 512 MB).
- Photo required on the backend.
- Range check for latitude and longitude; minimum for reward in the DTO.
- ZIP code, email and username normalization.
- Pagination of the lost list.

## Known gaps

- `markLost` and `unmarkLost` call `save()` without `await` (lint errors).
- `uploadPhoto`, `revokeQr`, `markLost` and `unmarkLost` do not check the id format, so a malformed id is a 500 instead of 404.
- Name and color need at least 3 characters, so a two-letter pet name is refused.
- The public pet response omits `yearsOld` and `size`, which the design shows.

## Decisions

- Flat `/pets` routes, not nested under users: avoids IDOR.
- `lostSince` and `archivedAt` instead of a status enum: nothing to get out of sync.
- `sex` and `color` required, although the design had sex optional.
- Photo uploaded on its own route: simpler, and a failure is just a resend.
- Lost list shows photo and name (not only city and species): that is what allows recognition.
- Signup returns no token: the user goes to the login screen.
- 10-pet limit replaced "unlimited"; Web Push left v1 (2026-12-19).
