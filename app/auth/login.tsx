import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { auth } from "../../src/config/firebase";
import { login } from "../../src/service/auth";
import { updateDataById } from "../../src/service/database";
import { registerForPushNotificationsAsync } from "../../src/service/notification";

const SESSION_KEY = "auth.session.email";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const normalizedEmail = useMemo(() => email.trim().toLowerCase(), [email]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const sessionEmail = await AsyncStorage.getItem(SESSION_KEY);
      if (!isMounted) return;
      if (sessionEmail) {
        router.replace("/(tabs)");
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [router]);

  const onLogin = async () => {
    if (!normalizedEmail || !password) {
      Alert.alert("Validasi", "Email dan password wajib diisi, Rekan.");
      return;
    }
    setLoading(true);
    try {
      await login(normalizedEmail, password);
      await AsyncStorage.setItem(SESSION_KEY, normalizedEmail);

      try {
        const token = await registerForPushNotificationsAsync();
        if (token && auth.currentUser) {
          await updateDataById("user", auth.currentUser.uid, {
            pushToken: token,
            lastLogin: new Date().toISOString(),
          });
        }
      } catch (notifError) {
        console.log(notifError);
      }

      router.replace("/(tabs)");
    } catch (error: any) {
      Alert.alert(
        "Login Gagal",
        "Akses ditolak. Cek kembali kredensial, Rekan.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <ThemedView style={styles.header}>
            <Image
              source={require("../../assets/images/logo-himatif.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <ThemedText style={styles.solidarityForever}>
              "SOLIDARITY FOREVER"
            </ThemedText>
            <ThemedText style={styles.title}>LOGIN</ThemedText>
            <ThemedText style={styles.subtitle}>
              Selamat datang di gerbang kolaborasi, Teman.
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.form}>
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Email Mahasiswa</ThemedText>
              <TextInput
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="rekan@gmail.com"
                style={styles.input}
                placeholderTextColor="#71717a"
              />
            </ThemedView>

            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Password Sistem</ThemedText>
              <TextInput
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                secureTextEntry
                placeholder="••••••••"
                style={styles.input}
                placeholderTextColor="#71717a"
              />
            </ThemedView>

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.primaryButtonPressed,
                loading && { opacity: 0.7 },
              ]}
              onPress={onLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <ThemedText style={styles.primaryButtonText}>
                  MASUK SISTEM
                </ThemedText>
              )}
            </Pressable>

            <ThemedView style={styles.footer}>
              <ThemedText style={styles.footerText}>
                Belum terdaftar?{" "}
              </ThemedText>
              <Pressable onPress={() => router.push("/auth/register")}>
                <ThemedText style={styles.linkTextBold}>
                  Buat Akun Baru
                </ThemedText>
              </Pressable>
            </ThemedView>
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 30,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
    backgroundColor: "transparent",
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 15,
  },
  solidarityForever: {
    fontSize: 12,
    color: "#ff0000",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 2.5,
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#ffffff",
    marginBottom: 4,
  },
  subtitle: {
    color: "#a1a1aa",
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 10,
  },
  form: {
    backgroundColor: "transparent",
    gap: 20,
  },
  inputGroup: {
    backgroundColor: "transparent",
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#e2e8f0",
    marginLeft: 4,
  },
  input: {
    height: 56,
    borderWidth: 1,
    borderColor: "#27272a",
    borderRadius: 8,
    paddingHorizontal: 16,
    color: "#ffffff",
    backgroundColor: "#09090b",
    fontSize: 16,
  },
  primaryButton: {
    marginTop: 15,
    backgroundColor: "#ff0000",
    borderRadius: 8,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#ff0000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  primaryButtonPressed: {
    backgroundColor: "#cc0000",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
    backgroundColor: "transparent",
  },
  footerText: {
    color: "#a1a1aa",
    fontSize: 13,
  },
  linkTextBold: {
    fontSize: 13,
    fontWeight: "700",
    color: "#ff0000",
  },
});
