# Design Document: Dental Patient Assistant

## 1. Schema Design & Indexing

### Tables

**users**
- `id` (PK), `email` (UNIQUE), `password_hash`, `created_at`
- One user = one clinic/staff account; patients belong to users.

**patients**
- `id` (PK), `user_id` (FK → users), `name`, `email`, `phone`, `dob`, `medical_notes`, `created_at`, `updated_at`
- `user_id` scopes patients per user for multi-tenant isolation.

**chat_messages**
- `id` (PK), `patient_id` (FK → patients), `role` (user|assistant), `content`, `created_at`
- Chronological chat history per patient.

### Indexes

- `idx_patients_user_id` – List patients by user.
- `idx_chat_messages_patient_id` – Load chat history for a patient.
- `idx_patients_created_at` – Pagination/sorting for patient lists.
- `users.email` – Unique index for auth lookups.

### Trade-offs

- No separate `sessions` table: JWT stateless auth reduces DB load.
- `medical_notes` as TEXT: flexible, but not full-text search; add GIN index if needed.

---

## 2. Authentication & Security

### Auth Flow

- Register: hash password with bcrypt (cost 10), store in `users`.
- Login: verify credentials, issue JWT (7-day expiry).
- Protected routes: `Authorization: Bearer <token>` validated on each request.

### Security Choices

- **Passwords:** bcrypt for hashing.
- **JWT:** Signed with secret; no refresh tokens (simple MVP).
- **Validation:** express-validator on all inputs (email format, lengths, etc.).
- **Scoping:** Patient and chat routes enforce `user_id` so users only see their own data.
- **CORS:** Backend allows only configured frontend origin.

### Hardening for Production

- Use strong `JWT_SECRET`, rotate periodically.
- Add rate limiting (e.g. express-rate-limit).
- Use HTTPS only.
- Add httpOnly cookies for tokens if moving off localStorage.
- Sanitize `medical_notes` and chat content if rendering HTML.

---

## 3. AI Service Architecture

### Design

- Python Flask microservice with `POST /generate`.
- Input: `{ message, patient_name?, medical_notes? }`.
- Output: `{ reply }`.
- Uses OpenAI when `OPENAI_API_KEY` is set; otherwise returns mock responses.

### Prompt Template

```
You are a helpful dental assistant. Answer professionally and concisely.
Patient question: {message}
[Patient context: name, medical notes if provided]
Provide a professional and helpful response.
```

### Error Handling

- Timeout (30s) on backend call to AI service.
- On AI failure: fallback to keyword-based mock responses in backend.
- AI service catches OpenAI errors and returns mock if needed.

### Trade-offs

- Mock fallback avoids deployment dependency on external APIs.
- No streaming: simple request/response for MVP.
- Patient context passed for personalization; medical notes used only for prompt context (no PHI logging in production).

---

## 4. Scaling Considerations

### Database

- Connection pooling (pg Pool) for backend.
- Add read replicas for heavy read workloads.
- Consider partitioning `chat_messages` by `patient_id` or time at scale.

### Backend

- Stateless API: easy horizontal scaling behind a load balancer.
- Add caching (e.g. Redis) for `/api/auth/me` and patient lists if needed.
- Rate limiting per user to protect AI and DB.

### AI Service

- Single instance fine for MVP.
- At scale: queue (e.g. Redis/RabbitMQ) + worker pool for async processing.
- Cache frequent queries if acceptable for the use case.

### Frontend

- Static build (Vite) served via CDN.
- Lazy-load routes and heavy components.
- Pagination already limits patient list payload.

### Cost / Complexity

- Supabase/Neon for managed Postgres.
- Vercel for frontend.
- Render/Railway for backend and AI service.
- OpenAI usage: cap tokens, use gpt-3.5-turbo for cost control.
