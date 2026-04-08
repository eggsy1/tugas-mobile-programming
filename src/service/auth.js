import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "../config/firebase";

const SESSION_KEY = "auth.session.email";

// 1. REGISTER
export const register = async (email, password) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    return userCredential;
  } catch (error) {
    console.error("Auth Register Error:", error.message);
    throw error;
  }
};

// 2. LOGIN
export const login = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    return userCredential;
  } catch (error) {
    console.error("Auth Login Error:", error.message);
    throw error;
  }
};

// 3. LOGOUT
export const logout = async () => {
  try {
    await signOut(auth);

    await AsyncStorage.removeItem(SESSION_KEY);

    console.log("Logout sukses & Storage dibersihkan");
  } catch (error) {
    console.error("Logout gagal:", error.message);
    throw error;
  }
};

onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("Firebase Auth State: Logged in as", user.email);
  } else {
    console.log("Firebase Auth State: Logged out");
  }
});
