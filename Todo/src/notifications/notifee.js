import notifee, { AndroidImportance } from "@notifee/react-native";

export async function ensureChannel() {
  await notifee.createChannel({
    id: "reminders",
    name: "Todo Reminders",
    importance: AndroidImportance.HIGH,
  });
}

export async function requestNotifPermission() {
  await notifee.requestPermission();
}

export async function showNotification({ title, body, data }) {
  await ensureChannel();
  await notifee.displayNotification({
    title,
    body,
    data: data || {},
    android: {
      channelId: "reminders",
      pressAction: { id: "default" },
      smallIcon: "ic_launcher",
    },
  });
}
