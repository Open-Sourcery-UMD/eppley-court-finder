/**
 * Sensors service
 * Processes sensor data into a usable state
 */

import type { Request, Response } from "express"
import {
  SensorDataSchema,
  SensorImageDataSchema,
  type SensorData,
  type SensorImageData
} from "eppley-shared/schemas/sensors"
import { ApiCode } from "eppley-shared/api";
import { supabase } from "../../config/environment.js";
import { ApiError } from "../../types/api.types.js";

export type VerificaionResult = {
  type: "error"
} | SensorResult

export type SensorResult = {
  type: "data",
  data: SensorData
} | {
  type: "image",
  data: SensorImageData
}

/**
 * Input validation and labelling
 */
export function verifySensorInput(body: Request["body"]): VerificaionResult {
  if (body?.metadata?.sensorMode === "data") {
    // On-device processing mode
    const result = SensorDataSchema.safeParse(body);
    if (result.success) {
      return {
        type: "data",
        data: result.data satisfies SensorData,
      };
    }
  } else {
    // Image transmission mode
    const result = SensorImageDataSchema.safeParse(body);
    if (result.success) {
      return {
        type: "image",
        data: result.data satisfies SensorImageData,
      };
    }
  }
  throw new ApiError(ApiCode.INVALID_INPUT, "Invalid sensor format");
}

/**
 * Process SensorImageData into SensorData
 */
export function processImageData(sensorData: SensorResult): SensorData {
  if (sensorData.type === "image") {
    // TODO: Implement YOLO model processing here
    // For now, return a placeholder structure - in production this would call the ML model
    throw new Error("YOLO image processing not implemented yet");
  } else {
    return sensorData.data;
  }
}

/**
 * Process SensorData into database schema
 */
export function prepareSensorData(sensorData: SensorData) {
  const benched = sensorData.benched || null;
  
  // Prepare court data structure
  const courts: Record<number, any> = {};
  for (const [courtId, occupancy] of Object.entries(sensorData.courts)) {
    courts[parseInt(courtId)] = {
      occupancy: occupancy.count,
      errorMargin: occupancy.errorMargin
    };
  }
  
  return {
    courts,
    benched,
    metadata: sensorData.metadata
  };
}
