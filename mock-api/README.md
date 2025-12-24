# mock-api (json-server)

Start:
```bash
npm install
npm run start
```

Endpoints:
- `GET/POST /todos`
- `GET/POST /devices`

Data model:
- todo: { id, title, note, remindAt(ISO), completed, createdAt, notifiedAt }
- device: { id, deviceId, token, platform, updatedAt }
