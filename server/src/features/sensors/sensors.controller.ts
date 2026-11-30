/**
 * Sensors controller
 * Validates incoming requests and sends responses
 */

import type { Request, Response } from "express"
import { asyncHandler } from "../../common/middleware/errorHandler.js"
import { ResponseBuilder } from "../../types/api.types.js"
import {
  BadmintonSensorSchema
} from "eppley-shared/schemas/sensors"
import { ApiErrorCode } from "eppley-shared/api";
import { supabase } from "../../config/environment.js";

export const postBadmintonCourts = asyncHandler(async (req: Request, res: Response) => {
  // update active courts, badminton courts
  console.log("recieved POST to api/sensors/badminton");
  const post = BadmintonSensorSchema.safeParse(req.body);
  if (!post) {
    res.status(400).json(
      ResponseBuilder.error(ApiErrorCode.INVALID_INPUT, "Invalid format"));
  }

  // send data to Supabase
  let sensorData = post.data;
  const { success, error } = { success: false, error: {message: "supabase not set up yet"} }
  // const { success, error } = await supabase
  //   .from("table-name")
  //   .insert({
  //     column_name: "data_value" // Database schema not designed yet
  //   });

  res.status(200).json(ResponseBuilder.success(null));
});
