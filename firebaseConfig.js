// firebase/firebaseConfig.js
import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";  // 🔑 Firestore import
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

// ✅ Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCtAQG9C_zt_7uuiLVZNwf6XvTZAVE4lUk",
  authDomain: "myreminderapp-76aa2.firebaseapp.com",
  projectId: "myreminderapp-76aa2",
  storageBucket: "myreminderapp-76aa2.appspot.com",
  messagingSenderId: "131441615877",
  appId: "1:131441615877:web:ef21a4c5e164f0a203a86c",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ Persistent Auth (fixes warning)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

// ✅ Firestore instance (missing pehle)
export const db = getFirestore(app);

export default app;
