import { auth, db } from "@/src/config/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

const { width } = Dimensions.get("window");
const SESSION_KEY = "auth.session.email";

export default function HomeScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const docRef = doc(db, "user", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserData(docSnap.data());
          }
        }
      } catch (error) {
        console.error("Gagal ambil data profil:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();
      await auth.signOut();
      router.replace("/auth/login");
      console.log("Sesi dibersihkan total");
    } catch (error) {
      Alert.alert("Error", "Gagal Logout");
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff0000" />
        <ThemedText
          style={{ marginTop: 12, color: "#ff0000", fontWeight: "700" }}
        >
          SYNCING SYSTEM...
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section ala HIMATIF */}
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

        {/* Dashboard Overview */}
        <ThemedView style={styles.content}>
          <ThemedView style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>
              Dashboard Overview
            </ThemedText>
            <ThemedText style={styles.solidarityForever}>
              "Solidarity Forever"
            </ThemedText>
          </ThemedView>

          {/* Main Card - Desain Lebih Tegas */}
          <ThemedView style={styles.card}>
            <ThemedView style={styles.cardRow}>
              <ThemedView style={{ backgroundColor: "transparent" }}>
                <ThemedText style={styles.cardLabel}>System Access</ThemedText>
                <ThemedView style={styles.badgeActive}>
                  <ThemedText style={styles.badgeText}>
                    Verified Member
                  </ThemedText>
                </ThemedView>
              </ThemedView>
              <ThemedView style={styles.cardInfoRight}>
                <ThemedText style={styles.cardLabel}>HIMATIF ID</ThemedText>
                <ThemedText style={styles.cardValue}>
                  {userData?.uid?.substring(0, 8).toUpperCase() || "STMIK-BDG"}
                </ThemedText>
              </ThemedView>
            </ThemedView>

            <ThemedView style={styles.divider} />

            <ThemedView style={styles.statsRow}>
              <ThemedView style={styles.statBox}>
                <ThemedText style={styles.statNumber}>12</ThemedText>
                <ThemedText style={styles.statLabel}>Repositories</ThemedText>
              </ThemedView>
              <ThemedView style={styles.statDivider} />
              <ThemedView style={styles.statBox}>
                <ThemedText style={styles.statNumber}>Online</ThemedText>
                <ThemedText style={styles.statLabel}>Status</ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>

          {/* Placeholder Module Card */}
          <ThemedView style={styles.placeholderCard}>
            <Image
              source={require("../../assets/images/logo-himatif.png")}
              style={styles.logoWatermark}
              resizeMode="contain"
            />
            <ThemedText style={styles.placeholderText}>
              Modul Informatika sedang dikembangkan. Pantau instruksi
              selanjutnya dari pengurus HIMATIF.
            </ThemedText>
          </ThemedView>
        </ThemedView>

        {/* Logout Button - Menyesuaikan Warna Merah HIMATIF */}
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
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000000",
  },
  scrollContent: {
    padding: 24,
    paddingTop: 70,
    paddingBottom: 60,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 40,
    backgroundColor: "transparent",
    gap: 18,
  },
  avatarContainer: {
    position: "relative",
    backgroundColor: "transparent",
  },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: "#ff0000",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  avatarText: {
    fontSize: 32,
    color: "#fff",
    fontWeight: "bold",
  },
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
  headerTextContent: {
    backgroundColor: "transparent",
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: 0.5,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "transparent",
    marginTop: 4,
  },
  subtitle: {
    fontSize: 12,
    color: "#a1a1aa",
  },
  roleBadge: {
    backgroundColor: "#ff0000",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roleBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  content: {
    backgroundColor: "transparent",
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "transparent",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#ffffff",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  solidarityForever: {
    fontSize: 10,
    color: "#ff0000",
    fontWeight: "bold",
    fontStyle: "italic",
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
    backgroundColor: "transparent",
  },
  cardInfoRight: {
    backgroundColor: "transparent",
    alignItems: "flex-end",
  },
  divider: {
    height: 1,
    backgroundColor: "#27272a",
    marginVertical: 20,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#27272a",
  },
  statBox: {
    alignItems: "center",
    backgroundColor: "transparent",
  },
  statNumber: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "800",
  },
  statLabel: {
    color: "#71717a",
    fontSize: 11,
    marginTop: 2,
    textTransform: "uppercase",
  },
  cardLabel: {
    color: "#71717a",
    fontSize: 11,
    marginBottom: 6,
    textTransform: "uppercase",
  },
  cardValue: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  badgeActive: {
    backgroundColor: "rgba(255, 0, 0, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#ff0000",
  },
  badgeText: {
    color: "#ff0000",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  placeholderCard: {
    marginTop: 24,
    padding: 30,
    borderRadius: 16,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#27272a",
    backgroundColor: "transparent",
    alignItems: "center",
    overflow: "hidden",
  },
  logoWatermark: {
    width: 60,
    height: 60,
    opacity: 0.2,
    marginBottom: 15,
  },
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
    elevation: 4,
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
