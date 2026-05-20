# VELOOARCHIVE

Premium AI workspace for VintedHelp and BrandBuilder.

## What Is Included

- Dark cinematic AI workspace
- Email sign-in demo flow
- New users start with `Credits: 0`
- No free or welcome credits
- VintedHelp and BrandBuilder chat categories
- Optional tool chips
- Saved chats UI
- Credit shop UI
- Discord support link
- Environment setup warnings for OpenAI, Stripe and Supabase
- Server-side API routes for AI generation and Stripe checkout placeholders

## Environment Variables

Copy `.env.example` to `.env.local` and fill in the values you want to activate.

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

If keys are missing, VELOOARCHIVE shows clean premium setup warnings instead of crashing.

## Credit Packs

- Starter: 10 credits for €4.99
- Seller: 35 credits for €14.99
- Brand: 100 credits for €29.99

## Run Locally

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Checks

```bash
pnpm typecheck
pnpm build
```

## Production Notes

The current app is ready as an uploadable Next.js project, but production account storage, payment fulfillment and saved chats still need real Supabase tables and Stripe webhook credit updates.

VELOOARCHIVE is independent and not affiliated with Vinted.
