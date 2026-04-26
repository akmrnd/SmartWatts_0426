import { Request, Response } from "express";
import * as admin from "firebase-admin";
import axios from "axios";
import * as cheerio from "cheerio";

// --- From your original meralco.tsx ---

export interface MeralcoRate {
  generation: number;
  transmission: number;
  distribution: number;
  subsidies: number;
  taxes: number;
  total: number;
}

// Default Meralco rates in PHP per kWh (Metro Manila average)
export const DEFAULT_MERALCO_RATE: MeralcoRate = {
  generation: 4.5, // Generation charge
  transmission: 1.2, // Transmission charge
  distribution: 2.8, // Distribution charge
  subsidies: 0.3, // Subsidies and other charges
  taxes: 0.2, // Taxes and system loss
  total: 9.0, // Total average rate
};

export function calculateBill(
  energyKWh: number,
  ratePerKWh: number = DEFAULT_MERALCO_RATE.total
): number {
  return energyKWh * ratePerKWh;
}

/**
 * Projects the monthly bill based on a daily average.
 * Uses the actual number of days in the current month for better accuracy.
 */
export function projectMonthlyBill(
  dailyAverageKwh: number,
  ratePerKWh: number = DEFAULT_MERALCO_RATE.total
): number {
  const now = new Date();
  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  ).getDate();
  const projectedKwh = dailyAverageKwh * daysInMonth;
  return calculateBill(projectedKwh, ratePerKWh);
}

export function getMeralcoRateBreakdown(): MeralcoRate {
  return { ...DEFAULT_MERALCO_RATE };
}

export function formatCurrency(amount: number): string {
  return `₱${amount.toFixed(2)}`;
}

// --- Meralco Rate Scraping (from previous suggestion) ---

async function scrapeRate() {
  try {
    const { data } = await axios.get(
      "https://company.meralco.com.ph/news-and-advisories"
    );
    const $ = cheerio.load(data);
    // 
    const latestTitle = $("h3.latest-news-title").first().text();
    const match = latestTitle.match(/P(\d+\.\d+)/); // Find a price like P13.47
    if (match && match[1]) {
      return parseFloat(match[1]);
    }
    return null;
  } catch (error) {
    console.error("Error scraping Meralco site:", error);
    return null;
  }
}

/**
 * API route handler to get the Meralco rate, with 1-hour caching
 * This is the function called by your `routes.ts` file.
 */
export const getMeralcoRate = async (req: Request, res: Response) => {
  const db = admin.firestore();
  const cacheRef = db.doc("config/meralco");

  try {
    const cache = await cacheRef.get();
    if (cache.exists) {
      const data = cache.data()!;
      const lastFetched = data.lastFetched.toDate();
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

      if (lastFetched > oneHourAgo) {
        return res.status(200).json({ rate: data.rate, source: "cache" });
      }
    }

    // If cache is old or missing, scrape for a new rate
    const rate = await scrapeRate();
    // Use the newly scraped rate, or fall back to your detailed default
    const newRate = rate || DEFAULT_MERALCO_RATE.total;

    await cacheRef.set({
      rate: newRate,
      lastFetched: new Date(),
    });
    return res.status(200).json({ rate: newRate, source: "live" });
  } catch (error) {
    console.error(error);
    // Fallback to default if scraping fails
    return res
      .status(500)
      .json({
        error: "Could not fetch Meralco rate.",
        rate: DEFAULT_MERALCO_RATE.total,
        source: "default",
      });
  }
};