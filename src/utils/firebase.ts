import { initializeApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

// Tell TypeScript that this global var is injected by the environment
declare const __firebase_config: string;

// These variables are magically provided in the environment.
const firebaseConfigStr = typeof __firebase_config !== 'undefined' 
  ? __firebase_config 
  : '{}';
const firebaseConfig = JSON.parse(firebaseConfigStr);

// Initialize Firebase
const app: FirebaseApp = initializeApp(firebaseConfig);

// Export the services for other files to use
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export default app;