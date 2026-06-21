# 🧠 MindCare AI

> AI-powered Mental Health Support Platform built with React, Node.js, MongoDB, and Groq AI.

MindCare AI is a full-stack mental wellness platform designed to provide users with a safe and supportive environment for emotional check-ins, AI-guided conversations, mood tracking, and personalized wellness insights.

---

## 🚀 Features

### 🤖 AI Mental Health Assistant
- Context-aware conversational AI
- Streaming responses using Server-Sent Events (SSE)
- Sentiment analysis for emotional understanding
- Conversation memory and contextual summaries
- Safe fallback responses when AI service is unavailable

### 📊 Mood Tracking & Analytics
- Daily mood check-ins
- Intensity-based emotional tracking
- Mood trend visualization
- Historical mood insights
- Wellness progress monitoring

### 🔐 Authentication & Security
- JWT-based authentication
- Secure password hashing with bcrypt
- Protected API routes
- Input validation using Zod
- Rate limiting and abuse prevention

### 💬 Conversation Management
- Create, rename, and delete conversations
- Persistent chat history
- Timestamped messages
- Typing indicators
- Real-time streaming responses

### 📈 User Dashboard
- Personal wellness overview
- Recent conversation insights
- Mood statistics
- Reminder management

### 🎨 Modern User Experience
- Responsive design
- Dark mode support
- Smooth animations with Framer Motion
- Mobile-friendly interface
- SaaS-inspired UI design

---
# 🌐 Live Demo

Try MindCare AI live:

🔗 https://mental-health-chatbot-9ray.onrender.com/

Experience:

* AI-powered mental health conversations
* Mood tracking and wellness insights
* Real-time chatbot interactions
* Responsive and modern user interface

---

## 📦 Deployment

### Backend (Render)

Live URL:

https://mental-health-chatbot-9ray.onrender.com/

Root Directory:

apps/api

Build Command:

npm install

Start Command:

npm run start

### Frontend (Vercel)

Root Directory:

apps/web

Build Command:

npm run build

Output Directory:

dist

Environment Variable:

VITE_API_URL=https://mental-health-chatbot-9ray.onrender.com/api


# 🏗️ System Architecture

```text
Client (React + Vite)
        │
        ▼
Node.js + Express API
        │
 ┌──────┼────────┐
 ▼      ▼        ▼
MongoDB Groq AI  Sentiment Engine
```

---

# 📂 Project Structure

```text
Day_02/
│
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── config/
│   │   │   ├── middleware/
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   ├── utils/
│   │   │   └── index.js
│   │   └── package.json
│   │
│   └── web/
│       ├── src/
│       │   ├── components/
│       │   ├── context/
│       │   ├── pages/
│       │   ├── lib/
│       │   └── App.jsx
│       └── package.json
│
├── README.md
└── package.json
```

---

# 🛠️ Tech Stack

## Frontend

- React.js
- Vite
- Tailwind CSS
- Framer Motion
- Recharts

## Backend

- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Bcrypt
- Zod Validation

## AI & Analytics

- Groq API
- Sentiment Analysis
- Conversation Memory System

## DevOps & Deployment

- Git & GitHub
- Render
- Vercel
- Environment-based Configuration

---

# ⚙️ Environment Variables

## Backend

Create:

```bash
apps/api/.env
```

```env
PORT=4000

MONGODB_URI=your_mongodb_uri

JWT_SECRET=your_jwt_secret

GROQ_API_KEY=your_groq_api_key
```

---

## Frontend

Create:

```bash
apps/web/.env
```

```env
VITE_API_URL=http://localhost:4000/api
```

---

# 🚀 Local Development

## Install Dependencies

```bash
npm run setup:apps
```

## Start Backend

```bash
npm run api:dev
```

Runs on:

```text
http://localhost:4000
```

## Start Frontend

```bash
npm run web:dev
```

Runs on:

```text
http://localhost:5173
```

---

# 🔗 API Endpoints

## Authentication

```http
POST /api/auth/register
POST /api/auth/login
POST /api/auth/google
```

## Chat

```http
POST /api/chat
GET  /api/chat/history
GET  /api/chat/stream
```

## Mood Tracking

```http
POST /api/moods
GET  /api/moods/history
```

## User

```http
GET  /api/user/profile
PUT  /api/user/profile
```

---

# 🔒 Security Measures

- Helmet.js security headers
- JWT authentication
- Password hashing
- Input validation
- API rate limiting
- Secure environment variables
- Centralized error handling

---

# 📦 Deployment

## Backend Deployment (Render)

```text
Root Directory:
apps/api
```

Build Command:

```bash
npm install
```

Start Command:

```bash
npm run start
```

---

## Frontend Deployment (Vercel)

```text
Root Directory:
apps/web
```

Build Command:

```bash
npm run build
```

Output Directory:

```text
dist
```

Environment Variable:

```env
VITE_API_URL=<BACKEND_URL>/api
```

---

# 📸 Screenshots

Add screenshots here:

```md
![Chat Interface](<img width="1920" height="1080" alt="Screenshot 2026-06-17 234646" src="https://github.com/user-attachments/assets/a9c05227-3e0b-4688-9a6f-558e373929f4" />
)

```
---

# 🧪 Future Roadmap

- Google OAuth Integration
- Refresh Token Authentication
- Redis Session Caching
- Email Notifications
- AI Crisis Detection
- Voice-based Mental Health Assistant
- Multi-language Support
- Mobile Application

---



# 👨‍💻 Author

**Ankit Kumar**

B.Tech CSE (AI & ML)  
ABES Engineering College, Ghaziabad

- GitHub: https://github.com/ankitkr756208-hash
- LinkedIn: https://www.linkedin.com/in/ankit-kumar-ba1886375?

---

⭐ If you found this project useful, consider giving it a star.
