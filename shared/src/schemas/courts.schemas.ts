/**
 * Court domain schemas
 * Covers: active courts, per-sport court availability and occupancy
 */

import { z } from "zod";


export const CourtBaseSchema = z.object({
  courtId: z.number(),
  occupancyCount: z.number().int().min(0),
  errorMargin: z.number().positive(),
  lastUpdated: z.iso.datetime()
});

/**
  Unified Court Schema (for cross-sport queries)
  
  Uses discriminated union based on sport type
*/
export type CourtBaseType = z.infer<typeof CourtBaseSchema>;


export const BadmintonCourtSchema = CourtBaseSchema;

/**
  Badminton Courts Schema (ACTIVE)
  
  Data source: ESP32 camera sensors + QR code forms
  
  Structure:
  - Per-court occupancy count with uncertainty margin
  - Timestamp of last update
*/
export type BadmintonCourtType = z.infer<typeof BadmintonCourtSchema>;


/*
  Pickleball Courts Schema (COMMENTED - READY FOR IMPLEMENTATION)
  
  Data source: ESP32 camera sensors + QR code forms
  
  Structure mirrors badminton schema but for pickleball courts
*/

// export const PickleballCourtSchema = z.object({
//   courtId: z.number(),
//   occupancyCount: z.number().int().min(0),
//   errorMargin: z.number().positive(),
//   lastUpdated: z.iso.datetime()
// });

// export type PickleballCourtType = z.infer<typeof PickleballCourtSchema>;


/*
  Tennis Courts Schema (COMMENTED - READY FOR IMPLEMENTATION)
  
  Data source: QR code forms only (no sensors available for tennis)
  
  Structure mirrors badminton schema but for tennis courts
*/

// export const TennisCourtSchema = z.object({
//   courtId: z.number(),
//   occupancyCount: z.number().int().min(0),
//   errorMargin: z.number().positive(),
//   lastUpdated: z.iso.datetime()
// });

// export type TennisCourtType = z.infer<typeof TennisCourtSchema>;


/*
  Active Courts Schema (for frontend display)
  
  Aggregates all court types into a single response structure
*/

// export const ActiveCourtsSchema = z.object({
//   badminton: z.array(BadmintonCourtSchema),
//   pickleball: z.array(PickleballCourtSchema),
//   tennis: z.array(TennisCourtSchema)
// });

// export type ActiveCourtsType = z.infer<typeof ActiveCourtsSchema>;


// /*
//   Court Availability Schema (for booking systems)
  
//   Tracks court availability status separately from occupancy
// */

// export const CourtAvailabilitySchema = z.object({
//   courtId: z.number(),
//   sportType: z.enum(["badminton", "pickleball", "tennis"]),
//   isAvailable: z.boolean(),
//   lastChecked: z.iso.datetime()
// });

// export type CourtAvailabilityType = z.infer<typeof CourtAvailabilitySchema>;