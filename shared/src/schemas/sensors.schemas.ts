/**
 * Sensor domain schemas
 * Covers: ESP32 camera sensor data, occupancy counts with uncertainty
 */

import { z } from "zod";

const OccupancyDataSchema = z.object({
  count: z.int().min(0),
  errorMargin: z.number().nonnegative()
});

/**
  Data mode: Image processed on-chip, only results sent to backend
  - Court-level occupancy counts (not per-person)
  - Uncertainty margin stored at court level
  - Metadata for processing diagnostics
*/
export const SensorDataSchema = z.object({
  /** Per-court occupancy data */
  courts: z.record(z.number(), OccupancyDataSchema),
  
  /** Waiting area/benched count */
  benched: OccupancyDataSchema,

  /** Timestamp of the reading */
  lastUpdated: z.iso.datetime(),

  /** Metadata for processing diagnostics and future extensibility */
  metadata: z.object({
    sensorMode: z.literal("data"),
    processingStatus: z.enum(["success", "failure"]),
    batteryLevel: z.number().min(0).max(100).optional(),
    wifiSignalStrength: z.number().optional(),
    imageQualityScore: z.number().min(0).max(1).optional()
  })
});

export type SensorData = z.infer<typeof SensorDataSchema>;


/**
  Image mode: Image sent to backend for processing
  - Full image data transmitted (base64 encoded)
  - Backend processes and extracts occupancy counts
*/
export const SensorImageDataSchema = z.object({
  // Base64-encoded image data
  imageData: z.string().min(1),

  // Timestamp of when image was captured
  lastUpdated: z.iso.datetime(),

  // Metadata for processing diagnostics
  metadata: z.object({
    sensorMode: z.literal("image"),
    processingStatus: z.enum(["success", "failure"]),
    batteryLevel: z.number().min(0).max(100).optional(),
    wifiSignalStrength: z.number().optional()
  })
});

export type SensorImageData = z.infer<typeof SensorImageDataSchema>;

/**
  Validation error schema for invalid sensor data
*/
export const SensorValidationErrorSchema = z.object({
  field: z.string(),
  message: z.string()
});

export type SensorValidationErrorType = z.infer<typeof SensorValidationErrorSchema>;