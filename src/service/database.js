import { doc, setDoc } from "firebase/firestore";
import { db } from "../config/firebase";

export const saveUserToFirestore = async (uid, data) => {
  try {
    const userRef = doc(db, "user", uid);

    await setDoc(userRef, {
      ...data,
      updatedAt: new Date().toISOString(),
    });

    console.log("Data berhasil masuk!");
  } catch (error) {
    console.error("Gagal:", error);
    throw error;
  }
};
