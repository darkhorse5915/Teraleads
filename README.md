# Dental Patient Assistant Dashboard

AI-powered patient assistant dashboard for a dental clinic. Built for Teraleads Senior Full-Stack Engineer Assessment.

## Stack

- **Backend:** Node.js (Express) + PostgreSQL
- **Frontend:** React (Vite) + TailwindCSS
- **AI Service:** Python (Flask) + OpenAI (optional, mocks when unavailable)

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.10+
- PostgreSQL (or use Docker)

### Option 1: Run with Docker

```bash
# Start PostgreSQL only (for local dev)
docker-compose up -d db

# Or run everything
docker-compose up
```

### Option 2: Run Locally

1. **Database:** Create a PostgreSQL database named `patient_assistant`.

2. **Backend:**
   ```bash
   cd backend
   cp .env.example .env   # edit DATABASE_URL, JWT_SECRET
   npm install
   npm run dev
   ```

3. **AI Service:**
   ```bash
   cd ai-service
   pip install -r requirements.txt
   # Optional: set OPENAI_API_KEY in .env for real AI
   python app.py
   ```

4. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. Open http://localhost:5173

## Environment Variables

### Backend (`backend/.env`)

| Variable       | Description                          |
|----------------|--------------------------------------|
| PORT           | Server port (default: 3001)          |
| DATABASE_URL   | PostgreSQL connection string         |
| JWT_SECRET     | Secret for JWT signing               |
| AI_SERVICE_URL | AI service URL (default: localhost:5000) |

### Frontend (`frontend/.env`)

| Variable      | Description                    |
|---------------|--------------------------------|
| VITE_API_URL  | Backend API URL (default: localhost:3001) |

### AI Service (`ai-service/.env`)

| Variable       | Description                         |
|----------------|-------------------------------------|
| PORT           | Flask port (default: 5000)          |
| OPENAI_API_KEY | OpenAI API key (optional; uses mock if unset) |

## API Endpoints

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (Bearer token)

### Patients
- `GET /api/patients?page=1&limit=10` - List (paginated)
- `GET /api/patients/:id` - Get one
- `POST /api/patients` - Create
- `PUT /api/patients/:id` - Update
- `DELETE /api/patients/:id` - Delete

### Chat
- `GET /api/chat/:patientId` - Get chat history
- `POST /api/chat` - Send message `{ patientId, message }`

## Architecture Overview

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   React     │────▶│   Express   │────▶│  PostgreSQL │
│  Frontend   │     │   Backend   │     │   Database  │
└─────────────┘     └──────┬──────┘     └─────────────┘
                          │
                          ▼
                   ┌─────────────┐
                   │   Python    │
                   │ AI Service  │────▶ OpenAI (optional)
                   └─────────────┘
```

## Deployment

- **Frontend:** Vercel, Netlify (set `VITE_API_URL` to your backend URL)
- **Backend:** Render, Railway, Fly.io
- **Database:** Supabase, Neon, Railway PostgreSQL
- **AI Service:** Render, Railway, or same host as backend

## AI Usage Disclosure

- **AI-assisted parts:** Overall architecture, boilerplate (auth, CRUD, forms), Tailwind styling, Docker config.
- **Human-written:** Business logic, API design, schema choices, prompt engineering for dental assistant.
- **AI tools used:** Cursor/Copilot for code generation and refactoring. All code was reviewed and adapted.

---

See [DESIGN.md](./DESIGN.md) for schema design, security, and scaling considerations.
