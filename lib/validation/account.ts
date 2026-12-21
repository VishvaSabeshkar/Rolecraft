import { z } from "zod";
import { AVATAR_EMOJIS } from "@/lib/avatar";
import { nameSchema, newPasswordSchema } from "./auth";

// PATCH /api/account. Send the name, the avatar, or both.
// The avatar must be one of our 16 emojis: anything else (text, a URL, a long string) is refused.
export const profileSchema = z
  .object({
    name: nameSchema.optional(),
    avatar: z.enum(AVATAR_EMOJIS, "Choose one of the avatars shown.").optional(),
  })
  .refine((value) => value.name !== undefined || value.avatar !== undefined, "Nothing to change.");

export type ProfileInput = z.infer<typeof profileSchema>;

// POST /api/account/password. The confirm box is checked in the browser only:
// the server needs the current password (to prove it's you) and the new one.
export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string("Enter your current password.")
      .min(1, "Enter your current password."),
    newPassword: newPasswordSchema,
  })
  .refine((value) => value.newPassword !== value.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password that's different from your current one.",
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

// DELETE /api/account. The password proves it's really you before anything is deleted.
export const deleteAccountSchema = z.object({
  password: z.string("Enter your password.").min(1, "Enter your password."),
});

export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
