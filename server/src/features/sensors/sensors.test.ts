/**
 * Unit and integration tests for features/sensors/*
 */

// TODO: Make the actual tests

import { describe, it, expect } from "vitest"
import request from "supertest"
import app from "../../server.js"

// Badminton

// Mode A: Image processed on-chip, only results sent to backend
// Counts represent location only, does not discern between
// people playing and waiting.
const sensorA = {
  // [court, starting from southmost]: <# of people on that court>
  court1: 2,
  error1: 0.03, // error = sqrt( sum( (person * probability)^2 ) )
  court2: 0,
  error2: 0,
  court3: 4,
  error3: 0.42,
  court4: 4,
  error4: 0.51,
  // people in seating area
  benched: 3,
  errorBenched: 0.30,
  lastUpdated: "2026-10-03T01:01:51"
}

// Mode B: Image sent to backend for processing
const sensorB = {
  imageData: null, // base64 encoded
  lastUpdated: "2026-10-03T01:01:51"
}

// Mocked database

/**
 * The resultant database from getting data from all inputs
 * 
 * All dates should be in ISO format (e.g. `new Date().toISOString()`)
 */
const mockBadmintonDatabase = {
}

// TODO: Create tests

describe('Tennis sensor tests', () => {

  // Test POST /api/sensors/tennis
  it('should return null with a 200 status', async () => {
    const response = await request(app)
      .post('/api/sensors/tennis')
      .send(sensorA);

    expect(response.status).toBe(200);
    expect(response.body).toStrictEqual({});
  });

});
