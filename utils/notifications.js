// utils/notifications.js
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Configure foreground behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Ask for notification permissions
export async function requestNotificationPermission() {
  if (Platform.OS !== "web") {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      alert("Failed to get push token for notifications!");
      return false;
    }
    return true;
  }
  return false;
}

// ✅ Schedule a notification at a specific time
export async function scheduleNotification({ title, body, date }) {
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { date }, // must be an object, not a raw Date
  });
}

// ✅ Example: schedule after some seconds
export async function scheduleNotificationInSeconds({ title, body, seconds }) {
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { seconds, repeats: false },
  });
}

// ✅ Example: repeating daily notification at a fixed hour/minute
export async function scheduleDailyNotification({ title, body, hour, minute }) {
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { hour, minute, repeats: true },
  });
}
