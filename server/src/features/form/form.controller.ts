/**
 * Form controller
 * Validates QR code manual submission requests and sends responses
 */

import type { Request, Response } from "express"
import { asyncHandler } from "../../common/middleware/errorHandler.js"
import { ApiError, ResponseHandler } from "../../types/api.types.js"
import {
  BadmintonQRFormSchema as BadmintonSchema,
  TennisPickleballQRFormSchema as TennisPickleballSchema,
  type BadmintonQRFormType as Badminton,
  type TennisPickleballQRFormType as TennisPickleball
} from "eppley-shared/schemas/form"
import { ApiErrorCode } from "eppley-shared/api";
import { supabase } from "../../config/environment.js";

/**
 * Process QR code form submission for badminton courts
 * 
 * @param req - Express request with court occupancy data from QR form
 * @param res - Express response for sending back results
 */
export const postFormData = asyncHandler(async (req: Request, res: Response) => {
  console.log("received POST to api/form");

  // Determine which schema to use based on sport type
  let parsedData: TennisPickleball | Badminton;

  if (req?.body?.sportType === "tennis" || req?.body?.sportType === "pickleball") {
    // Tennis/Pickleball: Use combined schema
    const result = TennisPickleballSchema.safeParse(req.body);
    if (!result.success) {
      throw new ApiError(ApiErrorCode.INVALID_INPUT,
        "Invalid tennis/pickleball form format");
    }
    parsedData = result.data satisfies TennisPickleball;
  } else {
    // Badminton: Use badminton-specific schema (default)
    const result = BadmintonSchema.safeParse(req.body);
    if (!result.success) {
      throw new ApiError(ApiErrorCode.INVALID_INPUT,
        "Invalid badminton form format");
    }
    parsedData = result.data satisfies Badminton;
  }

  // Prepare data for Supabase storage
  const formData = prepareFormData(parsedData);

  // Send to Supabase (implementation pending database schema)
  await sendToSupabase(formData);

  ResponseHandler.success(res, {});
});


/**
 * Prepare form data for database storage
 * 
 * @param formData - Parsed form data from validation
 * @returns Structured data ready for Supabase insert
 */
function prepareFormData(formData: TennisPickleball | Badminton): { courts: Array<any>, metadata: any } {
  // Extract court-level occupancy with uncertainty
  const courts = [];

  if (formData.courts) { // TODO: Handle different types
    for (const {courtData, index} of formData.courts) {
      courts.push({
        courtId: courtData.courtId || (index + 1),
        occupancyCount: courtData.occupancyCount,
        errorMargin: courtData.errorMargin,
        lastUpdated: formData.lastUpdated
      });
    }
  }

  // Prepare metadata for storage
  const metadata = {
    sourceType: "qr_form",
    submittedBy: formData.metadata?.submittedBy || null
  };

  return { courts, metadata };
}


/**
 * Send form data to Supabase for persistent storage
 * 
 * @param formData - Prepared form data structure
 */
async function sendToSupabase(formData: any): Promise<void> {
  // TODO: Implement actual Supabase insert once database schema is designed

  // Example implementation (to be replaced with actual DB operations):
  /*
  const { error } = await supabase
    .from("form_submissions")
    .insert({
      courts: formData.courts,
      metadata: formData.metadata,
      timestamp: new Date().toISOString()
    });

  if (error) {
    console.error("[Form Controller] Supabase insert failed:", error);
  }
  */
}