/**
 * Sensor routes
 * Defines server API endpoint for hardware camera sensors
 * Delegates to sensors.controller.ts for request/response processing
 */

import express from "express"
import * as courtsController from "./sensors.controller.js"

const router = express.Router();

router.post("/badminton", courtsController.postBadmintonCourts);

export default router;
