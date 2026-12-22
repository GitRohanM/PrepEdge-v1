# PrepEdge v1 API

The Next.js application serves these routes under `/api`. Sign in first and keep the session cookies for subsequent requests. Use JSON unless an endpoint specifies form data. The [route handlers](../app/api) define the full request and response shapes.

## Accounts

| Method and path | What to send or expect |
| --- | --- |
| `POST /api/auth/register` | Send `name`, `email`, `password` and an `accountType` of `student`, `interviewer` or `company`. See the [validation rules](../lib/validation.js) for optional profile fields. |
| `GET /api/auth/verify-email` | Follow the verification link sent to the account. |
| `POST /api/auth/login` | Send `email` and `password`. A successful response sets session cookies and includes the user profile. |
| `GET /api/users/me` | Read the current user's dashboard profile. |
| `POST /api/auth/logout` | End the session. |

## Run an interview

Start with `POST /api/interviews/start`. Use a verified, active account with interview quota available.

```json
{
  "role": "Full Stack Developer",
  "difficulty": "Medium",
  "questionType": "Mixed",
  "count": 5
}
```

The response includes `sessionId` and an ordered `questions` array. The server limits each interview to 1–10 questions. To browse the question bank separately, use `GET /api/questions` with optional `role` and `difficulty` filters.

1. For a spoken answer, upload the recording as the `audio` field of a multipart form to `POST /api/interviews/transcribe`. Skip this step for typed answers.
2. Send `sessionId`, a zero-based `questionIndex`, `answer` and optional `timeSpent` in seconds to `POST /api/interviews/answer`. Read `evaluation` in the response.
3. Send `sessionId` to `POST /api/interviews/complete` for a summary.
4. Review `GET /api/interviews/sessions` and `GET /api/analytics/overview`. Use `GET /api/users/study-plan` to see what to practise next.

## Résumés and coaching

- `POST /api/resume/analyze` accepts a multipart form with `resume` and optional `targetRole`. Use a PDF or TXT file up to 2 MB with at least 200 characters of extractable text. The response includes `analysis` with scores and feedback.
- `GET /api/resume/history` returns previous analyses.
- `POST /api/users/coach` accepts `{"message":"How do I explain a JavaScript closure?"}` and returns a reply. Use `GET /api/users/coach` to load the conversation. Sending `{"clearMemory":true}` to the POST endpoint clears coach memory.

## Book a session

Use `GET /api/interviewers`, `GET /api/services` and `GET /api/slots` to select an interviewer, service and available time. The booking UI requests an order through `POST /api/razorpay/order` and opens checkout.

After checkout, `POST /api/bookings/create` takes `serviceId`, `interviewerId`, `slotId`, `date`, `startTime` and optional `studentNotes`, along with `razorpayOrderId`, `razorpayPaymentId` and `razorpaySignature` from the payment flow. A successful booking returns HTTP 201. If a slot is already taken, refresh availability before retrying. Use `GET /api/bookings/mine` to retrieve bookings for the signed-in account.

## Notifications and administration

| Method and path | Purpose |
| --- | --- |
| `GET /api/notifications` | List notifications. Use `unread=true` or adjust `limit` up to 50. |
| `PUT /api/notifications` | Mark selected `notificationIds` as read, or send `{"markAllRead":true}`. |
| `DELETE /api/notifications` | Remove a notification using its `notificationId`. |
| `GET /api/admin/users` | Administrators can filter users with `search`. |
| `POST /api/admin/make-admin` | Optional server-side provisioning using `email` and `secret`. Leave it disabled unless needed. Keep the provisioning secret out of browser code and logs. |

## Errors and health

Check the HTTP status and the response's `message` and optional `code`. Common cases include invalid input (400), missing authentication (401), insufficient access (403), a missing record (404), conflicting state (409), rate limits (429) and an internal failure (500).

`GET /api/health` reports database status and latency. It returns 200 with a working database or 503 in degraded mode. A successful health check does not test email, payments or AI providers.
