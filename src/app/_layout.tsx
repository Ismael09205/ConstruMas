import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { createAppServices } from '@/composition/create-app-services';
import { SessionProvider, useSession } from '@/features/auth/presentation/session-provider';
import { SignInCelebration } from '@/features/auth/presentation/sign-in-celebration';
import { AppServicesProvider } from '@/shared/presentation/app-services';
import { colors, fonts } from '@/shared/presentation/theme';

SplashScreen.preventAutoHideAsync();

const services = createAppServices();

const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.white, card: colors.white, primary: colors.dark, text: colors.dark, border: colors.dark },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
  });

  return (
    <AppServicesProvider services={services}>
      <SessionProvider>
        <ThemeProvider value={navigationTheme}>
          <StatusBar style="dark" />
          {fontsLoaded || fontError ? <RootNavigator /> : null}
        </ThemeProvider>
      </SessionProvider>
    </AppServicesProvider>
  );
}

function RootNavigator() {
  const session = useSession();
  const isSignedIn = session.status === 'signed_in';
  const isVendor = isSignedIn && session.profile.role === 'vendor';

  useEffect(() => {
    if (session.status !== 'loading') SplashScreen.hide();
  }, [session.status]);

  if (session.status === 'loading') return null;

  return (
    <View style={styles.root}>
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.white },
          headerTintColor: colors.dark,
          headerTitleStyle: { fontFamily: fonts.medium, fontSize: 18, color: colors.dark },
          contentStyle: { backgroundColor: colors.white },
        }}>
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="sign-in" options={{ headerShown: false }} />
          <Stack.Screen name="sign-up" options={{ title: 'Crear cuenta' }} />
        </Stack.Protected>
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="listing/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="chat/[id]" options={{ title: 'Chat' }} />
          <Stack.Protected guard={isVendor}>
            <Stack.Screen name="listing/new" options={{ title: 'Nueva publicación' }} />
            <Stack.Screen name="listing/edit/[id]" options={{ title: 'Editar publicación' }} />
          </Stack.Protected>
        </Stack.Protected>
      </Stack>
      <SignInCelebration />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
});
