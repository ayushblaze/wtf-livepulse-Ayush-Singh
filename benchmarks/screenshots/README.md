# Benchmark Screenshot Checklist

This folder stores EXPLAIN ANALYZE screenshots for the six required queries.

Expected files:
- q1-live-occupancy.png
- q2-today-revenue.png
- q3-churn-risk.png
- q4-heatmap-view.png
- q5-cross-gym-revenue.png
- q6-active-anomalies.png

Suggested process:
1. Start the stack with `docker compose up --build`.
2. Open `psql` inside the Postgres container.
3. Run `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)` for each required query.
4. Capture a screenshot that clearly shows the full query plan, scan type, and execution time.
5. Save screenshots in this directory with the filenames above.
