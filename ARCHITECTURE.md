# CloudWise architecture

```mermaid
flowchart TD
  U[Student / Startup user] --> V[Vercel - Next.js frontend]
  V --> API[Next.js Route Handlers]
  API --> REC[Recommendation engine]
  API --> COST[ABES rate-card cost calculator]
  API --> SCALE[24-hour elasticity simulator]
  API --> DB[(Neon PostgreSQL)]
  API --> H[GET /health]
```

The frontend and API are deployed together on Vercel. Neon stores saved scenario records. The cost and recommendation engines are deterministic application code; no real cloud resources are provisioned and no real charges are incurred.
