/**
 * Form domain schemas
 * Covers: QR code manual submission forms for court occupancy
 */

import { z } from "zod";

/**
  Badminton QR Code Form Schema
  
  Structure mirrors sensor data but allows manual input
*/
export const BadmintonQRFormSchema = z.object({
  // Per-court occupancy data (manual entry)
  courts: z.record(
    z.int(),
    z.object({
      count: z.int().min(0),
      errorMargin: z.number().positive()
    })
  ),

  // Optional waiting area/benched count
  benched: z.object({
    count: z.int().min(0),
    errorMargin: z.number().positive()
  }).optional(),

  // Timestamp of submission
  lastUpdated: z.iso.datetime(),

  // Metadata for form submission tracking
  metadata: z.object({
    sourceType: z.literal("qr_form"),
    submittedBy: z.string().optional(), // QR code ID or user identifier
    confidenceLevel: z.enum(["low", "medium", "high"]).optional()
  })
});

export type BadmintonQRFormType = z.infer<typeof BadmintonQRFormSchema>;


/**
  Unified QR Form Schema (for all sports)
  
  Tennis and pickleball use the same structure as badminton
*/
export const CourtQRFomBaseSchema = z.object({
  courtId: z.number(),
  occupancyCount: z.int().min(0),
  errorMargin: z.number().positive(),
  lastUpdated: z.iso.datetime()
});

export type CourtQRFormBaseType = z.infer<typeof CourtQRFomBaseSchema>;


/**
  Tennis/Pickleball QR Form Schema (combined)
  
  Since tennis has no sensors, QR forms are the primary source
*/
export const TennisPickleballQRFormSchema = z.object({
  courts: z.array(CourtQRFomBaseSchema),
  sportType: z.enum(["tennis", "pickleball"]),
  timestamp: z.iso.datetime(),
  metadata: z.object({
    sourceType: z.literal("qr_form"),
    submittedBy: z.string().optional()
  })
});

export type TennisPickleballQRFormType = z.infer<typeof TennisPickleballQRFormSchema>;


/**
  Form Submission Response Schema
  
  Standardized response for all form submissions
*/
export const FormResponseSchema = z.object({
  success: z.boolean(),
  courtsProcessed: z.number(),
  timestamp: z.iso.datetime()
});

export type FormResponseType = z.infer<typeof FormResponseSchema>;


/**
  Form Validation Error Schema
  
  Used for invalid form submissions
*/
export const FormValidationErrorSchema = z.object({
  field: z.string(),
  message: z.string()
});

export type FormValidationErrorType = z.infer<typeof FormValidationErrorSchema>;