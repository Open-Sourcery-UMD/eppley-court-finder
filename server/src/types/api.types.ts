/**
 * Standardized API types for backend responses
 * All endpoints should return ApiResponse<T> format
 */

import type { Request, Response } from "express"
import { ApiCode, type ApiResponse } from "eppley-shared/api"

/**
 * Structured error class for API errors
 * Use this throughout services and controllers for consistent error handling
 */
export class ApiError extends Error {
  constructor(
    public code: ApiCode,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Response builder for consistent API responses
 */
export class ResponseHandler {
  static success<T>(res: Response, data: T) {
    return res.status(200).json({
      success: true,
      data,
    } satisfies ApiResponse<T>);
  }

  static error(
    res: Response,
    code: ApiCode,
    message: string
  ) {
    return res.status(code).json({
      success: false,
      error: {
        code: code,
        message,
      },
    } satisfies ApiResponse);
  }
}
