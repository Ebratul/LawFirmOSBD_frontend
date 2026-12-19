# LawFirmOSBD_frontend

The web interface of LawFirmOSBD, practice management for Bangladeshi lawyers, chambers and small law firms. Built with Next.js, Tailwind CSS and next-intl. Bangla by default, with English.

**Working now:** a landing page with the real prices, a privacy policy and terms (drafts until a lawyer approves them), sign-up with an SMS code, login with a code by SMS on a new device, a list of signed-in devices, password change, team invitations and roles, chamber settings, activity list, subscription page, clients, cases, the case diary with hearing dates and daily list, tasks, the calendar with appointments, documents (upload, open, archive), fees with part payments and printed receipts, an SMS to clients the day before a hearing or by hand from a template, notes of calls and meetings, monthly reports, and the Super Admin panel at `/admin` (chambers, plans, feature switches, admin activity). The other menu items open a "being built" page.

## Run

Needs Node 24 or later, and the API from [LawFirmOSBD_backend](https://github.com/Ebratul/LawFirmOSBD_backend) running on port 5000.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. In development no real SMS is sent: codes and invitation links are printed in the API's terminal.

To open `/admin`, first create an admin with `npm run admin:create` in the backend folder.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run typecheck` | Type check |
| `npm run lint` | Lint |
| `npm run build`, `npm start` | Production build and run |

## Design

`DESIGN.md` holds the colours, spacing and component rules. `docs/ui-preview.html` is the approved dashboard picture, with sample data. Icons are from [Lucide](https://lucide.dev).
