/**
 * Fetch exchange rates from a free API and save to public/exchange-rates.json
 * Run: node scripts/fetch-exchange-rates.js
 * Called automatically before `next build` via `prebuild` script.
 * 
 * API: https://api.exchangerate-api.com/v4/latest/USD (free, no key required)
 * Alternative: https://open.er-api.com/v6/latest/USD
 */

const fs = require("fs");
const path = require("path");

const API_URL = "https://api.exchangerate-api.com/v4/latest/USD";
const OUTPUT_PATH = path.join(__dirname, "..", "public", "exchange-rates.json");

async function fetchRates() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(API_URL, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const result = {
      base: data.base,
      date: data.date,
      fetchedAt: new Date().toISOString(),
      rates: {
        USD: 1,
        EUR: data.rates.EUR ?? 0.92,
        GBP: data.rates.GBP ?? 0.79,
        JPY: data.rates.JPY ?? 149.5,
        CNY: data.rates.CNY ?? 7.24,
        AUD: data.rates.AUD ?? 1.53,
        CAD: data.rates.CAD ?? 1.36,
        CHF: data.rates.CHF ?? 0.88,
        INR: data.rates.INR ?? 83.1,
        MXN: data.rates.MXN ?? 17.15,
      },
    };

    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2));
    console.log(`[fetch-exchange-rates] Saved ${Object.keys(result.rates).length} rates to public/exchange-rates.json`);
    console.log(`[fetch-exchange-rates] Base: ${result.base}, Date: ${result.date}`);
  } catch (err) {
    console.warn(`[fetch-exchange-rates] Failed to fetch (${err.message}). Using fallback rates.`);
    
    const fallback = {
      base: "USD",
      date: new Date().toISOString().split("T")[0],
      fetchedAt: new Date().toISOString(),
      rates: { USD:1, EUR:0.92, GBP:0.79, JPY:149.5, CNY:7.24, AUD:1.53, CAD:1.36, CHF:0.88, INR:83.1, MXN:17.15 },
      fallback: true,
    };
    
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(fallback, null, 2));
  }
}

fetchRates();
