import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import express from "express"; // <-- FIX: Changed from import * as ...
import cors from "cors"; // <-- FIX: Changed from import * as ...
import { registerRoutes } from "./routes";

// Initialize the Firebase Admin SDK
admin.initializeApp();

// Create the main Express app
const app = express();

// Enable CORS for all incoming requests
app.use(cors({ origin: true }));

// Use JSON parser for all routes
app.use(express.json());

// Register all your API routes from routes.ts
registerRoutes(app);

// Expose the Express app as a single Cloud Function
// Your API will be available at:
// https://<your-region>-<your-project-id>.cloudfunctions.net/api
export const api = functions.https.onRequest(app);