import messaging from "@react-native-firebase/messaging";
import { requestNotifPermission, showNotification } from "./notifee";

export async function initFCM({ onOpenTodo }) {
  await requestNotifPermission();
  await messaging().requestPermission().catch(() => {});

  const unsubOnMessage = messaging().onMessage(async (remoteMessage) => {
    const data = remoteMessage?.data || {};
    const title = data.title || "Reminder";
    const body = data.body || "";
    await showNotification({ title, body, data });
  });

  const unsubOpen = messaging().onNotificationOpenedApp((remoteMessage) => {
    const todoId = remoteMessage?.data?.todoId;
    if (todoId && onOpenTodo) onOpenTodo(String(todoId));
  });

  const initial = await messaging().getInitialNotification();
  const todoId = initial?.data?.todoId;
  if (todoId && onOpenTodo) onOpenTodo(String(todoId));

  return () => {
    unsubOnMessage && unsubOnMessage();
    unsubOpen && unsubOpen();
  };
}

export async function getFCMToken() {
  return messaging().getToken();
}

export function onTokenRefresh(cb) {
  return messaging().onTokenRefresh(cb);
}
