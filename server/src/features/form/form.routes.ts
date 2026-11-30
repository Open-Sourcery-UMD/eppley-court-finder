/**
 * Form routes
 * Defines server API endpoint for QR code form
 * Delegates to form.controller.ts for validation and forwarding to Supabase
 */
 
 import express from "express"
 import * as courtsController from "./form.controller.js"
 
 const router = express.Router();
 
 router.post("/", courtsController.postFormData);
 
 export default router;
