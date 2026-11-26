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

## Comparing identification providers (dev only)

```bash
npm run dev                                    # terminal 1, needs both providers' env vars
npm run compare -- ./test-photos --out results.csv   # terminal 2
```

One image per item at the folder root, or one subfolder per item (up to 3 photos).
Photos must be <= 1024 px (macOS: `sips -s format jpeg -Z 1024 *.HEIC *.jpg --out resized/`).
The provider override header only works outside production builds.

## Database

Run the SQL files in `supabase/migrations/` in order, in the Supabase SQL editor.

## Milestones

- [x] M1 photo -> Gemini identification (passcode gate, monthly cost kill switch)
- [ ] M2 eBay comps + pricing
- [ ] M3 fees / verdict
- [ ] M4 auth, logging, Mes articles (passcode gate removed)
- [ ] M5 admin metrics + PWA install
