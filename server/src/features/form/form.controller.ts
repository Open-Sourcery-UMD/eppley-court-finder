/**
 * Sensors controller
 * Validates incoming requests and sends responses
 */

import type { Request, Response } from "express"
import { asyncHandler } from "../../common/middleware/errorHandler.js"
import { ResponseBuilder } from "../../types/api.types.js"
import {
  FormSchema
} from "eppley-shared/schemas/form"
import { ApiErrorCode } from "eppley-shared/api";
import { supabase } from "../../config/environment.js";

export const postFormData = asyncHandler(async (req: Request, res: Response) => {
  console.log("recieved POST to api/form");
  const post = FormSchema.safeParse(req.body);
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
