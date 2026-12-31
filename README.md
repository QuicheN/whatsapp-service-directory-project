# Porchlight

A community directory of independent contractors, rated from neighbors' group chats and in-app reviews, with the evidence shown. "Porchlight" is a working name.

This is a hackathon demo: the app runs on real phones in Expo Go, with the backend on a laptop.

| Folder | Contents |
|---|---|
| `mobile/` | Expo app (iPhone and Android) |
| `worker/` | Python worker that turns chat exports into evidence |
| `supabase/` | Local Supabase config, migrations, Edge Functions and database tests |
| `eval/` | Quality evaluation |
| `design/` | Reference screens and logo |

## Setup

You need Node 24 with pnpm, Python 3.12 with uv, Deno, Docker and the Supabase CLI.

```sh
supabase start
cp .env.example .env            # then fill it in; `supabase status` prints the Supabase values
pnpm --dir mobile install
uv sync --directory worker
```

`EXPO_PUBLIC_SUPABASE_URL` must use the laptop's network address (`ipconfig getifaddr en0` on a Mac), not `localhost`, so a phone can reach it. Update it and restart Expo whenever the network changes.

## Run

```sh
pnpm --dir mobile start                       # scan the QR code with a phone that has Expo Go
uv run --directory worker python -m porchlight # checks settings and the database connection
```

## Join

The sample community's invite code is `MAPLE-42`. To join as a reviewer, run this once and after every `supabase db reset`, then enter the `REVIEWER_CODE` from `.env` on the welcome screen:

```sh
scripts/reviewer-code.sh
```

## Test

```sh
scripts/check.sh    # lint and every automated suite, in parallel; needs `supabase start`
```

After adding a migration in `supabase/migrations/`, run `supabase db reset` (this erases local data) and `scripts/db-types.sh`, which updates the app's database types.

Never commit `.env` or real chat exports.
