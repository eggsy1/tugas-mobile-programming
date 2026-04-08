import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { logout } from "@/src/service/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

export default function WelcomeScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      Alert.alert("Sesi Bersih", "Storage telah dikosongkan.");
    } catch (error: any) {
      await AsyncStorage.removeItem("auth.session.email");
      Alert.alert("Info", "Sesi berhasil dibersihkan secara paksa.");
    }
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff0000" />
        <ThemedText style={styles.loadingText}>
          INITIALIZING SYSTEM...
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Dekorasi Visual Merah HIMATIF */}
      <View style={styles.topCircle} />

      <ThemedView style={styles.headerSection}>
        <Image
          source={require("../assets/images/logo-himatif.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <ThemedText style={styles.solidarityForever}>
          "SOLIDARITY FOREVER"
        </ThemedText>
        <ThemedText type="title" style={styles.title}>
          Portal HIMATIF
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Informatics Student Association of STMIK "AMIKBANDUNG"
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.buttonGroup}>
        {/* Navigasi ke Login */}
        <Pressable
          style={({ pressed }) => [
            styles.buttonPrimary,
            {
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          onPress={() => router.push("/auth/login")}
        >
          <ThemedText type="defaultSemiBold" style={styles.textWhite}>
            LOGIN PORTAL
          </ThemedText>
        </Pressable>

        {/* Navigasi ke Register */}
        <Pressable
          style={({ pressed }) => [
            styles.buttonSecondary,
            {
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
          onPress={() => router.push("/auth/register")}
        >
          <ThemedText type="defaultSemiBold" style={styles.textRed}>
            DAFTAR ANGGOTA BARU
          </ThemedText>
        </Pressable>
      </ThemedView>

      {/* Tool Reset Sesi */}
      <Pressable
        style={({ pressed }) => [
          styles.buttonLogout,
          { opacity: pressed ? 0.7 : 1 },
        ]}
        onPress={handleLogout}
      >
        <ThemedText style={styles.logoutText}>RESET SYSTEM SESSION</ThemedText>
      </Pressable>

      <ThemedText style={styles.versionText}>
        v1.0.0 - Informatics Engineering
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 30,
    backgroundColor: "#000000",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000000",
  },
  loadingText: {
    marginTop: 15,
    color: "#ff0000",
    fontWeight: "800",
    letterSpacing: 2,
    fontSize: 12,
  },
  topCircle: {
    position: "absolute",
    top: -100,
    right: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#ff0000",
    opacity: 0.1,
  },
  headerSection: {
    alignItems: "center",
    marginBottom: 60,
    backgroundColor: "transparent",
  },
  logo: {
    width: 160,
    height: 160,
    marginBottom: 20,
  },
  solidarityForever: {
    fontSize: 12,
    color: "#ff0000",
    fontWeight: "900",
    letterSpacing: 3,
    marginBottom: 10,
  },
  title: {
    textAlign: "center",
    fontSize: 34,
    fontWeight: "900",
    color: "#ffffff",
    marginBottom: 8,
  },
  subtitle: {
    textAlign: "center",
    color: "#a1a1aa",
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  buttonGroup: {
    gap: 16,
    backgroundColor: "transparent",
  },
  buttonPrimary: {
    backgroundColor: "#ff0000",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    elevation: 8,
  },
  buttonSecondary: {
    borderWidth: 2,
    borderColor: "#ff0000",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  textWhite: {
    color: "#ffffff",
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  textRed: {
    color: "#ff0000",
    fontWeight: "800",
    letterSpacing: 1,
  },
  buttonLogout: {
    marginTop: 50,
    padding: 10,
    alignItems: "center",
  },
  logoutText: {
    color: "#71717a",
    fontSize: 11,
    fontWeight: "700",
    textDecorationLine: "underline",
    letterSpacing: 1,
  },
  versionText: {
    position: "absolute",
    bottom: 30,
    alignSelf: "center",
    color: "#3f3f46",
    fontSize: 10,
    fontWeight: "700",
  },
});
