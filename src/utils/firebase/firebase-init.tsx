import { initializeApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

// --- FIREBASE CONFIG ---

const firebaseConfig = {
  apiKey: "AIzaSyAr7UkOrJdql-UkVfCyilPFDe_PW3k8X6o",
  authDomain: "smartwatts-50214.firebaseapp.com",
  databaseURL: "https://smartwatts-50214-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smartwatts-50214",
  storageBucket: "smartwatts-50214.firebasestorage.app",
  messagingSenderId: "324676557730",
  appId: "1:324676557730:web:bba39bf8aca6e2a21df0fb"
};
//
// --- END OF CONFIG ---


// Initialize Firebase
const app: FirebaseApp = initializeApp(firebaseConfig);

// Export the services for other files (App.tsx, DashboardScreen.tsx) to use
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export default app;