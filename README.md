# WTF LivePulse

Real-time multi-gym operations dashboard built with React, Node.js, PostgreSQL, REST, and WebSockets.

## What This Project Includes
- Live gym dashboard (occupancy, revenue, feed)
- Analytics module (heatmap, plan revenue, churn risk, cross-gym comparison)
- Anomaly detection engine (zero check-ins, capacity breach, revenue drop)
- Simulator controls (start, stop, speed, reset)
- Seeded 90-day dataset with realistic volume and patterns

## Tech Stack
- Frontend: React 18, Vite
- Backend: Node.js 20, Express 4, ws
- Database: PostgreSQL 15
- Testing: Jest + Supertest (backend), Playwright (frontend)
- Infra: Docker Compose

## Run The Project (Reviewer Path)
No local `.env` is required for Docker run.

```bash
cd wtf-livepulse
docker compose up --build
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- WebSocket: ws://localhost:3001/ws
- Postgres: localhost:5432

## Seeded Data
- 10 gyms
- 5,000 members
- ~270,000 check-ins (90 days)
- ~6,000 payments
- Seed scenarios include:
  - Bandra West high occupancy (capacity breach case)
  - Velachery zero open check-ins (zero-checkin case)
  - Salt Lake reduced revenue pattern (revenue-drop case)

## API Summary
- `GET /api/gyms`
- `GET /api/gyms/:id/live`
- `GET /api/gyms/:id/analytics?dateRange=7d|30d|90d`
- `GET /api/analytics/cross-gym`
- `GET /api/anomalies`
- `PATCH /api/anomalies/:id/dismiss`
- `POST /api/simulator/start`
- `POST /api/simulator/stop`
- `POST /api/simulator/reset`
- `GET /api/simulator/status`
- `PATCH /api/simulator/speed`

## Testing
Backend:
```bash
cd backend
npm test
```

Frontend E2E:
```bash
cd frontend
npx playwright test
```

## Performance Evidence
- Benchmark notes: `PERFORMANCE.md`
- Required EXPLAIN ANALYZE screenshots (Q1-Q6): `benchmarks/screenshots/`

## Project Structure
```text
wtf-livepulse/
├── docker-compose.yml
├── .env.example
├── README.md
├── PERFORMANCE.md
├── benchmarks/
│   └── screenshots/
├── backend/
│   ├── src/
│   └── tests/
│       ├── unit/
│       └── integration/
└── frontend/
    ├── src/
    └── tests/
```

## AI Tools Used
- GitHub Copilot
- GitHub Copilot Chat
- Ollama (local model assistance)

Usage summary:
- GitHub Copilot: generated scaffolding for routes/services/components, SQL drafts, and test skeletons.
- GitHub Copilot Chat: debugging assistance for Docker networking, UUID migration edge cases, and API contract alignment.
- Ollama: local review support for query-plan interpretation and indexing suggestions.

## Local Development (Optional)
If running backend outside Docker, use values from `.env.example`.
