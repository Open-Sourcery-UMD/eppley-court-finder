/**
 * Handles all environment variables and hardcoded values
 * Do not access process.env values from anywhere else,
 * you must import them from here (for safety reasons)!
 */

import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv"

dotenv.config();

// Environment variables

if (!process.env.PORT) console.warn("[environment.ts] process.env.PORT undefined, fallback used");
export const PORT = Number(process.env.PORT ?? 4000);

if (!process.env.NODE_ENV) console.warn("[environment.ts] process.env.NODE_ENV undefined, fallback used");
export const NODE_ENV = process.env.NODE_ENV ?? "production";

// Constants

export const host = "0.0.0.0";

export const microcontroller_ips: { [id: number]: string } = {
  // Add ips of microcontroller
  // 01: "1.2.3.4"
};

// Supabase

if (!process.env.SUPABASE_URL) throw new Error("[environment.ts] process.env.SUPABASE_URL undefined");
const SUPABASE_URL = process.env.SUPABASE_URL;
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("[environment.ts] process.env.SUPABASE_SERVICE_ROLE_KEY undefined");
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabase = null;//createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
