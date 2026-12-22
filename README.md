# PrepEdge v1

**[Open PrepEdge v1](https://prepedgefinal.vercel.app/)** · [Screenshots](#screenshots) · [Run locally](#run-locally) · [API guide](docs/api-documentation.md) · [PrepEdge v2](https://github.com/GitRohanM/PrepEdge-v2)

Practise an interview by voice or text, review feedback on each answer and turn a completed session into a study plan. Candidates can also get résumé feedback and book a one-on-one interview.

[![PrepEdge interview setup with role, difficulty, question count and answer mode](docs/assets/screenshots/interview.png)](https://prepedgefinal.vercel.app/)

The link opens the original Vercel deployment. This repository contains the v1 source code and documentation.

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

## Screenshots

| [Candidate dashboard](docs/assets/screenshots/dashboard.png) | [AI study coach](docs/assets/screenshots/coach.png) |
| --- | --- |
| ![Dashboard with mock interview history and practice plan](docs/assets/screenshots/dashboard.png) | ![Study coach with suggested topics and a conversation panel](docs/assets/screenshots/coach.png) |

[Home](docs/assets/screenshots/landing.png) · [Sign up](docs/assets/screenshots/signup.png) · [Sign in](docs/assets/screenshots/login.png) · [Résumé analysis](docs/assets/screenshots/resume-analysis.png)

The dashboard previews use demo data. Interviewers can set availability and manage bookings. Companies can post jobs and review applications. Administrators manage users, questions and learning resources.

## Explore the project

- Read the [project overview](docs/PROJECT_SYNOPSIS.md), [architecture](docs/ARCHITECTURE.md) and [API guide](docs/api-documentation.md).
- Trace [sign-in and role routing](docs/assets/screenshots/flowchart_1.png) or the [interview loop](docs/assets/screenshots/flowchart_2.png).
- Explore the [use cases](docs/assets/screenshots/use_case_diagram.png), [data model](docs/assets/screenshots/er_diagram.png), [system context](docs/assets/screenshots/dfd_level_0.png) and [internal data flows](docs/assets/screenshots/dfd_level_1.png).
- Try the [standalone interview UI prototype](scratch/mock-interview-design) or follow the [demo walkthrough](docs/demo-script.md).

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

Open [the diagrams page](http://localhost:3000/diagrams.html) while the app is running. The [developer tools](scratch/README.md) include local sample data helpers and optional provider checks. See the [deployment guide](docs/deployment-guide.md) for Vercel configuration, CI and post-deployment checks.
