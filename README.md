# PrepEdge v1

Practise an interview by voice or text, review feedback on each answer and turn a completed session into a study plan. Candidates can also get résumé feedback and book a one-on-one interview.

This repository contains the first version of PrepEdge. See [PrepEdge v2](https://github.com/GitRohanM/PrepEdge-v2) for the newer version.

## How a mock interview works

1. Choose a role, difficulty and question type. The [session handler](app/api/interviews/start/route.js) looks up matching questions in MongoDB and asks the model for any it still needs.
2. Type an answer or record it. The [transcription route](app/api/interviews/transcribe/route.js) turns speech into text before evaluation.
3. Review the feedback, finish the session and revisit your answers in the dashboard. The [AI service](services/langchain.js) uses past results to suggest what to practise next.

| Area | Implementation |
| --- | --- |
| Web interface | Next.js 14 App Router, React, Tailwind CSS and Framer Motion |
| Backend | Next.js route handlers, MongoDB, Mongoose and Zod |
| Interviews and coaching | LangChain, Groq and structured responses |
| Accounts and bookings | NextAuth, email verification, Google Calendar and Razorpay |
| Tests | Jest and React Testing Library |

## Run locally

Use Node.js 22 or 24 and npm. You can preview the public pages without connecting any external services.

```sh
git clone https://github.com/GitRohanM/PrepEdge-v1.git
cd PrepEdge-v1
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To try a complete interview, copy [.env.example](.env.example) to `.env.local`, configure the services below and restart the development server.

| Feature | Configuration |
| --- | --- |
| Database | Set `MONGODB_URI` to a MongoDB database you control. [Check database connectivity](http://localhost:3000/api/health) before signing up. |
| Sign-in | Set `NEXTAUTH_URL` and `NEXT_PUBLIC_BASE_URL` to `http://localhost:3000`. Generate separate random values for `NEXTAUTH_SECRET`, `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`. |
| Email verification | Configure Resend with a verified sender, or Gmail with an app password. Verify your email before signing in with a password. |
| AI features | Set `GROQ_API_KEY` for question generation, transcription and feedback. Use sample answers and résumés when testing. |
| Optional integrations | Configure Google or GitHub OAuth, Calendar, Razorpay test mode and Cloudinary only for the features you use. |

Keep private values in your local environment or hosting provider’s secret settings. Only the public site origin belongs in `NEXT_PUBLIC_BASE_URL`. Leave `ADMIN_SECRET` unset unless you need server-side admin provisioning.

## Check the app

```sh
npm test -- --runInBand
npm run lint
npm run build
```

The [test suite](__tests__) covers validation, access checks, plans, rate limits, UI components and coach memory. It uses mocks for external services.
