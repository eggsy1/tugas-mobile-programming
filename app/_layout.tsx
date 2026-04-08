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

      // Cek apakah user sedang berada di halaman index utama (Welcome Screen)
      // segments[0] akan bernilai undefined atau kosong jika di root index
      // Tambahkan (segments as string[]) agar TypeScript tidak bingung
      const isAtWelcomeScreen =
        (segments as string[]).length === 0 || segments[0] === "";

      if (!session) {
        // Jika tidak ada sesi, user HANYA boleh di Welcome Screen atau folder Auth
        if (!inAuthGroup && !isAtWelcomeScreen) {
          router.replace("/auth/login");
        }
      } else if (session && inAuthGroup) {
        // Jika sudah login tapi coba akses login/register, lempar ke dashboard
        router.replace("/(tabs)");
      }
    };

    checkAuth();
  }, [segments]);

  return <Slot />;
}
