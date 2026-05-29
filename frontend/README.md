# Quiz / Assessment Frontend (React web)

Independent frontend repo for the Quiz/Assessment App.

## Features

- Separate flows for Admin and User
- Admin: create quiz, add questions, deactivate/delete
- User: list quizzes, take quiz with timer, submit & see score, view history

## Setup

```bash
cd frontend
npm install
```

Create `.env`:

```bash
cp .env.example .env
```

Run:

```bash

npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

- `VITE_API_BASE_URL`

## Notes

- Configure backend to run separately.
- Frontend does NOT contain backend integration logic beyond HTTP calls.
