import { z } from "zod";

// Analysis ids are Postgres uuids. Checking the shape first means a made-up id from the URL
// never reaches the database (Postgres would throw "invalid input syntax for type uuid" → 500).
export const analysisIdSchema = z.uuid();

// Share link ids are uuids too (the first part of a share token).
export const shareIdSchema = z.uuid();
