// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA7otdwWeygTVmjnIb-KEFaE0KoQ3eQB34",
  authDomain: "myfirstfirebase-e729e.firebaseapp.com",
  projectId: "myfirstfirebase-e729e",
  storageBucket: "myfirstfirebase-e729e.firebasestorage.app",
  messagingSenderId: "970141575239",
  appId: "1:970141575239:web:fbef3c38c1e1815fea6962",
  measurementId: "G-MFSJ8Y0KNY",
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// GANTI BAGIAN INI:
const db = initializeFirestore(app, {
  localCache: persistentLocalCache(),
});

export { auth, db };

