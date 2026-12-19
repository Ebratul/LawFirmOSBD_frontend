@AGENTS.md

# LawFirmOSBD frontend

Next.js App Router interface for LawFirmOSBD, practice management for Bangladeshi lawyers. The Express API is in the separate `LawFirmOSBD_backend` repository.

## Commands

| Task | Command |
|---|---|
| Develop | `npm run dev` |
| Type check | `npm run typecheck` |
| Lint | `npm run lint` |
| Production build | `npm run build` |

## Rules

1. Read `DESIGN.md` before writing interface code. Only green, red, gold and white, with their listed tints. Tailwind's other colours are switched off.
2. All visible text goes in **both** `messages/bn.json` and `messages/en.json`. Bangla is the default. Only the long legal texts are elsewhere, in `content/`, so that they are not sent with every page.
3. Read data in server components with `apiGet`, or `adminGet` in the admin area. Change data from the browser with `apiSend` and `useSubmit`, then call `router.refresh()`.
4. Use `reloadTo` when the signed-in person or firm changes, so no cached data remains.
5. Hiding a button is for convenience. The API enforces every permission.
6. Never fill a screen with sample data. Show real data, or say there is none yet.
7. A status always has an icon and words.
8. `features` from `/auth/me` decides which menu entries show a lock. Give each business entry its `feature` in `nav-items.ts`.
9. Pages run only our own scripts and send data only to us and the file storage. The policy is in `src/proxy.ts`. Never add an inline script or an outside script, picture or font.
10. The admin area never shows case, client or document data.

## Structure

| Folder | Contents |
|---|---|
| `src/app/(auth)` | Login, sign-up, password change, invitation |
| `src/app/(public)` | Landing page, privacy policy, terms. For visitors, so they must work while the API is down |
| `content` | The legal texts in both languages, with the same sections. `{operator}` and similar come from the settings in `src/lib/site.ts` |
| `src/app/(app)` | Pages for signed-in people, with the sidebar |
| `src/app/(admin)`, `src/app/(admin-login)` | Super Admin panel at `/admin`, with its own login and cookie |
| `src/features/<name>` | Parts used by one feature |
| `src/components` | Shared parts |
| `src/lib` | API access, types, helpers |
| `src/i18n`, `messages` | Language setup and text |

A menu entry that is not built yet is listed in `UPCOMING` in `src/features/shell/nav-items.ts`. To build one, create `src/app/(app)/<name>/page.tsx`, remove it from that list, and start the page with `lockedSection('<name>')`.

The landing page promises only what exists, and shows prices only from the API. When a module or a rule changes, check its text in `landing` and in `content/`.

## Shared parts for court work

- `useCaseText()` (or `getCaseText()` in an async page) builds the title, number and court of a case. Do not join them by hand: the order of names depends on the client's role.
- A hearing date is a plain `YYYY-MM-DD`. Use `dayToDate`, `shiftDay` and `dhakaDay` from `src/lib/format.ts`, never `new Date(day)` alone.
- `FormDialog` (save, refresh, close, and a second action that asks first), `DateField`, `TabLinks` and `PersonField` are shared. Use them before writing a new one.
- The calendar stores nothing. It shows hearings, appointments and tasks, and its day list uses `HearingList`, `AppointmentList` and `TaskList`.
- Upload with `sendFile` from `src/lib/upload.ts`. It sends the file straight to storage, then tells the API. Open a file only through `/api/v1/documents/:id/file`, and never keep the link it leads to.
- `DocumentsCard` shows the documents of one case or one client. A nav item with a `permission` is hidden from people who do not have it.
- Money is integer poisha. Show it with `format.number(poisha / 100, TAKA)`, take it with `AmountField` and `readAmount`, and write it out with `amountInWords`. Never do sums in the browser.
- A payment form makes one `requestId` when it opens and keeps it, so a second try cannot save the money twice.
- For a page that prints, give menus and buttons `print:hidden`.
- `src/lib/suggestions.ts` holds case types, courts, purposes, tasks, fees and appointments offered while typing. `src/lib/districts.ts` must match the API's list.
