/**
 * Sensors controller
 * Validates incoming requests and sends responses
 */

import type { Request, Response } from "express"
import { asyncHandler } from "../../common/middleware/errorHandler.js"
import { ApiError, ResponseHandler } from "../../types/api.types.js"
import { ApiCode } from "eppley-shared/api";
import { supabase } from "../../config/environment.js";
import { prepareSensorData, processImageData, verifySensorInput } from "./sensors.service.js";

/**
 * Process sensor A data (on-device processing)
 * 
 * @param req - Express request with court occupancy counts and error margins
 * @param res - Express response for sending back results
 */
export const postBadmintonCourts = asyncHandler(async (req: Request, res: Response) => {
  console.log("received POST to api/sensors/badminton");

  // Determine which schema to use based on sensor mode
  const parsed = verifySensorInput(req.body);

  if (parsed.type === "error") {
    throw new ApiError(ApiCode.INVALID_INPUT, "Invalid sensor format");
  }

  // Prepare data for Supabase storage
  const processed = processImageData(parsed);
  const sensorData = prepareSensorData(processed);

  // Send to Supabase (implementation pending database schema)
  await sendToSupabase(sensorData);

  ResponseHandler.success(res, {});
});

/**
 * Send sensor data to Supabase for persistent storage
 * 
 * @param sensorData - Prepared sensor data structure
 */
async function sendToSupabase(sensorData: any): Promise<void> {
  // TODO: Implement actual Supabase insert once database schema is designed
  
  // Example implementation (to be replaced with actual DB operations):
  /*
  const { error } = await supabase
    .from("sensor_readings")
    .insert({
      courts: sensorData.courts,
      benched: sensorData.benched || null,
      metadata: sensorData.metadata,
      timestamp: new Date().toISOString()
    });

  if (error) {
    console.error("[Sensor Controller] Supabase insert failed:", error);
  }
  */
}