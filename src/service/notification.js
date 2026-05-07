import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Konfigurasi cara notifikasi muncul saat aplikasi terbuka
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token;

  // 1. Cek apakah ini perangkat fisik (Notifikasi tidak jalan di Emulator/Simulator)
  if (Device.isDevice) {
    // 2. Minta izin (Permission) ke user
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      alert("Gagal mendapatkan izin notifikasi!");
      return;
    }

    // 3. Ambil Token dari Expo
    try {
      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId) {
        throw new Error("Project ID tidak ditemukan di app.json");
      }

      token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
      console.log("Push Token Berhasil Didapat:", token);
    } catch (e) {
      console.error("Gagal ambil token:", e);
    }
  } else {
    alert("Harus pakai HP asli untuk fitur Push Notification");
  }

  // 4. Pengaturan khusus untuk Android
  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  return token;
}
