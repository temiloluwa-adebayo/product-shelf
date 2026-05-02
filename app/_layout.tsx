// app/_layout.tsx
// App entry point. Every provider is composed here.
// The notification handler is imported from useNotifications — it registers
// at module evaluation time (outside any component) as required.

import { useEffect, useState, useCallback } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
} from '@expo-google-fonts/outfit';
import * as SplashScreen from 'expo-splash-screen';
import { View, StyleSheet } from 'react-native';
import { ProductProvider } from '../src/context/ProductContext';
import { setupNotifications, useNotificationListener } from '../src/hooks/useNotifications';
import { Colors } from '../src/constants/colors';

// Prevent the splash screen from auto-hiding before assets are ready.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [notificationsReady, setNotificationsReady] = useState(false);

  const [fontsLoaded, fontError] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
  });

  useEffect(() => {
    // setupNotifications handles channel creation + permission request.
    // We mark ready either on success or failure — the app works without notifications.
    setupNotifications().finally(() => setNotificationsReady(true));
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if ((fontsLoaded || fontError) && notificationsReady) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, notificationsReady]);

  // Register the response listener at the root — lives for the entire app session
  useNotificationListener();

  // Do not render children until fonts are ready (prevents FOUT)
  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <ProductProvider>
        <View style={styles.root} onLayout={onLayoutRootView}>
          <StatusBar style="light" backgroundColor={Colors.bgBase} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.bgBase },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen
              name="add-product"
              options={{
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
          </Stack>
        </View>
      </ProductProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
});
