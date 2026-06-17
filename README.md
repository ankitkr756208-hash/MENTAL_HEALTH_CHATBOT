# MindCare AI - Production Upgrade

This project now contains a startup-style full-stack architecture:

- Frontend: React + Vite + Tailwind + Framer Motion + Recharts
- Backend: Node.js + Express + MongoDB + JWT + Zod + Rate Limiting
- AI: Groq streaming responses + sentiment analysis + conversation memory summary

## Folder Structure

```text
Day_02/
  apps/
    api/
      .env.example
      package.json
      src/
        config/
        middleware/
        models/
        routes/
        services/
        utils/
        index.js
    web/
      .env.example
      package.json
      tailwind.config.js
      postcss.config.js
      vite.config.js
      src/
        components/
        context/
        lib/
        pages/
        App.jsx
        main.jsx
        styles.css
  README.md
```

## Features Implemented

1. Authentication
- JWT signup/login
- Password hashing using bcrypt
- Protected routes in frontend
- Google OAuth endpoint scaffold (`/api/auth/google`) for future integration

2. User Dashboard
- Personalized summary
- Conversation history grouped by date
- KPI cards + reminders overview

3. Chat Enhancements
- Streaming AI responses over SSE (`/api/chat/stream`)
- Chat history persisted in MongoDB
- Typing indicator
- Message timestamps
- Conversation rename/delete/create

4. Mood Tracking
- Daily check-ins with mood + intensity + note
- Mood history API
- Trend chart in UI

5. UI/UX
- Tailwind based SaaS UI
- Dark mode toggle
- Mobile responsive layout
- Framer Motion message animation

6. Notifications & Reminders
- Daily reminder computation endpoint
- Optional email reminder queue stub endpoint for provider integration

7. AI Intelligence
- Sentiment analysis (`sentiment` package)
- Contextual prompt with memory summary
- Fallback safe responses when AI key is missing

8. Settings Page
- Edit profile
- Change password
- Update reminder preferences

9. Security & Performance
- Helmet, CORS
- Rate limits (global/auth/chat)
- Input validation with Zod
- Centralized error handling

10. Deployment Ready
- Env templates for frontend and backend
- Clean modular architecture for Render/Vercel deployment

## Step-by-Step Integration

1. Install dependencies

```bash
cd Day_02
npm run setup:apps
```

2. Configure backend env

```bash
copy apps\\api\\.env.example apps\\api\\.env
```

Set values for:
- `MONGODB_URI`
- `JWT_SECRET`
- `GROQ_API_KEY` (optional but recommended)

3. Configure frontend env

```bash
copy apps\\web\\.env.example apps\\web\\.env
```

4. Start backend

```bash
npm run api:dev
```

5. Start frontend (new terminal)

```bash
npm run web:dev
```

6. Open app
- Frontend: http://localhost:5173
- Backend health: http://localhost:4000/api/health

## Deployment Notes

### Backend (Render)
- Root directory: `Day_02/apps/api`
- Build command: `npm install`
- Start command: `npm run start`
- Add env variables from `.env.example`

### Frontend (Vercel)
- Root directory: `Day_02/apps/web`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to deployed backend URL + `/api`

## Optional Next Improvements

- Add refresh tokens + secure httpOnly cookie sessions
- Add real Google OAuth (Passport/Clerk/Auth.js)
- Add Redis caching for chat sessions
- Add background scheduler for reminder delivery
- Add test suite (Jest + Supertest + React Testing Library)
