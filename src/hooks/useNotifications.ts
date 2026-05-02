// src/hooks/useNotifications.ts

import { useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

// CRITICAL: The notification handler MUST be set at module level (outside any component).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowAlert: true, // correct field name for this expo-notifications version
  }),
});

export async function setupNotifications(): Promise<void> {
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("productshelf", {
        name: "ProductShelf Alerts",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#7C3AED",
        sound: "default",
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") {
        console.warn("ProductShelf: notification permissions not granted");
      }
    }
  } catch (error) {
    console.error("ProductShelf: notification setup failed:", error);
  }
}

export async function scheduleProductLimitNotification(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Product Limit Reached",
        body: "You've added all 5 products. Remove a product to add a new one.",
        sound: "default",
        data: { type: "limit_reached" },
        ...(Platform.OS === "android" && {
          channelId: "productshelf",
          priority: Notifications.AndroidNotificationPriority.HIGH,
          color: "#7C3AED",
        }),
      },
      trigger: null,
    });
  } catch (error) {
    console.warn("ProductShelf: could not schedule notification:", error);
  }
}

export function useNotificationListener(
  onNotificationReceived?: (notification: Notifications.Notification) => void,
): void {
  const notificationListener = useRef<Notifications.EventSubscription | null>(
    null,
  );
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        onNotificationReceived?.(notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data;
        console.warn("ProductShelf: notification tapped with data:", data);
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [onNotificationReceived]);
}
