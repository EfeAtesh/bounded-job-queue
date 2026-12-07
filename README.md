# Backpressure for a Full Job Queue

The server holds at most two jobs, including the job currently in progress. When the queue is full, it returns 503 with a `Retry-After` header. This example demonstrates a service-wide capacity limit. A per-user quota, which would use 429, is a separate contract. In-memory jobs are lost when the process exits.

## Run

Node.js 24 or later is sufficient. No external packages are required.

```bash
npm test
npm start             # Send the requests below from a separate terminal
curl -i -X POST http://localhost:3000/jobs &
curl -i -X POST http://localhost:3000/jobs &
curl -i -X POST http://localhost:3000/jobs &
wait
```

Run `npm test` for automated verification.
