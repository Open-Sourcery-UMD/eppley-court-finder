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
import { ApiErrorCode } from "eppley-shared/api";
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
  throw new ApiError(ApiErrorCode.INVALID_INPUT, "Invalid sensor format");
}

/**
 * Process SensorImageData into SensorData
 */
export function processImageData(sensorData: SensorResult): SensorData {
  if (sensorData.type === "image") {
    // call the YOLO model and process the image
    throw new Error("todo");
  } else {
    return sensorData.data;
  }
}

/**
 * Prepare sensor data for database storage
 * 
 * @param sensorData - Parsed sensor data from validation
 * @returns Structured data ready for Supabase insert
 */
export function prepareSensorData(sensorData: SensorData): { courts: Record<number, any>, metadata: any } {
    throw new Error("todo");
  // return { courts, benched, metadata };
}
