import { AppRegistry } from "react-native";
import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance } from "@notifee/react-native";
import App from "./App";
import { name as appName } from "./app.json";

async function ensureBgChannel() {
  await notifee.createChannel({
    id: "reminders",
    name: "Todo Reminders",
    importance: AndroidImportance.HIGH,
  });
}

messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  try {
    await ensureBgChannel();
    const data = remoteMessage?.data || {};
    const title = data.title || "Reminder";
    const body = data.body || "";
    await notifee.displayNotification({
      title,
      body,
      data,
      android: { channelId: "reminders", pressAction: { id: "default" } },
    });
  } catch (e) {
    // ignore
  }
});

AppRegistry.registerComponent(appName, () => App);
