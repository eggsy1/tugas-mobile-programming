import { auth, db } from "@/src/config/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { subscribeToCollection } from "@/src/service/database";
import * as Notifications from "expo-notifications";

const SESSION_KEY = "auth.session.email";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function HomeScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;

    const setupNotifications = async (username: string) => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === "granted") {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "SOLIDARITY FOREVER! ✊",
            body: `Selamat datang di Portal, Rekan ${username}!`,
          },
          trigger: null,
        });
      }
    };

    const fetchData = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          router.replace("/auth/login");
          return;
        }

        const docRef = doc(db, "user", user.uid);
        const docSnap = await getDoc(docRef);

        if (isMounted && docSnap.exists()) {
          const data = docSnap.data();
          setUserData(data);
          setupNotifications(data.username || "Informatika");
        }
      } catch (error) {
        console.error("Gagal ambil data profil:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    const unsubscribe = subscribeToCollection("events", (data: any) => {
      if (isMounted) setItems(data);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
      await auth.signOut();
      router.replace("/auth/login");
    } catch (error) {
      Alert.alert("Error", "Gagal Logout");
    }
  };

  // Filter untuk memastikan hanya 6 acara yang terhitung (Upcoming, Progress, Done)
  const activeEventsCount = items.filter((item) =>
    ["upcoming", "progress", "done"].includes(item.status?.toLowerCase()),
  ).length;

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff0000" />
        <ThemedText style={styles.loadingText}>SYNCING SYSTEM...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView style={styles.header}>
          <ThemedView style={styles.avatarContainer}>
            <ThemedView style={styles.avatarPlaceholder}>
              <ThemedText style={styles.avatarText}>
                {userData?.username?.charAt(0).toUpperCase() || "U"}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.onlineBadge} />
          </ThemedView>

          <ThemedView style={styles.headerTextContent}>
            <ThemedText type="title" style={styles.title}>
              {userData?.username || "Informatics Student"}
            </ThemedText>
            <ThemedView style={styles.statusRow}>
              <ThemedText style={styles.subtitle}>{userData?.email}</ThemedText>
              <ThemedView style={styles.roleBadge}>
                <ThemedText style={styles.roleBadgeText}>
                  {userData?.role || "Member"}
                </ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.content}>
          <ThemedView style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>
              Dashboard Overview
            </ThemedText>
            <ThemedText style={styles.solidarityForever}>
              "Solidarity Forever"
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.weatherCard}>
            <View style={styles.weatherTextSide}>
              <ThemedText style={styles.cityName}>BANDUNG</ThemedText>
              <View style={styles.tempWrapper}>
                <ThemedText style={styles.tempText}>30</ThemedText>
                <ThemedText style={styles.degreeSymbol}>°C</ThemedText>
              </View>
              <ThemedText style={styles.weatherDesc}>BROKEN CLOUDS</ThemedText>
            </View>
            <View style={styles.weatherIconSide}>
              <ThemedText style={{ fontSize: 44 }}>☁️</ThemedText>
            </View>
          </ThemedView>

          <Pressable
            onPress={() => router.push("/jadwal")}
            style={({ pressed }) => [
              styles.card,
              { marginTop: 10 },
              pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
            ]}
          >
            <ThemedView style={styles.cardRow}>
              <ThemedView style={{ backgroundColor: "transparent" }}>
                <ThemedText style={styles.cardValue}>
                  📅 Jadwal Acara
                </ThemedText>
                <ThemedText style={styles.cardLabel}>
                  Klik untuk detail acara
                </ThemedText>
              </ThemedView>
              <ThemedView style={styles.badgeActive}>
                <ThemedText style={styles.badgeText}>
                  {activeEventsCount} Acara
                </ThemedText>
              </ThemedView>
            </ThemedView>
          </Pressable>

          <ThemedView style={[styles.card, { marginTop: 16 }]}>
            <ThemedView style={styles.statsRow}>
              <ThemedView style={styles.statBox}>
                <ThemedText style={styles.statNumber}>Active</ThemedText>
                <ThemedText style={styles.statLabel}>Status</ThemedText>
              </ThemedView>
              <ThemedView style={styles.statDivider} />
              <ThemedView style={styles.statBox}>
                <ThemedText style={styles.statNumber}>
                  {userData?.uid?.substring(0, 5).toUpperCase() || "ID"}
                </ThemedText>
                <ThemedText style={styles.statLabel}>Node ID</ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>

          <Pressable
            onPress={async () => {
              await Notifications.scheduleNotificationAsync({
                content: {
                  title: "HIMATIF NOTIFICATION 📡",
                  body: "Sistem koordinasi berhasil diuji coba!",
                },
                trigger: null,
              });
            }}
            style={({ pressed }) => [
              styles.testNotifBtn,
              pressed && { opacity: 0.7 },
            ]}
          >
            <ThemedText style={styles.testNotifText}>
              CEK SINYAL NOTIFIKASI
            </ThemedText>
          </Pressable>

          <ThemedView style={styles.placeholderCard}>
            <Image
              source={require("../../assets/images/logo-himatif.png")}
              style={styles.logoWatermark}
              resizeMode="contain"
            />
            <ThemedText style={styles.placeholderText}>
              Portal ini digunakan untuk koordinasi internal Informatika STMIK
              "AMIKBANDUNG".
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.logoutButtonPressed,
          ]}
        >
          <ThemedText style={styles.logoutText}>KELUAR SESI PORTAL</ThemedText>
        </Pressable>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000000" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000000",
  },
  loadingText: { marginTop: 12, color: "#ff0000", fontWeight: "700" },
  scrollContent: { padding: 24, paddingTop: 70, paddingBottom: 60 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 40,
    backgroundColor: "transparent",
    gap: 18,
  },
  avatarContainer: { position: "relative", backgroundColor: "transparent" },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "#ff0000",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  avatarText: { fontSize: 32, color: "#fff", fontWeight: "bold" },
  onlineBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#22c55e",
    borderWidth: 3,
    borderColor: "#000000",
  },
  headerTextContent: { backgroundColor: "transparent", flex: 1 },
  title: { fontSize: 24, fontWeight: "900", color: "#ffffff" },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  subtitle: { fontSize: 12, color: "#a1a1aa" },
  roleBadge: {
    backgroundColor: "#ff0000",
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  roleBadgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  content: { backgroundColor: "transparent", marginBottom: 40 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: 1.5,
  },
  solidarityForever: { fontSize: 10, color: "#ff0000", fontWeight: "bold" },
  weatherCard: {
    backgroundColor: "#09090b",
    borderRadius: 24,
    padding: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1f1f22",
    marginBottom: 16,
  },
  weatherTextSide: { backgroundColor: "transparent" },
  cityName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#71717a",
    letterSpacing: 2,
  },
  tempWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginVertical: 2,
  },
  tempText: {
    fontSize: 60,
    fontWeight: "900",
    color: "#ffffff",
    lineHeight: 65,
  },
  degreeSymbol: {
    fontSize: 22,
    fontWeight: "700",
    color: "#ff0000",
    marginTop: 6,
  },
  weatherDesc: { fontSize: 11, fontWeight: "800", color: "#ff0000" },
  weatherIconSide: {
    backgroundColor: "rgba(255,255,255,0.03)",
    padding: 12,
    borderRadius: 50,
  },
  card: {
    backgroundColor: "#09090b",
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#27272a",
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardLabel: { color: "#71717a", fontSize: 11, marginTop: 4 },
  cardValue: { color: "#ffffff", fontWeight: "700", fontSize: 16 },
  badgeActive: {
    backgroundColor: "rgba(255, 0, 0, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#ff0000",
  },
  badgeText: { color: "#ff0000", fontSize: 10, fontWeight: "800" },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  statDivider: { width: 1, height: 30, backgroundColor: "#27272a" },
  statBox: { alignItems: "center" },
  statNumber: { color: "#ffffff", fontSize: 18, fontWeight: "800" },
  statLabel: { color: "#71717a", fontSize: 11, marginTop: 2 },
  testNotifBtn: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#27272a",
    alignItems: "center",
  },
  testNotifText: { color: "#71717a", fontSize: 10, fontWeight: "bold" },
  placeholderCard: {
    marginTop: 24,
    padding: 30,
    borderRadius: 16,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#27272a",
    alignItems: "center",
  },
  logoWatermark: { width: 60, height: 60, opacity: 0.2, marginBottom: 15 },
  placeholderText: {
    color: "#71717a",
    textAlign: "center",
    fontSize: 13,
    lineHeight: 20,
  },
  logoutButton: {
    backgroundColor: "#ff0000",
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  logoutButtonPressed: {
    backgroundColor: "#cc0000",
    transform: [{ scale: 0.98 }],
  },
  logoutText: {
    color: "white",
    fontWeight: "900",
    fontSize: 14,
    letterSpacing: 2,
  },
});
