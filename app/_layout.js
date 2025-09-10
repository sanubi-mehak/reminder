import React, { useEffect } from "react";
import { Stack } from "expo-router";
import * as Notifications from "expo-notifications";
import * as Linking from "expo-linking";

// Notification handler (alert + sound)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function Layout() {
  useEffect(() => {
    // Request notification permission
    (async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") {
        alert("Enable notifications from settings!");
      }
    })();

    // 🔔 Listener: jab user notification par tap kare
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;

      if (data?.phone && data?.message) {
        // WhatsApp link
        const url = `whatsapp://send?phone=${data.phone}&text=${encodeURIComponent(data.message)}`;

        Linking.openURL(url).catch(() => {
          alert("WhatsApp not installed on your device!");
        });
      }
    });

    return () => subscription.remove();
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}
