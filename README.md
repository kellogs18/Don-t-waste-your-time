# Flip ou pas

4-week test: a phone PWA that tells French resellers "achète / à voir / passe" while sourcing.
Stack: Next.js (App Router) on Vercel, Supabase, Gemini (vision), eBay Browse API. No scraping.

## Local dev

```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev                  # http://localhost:3000
npm test                     # pricing / cost maths
```

## Database

Run the SQL files in `supabase/migrations/` in order, in the Supabase SQL editor.

## Milestones

- [x] M1 photo -> Gemini identification (passcode gate, monthly cost kill switch)
- [ ] M2 eBay comps + pricing
- [ ] M3 fees / verdict
- [ ] M4 auth, logging, Mes articles (passcode gate removed)
- [ ] M5 admin metrics + PWA install
