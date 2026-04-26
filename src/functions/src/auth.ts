import * as admin from "firebase-admin";
import { Request, Response, NextFunction } from "express";

// Define a secret key for your IoT devices.
// IMPORTANT: Set this in your production environment!
// You can set this by running:
// firebase functions:config:set device.apikey="YOUR_SUPER_SECRET_KEY"
const DEVICE_API_KEY = process.env.DEVICE_API_KEY || "your-local-dev-secret-key";

/**
 * Extends the Express Request type to include our user object
 */
export interface AuthenticatedRequest extends Request {
  user: admin.auth.DecodedIdToken;
}

/**
 * Middleware to verify a Firebase Auth ID Token (from your React app)
 */
export const userAuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send({ error: "Unauthorized: No token provided." });
  }

  const idToken = authHeader.split("Bearer ")[1];

  try {
    // Verify the token
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    
    // Add the decoded token to the request object
    (req as AuthenticatedRequest).user = decodedToken;
    
    // Proceed to the next middleware or route handler
    next();
    return; // <-- FIX: Explicitly return after calling next()
  } catch (error) {
    console.error("Error while verifying Firebase ID token:", error);
    return res.status(403).send({ error: "Unauthorized: Invalid token." });
  }
};

/**
 * Middleware to verify a secret API key (from your hardware/IoT devices)
 */
export const deviceAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.headers["x-api-key"];

  if (!apiKey || apiKey !== DEVICE_API_KEY) {
    return res.status(401).send({ error: "Unauthorized: Invalid API Key." });
  }

  // API Key is valid, proceed
  next();
  return; // <-- FIX: Explicitly return after calling next()
};