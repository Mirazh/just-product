<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project guide (Vitrine)

`CLAUDE.md` imports this file. These instructions override defaults.

## Communication & git
- **Reply to the user in Russian.** App UI is Russian too (English is a future locale).
- **Never `git push`** — the user pushes manually.
- **Ask before each new commit.** If on `main`, branch first (e.g. `feat/...`).
  Approval covers review fixes and retries of that same commit.
- Commit messages: conventional, English subject; end with the Co-Authored-By trailer.
- Use the versioned pre-commit hook. If the clone has no active hooks path yet,
  run `npm run review:install` or use `git -c core.hooksPath=.githooks commit`
  for the approved commit. Never bypass the review.
- On `REVIEW_BLOCKED`, read the findings, fix the blockers, verify the fix,
  stage only the intended changes (preserve partial staging), then retry the same commit.
- On `REVIEW_NEEDS_HUMAN` (fourth blocking return), stop editing and retrying.
  Show the developer the outstanding findings, summarize fixes already attempted,
  and ask how to proceed. Run `npm run review:resume` only after their explicit
  decision to continue. The next commit must pass review again.
- On `REVIEW_ERROR`, diagnose the technical failure before retrying. It does
  not count as a rejection. Report the blocker if it cannot be resolved.

## What this is
**Vitrine** — an MVP SaaS where Instagram / handmade sellers generate one shareable
single-product page. NOT a shop: no cart, checkout, inventory, or analytics. The
landing pricing block is UI-only. Don't overbuild beyond MVP scope.

## Commands (npm)
- `npm run dev` · `npm run build` · `npm run lint` · `npm run type-check`
- Run `type-check` + `build` before claiming work is done.

## Verification and AI-generated content
- Capture the failing input or user action when fixing a reproducible bug.
  Add a regression test when it reliably distinguishes the broken and fixed behavior.
- Use the seller's fields as the source of truth for prices, units, materials,
  availability and delivery terms. Leave missing details open or direct the buyer to the seller.
- For changes to the prompt, model selection, copy schema or fallback, run
  `npm run eval:copy` and report which cases changed. Verify model-quality claims
  with a live `--provider openai` or `--provider codex` run on the affected cases.
  Report the observed source (`ai`, `codex`, `fallback`). Fallback verifies recovery.
- For public page changes, exercise the affected buyer action at a mobile viewport.
  For seller controls, exercise the affected action in the dashboard. Report what
  you exercised and any remaining gap.

## Stack (newer than you may assume)
- **Next.js 16** (App Router, Turbopack) + **React 19** + strict **TypeScript**.
- **Tailwind v4** — no `tailwind.config`; theme tokens live in `src/app/globals.css`.
- **shadcn/ui is built on Base UI, NOT Radix:**
  - Use the `render` prop, not `asChild` (e.g. `<DialogTrigger render={<Button/>}>`).
  - `Select`: pass `items={[{value,label}]}` + `value` + `onValueChange`; the label shows
    via `items`. No Radix-style item `placeholder`.
  - Default button is small (`h-8`); override with `className="h-11"` for CTAs.
- **zod v4**: top-level `z.email()`, `z.url()` (not `z.string().email()`).
- Edge guard is `src/proxy.ts` (Next 16 renamed `middleware` → `proxy`).

## Architecture
- `src/app` routes · `src/components` (ui/landing/product/dashboard/auth) · `src/lib`
  (supabase, ai, validations, i18n, helpers) · `src/server/actions` · `src/types`.
- **Supabase** via `@supabase/ssr` (`lib/supabase/*`). `isSupabaseConfigured` lets `/` and
  `/demo` render with NO backend — never instantiate the client at module top level on
  public routes. Auth/DB/Storage need env vars + `supabase/migrations/0001_init.sql`.
- **Product CRUD** = server actions (`server/actions/products.ts`). Photos upload from the
  browser straight to Storage (`form/image-uploader.tsx`); only URLs pass through actions.
- **AI copy** uses Vercel AI SDK `generateObject` + zod when `OPENAI_API_KEY` is set.
  In development, `LOCAL_CODEX_ENABLED=true` selects the local Codex CLI when the key is absent.
  An unavailable generator falls back to `lib/ai/fallback.ts`. `OPENAI_BASE_URL` swaps the API provider.
- **Public page**: `app/p/[slug]` and `app/demo` share `product-page-view.tsx` (a `ProductView`).
  This page is the product's reason to exist — keep it premium.
- **i18n** `lib/i18n`: `ru.ts` is active and defines the dictionary shape; `en.ts` mirrors it.
- Slugs: `lib/slug.ts` transliterates Cyrillic + adds a random suffix.

## Gotchas (learned the hard way)
- **DB row types MUST be `type` aliases, not `interface`** (`src/types/database.ts`). Interfaces
  fail supabase-js's `GenericSchema` constraint and silently degrade every query to `never`.
  Tables also need `Relationships: []`; schema needs `CompositeTypes`.
- Product photos use plain `<img>` on purpose (dynamic Supabase hosts); the
  `@next/next/no-img-element` rule is off in `eslint.config.mjs` — don't re-add disables.
- Russian needs Cyrillic fonts: body **Inter**, headings **Playfair Display** (`layout.tsx`).
- `params`/`searchParams` are Promises; `cookies()` is async.

## Style
Warm boutique/handmade: cream bg, stone text, amber accent, soft `rounded-3xl` cards, serif
headings, mobile-first (centered `max-w-md` column that also reads on desktop). Match it.
