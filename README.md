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

Never commit `.env` or real chat exports.
