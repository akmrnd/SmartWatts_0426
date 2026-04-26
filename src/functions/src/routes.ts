import { Application, Router } from "express";
import * as admin from "firebase-admin";
import { userAuthMiddleware, deviceAuthMiddleware, AuthenticatedRequest } from "./auth";
import {
  calculateBill,
  projectMonthlyBill,
  DEFAULT_MERALCO_RATE,
  getMeralcoRate,
} from "./meralco";

export const registerRoutes = (app: Application) => {
  const router = Router();
  const db = admin.firestore();
  // Timestamps
  const serverTimestamp = admin.firestore.FieldValue.serverTimestamp;

  // ====================
  // PUBLIC ROUTES
  // ====================

  // New route to get the Meralco rate, as defined in meralco.ts
  router.get("/meralco-rate", getMeralcoRate);

  // ====================
  // USER-FACING ROUTES (Requires User Auth)
  // ====================

  // All routes below this line will be protected by our userAuthMiddleware
  router.use(userAuthMiddleware);

  // --- /signup route ---
  // REMOVED. This is now handled by your React app's AuthScreen using
  // the client-side Firebase Auth SDK. The profile is created by
  // your OnboardingScreen when it detects a new user.

  // ==================== USER ROUTES ====================

  router.get("/user/profile", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;

    const profileRef = db.doc(`users/${uid}`);
    const doc = await profileRef.get();

    if (!doc.exists) {
      // This is the signal for your client to show the OnboardingScreen
      return res.status(404).json({ error: "Profile not found." });
    }

    return res.json({ profile: doc.data() });
  });

  router.put("/user/profile", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    const updates = req.body;
    const profileRef = db.doc(`users/${uid}`);

    // set(..., { merge: true }) is an "upsert" or "update"
    await profileRef.set(updates, { merge: true });

    const updatedProfile = (await profileRef.get()).data();
    return res.json({ profile: updatedProfile });
  });

  // ==================== APPLIANCE ROUTES ====================

  router.get("/appliances", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;

    // Replaces kv.getByPrefix(`appliance:${user.id}:`)
    const appliancesRef = db.collection(`users/${uid}/appliances`);
    const snapshot = await appliancesRef.get();

    const appliances: any[] = [];
    snapshot.forEach((doc) => appliances.push(doc.data()));

    return res.json({ appliances });
  });

  router.post("/appliances", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    const { name, type, threshold, auto_cutoff, pin } = req.body;
    
    // Firestore can generate an ID for you
    const newApplianceRef = db.collection(`users/${uid}/appliances`).doc();
    const id = newApplianceRef.id;

    const appliance = {
      id, // Store the doc ID in the document itself
      user_id: uid,
      name,
      type,
      threshold: threshold || 1000,
      auto_cutoff: auto_cutoff || false,
      relay_status: "on",
      pin: pin || 0,
      createdAt: serverTimestamp(), // Use server timestamp
    };

    await newApplianceRef.set(appliance);
    return res.status(201).json({ appliance });
  });

  router.put("/appliances/:id", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    const id = req.params.id;
    const updates = req.body;
    
    const applianceRef = db.doc(`users/${uid}/appliances/${id}`);
    const doc = await applianceRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Appliance not found" });
    }

    await applianceRef.update({
      ...updates,
      updatedAt: serverTimestamp(), // Track updates
    });
    
    const updatedAppliance = (await applianceRef.get()).data();
    return res.json({ appliance: updatedAppliance });
  });

  router.delete("/appliances/:id", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    const id = req.params.id;
    
    await db.doc(`users/${uid}/appliances/${id}`).delete();
    
    return res.json({ success: true });
  });

  // ==================== RELAY CONTROL ====================

  router.post("/relay/:applianceId/toggle", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    const applianceId = req.params.applianceId;
    
    const applianceRef = db.doc(`users/${uid}/appliances/${applianceId}`);
    const doc = await applianceRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Appliance not found" });
    }

    const appliance = doc.data(); // <-- FIX: Removed the '!'
    if (!appliance) {
        // This should not happen if doc.exists, but it's a good safety check
        return res.status(500).json({ error: "Failed to read appliance data." });
    }
    
    const newStatus = appliance.relay_status === "on" ? "off" : "on";

    // Update appliance
    await applianceRef.update({ relay_status: newStatus });

    // Log the control action
    // Replaces kv.set(`control_log:${user.id}:${logId}`)
    const logRef = db.collection(`users/${uid}/control_logs`).doc();
    await logRef.set({
      id: logRef.id,
      appliance_id: applianceId,
      action: newStatus,
      timestamp: serverTimestamp(),
      source: "user",
    });

    return res.json({ relay_status: newStatus, appliance: { ...appliance, relay_status: newStatus } });
  });

  // ==================== READINGS (USER GET) ====================

  router.get("/readings/appliance/:applianceId", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    const applianceId = req.params.applianceId;
    // FIX: Explicitly cast query parameter to string for type safety
    const period = (req.query.period as string) || "day";

    // SYNTAX FIX: This line was incomplete in your file
    const readingsRef = db.collection(
      `users/${uid}/appliances/${applianceId}/readings`
    );

    // Create timestamp for filtering
    const now = new Date();
    let hoursToSubtract = 24; // default 'day'
    if (period === "week") hoursToSubtract = 168;
    if (period === "month") hoursToSubtract = 720;
    
    const startDate = new Date(now.getTime() - hoursToSubtract * 60 * 60 * 1000);

    // This is much more efficient than fetching all and filtering in code
    const snapshot = await readingsRef
      .where("timestamp", ">=", startDate)
      .orderBy("timestamp", "desc")
      .get();
    
    const readings: any[] = [];
    snapshot.forEach(doc => readings.push(doc.data()));
    
    return res.json({ readings });
  });

  router.get("/readings/mainline", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    // FIX: Explicitly cast query parameter to string for type safety
    const period = (req.query.period as string) || "day";

    const readingsRef = db.collection(`users/${uid}/mainline_readings`);
    const now = new Date();
    let hoursToSubtract = 24;
    if (period === "week") hoursToSubtract = 168;
    if (period === "month") hoursToSubtract = 720;
    
    const startDate = new Date(now.getTime() - hoursToSubtract * 60 * 60 * 1000);

    const snapshot = await readingsRef
      .where("timestamp", ">=", startDate)
      .orderBy("timestamp", "desc")
      .get();
      
    const readings: any[] = [];
    snapshot.forEach(doc => readings.push(doc.data()));
    
    return res.json({ readings });
  });
  
  // ==================== ANALYTICS ROUTES ====================

  router.get("/analytics/summary", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    
    const profileDoc = await db.doc(`users/${uid}`).get();
    // No '!' needed, the || provides a safe fallback
    const profile = profileDoc.data() || { kwh_rate: DEFAULT_MERALCO_RATE.total };

    // Get mainline readings for today
    const readingsRef = db.collection(`users/${uid}/mainline_readings`);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today

    const snapshot = await readingsRef.where("timestamp", ">=", today).get();
    
    const todayReadings: any[] = [];
    snapshot.forEach(doc => todayReadings.push(doc.data()));

    // Calculate totals (same logic as before)
    const totalEnergy = todayReadings.reduce((sum: number, r: any) => sum + (r.energy || 0), 0);
    const avgPower = todayReadings.length > 0 
      ? todayReadings.reduce((sum: number, r: any) => sum + (r.power || 0), 0) / todayReadings.length 
      : 0;

    const todayCost = calculateBill(totalEnergy, profile.kwh_rate);
    const projectedMonthly = projectMonthlyBill(totalEnergy, profile.kwh_rate);

    return res.json({
      today: {
        energy_kwh: totalEnergy,
        cost: todayCost,
        avg_power: avgPower,
      },
      projected_monthly: projectedMonthly,
      budget: profile.budget || 3000,
      budget_percentage: ((projectedMonthly / (profile.budget || 3000)) * 100).toFixed(1),
    });
  });

  // ==================== ALERTS ROUTES ====================

  router.get("/alerts", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    const snapshot = await db
      .collection(`users/${uid}/alerts`)
      .orderBy("timestamp", "desc")
      .get();

    // FIX: Process the snapshot to create the 'alerts' array
    const alerts: any[] = [];
    snapshot.forEach((doc) => alerts.push(doc.data()));

    return res.json({ alerts });
  });

  router.put("/alerts/:id/read", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    const id = req.params.id;
    
    const alertRef = db.doc(`users/${uid}/alerts/${id}`);
    await alertRef.update({ read: true });
    
    const alert = (await alertRef.get()).data();
    return res.json({ alert });
  });

  // ==================== CUTOFF LOGS ====================

  router.get("/cutoff-logs", async (req, res) => {
    // FIX: Use 'as unknown as' for type assertion
    const uid = (req as unknown as AuthenticatedRequest).user.uid;
    const snapshot = await db
      .collection(`users/${uid}/cutoff_logs`)
      .orderBy("timestamp", "desc")
      .get();

    // FIX: Process the snapshot to create the 'logs' array
    const logs: any[] = [];
    snapshot.forEach((doc) => logs.push(doc.data()));

    return res.json({ logs });
  });

  // ====================
  // HARDWARE-FACING ROUTES (Requires Device API Key)
  // ====================

  // All routes below this line will be protected by our deviceAuthMiddleware
  router.use(deviceAuthMiddleware);

  router.post("/readings/appliance", async (req, res) => {
    const { appliance_id, voltage, current, power, energy, user_id } = req.body;
    
    if (!user_id || !appliance_id) {
      return res.status(400).json({ error: "user_id and appliance_id are required." });
    }

    const readingRef = db.collection(`users/${user_id}/appliances/${appliance_id}/readings`).doc();
    const reading = {
      id: readingRef.id,
      appliance_id,
      user_id,
      voltage,
      current,
      power,
      energy,
      timestamp: new Date(), // Use device time or serverTimestamp()
    };
    
    await readingRef.set(reading);

    // Check threshold logic
    const applianceRef = db.doc(`users/${user_id}/appliances/${appliance_id}`);
    const doc = await applianceRef.get();
    
    if (doc.exists) {
      const appliance = doc.data(); // <-- FIX: Removed the '!'
      
      // Safety check
      if (!appliance) {
        return res.status(500).json({ error: "Failed to read appliance data." });
      }

      if (appliance.auto_cutoff && power > appliance.threshold) {
        
        // Turn off relay
        await applianceRef.update({ relay_status: "off" });
        
        const now = serverTimestamp();
        // const readableTime = new Date(); // <-- FIX: Removed unused variable

        // Create cutoff log
        const cutoffRef = db.collection(`users/${user_id}/cutoff_logs`).doc();
        await cutoffRef.set({
          id: cutoffRef.id,
          appliance_id,
          appliance_name: appliance.name,
          timestamp: now,
          reason: `Power threshold exceeded: ${power}W > ${appliance.threshold}W`,
          power_reading: power,
        });

        // Create alert
        const alertRef = db.collection(`users/${user_id}/alerts`).doc();
        await alertRef.set({
          id: alertRef.id,
          user_id,
          type: "threshold_exceeded",
          message: `${appliance.name} was automatically turned off. Power exceeded threshold (${power}W > ${appliance.threshold}W)`,
          timestamp: now,
          read: false,
        });
      }
    }
    
    return res.status(201).json({ reading });
  });

  router.post("/readings/mainline", async (req, res) => {
    const { user_id, voltage, current, power, energy } = req.body;
    
    if (!user_id) {
      return res.status(400).json({ error: "user_id is required." });
    }

    const readingRef = db.collection(`users/${user_id}/mainline_readings`).doc();
    const reading = {
      id: readingRef.id,
      user_id,
      voltage,
      current,
      power,
      energy,
      timestamp: new Date(),
    };
    
    await readingRef.set(reading);
    return res.status(201).json({ reading });
  });
  
  router.post("/battery/status", async (req, res) => {
    const { level, user_id } = req.body; // Assuming device knows its user_id
    
    const status = {
      level,
      timestamp: serverTimestamp(),
    };
    
    // This seems like global status, not per-user
    await db.doc(`config/battery_status`).set(status);

    // Create alert if battery is low (and user_id was provided)
    if (level < 20 && user_id) {
      const alertRef = db.collection(`users/${user_id}/alerts`).doc();
      await alertRef.set({
        id: alertRef.id,
        user_id,
        type: "low_battery",
        message: `Low battery warning: ${level}% remaining`,
        timestamp: serverTimestamp(),
        read: false,
      });
    }
    
    return res.json({ status });
  });

  router.get("/battery/status", async (req, res) => {
    // This was a public route, but makes sense to be a device route
    const doc = await db.doc(`config/battery_status`).get();
    if (!doc.exists) {
        return res.json({ status: { level: 100, timestamp: new Date() } });
    }
    // No '!' needed, doc.data() is safe here
    return res.json({ status: doc.data() });
  });


  // Register the router with the main Express app
  app.use("/", router);
};