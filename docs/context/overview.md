# Overview

Snapshot of 2026-12-27. Status changes: check the code and the task board.

## Purpose

Help lost pets get home. Free and non-profit, for NGOs, shelters and people who help find pets; not a startup pitch. It is also the owner's practice and portfolio project, so learning matters as much as the product. The working name "Beleza" was dropped; renaming to cover adoption was considered and rejected (2026-12-18).

## Users

- **Guardian (tutor)**: signs up, registers pets, prints QR codes, marks pets lost, sees scan history.
- **Finder**: no account. Scans the QR, sees the public page, calls on WhatsApp, may share location.

## Terms

- **Lost**: `lostSince` is not null. There is no status enum.
- **Archived**: `archivedAt` is not null.
- **Public token**: the secret in the QR URL. Revoking means generating a new one.
- **Scan**: one record of a finder opening a QR page, with optional location.

## v1 scope

Dogs and cats. Own signup and login; password recovery by username + email + ZIP code. Pet with photo and revocable printable QR. Public QR page with optional reward. Mark and unmark lost. Public list of lost pets, newest first, no filters. Scan registration and history with map. PT and EN. Free hosting on Render.

Open signup, no social login, no email verification. Username cannot change; WhatsApp is required. Account deletion is out of the MVP.

## Design (implemented in the frontend repository)

React + TypeScript, shadcn/ui + Tailwind, Lucide icons, Inter, Leaflet + OpenStreetMap. Text logo: "fynd" in blue, "mypet" in soft black.

Colors: primary `#2563EB`, hover `#1D4ED8`, light blue `#DBEAFE`, soft black `#111318`, graphite `#2A2E37`, gray `#6B7280`, background `#F7F8FA`, lost `#DC2626`, WhatsApp `#25D366`.

Nine approved screens: landing, signup/login, dashboard, pet form, pet detail, public QR page, public lost list, guardian profile, password recovery. The public QR page is made for someone on the street, in a hurry: status band, large photo, useful information, fixed large WhatsApp button.

Design work goes one screen or decision at a time, desktop and mobile, with approval before the next. It must not look AI-generated or like a form with a photo.

Old landing copy mentions instant scan alerts. That was Web Push; the real benefit is scan history and map.

## In progress

### BE-15: photo moderation with Azure

Goal: reject photos that are not a dog or cat, or are inappropriate.

- Two services: Azure AI Content Safety (inappropriate?) and Azure AI Vision tags (dog or cat?). Free F0 tier, East US (Brazil South lacked image harms).
- Accept a dog or cat regardless of the pet's registered species. Require tag `dog` or `cat` with confidence >= 0.6; `animal` alone is not enough.
- Reject when any Content Safety severity is >= 4.
- Reject with a visible reason. No manual review queue. Text moderation is later.
- Flow: validate before saving anything. An authenticated upload (proposed `POST /pets/photo`) checks the photo; only an approved one is stored and returns a `photoId`; the pet is then created or edited with it, and the backend checks the photo belongs to that guardian. A rejection stores nothing.
- No migration of existing pets.
- Replaced plan, do not revive: `pending/approved/rejected` status on the pet.
- Next steps: `ModerationService` using native `fetch` (no SDK), validated upload route, pet accepting `photoId` with ownership check, frontend order change, tests (pet approved; no animal rejected; inappropriate rejected; Azure down does not approve), Render variables.
- Code today: empty module and service, Azure variables in `.env.example`.

### FE-14: lost-pet poster for Instagram (frontend only)

PNG generated in the browser (1080x1350 and 1080x1920) from the pet detail, only while lost. Shows photo, name, filled-in traits, city, last seen, reward, WhatsApp, QR to the public page. Never address, ZIP, email or username. Loads the photo from `GET /photos/:photoId` as a CORS blob. Share with Web Share API, else download; ready PT/EN caption.

PENDING: approval of the photo-led v2 layout (v1 was judged too poor) and of showing WhatsApp by default with an option to hide it.

## Board

`BE` cards belong to the owner, `FE` cards to another agent. Known state: BE-01 to 09, 11, 13, 14 done; BE-15 in progress; BE-10 and FE-12 (push) postponed; BE-12 (tests) and BE-16 (adoption) backlog; FE-01 to 11 done; FE-14 to do.

For BE-12, prioritize rules over coverage: auth, other guardian gets 404, public token leaks no private data, recovery has a generic error and a limit.

## Future ideas (not approved; confirm before implementing)

- **Adoption**: behind a per-user flag (`adoptionEnabled`, default false) checked on the backend, for selected NGOs; reuse `Pet` with `purpose: 'lost' | 'adoption'`; own routes and public list; adoption pets not exposed by the QR route. Open: pet limit per NGO, who approves NGOs, public page per pet, city or neighbourhood.
- **Abuse protection**: rate limits on writes, Cloudflare Turnstile, duplicate detection, text moderation; DDoS handled at the edge.
- **Web Push**: VAPID, subscriptions per device, service worker.
- **Others**: email verification and recovery by email, account deletion, dark mode, filters on the lost list, adjustable photo crop on the poster, Redis rate limit if more than one instance.
