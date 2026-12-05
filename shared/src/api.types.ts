/**
 * Standardized response type
 */
export type ApiResponse<T = any> = {
  success: true;
  data: T;
} | {
  success: false;
  error: {
    code: ApiCode;
    message: string;
    details?: Record<string, string>;
  };
}

export enum ApiCode {
  SUCCESS = 200,

  // Auth
  INVALID_CREDENTIALS = 401,
  UNAUTHORIZED = 403,

  // Validation
  INVALID_INPUT = 400,

  // Resource
  NOT_FOUND = 404,

  // Server
  INTERNAL_ERROR = 500,
  SERVICE_UNAVAILABLE = 503,
}
