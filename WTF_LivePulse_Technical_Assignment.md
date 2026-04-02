
**WTF GYMS**

Engineering Division


**WTF LIVEPULSE**

Real-Time Multi-Gym Intelligence Engine

|<p>**FULL STACK ENGINEERING**</p><p>**TECHNICAL ASSIGNMENT**</p><p></p><p>**Time Limit: 3 Hours**</p><p>AI-Native Execution Required</p>|
| :-: |

|<p>**Stack**</p><p>**React + Node.js + PostgreSQL**</p>|<p>**Infra**</p><p>**Docker Compose (Local)**</p>|<p>**Protocol**</p><p>**REST + WebSockets**</p>|<p>**Version Control**</p><p>**GitHub (Private Repo)**</p>|
| :-: | :-: | :-: | :-: |

**CONFIDENTIAL — FOR CANDIDATE USE ONLY**

WTF Gyms Engineering Division  |  India  |  2025



|**WTF LIVEPULSE — Engineering Assignment**|WTF Gyms  |  CONFIDENTIAL|
| :- | -: |

# **1. Overview & Purpose**


This document is the complete engineering specification for the WTF LivePulse technical assignment. It is written at the same level of detail as an internal Product Requirements Document (PRD) combined with a Technical Specification. You are expected to read and understand every section before writing a single line of code.

**This assignment is not a coding test. It is an execution test. We are evaluating your ability to think in systems, move fast using AI as a force multiplier, and deliver a production-grade product — not a prototype — within 3 hours.**

|**What We Are Testing**|
| :- |
|Architecture thinking: Can you design a clean system before writing code?|
|AI leverage: Can you use AI tools to compress 3 days of work into 3 hours?|
|Parallel execution: Can you run multiple workstreams simultaneously?|
|Quality under pressure: Are you able to ship something production-ready, not just demo-ready?|
|Database intelligence: Do you understand indexing, query planning, and performance from first principles?|

# **2. Business Context & Product Background**


## **2.1  Company Background**
WTF Gyms (Witness The Fitness) is India's fastest-growing fitness-tech chain, operating 50+ gym locations across multiple cities with over 26,000 active members. The business operates across multiple verticals including physical gyms, digital gym (WTF Digi Gym), supplements, personal training, and a SaaS gym management platform.

WTF is a technology-first company. Every gym location is managed through a central platform built on Node.js, PostgreSQL, React, and Flutter. Real-time data flows from biometric devices, point-of-sale terminals, and member check-in systems into a central AWS RDS PostgreSQL database with 486+ tables.

## **2.2  The Problem Being Solved**
The WTF operations team currently has no live, unified view of what is happening across all gym locations simultaneously. Managers rely on morning reports, WhatsApp updates, and manual Tally exports to understand yesterday's performance. This creates a critical 12–18 hour lag between real operational events and management decisions.

|**Problem Area**|**Current State (AS-IS)**|**Required State (TO-BE)**|
| :-: | :-: | :-: |
|Occupancy Visibility|Manager calls each gym to ask how many members are present|Live occupancy counter per gym, auto-refreshed via WebSocket|
|Revenue Tracking|End-of-day Tally export reviewed the next morning|Real-time revenue ticker per gym, today's total updating live|
|Anomaly Detection|Escalated via WhatsApp chain, often hours late|Automated anomaly engine detecting and alerting within 30 seconds|
|Member Health|Monthly churn report, reactive retention calls|Live churn risk scoring visible per gym, proactive intervention possible|
|Peak Analysis|Manual Excel analysis by ops team, weekly|7-day rolling peak hour heatmap, per gym, always live|

## **2.3  Success Metrics (Product Manager Definition)**
The product is considered successfully built when ALL of the following are true:

- An operations manager can open the dashboard and within 5 seconds know which gym is busiest right now
- The system detects a capacity breach at any gym and surfaces an anomaly alert within 30 seconds of the event
- A revenue drop of 30% or more (vs same day last week) triggers a warning automatically
- Any gym showing zero check-ins for 2+ hours during operating hours is flagged
- All critical PostgreSQL queries return results in under 1 millisecond on a seeded 90-day dataset
- The entire system starts with a single terminal command: docker compose up


# **3. Full Product Requirements**


The following requirements are written in the format of a Product Manager's PRD. Each requirement has a priority level. MoSCoW notation is used: M = Must Have, S = Should Have, C = Could Have.

## **3.1  Module 1 — Live Gym Operations Dashboard**
### **Functional Requirements**

|**ID**|**Requirement**|**Priority**|**Acceptance Criteria**|
| :-: | :-: | :-: | :-: |
|**M-01**|A top navigation bar must display all gym locations as selectable tabs or a dropdown. Switching gyms must update all dashboard widgets without page reload.|**MUST**|Switch gym → all widgets update in < 500ms|
|**M-02**|A live occupancy counter must show how many members are currently checked in at the selected gym. This must update in real-time via WebSocket — not polling.|**MUST**|UI updates within 1 second of check-in event|
|**M-03**|Occupancy must be displayed as both an absolute number (e.g., 47 members) and a percentage of gym capacity (e.g., 62%). Colour coding: < 60% = green, 60–85% = yellow, > 85% = red.|**MUST**|Colour changes correctly at each threshold|
|**M-04**|A live revenue ticker must show total membership revenue collected today at the selected gym. Must update when new payments arrive via WebSocket.|**MUST**|New payment → ticker updates within 2 seconds|
|**M-05**|A scrolling activity feed must show the last 20 real-time events across all gyms (check-ins, check-outs, payments). Each entry must show: event type, member name, gym, and timestamp. Feed must auto-scroll as new events arrive.|**MUST**|Feed updates live; oldest items auto-removed|
|**S-06**|A summary bar at the top must show aggregated totals across ALL gyms simultaneously: total members checked in right now, total today's revenue, and count of active anomalies.|**SHOULD**|All-gym aggregate visible without switching tabs|

## **3.2  Module 2 — Analytics Engine**
### **Functional Requirements**

|**ID**|**Requirement**|**Priority**|**Acceptance Criteria**|
| :-: | :-: | :-: | :-: |
|**A-01**|A 7-day peak hours heatmap must be rendered, showing check-in counts per hour of day per day of week for the selected gym. Must use a materialized view for performance.|**MUST**|Heatmap query < 0.3ms via EXPLAIN ANALYZE|
|**A-02**|A revenue breakdown chart must show revenue per membership plan type (monthly, quarterly, annual) for the selected gym over the last 30 days. Chart must be filterable by date range.|**MUST**|All 3 plan types shown; date filter works|
|**A-03**|A churn risk panel must show active members who have not checked in for 45+ days. Must display member name, last check-in date, and risk level (High: 45–60 days, Critical: 60+ days). Must use a partial index.|**MUST**|Churn query < 1ms on 5,000 member dataset|
|**A-04**|A new-vs-renewal ratio widget must show, for the last 30 days, what percentage of memberships sold were new joiners vs renewals. Displayed as a donut chart.|**MUST**|Ratio updates when gym is changed|
|**A-05**|A cross-gym revenue comparison chart must show all 10 gyms ranked by total revenue in the last 30 days. Must be queryable in under 2ms via GROUP BY with proper indexing.|**SHOULD**|Cross-gym query < 2ms confirmed|

## **3.3  Module 3 — Anomaly Detection Engine**
### **Functional Requirements**

The anomaly detection engine is a background service that runs every 30 seconds. It must evaluate three conditions and write anomaly records to the database. The frontend must display these anomalies in real-time.

|**Anomaly Type**|**Trigger Condition**|**Severity**|**Auto-Resolve Condition**|
| :-: | :-: | :-: | :-: |
|**Zero Check-ins**|Gym is marked as 'active' status AND no check-ins recorded in the last 2 hours during operating hours (6am–10pm)|**WARNING**|A check-in event is recorded for that gym|
|**Capacity Breach**|Current occupancy (members checked in and not yet checked out) exceeds 90% of the gym's registered capacity|**CRITICAL**|Occupancy drops below 85% of capacity|
|**Revenue Drop**|Today's revenue at a gym is 30% or more below the same day of the previous week (e.g., Tuesday revenue vs last Tuesday revenue)|**WARNING**|Revenue recovers within 20% of last week same day|

- Anomalies must be shown in a dedicated table on the UI with columns: Gym Name, Anomaly Type, Severity, Time Detected, Status
- Resolved anomalies must remain visible for 24 hours, marked as 'Resolved', then auto-archived
- An unread anomaly count badge must appear in the navigation, updating via WebSocket
- Users must be able to manually dismiss a warning-level anomaly with a confirmation click

## **3.4  Module 4 — Data Simulation Engine**
### **Functional Requirements**

Because this is a local development assignment, the product must include its own realistic data simulation engine. This engine generates the live events that drive the dashboard. Without this, the live features cannot be demonstrated.

- A seed script must generate: 10 gym locations with varying capacities (80–300 members), 5,000 members distributed across gyms, and 90 days of historical check-in and payment data with realistic daily and hourly patterns
- The simulation engine must generate new check-in and check-out events automatically every 2 seconds when running
- Simulated check-in frequency must follow realistic patterns: higher volume between 6–9am and 5–8pm, lower midday, minimal overnight
- A simulator control panel must appear on the UI with: Start / Pause button, Speed multiplier selector (1x / 5x / 10x), and Reset to baseline button
- The simulator must write events directly to the PostgreSQL database so that all queries and WebSocket events reflect real data, not mocked responses


# **4. Technical Architecture**


## **4.1  System Architecture Overview**

|**Architecture Principle**|
| :- |
|The system is a three-tier architecture: PostgreSQL as the single source of truth, a Node.js backend exposing REST + WebSocket APIs, and a React SPA consuming both. A background job process runs within the Node.js server. All components communicate internally within Docker Compose networking.|

|**Layer**|**Technology**|**Responsibility**|
| :-: | :-: | :-: |
|**Database**|PostgreSQL 15 (Docker container)|All persistent data. Schema migrations. Materialized views. Indexes.|
|**Backend**|Node.js 20 + Express 4 + ws (WebSocket)|REST API, WebSocket broadcast, anomaly detection job, simulator engine|
|**Frontend**|React 18 + Vite + a charting library of your choice|Dashboard UI, WebSocket client, analytics charts, anomaly log|
|**Infra**|Docker Compose|Single-command startup. All services networked internally.|

## **4.2  Repository Structure (Required)**
Your repository must follow this structure exactly. Reviewers will navigate it without asking you for explanations.

|<p>wtf-livepulse/</p><p>├── docker-compose.yml          # Single file to start entire stack</p><p>├── .env.example                # All environment variables documented</p><p>├── README.md                   # Setup + architecture + AI tools used</p><p>│</p><p>├── backend/</p><p>│   ├── src/</p><p>│   │   ├── routes/             # Express route handlers (gyms, members, analytics, anomalies)</p><p>│   │   ├── services/           # Business logic (anomalyService, simulatorService, statsService)</p><p>│   │   ├── db/</p><p>│   │   │   ├── migrations/     # SQL migration files (numbered: 001\_initial.sql, 002\_indexes.sql...)</p><p>│   │   │   ├── seeds/          # Seed data scripts</p><p>│   │   │   └── pool.js         # pg Pool singleton</p><p>│   │   ├── jobs/               # Background jobs (anomalyDetector.js, simulator.js)</p><p>│   │   ├── websocket/          # WebSocket server + broadcast logic</p><p>│   │   └── app.js              # Express app entry point</p><p>│   ├── tests/</p><p>│   │   ├── unit/               # Jest unit tests</p><p>│   │   └── integration/        # Supertest integration tests</p><p>│   └── package.json</p><p>│</p><p>├── frontend/</p><p>│   ├── src/</p><p>│   │   ├── components/         # Reusable UI components</p><p>│   │   ├── pages/              # Page-level components (Dashboard, Analytics, Anomalies)</p><p>│   │   ├── hooks/              # Custom hooks (useWebSocket, useGymData, useAnomalies)</p><p>│   │   ├── store/              # State management (context or zustand)</p><p>│   │   └── main.jsx</p><p>│   ├── tests/                  # Playwright E2E tests</p><p>│   └── package.json</p><p>│</p><p>└── benchmarks/</p><p>`    `└── screenshots/            # EXPLAIN ANALYZE output screenshots for all 6 queries</p>|
| :- |

## **4.3  Docker Compose Specification**
The docker-compose.yml must define exactly three services. No manual steps should be required after docker compose up. The database must seed automatically on first launch.

|<p>version: "3.9"</p><p>services:</p><p>`  `db:</p><p>`    `image: postgres:15-alpine</p><p>`    `environment:</p><p>`      `POSTGRES\_DB: wtf\_livepulse</p><p>`      `POSTGRES\_USER: wtf</p><p>`      `POSTGRES\_PASSWORD: wtf\_secret</p><p>`    `volumes:</p><p>`      `- postgres\_data:/var/lib/postgresql/data</p><p>`      `- ./backend/src/db/migrations:/docker-entrypoint-initdb.d  # auto-runs on first launch</p><p>`    `ports:</p><p>`      `- "5432:5432"</p><p>`    `healthcheck:</p><p>`      `test: ["CMD-SHELL", "pg\_isready -U wtf"]</p><p>`      `interval: 5s</p><p>`      `timeout: 5s</p><p>`      `retries: 5</p><p> </p><p>`  `backend:</p><p>`    `build: ./backend</p><p>`    `environment:</p><p>`      `DATABASE\_URL: postgres://wtf:wtf\_secret@db:5432/wtf\_livepulse</p><p>`      `PORT: 3001</p><p>`      `NODE\_ENV: development</p><p>`    `ports:</p><p>`      `- "3001:3001"</p><p>`    `depends\_on:</p><p>`      `db:</p><p>`        `condition: service\_healthy</p><p>`    `command: node src/app.js  # Must run seed check on startup</p><p> </p><p>`  `frontend:</p><p>`    `build: ./frontend</p><p>`    `ports:</p><p>`      `- "3000:80"</p><p>`    `depends\_on:</p><p>`      `- backend</p><p> </p><p>volumes:</p><p>`  `postgres\_data:</p>|
| :- |

|**HARD REQUIREMENT — Docker Cold Start**|
| :- |
|- docker compose up must work on a reviewer's machine with zero prior setup|
|- No manual database migrations, no npm install on host, no external dependencies|
|- If reviewer has to run any command other than docker compose up to make it work, this section scores zero|
|- All environment variables must be pre-configured in the compose file for local development|


# **5. Database Schema Specification**


## **5.1  Required Tables**
The following schema is the minimum required. You are expected to extend it with additional columns, constraints, and indexes as needed to meet the query performance targets. Reviewers will inspect the schema for quality of indexing decisions.

### **5.1.1  gyms**

|<p>CREATE TABLE gyms (</p><p>`  `id          UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),</p><p>`  `name        TEXT NOT NULL,</p><p>`  `city        TEXT NOT NULL,</p><p>`  `address     TEXT,</p><p>`  `capacity    INTEGER NOT NULL CHECK (capacity > 0),</p><p>`  `status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),</p><p>`  `opens\_at    TIME NOT NULL DEFAULT '06:00',</p><p>`  `closes\_at   TIME NOT NULL DEFAULT '22:00',</p><p>`  `created\_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),</p><p>`  `updated\_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()</p><p>);</p>|
| :- |

### **5.1.2  members**

|<p>CREATE TABLE members (</p><p>`  `id               UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),</p><p>`  `gym\_id           UUID NOT NULL REFERENCES gyms(id) ON DELETE RESTRICT,</p><p>`  `name             TEXT NOT NULL,</p><p>`  `email            TEXT,</p><p>`  `phone            TEXT,</p><p>`  `plan\_type        TEXT NOT NULL CHECK (plan\_type IN ('monthly', 'quarterly', 'annual')),</p><p>`  `member\_type      TEXT NOT NULL DEFAULT 'new' CHECK (member\_type IN ('new', 'renewal')),</p><p>`  `status           TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'frozen')),</p><p>`  `joined\_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),</p><p>`  `plan\_expires\_at  TIMESTAMPTZ NOT NULL,</p><p>`  `last\_checkin\_at  TIMESTAMPTZ,</p><p>`  `created\_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()</p><p>);</p><p> </p><p>-- REQUIRED: Partial index for churn risk detection (active members only)</p><p>CREATE INDEX idx\_members\_churn\_risk</p><p>`  `ON members (last\_checkin\_at)</p><p>`  `WHERE status = 'active';</p><p> </p><p>-- Supporting index for gym-level member queries</p><p>CREATE INDEX idx\_members\_gym\_id ON members (gym\_id);</p>|
| :- |

### **5.1.3  checkins**

|<p>CREATE TABLE checkins (</p><p>`  `id           BIGSERIAL PRIMARY KEY,</p><p>`  `member\_id    UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,</p><p>`  `gym\_id       UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,</p><p>`  `checked\_in   TIMESTAMPTZ NOT NULL DEFAULT NOW(),</p><p>`  `checked\_out  TIMESTAMPTZ,</p><p>`  `duration\_min INTEGER GENERATED ALWAYS AS (</p><p>`    `CASE WHEN checked\_out IS NOT NULL</p><p>`    `THEN EXTRACT(EPOCH FROM (checked\_out - checked\_in))/60</p><p>`    `ELSE NULL END</p><p>`  `) STORED</p><p>);</p><p> </p><p>-- REQUIRED: BRIN index for time-series range queries (optimal for append-only large tables)</p><p>CREATE INDEX idx\_checkins\_time\_brin ON checkins USING BRIN (checked\_in);</p><p> </p><p>-- REQUIRED: Composite index for live occupancy query (the most frequent query in the system)</p><p>CREATE INDEX idx\_checkins\_live\_occupancy</p><p>`  `ON checkins (gym\_id, checked\_out)</p><p>`  `WHERE checked\_out IS NULL;</p><p> </p><p>-- Index for member-level checkin history</p><p>CREATE INDEX idx\_checkins\_member ON checkins (member\_id, checked\_in DESC);</p>|
| :- |

### **5.1.4  payments**

|<p>CREATE TABLE payments (</p><p>`  `id           UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),</p><p>`  `member\_id    UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,</p><p>`  `gym\_id       UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,</p><p>`  `amount       NUMERIC(10, 2) NOT NULL CHECK (amount > 0),</p><p>`  `plan\_type    TEXT NOT NULL,</p><p>`  `payment\_type TEXT NOT NULL DEFAULT 'new' CHECK (payment\_type IN ('new', 'renewal')),</p><p>`  `paid\_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),</p><p>`  `notes        TEXT</p><p>);</p><p> </p><p>-- REQUIRED: Composite index for today's revenue query (most frequent analytics query)</p><p>CREATE INDEX idx\_payments\_gym\_date</p><p>`  `ON payments (gym\_id, paid\_at DESC);</p><p> </p><p>-- Supporting index for cross-gym revenue comparison</p><p>CREATE INDEX idx\_payments\_date ON payments (paid\_at DESC);</p>|
| :- |

### **5.1.5  anomalies**

|<p>CREATE TABLE anomalies (</p><p>`  `id           UUID PRIMARY KEY DEFAULT gen\_random\_uuid(),</p><p>`  `gym\_id       UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,</p><p>`  `type         TEXT NOT NULL CHECK (type IN ('zero\_checkins', 'capacity\_breach', 'revenue\_drop')),</p><p>`  `severity     TEXT NOT NULL CHECK (severity IN ('warning', 'critical')),</p><p>`  `message      TEXT NOT NULL,</p><p>`  `resolved     BOOLEAN NOT NULL DEFAULT FALSE,</p><p>`  `dismissed    BOOLEAN NOT NULL DEFAULT FALSE,</p><p>`  `detected\_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),</p><p>`  `resolved\_at  TIMESTAMPTZ</p><p>);</p><p> </p><p>-- REQUIRED: Partial index for active anomalies (small index, extremely fast)</p><p>CREATE INDEX idx\_anomalies\_active ON anomalies (gym\_id, detected\_at DESC) WHERE resolved = FALSE;</p>|
| :- |

### **5.1.6  Required Materialized View**

|<p>-- REQUIRED: Materialized view for peak hours heatmap</p><p>-- This eliminates expensive GROUP BY on checkins at query time</p><p>CREATE MATERIALIZED VIEW gym\_hourly\_stats AS</p><p>`  `SELECT</p><p>`    `gym\_id,</p><p>`    `EXTRACT(DOW FROM checked\_in)::INTEGER  AS day\_of\_week,   -- 0=Sunday, 6=Saturday</p><p>`    `EXTRACT(HOUR FROM checked\_in)::INTEGER AS hour\_of\_day,</p><p>`    `COUNT(\*)                               AS checkin\_count</p><p>`  `FROM checkins</p><p>`  `WHERE checked\_in >= NOW() - INTERVAL '7 days'</p><p>`  `GROUP BY gym\_id, day\_of\_week, hour\_of\_day;</p><p> </p><p>CREATE UNIQUE INDEX ON gym\_hourly\_stats (gym\_id, day\_of\_week, hour\_of\_day);</p><p> </p><p>-- Refresh strategy: schedule via pg\_cron or refresh from Node.js job every 15 minutes</p><p>-- REFRESH MATERIALIZED VIEW CONCURRENTLY gym\_hourly\_stats;</p>|
| :- |

|**Indexing Review Criteria**|
| :- |
|Reviewers will run EXPLAIN ANALYZE on all 6 benchmark queries against a seeded database. A sequential scan on the checkins or payments table is an automatic failure regardless of query correctness. You are expected to understand WHY each index exists, not just copy it. Be prepared to explain your indexing decisions during the technical review.|


# **6. Backend API Specification**


## **6.1  REST API Endpoints**
All endpoints must return JSON. All endpoints must include proper HTTP status codes and error responses. All query parameters must be validated.

|**Method**|**Endpoint**|**Description**|**Query Params / Response**|
| :-: | :-: | :-: | :-: |
|**GET**|/api/gyms|List all gym locations with current occupancy and today's revenue|Returns: id, name, city, capacity, current\_occupancy, today\_revenue, status|
|**GET**|/api/gyms/:id/live|Live snapshot for a single gym: occupancy, revenue today, recent events, active anomalies|Must complete < 5ms total. All data in a single response.|
|**GET**|/api/gyms/:id/analytics|Returns peak hours heatmap, revenue by plan type, churn risk members, new/renewal ratio|Query param: dateRange (7d / 30d / 90d)|
|**GET**|/api/anomalies|List all active (unresolved) anomalies across all gyms, newest first|Query params: gym\_id (optional), severity (optional)|
|**PATCH**|/api/anomalies/:id/dismiss|Dismiss a warning-level anomaly. Sets dismissed = true. Critical anomalies cannot be dismissed.|Returns updated anomaly record. 403 if critical.|
|**GET**|/api/analytics/cross-gym|Revenue comparison across all gyms for last 30 days, sorted descending|Must complete < 2ms. Returns gym\_id, gym\_name, total\_revenue, rank.|
|**POST**|/api/simulator/start|Start the data simulation engine at specified speed|Body: { speed: 1 | 5 | 10 }. Returns { status: 'running', speed }|
|**POST**|/api/simulator/stop|Pause the simulation engine|Returns { status: 'paused' }|
|**POST**|/api/simulator/reset|Stop simulation and reset live data to seeded baseline (preserves historical data)|Clears all open check-ins. Returns { status: 'reset' }|

## **6.2  WebSocket Event Protocol**
The WebSocket server must broadcast structured JSON events to all connected clients. The frontend must handle these events and update the UI without requiring a page refresh or polling.

|**Event Type**|**Payload Shape**|**Frontend Handler Requirement**|
| :-: | :-: | :-: |
|**CHECKIN\_EVENT**|{ type: "CHECKIN\_EVENT", gym\_id, member\_name, timestamp, current\_occupancy, capacity\_pct }|Update occupancy counter and activity feed for matching gym\_id. Update all-gym summary bar.|
|**CHECKOUT\_EVENT**|{ type: "CHECKOUT\_EVENT", gym\_id, member\_name, timestamp, current\_occupancy, capacity\_pct }|Decrement occupancy counter. Add to activity feed.|
|**PAYMENT\_EVENT**|{ type: "PAYMENT\_EVENT", gym\_id, amount, plan\_type, member\_name, today\_total }|Update revenue ticker for matching gym\_id. Update all-gym total.|
|**ANOMALY\_DETECTED**|{ type: "ANOMALY\_DETECTED", anomaly\_id, gym\_id, gym\_name, anomaly\_type, severity, message }|Add to anomaly log. Flash badge count. Show toast notification.|
|**ANOMALY\_RESOLVED**|{ type: "ANOMALY\_RESOLVED", anomaly\_id, gym\_id, resolved\_at }|Mark anomaly as resolved in log. Decrement badge count.|


# **7. Frontend Requirements**


## **7.1  Technology Constraints**
- React 18 with functional components and hooks throughout. No class components.
- State management: React Context or Zustand. Redux is permitted but will be evaluated for over-engineering.
- Charting: Recharts, Chart.js, or Nivo. No D3 directly (too slow for 3 hours). No Google Charts.
- Styling: Custom CSS Modules, TailwindCSS, or styled-components. No default MUI theme. No Bootstrap.
- The UI must use a dark theme. No white backgrounds. This is a live operations dashboard, not a form.
- WebSocket client must use native browser WebSocket API or the ws npm package. No socket.io client.

## **7.2  UI Design Requirements**

|**Design Philosophy**|
| :- |
|This dashboard is used by WTF operations managers in a live environment. It must feel like a real-time command centre — not a student project. Think Bloomberg terminal meets fitness operations. Dark background. High-contrast data. Numbers that visibly update. Colour that communicates state instantly.|

|**UI Element**|**Specification**|
| :-: | :-: |
|**Color Palette**|Background: #0D0D1A or similar near-black. Cards: #1A1A2E. Accent: one bold colour (red, teal, or orange — pick one and be consistent). Text: #E2E8F0 primary, #64748B secondary.|
|**Typography**|Inter, Sora, or JetBrains Mono for data. Minimum 13px body. Large numerals (32–48px) for KPI values. No serif fonts.|
|**Live Indicators**|A pulsing green dot must appear next to the occupancy counter when the WebSocket is connected. If disconnected, it must turn red. No misleading 'live' indicator when connection is lost.|
|**Number Animations**|KPI numbers (occupancy, revenue) must animate smoothly when they change — not jump. A count-up animation of 300–500ms is acceptable.|
|**Responsiveness**|Dashboard must be functional at 1280px width minimum. Mobile is not required. Broken layout at 1280px is marked down.|
|**Loading States**|All data panels must show a skeleton loader while fetching. No empty white boxes. No 'undefined' visible in the UI at any point.|
|**Error States**|If a WebSocket event or API call fails, the UI must show a meaningful error message in the relevant panel — not a console.log.|


# **8. Database Query Performance Benchmarks**


All six queries below must be benchmarked using PostgreSQL's EXPLAIN ANALYZE against the seeded dataset (5,000 members, 90 days of data, approximately 270,000+ check-in records). Screenshots of the EXPLAIN ANALYZE output must be included in the /benchmarks directory.

|**This Section Is Non-Negotiable**|
| :- |
|- Missing EXPLAIN ANALYZE screenshots = automatic -2 points on total score|
|- Any query showing 'Seq Scan' on checkins or payments = automatic rejection|
|- Queries must be tested against seeded data, not an empty database|
|- Execution time must be visible in EXPLAIN ANALYZE output (run: EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT))|

|**#**|**Query Name**|**SQL Pattern**|**Target Time**|**Required Index**|
| :-: | :-: | :-: | :-: | :-: |
|**Q1**|**Live Occupancy — Single Gym**|SELECT COUNT(\*) FROM checkins WHERE gym\_id = $1 AND checked\_out IS NULL|**< 0.5ms**|idx\_checkins\_live\_occupancy (partial)|
|**Q2**|**Today's Revenue — Single Gym**|SELECT SUM(amount) FROM payments WHERE gym\_id = $1 AND paid\_at >= CURRENT\_DATE|**< 0.8ms**|idx\_payments\_gym\_date (composite)|
|**Q3**|**Churn Risk Members**|SELECT id, name, last\_checkin\_at FROM members WHERE status='active' AND last\_checkin\_at < NOW() - INTERVAL '45 days'|**< 1ms**|idx\_members\_churn\_risk (partial)|
|**Q4**|**Peak Hour Heatmap (7d)**|SELECT \* FROM gym\_hourly\_stats WHERE gym\_id = $1|**< 0.3ms**|Materialized view unique index|
|**Q5**|**Cross-Gym Revenue Comparison**|SELECT gym\_id, SUM(amount) FROM payments WHERE paid\_at >= NOW() - INTERVAL '30 days' GROUP BY gym\_id ORDER BY SUM DESC|**< 2ms**|idx\_payments\_date (covering)|
|**Q6**|**Active Anomalies — All Gyms**|SELECT \* FROM anomalies WHERE resolved = FALSE ORDER BY detected\_at DESC|**< 0.3ms**|idx\_anomalies\_active (partial)|


# **9. Testing Requirements**


Every real engineer tests their code. This assignment treats testing as a first-class deliverable — not an afterthought. You are expected to demonstrate three layers of testing coverage. An untested submission is treated as an incomplete submission.

## **9.1  Layer 1: Unit Tests (Jest)**
- Anomaly detection logic must be unit tested independently of the database
- Test: zero\_checkins anomaly fires correctly when conditions are met
- Test: capacity\_breach anomaly fires when occupancy > 90% of capacity
- Test: revenue\_drop anomaly fires when today's revenue is < 70% of same day last week
- Test: anomalies auto-resolve when conditions clear
- Test: simulator correctly generates check-in events with realistic time distribution
- Minimum: 10 unit tests. All must pass.

## **9.2  Layer 2: Integration Tests (Jest + Supertest)**
- GET /api/gyms returns correct structure with 10 gyms after seeding
- GET /api/gyms/:id/live returns all required fields
- GET /api/anomalies returns empty array when no anomalies exist
- PATCH /api/anomalies/:id/dismiss returns 403 when anomaly severity is 'critical'
- POST /api/simulator/start returns { status: 'running' }
- All endpoints return correct HTTP status codes on invalid input (400, 404, 403)
- Minimum: 12 integration tests. All must pass. Coverage report must be included.

## **9.3  Layer 3: End-to-End Tests (Playwright)**
- Dashboard loads and displays gym list without errors
- Switching gym in dropdown updates occupancy count correctly
- Triggering a check-in event via simulator causes activity feed to update within 2 seconds
- An anomaly appearing in the database causes the anomaly badge count to increment
- Minimum: 3 E2E tests. All must run headless and pass.

|**How to Run Tests**|
| :- |
|Reviewers will run: cd backend && npm test  and  cd frontend && npx playwright test  from the project root. Both commands must work without any additional configuration. If tests require manual environment setup, they will not be run and will score zero.|


# **10. Submission Requirements**


## **10.1  What to Submit**
Create a private GitHub repository named wtf-livepulse-[your-name]. Add the reviewer email provided to you as a collaborator. Submit the repository link via the form or email provided to you at the start of the assignment.

|**Submissions that will NOT be reviewed**|
| :- |
|- ZIP files sent over email or WhatsApp|
|- Repositories that are not named correctly|
|- Repositories without the reviewer added as collaborator|
|- Submissions received after the 3-hour deadline|
|- Any submission where docker compose up fails to start all services|

## **10.2  The README.md — Mandatory Sections**
Your README.md is the first thing a reviewer reads. It must contain all five sections below. A README that is missing sections will result in deductions.

|**Required Section**|**What It Must Contain**|
| :-: | :-: |
|**1. Quick Start**|Single command: docker compose up. Nothing else required. If there are any prerequisites (Docker Desktop installation etc), list them here.|
|**2. Architecture Decisions**|Why you chose each index type (BRIN vs B-Tree vs partial). Why the materialized view. Any non-obvious design choices and your reasoning.|
|**3. AI Tools Used**|MANDATORY. List every AI tool used (Claude, ChatGPT, Cursor, Copilot, etc). For each tool, describe what you used it for specifically. Hiding AI usage = disqualification. Using AI heavily = advantage.|
|**4. Query Benchmarks**|Table showing each of the 6 benchmark queries, their measured execution time (from EXPLAIN ANALYZE), and the index used. Reference the screenshots in /benchmarks.|
|**5. Known Limitations**|Honest list of anything that is incomplete, not working as specified, or that you ran out of time to implement. Honesty here is respected. Silence is not.|


# **11. Expected Execution Timeline**


This section is provided for guidance only. An AI-native engineer should be able to execute this timeline by running multiple workstreams simultaneously — not sequentially. The timeline shows what a high-performing candidate does, not a minimum standard.

|**Time Window**|**Phase**|**What an AI-Native Engineer Does**|
| :-: | :-: | :-: |
|**0:00 – 0:20**|**Architecture + Repo Setup**|Use AI to generate full folder structure, docker-compose.yml, and complete SQL schema with all indexes in one pass. Validate schema mentally. Initialise git repo.|
|**0:20 – 0:45**|**Database + Seed**|Use AI to generate migration SQL files and seed script. While database seeds, begin backend scaffolding in parallel. Verify seed with a COUNT(\*) query.|
|**0:45 – 1:20**|**Backend Core**|Use AI to scaffold all Express routes and service layer. Manually implement anomaly detection logic (this is business-specific, AI needs your guidance). Set up WebSocket server and broadcast function.|
|**1:20 – 2:10**|**React Frontend**|Use AI to scaffold all 4 modules simultaneously. Implement WebSocket hook. Wire up real API calls. Apply dark theme styling. This is the longest phase — stay focused on working functionality over perfect visuals.|
|**2:10 – 2:40**|**Tests**|Use AI to generate test boilerplate. Write the anomaly detection unit tests manually (they require understanding the business logic). Run all tests. Fix failures.|
|**2:40 – 3:00**|**Benchmarks + README + Final QA**|Run EXPLAIN ANALYZE on all 6 queries. Screenshot results. Write README with AI tools section. Do a final docker compose down && docker compose up to confirm cold start works. Submit.|

|**Why This Timeline Works for AI-Native Engineers**|
| :- |
|A traditional engineer building sequentially would need 2–3 days for this. An AI-native engineer finishes in 3 hours because they never write boilerplate. They use AI to generate schemas, routes, components, and test stubs. Their time is spent on what AI cannot do: architecture decisions, business logic, query optimization thinking, and system integration. If you are spending time typing variable names, you are not working at WTF speed.|


# **12. Scoring Rubric**


Total possible score: 100 points. Minimum passing score for interview advance: 65 points. Automatic rejection triggers are listed separately and override total score.

|**#**|**Criterion**|**Points Available**|**Weighted Area**|
| :-: | :-: | :-: | :-: |
|**1**|<p>**docker compose up cold start — zero manual steps required**</p><p>System boots, database seeds, backend starts, frontend loads. Reviewer performs no manual steps. Broken cold start: 0 points for this criterion.</p>|**15 points**|Infrastructure|
|**2**|<p>**WebSocket live updates — real push, not polling**</p><p>All 5 WebSocket event types handled. UI updates within 1 second of simulator event. Polling workaround: 0 points.</p>|**15 points**|Real-Time Systems|
|**3**|<p>**Query performance — all 6 benchmarks with EXPLAIN ANALYZE proof**</p><p>2\.5 points per query. Screenshot must show execution time. Sequential scan on large table: 0 for that query.</p>|**15 points**|Database Intelligence|
|**4**|<p>**All 4 UI modules functional and complete**</p><p>Live Dashboard, Analytics, Anomaly Log, Simulator Controls. 3 points per module. Missing or broken module = 0 for that module.</p>|**12 points**|Product Completeness|
|**5**|<p>**Anomaly detection engine — all 3 types working with auto-resolve**</p><p>3 points per anomaly type. Auto-resolve must work. Manual-only resolution: -1 per type.</p>|**9 points**|Business Logic|
|**6**|<p>**Backend test coverage (Jest + Supertest) — minimum 80%**</p><p>Coverage report must be included. Below 60%: 0 points. 60–79%: 4 points. 80%+: 8 points.</p>|**8 points**|Engineering Quality|
|**7**|<p>**Playwright E2E test — at least 1 test simulates check-in and validates UI update**</p><p>Must run headless without configuration. Must pass. No E2E test at all: 0 points.</p>|**6 points**|Engineering Quality|
|**8**|<p>**Code quality — clean architecture, no spaghetti, env vars correct, no secrets committed**</p><p>MVC structure on backend. Modular components on frontend. Hardcoded secrets: -5 points. N+1 queries found: -3 points.</p>|**10 points**|Engineering Quality|
|**9**|<p>**UI visual quality — dark theme, custom design, no templates**</p><p>Default MUI/Bootstrap theme with no customisation: 0 points. Broken layout at 1280px: -3 points. Empty/undefined visible in UI: -2 points.</p>|**6 points**|Product Polish|
|**10**|<p>**README quality — all 5 mandatory sections present and substantive**</p><p>AI tools section must be honest and specific. Vague README: 0–2 points. Complete README: 4 points.</p>|**4 points**|Communication|
||**TOTAL SCORE**|**100 points**|**Pass: 65+**|

## **12.1  Automatic Rejection Conditions**
The following conditions result in immediate rejection regardless of total score. These are hard rules.

|**Automatic Disqualification — Any One of These Fails the Submission**|
| :- |
|- Sequential scan found on checkins or payments table (any query) — demonstrates no understanding of database performance|
|- No test files present in the repository — untested code is not production code|
|- docker compose up fails to start all three services on first attempt|
|- WebSocket is replaced with setInterval polling — demonstrates inability to build real-time systems|
|- UI uses a default template with zero visual customisation|
|- A hardcoded database password, API key, or credential is committed to the repository|
|- AI tool usage is omitted from README when AI was clearly used — dishonesty is a permanent disqualification|


# **13. A Final Word from WTF Engineering**


|**Why This Assignment Exists**|
| :- |
|WTF Gyms operates 50+ locations and is expanding at speed. Our engineering team does not write code slowly and carefully — we build fast, we ship real things, and we use every tool available to us to compress time. AI is not a shortcut for us. It is our standard workflow.|
|This assignment is not designed to be hard. It is designed to take 3 days for someone who writes code manually, and 3 hours for someone who thinks in systems and uses AI as a force multiplier. If you finished this in 3 hours and everything works, you are the type of engineer we are looking for.|
|**If you spent the 3 hours writing boilerplate by hand, we already know we are not a fit.**|
|We genuinely want you to use Claude, GPT-4, Cursor, Copilot, and any other AI tools at your disposal. Tell us exactly what you used and how. We will not respect you less. We will respect you more.|

|<p>**✅  We Hire**</p><p>**Score: 65+**</p><p>Thinks in systems. AI-native. Delivered under 3 hours. Tests present. Docker works.</p>|<p>**⚠️  Technical Review**</p><p>**Score: 50–64**</p><p>Core working but incomplete. May proceed to technical panel for further evaluation.</p>|<p>**❌  Reject**</p><p>**Score: < 50 or trigger**</p><p>Sequential thinking. Manual code. No tests. Broken Docker. Dishonest about AI.</p>|
| :-: | :-: | :-: |

**Good luck. The clock starts now.**

WTF Gyms Engineering Division  |  India  |  Confidential

|WTF Gyms Engineering  |  Confidential|Page |
| :- | -: |

