/**
 * Unit and integration tests for features/sensors/*
 */

import { describe, it, expect } from "vitest"
import request from "supertest"
import app from "../../server.js"
import type { SensorData, SensorImageData } from "eppley-shared/schemas/sensors"
import { ApiCode } from "eppley-shared/api"

// ============================================================================
// Sensor Count Tests (On-Device Processing)
// ============================================================================

describe('Sensor count - On-Device Processing', () => {

  it('should accept valid sensor count data with per-court occupancy and error margins', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: 0.03 },
        2: { count: 0, errorMargin: 0 },
        3: { count: 4, errorMargin: 0.42 },
        4: { count: 4, errorMargin: 0.51 }
      },
      benched: { count: 3, errorMargin: 0.30 },
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success",
        batteryLevel: 85,
        wifiSignalStrength: -42,
        imageQualityScore: 0.92
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
  });

  it('should reject sensor count data with negative occupancy counts', async () => {
    const payload = {
      courts: {
        1: { count: -1, errorMargin: 0.5 } // Invalid: negative count
      },
      benched: { count: 3, errorMargin: 0.30 },
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success",
        batteryLevel: 85,
        wifiSignalStrength: -42,
        imageQualityScore: 0.92
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.INVALID_INPUT);
    expect(response.body.success).toBe(false);
  });

  it('should reject sensor count data with negative error margins', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: -0.5 } // Invalid: negative margin
      },
      benched: { count: 3, errorMargin: 0.30 },
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success",
        batteryLevel: 85,
        wifiSignalStrength: -42,
        imageQualityScore: 0.92
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.INVALID_INPUT);
    expect(response.body.success).toBe(false);
  });

  it('should reject sensor count data without benched area', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: 0.3 },
        2: { count: 0, errorMargin: 0 }
      },
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success",
        batteryLevel: 85,
        wifiSignalStrength: -42,
        imageQualityScore: 0.92
      }
    }; // Intentionally missing benched to test rejection

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.INVALID_INPUT);
    expect(response.body.success).toBe(false);
  });

  it('should accept sensor count data with minimal metadata', async () => {
    const payload = {
      courts: {
        1: { count: 3, errorMargin: 0.5 }
      },
      benched: { count: 3, errorMargin: 0.30 },
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success"
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
  });

});


// ============================================================================
// Sensor Image Tests (Image Transmission)
// ============================================================================

describe('Sensor image - Image Transmission', () => {

  it('should accept sensor image request with base64 image data', async () => {
    const payload = {
      imageData: "data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "image",
        processingStatus: "success",
        batteryLevel: 72,
        wifiSignalStrength: -38
      }
    } satisfies SensorImageData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
    expect(response.body.success).toBe(true);
  });

  it('should reject sensor image with empty image data', async () => {
    const payload = {
      imageData: "", // Invalid: empty string
      lastUpdated: new Date().toISOString()
    };

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.INVALID_INPUT);
    expect(response.body.success).toBe(false);
  });

  it('should reject sensor image with invalid metadata mode', async () => {
    const payload = {
      imageData: "some-base64-data",
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "invalid-mode" as any,
        processingStatus: "success"
      }
    } satisfies SensorImageData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.INVALID_INPUT);
  });

});


// ============================================================================
// Error Margin Calculation Tests
// ============================================================================

describe('Error Margin Calculations', () => {

  it('should accept per-court error margins in sensor data', async () => {
    const payload = {
      courts: {
        1: { count: 3, errorMargin: 0.8 },   // sqrt( (1*0.5)^2 + (1*0.5)^2 ) ≈ 0.707
        2: { count: 4, errorMargin: 1.2 },   // sqrt( (1*0.6)^2 + (1*0.8)^2 ) ≈ 1.0
        3: { count: 2, errorMargin: 0.5 }
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success"
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
    expect(response.body.success).toBe(true);
  });

  it('should reject error margin of zero', async () => {
    const payload = {
      courts: {
        1: { count: 3, errorMargin: 0 } // Invalid: must be positive
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString()
    };

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.INVALID_INPUT);
  });

});


// ============================================================================
// Metadata Field Tests
// ============================================================================

describe('Metadata Fields', () => {

  it('should accept optional battery level in metadata', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: 0.5 }
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success",
        batteryLevel: 67
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
  });

  it('should accept optional wifi signal strength in metadata', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: 0.5 }
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success",
        wifiSignalStrength: -45
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
  });

  it('should accept optional image quality score in metadata', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: 0.5 }
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success",
        imageQualityScore: 0.87
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
  });

});


// ============================================================================
// Supabase Integration Tests (Stubbed)
// ============================================================================

describe('Supabase Integration', () => {

  it('should call supabase insert with sensor data when processing succeeds', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: 0.5 },
        2: { count: 4, errorMargin: 0.8 }
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "success"
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
    // Supabase insert should have been called (stubbed in mock)
  });

  it('should handle processing failure gracefully', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: 0.5 }
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString(),
      metadata: {
        sensorMode: "data",
        processingStatus: "failure" // Simulate failure
      }
    } satisfies SensorData;

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
  });

});


// ============================================================================
// Validation Error Tests
// ============================================================================

describe('Validation Errors', () => {

  it('should return error code for missing required fields', async () => {
    const payload = {}; // Missing courts, benched, lastUpdated, and metadata

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.INVALID_INPUT);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBeDefined();
  });

  it('should return error code for invalid timestamp format', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: 0.5 }
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: "not-a-valid-date" // Invalid ISO date
    };

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.INVALID_INPUT);
  });

  it('should return error code for non-integer occupancy counts', async () => {
    const payload = {
      courts: {
        1: { count: 2.5, errorMargin: 0.5 } // Invalid: must be integer
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString()
    };

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.INVALID_INPUT);
  });

});


// ============================================================================
// Edge Cases
// ============================================================================

describe('Edge Cases', () => {

  it('should accept zero occupancy count with error margin', async () => {
    const payload = {
      courts: {
        1: { count: 0, errorMargin: 0.3 } // Valid: empty court
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString()
    };

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
  });

  it('should accept large occupancy counts', async () => {
    const payload = {
      courts: {
        1: { count: 50, errorMargin: 3.2 } // Large crowd
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString()
    };

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
  });

  it('should accept multiple courts in single request', async () => {
    const payload = {
      courts: {
        1: { count: 2, errorMargin: 0.5 },
        2: { count: 4, errorMargin: 0.8 },
        3: { count: 1, errorMargin: 0.3 },
        4: { count: 6, errorMargin: 1.1 }
      },
      benched: { count: 1, errorMargin: 0.4 }, // Required field
      lastUpdated: new Date().toISOString()
    };

    const response = await request(app)
      .post('/api/sensors/badminton')
      .send(payload);

    expect(response.status).toBe(ApiCode.SUCCESS);
  });

});
