import axios from "axios";
import { JSON_SERVER_URL } from "./endpoints";

export const api = axios.create({
  baseURL: JSON_SERVER_URL,
  timeout: 15000,
});

export async function listTodos() {
  const r = await api.get("/todos?_sort=remindAt&_order=asc");
  return r.data;
}

export async function createTodo(todo) {
  const r = await api.post("/todos", todo);
  return r.data;
}

export async function updateTodo(id, patch) {
  const r = await api.patch(`/todos/${id}`, patch);
  return r.data;
}

export async function deleteTodo(id) {
  await api.delete(`/todos/${id}`);
}

export async function upsertDeviceToken(device) {
  const existing = await api.get(`/devices?deviceId=${encodeURIComponent(device.deviceId)}`);
  if (existing.data?.length) {
    const id = existing.data[0].id;
    const r = await api.patch(`/devices/${id}`, device);
    return r.data;
  }
  const r = await api.post(`/devices`, device);
  return r.data;
}
