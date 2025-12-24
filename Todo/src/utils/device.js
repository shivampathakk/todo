import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "deviceId";

function makeId() {
  return "xxxxxxxxyxxxxxyxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function getOrCreateDeviceId() {
  let id = await AsyncStorage.getItem(KEY);
  if (!id) {
    id = makeId();
    await AsyncStorage.setItem(KEY, id);
  }
  return id;
}
