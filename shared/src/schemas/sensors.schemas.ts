/**
 * Court domain schemas
 * Covers: active courts, per-sport court availability
 */

import { z } from "zod";

/*
  There are no sensors available for tennis, only badminton
*/

// export const TennisSensorSchema = z.object({
//   type: z.literal("Tennis"),
//   id: z.number(),
//   peopleDetected: z.boolean(),
//   lastUpdated: z.iso.datetime(),
//   pickleballNetStatus: z.stringFormat("locked-status", /(un)?locked/)
// });

// export type TennisSensorSchema = z.infer<typeof TennisSensorSchema>;

export const BadmintonSensorSchema = z.object({
  id: z.number(),
  peopleDetected: z.boolean(),
  lastUpdated: z.iso.datetime()
});

export type BadmintonSensorSchemaType = z.infer<typeof BadmintonSensorSchema>;
