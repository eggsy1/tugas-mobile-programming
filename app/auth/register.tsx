import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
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
  View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

import { register } from "../../src/service/auth";
import { saveUserToFirestore } from "../../src/service/database";

const SESSION_KEY = "auth.session.email";

export default function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // State untuk Show/Hide

  const normalizedEmail = useMemo(() => email.trim().toLowerCase(), [email]);

  const handleRegisterAction = async () => {
    if (!normalizedEmail || !password) {
      Alert.alert("Validasi", "Email dan password wajib diisi.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Validasi", "Password minimal 6 karakter.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await register(normalizedEmail, password);
      const user = userCredential.user;

      if (!user) throw new Error("Gagal mendapatkan data user.");

      const dataKeFirestore = {
        uid: user.uid,
        email: normalizedEmail,
        username: normalizedEmail.split("@")[0],
        role: "user",
        createdAt: new Date().toISOString(),
      };

      await saveUserToFirestore(user.uid, dataKeFirestore);

      await AsyncStorage.setItem(SESSION_KEY, normalizedEmail);

      setTimeout(() => {
        setLoading(false);
        Alert.alert("Berhasil", "Akun & Profil berhasil dibuat!", [
          { text: "Mulai Sekarang", onPress: () => router.replace("/(tabs)") },
        ]);
      }, 800);
    } catch (error: any) {
      setLoading(false);
      let errorMsg = error.message;
      if (error.code === "auth/email-already-in-use") {
        errorMsg = "Email ini sudah terdaftar. Gunakan email lain.";
      }
      Alert.alert("Gagal", errorMsg);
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
          {/* Header Section HIMATIF */}
          <ThemedView style={styles.header}>
            <Image
              source={require("../../assets/images/logo-himatif.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <ThemedText style={styles.solidarityForever}>
              "SOLIDARITY FOREVER"
            </ThemedText>
            <ThemedText type="title" style={styles.title}>
              DAFTAR AKUN
            </ThemedText>
            <ThemedText style={styles.subtitle}>
              Mulai perjalananmu dengan membuat profil baru.
            </ThemedText>
          </ThemedView>

          {/* Form Section */}
          <ThemedView style={styles.form}>
            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Email Address</ThemedText>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="rekan@student.stmik.ac.id"
                placeholderTextColor="#71717a"
                style={styles.input}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </ThemedView>

            <ThemedView style={styles.inputGroup}>
              <ThemedText style={styles.label}>Password</ThemedText>
              <View style={styles.passwordContainer}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimal 6 karakter"
                  placeholderTextColor="#71717a"
                  secureTextEntry={!showPassword} // Toggle filter bintang
                  style={styles.passwordInput}
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  <ThemedText style={styles.eyeText}>
                    {showPassword ? "HIDE" : "SHOW"}
                  </ThemedText>
                </Pressable>
              </View>
            </ThemedView>

            {/* Tombol Daftar Merah */}
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                (pressed || loading) && styles.buttonPressed,
              ]}
              onPress={handleRegisterAction}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.buttonText}>
                  DAFTAR SEKARANG
                </ThemedText>
              )}
            </Pressable>

            <ThemedView style={styles.footer}>
              <ThemedText style={styles.footerText}>
                Sudah punya akun?{" "}
              </ThemedText>
              <Pressable onPress={() => router.push("/auth/login")}>
                <ThemedText style={styles.linkTextBold}>Login</ThemedText>
              </Pressable>
            </ThemedView>
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000000" },
  scrollContent: { flexGrow: 1, justifyContent: "center", padding: 30 },
  header: {
    alignItems: "center",
    marginBottom: 40,
    backgroundColor: "transparent",
  },
  logo: { width: 120, height: 120, marginBottom: 10 },
  solidarityForever: {
    fontSize: 11,
    color: "#ff0000",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: { fontSize: 30, fontWeight: "800", color: "#f8fafc", marginBottom: 8 },
  subtitle: {
    color: "#a1a1aa",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  form: { backgroundColor: "transparent", gap: 20 },
  inputGroup: { backgroundColor: "transparent", gap: 8 },
  label: { fontSize: 14, fontWeight: "600", color: "#e2e8f0", marginLeft: 4 },
  input: {
    height: 56,
    backgroundColor: "#09090b",
    color: "#fff",
    paddingHorizontal: 16,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#27272a",
  },
  // Style Baru untuk Password Wrapper
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#09090b",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#27272a",
    paddingRight: 16,
  },
  passwordInput: {
    flex: 1,
    height: 56,
    color: "#fff",
    paddingHorizontal: 16,
    fontSize: 16,
  },
  eyeButton: {
    padding: 4,
  },
  eyeText: {
    color: "#ff0000",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  primaryButton: {
    backgroundColor: "#ff0000",
    height: 56,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#ff0000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  buttonPressed: { backgroundColor: "#cc0000", transform: [{ scale: 0.98 }] },
  buttonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 1.5,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    backgroundColor: "transparent",
  },
  footerText: { color: "#a1a1aa", fontSize: 14 },
  linkTextBold: {
    color: "#ff0000",
    fontWeight: "700",
    fontSize: 14,
    marginLeft: 4,
  },
});
