require("dotenv").config();
const express = require("express");
const schedule = require("node-schedule");
const admin = require("firebase-admin");
const fetch = (...args) => import("node-fetch").then(({ default: f }) => f(...args));

const {
  JSON_SERVER_URL,
  PORT = 4000,
  SERVICE_ACCOUNT_PATH,
  POLL_INTERVAL_MS = 1000,
} = process.env;

if (!JSON_SERVER_URL) throw new Error("Missing JSON_SERVER_URL in .env");
if (!SERVICE_ACCOUNT_PATH) throw new Error("Missing SERVICE_ACCOUNT_PATH in .env");

admin.initializeApp({
  credential: admin.credential.cert(require(SERVICE_ACCOUNT_PATH)),
});

const app = express();
app.use(express.json());

const jobs = new Map();

function jobKey(todo) {
  return `${todo.id}:${todo.remindAt}`;
}

async function getJSON(path) {
  const res = await fetch(`${JSON_SERVER_URL}${path}`);
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json();
}

async function patchJSON(path, body) {
  const res = await fetch(`${JSON_SERVER_URL}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PATCH ${path} failed: ${res.status}`);
  return res.json();
}

async function deleteJSON(path) {
  const res = await fetch(`${JSON_SERVER_URL}${path}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`DELETE ${path} failed: ${res.status}`);
}

async function sendPushToAllDevices({ title, body, data }) {
  const devices = await getJSON(`/devices`);
  const tokens = devices.map((d) => d.token).filter(Boolean);

  console.log("📡 sendPushToAllDevices: found tokens =", tokens.length);

  if (!tokens.length) {
    console.log("⚠️ No tokens to send to.");
    return { ok: true, sent: 0, removed: 0 };
  }

  const payloadData = {
    title: String(title || ""),
    body: String(body || ""),
    ...(data
      ? Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)]))
      : {}),
  };

  const message = {
    tokens,
    data: payloadData,
    android: {
      priority: "high",
    },
  };

  console.log("📨 FCM message payload:", payloadData);

  const resp = await admin.messaging().sendEachForMulticast(message);
  console.log("✅ FCM response:", resp.successCount, "success,", resp.failureCount, "failed");

  const invalidIndexes = [];
  resp.responses.forEach((r, idx) => {
    if (!r.success) {
      const code = r.error?.code || "";
      if (
        code.includes("registration-token-not-registered") ||
        code.includes("invalid-registration-token")
      ) {
        invalidIndexes.push(idx);
      }
    }
  });

  let removed = 0;
  for (const idx of invalidIndexes) {
    const token = tokens[idx];
    const device = devices.find((d) => d.token === token);
    if (device?.id) {
      await deleteJSON(`/devices/${device.id}`);
      removed++;
    }
  }

  return {
    ok: true,
    sent: resp.successCount,
    failed: resp.failureCount,
    removed,
  };
}

function scheduleTodo(todo) {
  if (!todo.remindAt) return;
  if (todo.notifiedAt) return;
  if (todo.completed) return;

  const when = new Date(todo.remindAt);
  if (Number.isNaN(when.getTime())) return;
  if (when.getTime() <= Date.now()) return;

  const key = jobKey(todo);
  if (jobs.has(key)) return;

  console.log("🕒 Scheduling todo", todo.id, "at", when.toISOString());

  const job = schedule.scheduleJob(when, async () => {
    try {
      console.log("⏰ Triggering todo", todo.id, "now");
      const result = await sendPushToAllDevices({
        title: `⏰ ${todo.title}`,
        body: todo.note || "Todo reminder",
        data: { todoId: String(todo.id), remindAt: String(todo.remindAt) },
      });

      if (result.sent > 0) {
        await patchJSON(`/todos/${todo.id}`, {
          notifiedAt: new Date().toISOString(),
        });
      } else {
        console.log("⚠️ No successful sends, not marking notifiedAt");
      }
    } catch (e) {
      console.error("Notification send failed:", e);
    } finally {
      jobs.delete(key);
    }
  });

  jobs.set(key, job);
}

function clearAllJobs() {
  for (const [k, j] of jobs.entries()) {
    try { j.cancel(); } catch {}
    jobs.delete(k);
  }
}

async function syncSchedules() {
  const todos = await getJSON(`/todos`);

  const validKeys = new Set(
    todos
      .filter((t) => t.remindAt && !t.notifiedAt && !t.completed)
      .map(jobKey)
  );

  for (const [k, j] of jobs.entries()) {
    if (!validKeys.has(k)) {
      try { j.cancel(); } catch {}
      jobs.delete(k);
    }
  }

  todos
    .filter((t) => t.remindAt && !t.notifiedAt && !t.completed)
    .forEach(scheduleTodo);
}

app.get("/", (req, res) => res.json({ ok: true, service: "push-scheduler" }));

app.post("/test-send", async (req, res) => {
  try {
    const { title = "Test", body = "Hello", data = {} } = req.body || {};
    const result = await sendPushToAllDevices({ title, body, data });
    res.json(result);
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) });
  }
});

app.listen(PORT, async () => {
  console.log(`push-scheduler running on http://localhost:${PORT}`);
  console.log("json-server:", JSON_SERVER_URL);

  clearAllJobs();
  await syncSchedules();

  setInterval(async () => {
    try {
      await syncSchedules();
    } catch (e) {
      console.error("syncSchedules error:", e);
    }
  }, Number(POLL_INTERVAL_MS));
});
