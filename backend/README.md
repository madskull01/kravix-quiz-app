# Quiz / Assessment Backend (Node.js + Express + MongoDB)

Independent backend repo for the Quiz/Assessment App.

## Features
- Admin & User auth (JWT)
- Role-based access control (admin vs user)
- Admin: create/deactivate quizzes, add questions
- User: list quizzes, attempt quiz with timer-aware submission, see score + history
- REST API with meaningful status codes

## Tech
- Node.js + Express
- MongoDB + Mongoose
- JWT (jsonwebtoken)

## Setup
1) Install dependencies
```bash
cd backend
npm install
```

2) Create `.env` from `.env.example`
```bash
cp .env.example .env
```

3) Run
```bash
npm run dev
```
Backend listens on `PORT`.

## Environment Variables
- `PORT`
- `MONGODB_URI`
- `JWT_ACCESS_SECRET`
- `JWT_ACCESS_EXPIRES_IN`
- `CORS_ORIGIN`

## API Base
`http://localhost:<PORT>`

## Endpoints
### Auth
- `POST /api/auth/register` body: `{ username, password, role }` (role: `admin|user`)
- `POST /api/auth/login` body: `{ username, password }`
- `GET /api/auth/me` (JWT required)

### Quizzes
- `GET /api/quizzes` (user: only active quizzes; admin: all quizzes)
- `POST /api/quizzes` (admin) body: `{ title, description, timeLimitSeconds }`
- `PATCH /api/quizzes/:quizId/deactivate` (admin)
- `DELETE /api/quizzes/:quizId` (admin) **Only if no submissions exist**

### Questions
- `POST /api/quizzes/:quizId/questions` (admin)
  body: `{ options: [a,b,c,d], correctOptionIndex }`
  (MCQ: exactly 4 options)

### Attempts
- `POST /api/attempts/:quizId/start` (user) starts attempt (server-side timer reference)
- `POST /api/attempts/:quizId/submit` (user)
  body: `{ attemptId, answers: [{ questionId, selectedOptionIndex }] }`
  Server computes score; also auto-completes if time exceeded.
- `GET /api/attempts/me` (user) attempt history
- `GET /api/quizzes/:quizId/submissions` (admin) all attempts for a quiz

## Notes
- Frontend and backend are independent repositories. Configure frontend `VITE_API_BASE_URL`.
- Do not commit `.env`.

