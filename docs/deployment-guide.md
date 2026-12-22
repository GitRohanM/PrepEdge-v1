# Deploying PrepEdge v1

[Open the original Vercel site](https://prepedgefinal.vercel.app/) · [Local setup](../README.md#run-locally) · [API guide](api-documentation.md)

The public repository is a separate copy. The URL above points to the existing deployment. A fork needs its own hosting project and credentials.

## Prepare a build

1. Install Node.js 24 and run `npm ci` at the repository root.
2. Copy [the blank environment template](../.env.example) to `.env.local` for development. Set production values directly in your hosting provider's project settings.
3. Use separate databases and provider credentials for development, previews and production. Keep the demo database setting local.
4. Run `npm run lint`, `npm run test:ci -- --runInBand` and `npm run build`. Use `npm start` to check the production build on port 3000.

## Configure the services

| Integration | Configuration |
| --- | --- |
| Site and authentication | Set `NEXT_PUBLIC_BASE_URL` and `NEXTAUTH_URL` to the full site origin, including HTTPS in production. Use independent random values for `NEXTAUTH_SECRET`, `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`. Leave `ADMIN_SECRET` empty unless you need server-side provisioning. |
| Database | Set `MONGODB_URI` to a database scoped to this environment. Limit the database user's privileges and configure the database network rules for your host. |
| Email | Set `RESEND_API_KEY` and `EMAIL_FROM`, or configure `EMAIL_USER` and `EMAIL_PASS` with a dedicated app password. Test verification and reset emails. |
| Interviews | Set `GROQ_API_KEY`. Test a typed answer before testing microphone permissions and transcription. |
| OAuth and Calendar | Configure the client IDs and secrets for the providers you enable. Register the corresponding `/api/auth/callback/google` and `/api/auth/callback/github` URLs. Configure Calendar separately if you use meeting creation. |
| Payments | Use Razorpay test credentials while testing. Register `/api/razorpay/webhook` and set a distinct webhook secret. Verify a test booking, cancellation and failed payment before enabling live transactions. |
| Profile photos | Configure the Cloudinary account, API key, API secret and upload folder. |

Only put public information in variables prefixed with `NEXT_PUBLIC_`. Keep database URLs, signing keys and provider credentials on the server. Do not include local settings in a build context, archive or log.

## Vercel

Import your copy as a Next.js project with the repository root as the app directory. Review [vercel.json](../vercel.json) for the install command, function durations and response headers. Set environment values separately for each deployment target and check the preview URL before assigning a production domain.

The [GitHub Actions workflow](../.github/workflows/ci.yml) checks the app on Node.js 22 and 24, saves the Jest coverage report and runs an npm dependency audit. The deploy job runs only when manually requested on `main` after both jobs pass. For that job, configure `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` and `VERCEL_TOKEN` as secrets in the GitHub `production` environment. Choose one deployment method to avoid duplicate deployments.

## Self-hosting

Use a Node.js server behind an HTTPS reverse proxy. Install dependencies with `npm ci`, build with `npm run build` and run `npm start` under a process manager. Forward the host and HTTPS protocol, allow microphone access for the application origin, and set timeouts appropriate for interview and résumé requests. Configure the equivalent response headers on the proxy. The Vercel settings file applies to Vercel deployments.

For containers, install from the lockfile in a build stage, copy only the runtime files into the final image and inject server settings at runtime. Provide the public site URL at build time. Exclude private configuration, local tools and database dumps from the build context.

## Post-deployment checks

- Open `/`, `/login` and `/signup`. Check `/api/health` separately. A 503 there means the server could not reach the configured database.
- Register a test user, verify the email and sign in. Check callback URLs and cookie origins if login redirects fail.
- Complete an interview, check the saved summary and analyse a synthetic résumé. Try voice input on HTTPS in a browser with microphone access.
- Use test payments and a sandbox calendar for the booking flow. Confirm duplicate reservations are rejected.
- Check access to admin and company pages with a student account. Review logs for accidental personal data before sharing diagnostics.
- Monitor failed requests, provider quotas and database latency. Keep backups private, practise restoring them to a separate database and retain a known working build for rollback.
