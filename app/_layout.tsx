import { Redirect, Stack, useSegments } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuthStore } from '../src/store/useAuthStore';
import { globalStyles } from '../src/styles/global';

export default function RootLayout() {
  const { token, hasHydrated } = useAuthStore();
  const segments = useSegments();
  const firstSegment = segments[0];
  const isAuthRoute = firstSegment === 'login' || firstSegment === 'signup';

  if (!hasHydrated) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={globalStyles.primaryColor} size="large" />
      </View>
    );
  }

  if (!token && !isAuthRoute) {
    return <Redirect href="/login" />;
  }

  if (token && isAuthRoute) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Stack>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="signup" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="habit/[id]" options={{ title: 'Detalhes do Hábito' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: globalStyles.backgroundColor,
  },
});
