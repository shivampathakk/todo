# push-scheduler (Node.js)

This service polls json-server for todos and schedules FCM data-only pushes at `todo.remindAt`.

## Setup

1. Put Firebase service account JSON at:
   - `keys/service-account.json` (replace placeholder)

2. Create `.env`:
```bash
cp .env.example .env
```

3. Edit `.env` if needed.

## Run

```bash
npm install
npm run start
```

## Manual push test

```bash
curl -X POST http://localhost:4000/test-send \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","body":"It works!"}'
```
