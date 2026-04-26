import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User
} from "firebase/auth";
import { auth } from "./firebase"; // Import from our new file

// 
// --- ⬇️ IMPORTANT ⬇️ ---
// 
// You MUST replace this with your Firebase Cloud Function URL.
// Find it in your Firebase console after deploying.
// It will look like: https://<your-region>-<your-project-id>.cloudfunctions.net/api
//
const API_BASE = "https://your-cloud-function-url.cloudfunctions.net/api";

/**
 * The core API request wrapper.
 * Automatically gets the current user's Firebase ID Token
 * and adds it to the Authorization header.
 */
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("No user is logged in.");
  }

  // Get a fresh ID token from Firebase
  const token = await user.getIdToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`, // The token our server middleware expects
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`API Error [${endpoint}]:`, data);
      throw new Error(data.error || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error(`API Request Failed [${endpoint}]:`, error);
    throw error;
  }
}

// ====================
// Auth API
// Uses the Firebase Client SDK directly.
// ====================
export const authAPI = {
  /**
   * Creates a new user in Firebase Auth.
   * Profile creation is handled by the OnboardingScreen
   * (which calls userAPI.updateProfile).
   */
  signup: (email: string, password: string) => {
    return createUserWithEmailAndPassword(auth, email, password);
  },
  
  /**
   * Signs in a user with Firebase Auth.
   */
  signIn: (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
  },

  /**
   * Listens for changes to the user's auth state.
   * Your App.jsx should use this to get the session.
   */
  onAuthChange: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
  },

  /**
   * Signs out the current user.
   */
  signOut: () => {
    return firebaseSignOut(auth);
  },
};

// ====================
// User API
// Calls your Cloud Function (routes.ts)
// ====================
export const userAPI = {
  getProfile: () => apiRequest('/user/profile'),
  updateProfile: (updates: any) =>
    apiRequest('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
};

// ====================
// Appliance API
// ====================
export const applianceAPI = {
  getAll: () => apiRequest('/appliances'),
  create: (appliance: any) =>
    apiRequest('/appliances', {
      method: 'POST',
      body: JSON.stringify(appliance),
    }),
  update: (id: string, updates: any) =>
    apiRequest(`/appliances/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
  delete: (id: string) =>
    apiRequest(`/appliances/${id}`, {
      method: 'DELETE',
    }),
  toggleRelay: (id: string) =>
    apiRequest(`/relay/${id}/toggle`, {
      method: 'POST',
    }),
};

// ====================
// Readings API (Client-facing GET routes)
// ====================
export const readingsAPI = {
  // saveAppliance and saveMainline removed.
  // Those are for your hardware device, not the React client.
  
  getAppliance: (applianceId: string, period: string = 'day') =>
    apiRequest(`/readings/appliance/${applianceId}?period=${period}`),
  getMainline: (period: string = 'day') =>
    apiRequest(`/readings/mainline?period=${period}`),
};

// ====================
// Analytics API
// ====================
export const analyticsAPI = {
  getSummary: () => apiRequest('/analytics/summary'),
};

// ====================
// Alerts API
// ====================
export const alertsAPI = {
  getAll: () => apiRequest('/alerts'),
  markAsRead: (id: string) =>
    apiRequest(`/alerts/${id}/read`, {
      method: 'PUT',
    }),
};

// ====================
// Cutoff Logs API
// ====================
export const cutoffAPI = {
  getLogs: () => apiRequest('/cutoff-logs'),
};

// ====================
// Battery API (Client-facing GET route)
// ====================
export const batteryAPI = {
  // updateStatus removed.
  // That is for your hardware device, not the React client.
  
  getStatus: () => apiRequest('/battery/status'),
};