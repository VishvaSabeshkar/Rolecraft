import { z } from "zod";
import { AVATAR_EMOJIS } from "@/lib/avatar";
import { nameSchema } from "./auth";

// PATCH /api/account. Send the name, the avatar, or both.
// The avatar must be one of our 16 emojis: anything else (text, a URL, a long string) is refused.
export const profileSchema = z
  .object({
    name: nameSchema.optional(),
    avatar: z.enum(AVATAR_EMOJIS, "Choose one of the avatars shown.").optional(),
  })
  .refine((value) => value.name !== undefined || value.avatar !== undefined, "Nothing to change.");

export type ProfileInput = z.infer<typeof profileSchema>;
