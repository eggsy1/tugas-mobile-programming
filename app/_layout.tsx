import AsyncStorage from "@react-native-async-storage/async-storage";
import { Slot, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";

export default function RootLayout() {
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const session = await AsyncStorage.getItem("auth.session.email");
      const inAuthGroup = segments[0] === "auth";

      const isAtWelcomeScreen =
        (segments as string[]).length === 0 || segments[0] === "";

      if (!session) {
        if (!inAuthGroup && !isAtWelcomeScreen) {
          router.replace("/auth/login");
        }
      } else if (session && inAuthGroup) {
        router.replace("/(tabs)");
      }
    };

    checkAuth();
  }, [segments]);

  return <Slot />;
}
