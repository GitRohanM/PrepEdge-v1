# Developer tools

Run these commands from the repository root with Node.js 24 after `npm ci`. Configuration comes from the shell or a local `.env.local` file.

## Local fixtures

Set `PREPEDGE_DEMO_URI` to `mongodb://127.0.0.1:27017/prepedge_demo` for a disposable local database. These tools only accept a loopback database named `prepedge_demo`. Use fictional accounts with addresses ending in `@example.test`.

| Command | Preview |
| --- | --- |
| `node scratch/check-user.js` | Count accounts by plan and status, including expired plans. |
| `node scratch/inspect-users.js` | Count demo students and missing skills. Applying fills missing profile fields and activates the local demo plan. |
| `node scratch/seed-slots.js` | Count missing interview slots over four days for demo interviewers. |
| `node scratch/activate_subscriptions.js` | Find pending subscriptions for demo accounts. Applying simulates activation and creates a local notification without marking a payment as received. |

The last three commands require an explicit `--apply` to write changes. Review the preview first. Use the application's normal checkout and verification flow for real accounts.

## Integration checks

These commands use the configured services. The AI checks send synthetic input and may incur provider charges.

- `node scratch/test_db_conn.js` pings `MONGODB_URI` without printing the connection string.
- `node scratch/test-groq-resume.js` checks for a response from Groq using `GROQ_API_KEY`.
- `node scratch/test-resume-analysis.js` runs the résumé service with fictional experience, reports the score and flags fallback output.

The [interview UI prototype](mock-interview-design) has its own Vite setup. The [diagram source](diagrams.html) also lives under [public](../public/diagrams.html) so the app can serve it at `/diagrams.html`.
