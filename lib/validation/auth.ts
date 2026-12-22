import { z } from "./zod";

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_BYTES = 72; // bcrypt ignores everything after this.

// Clean first, then check, so " Sabe@Example.com " and "sabe@example.com" are the same account.
const emailSchema = z
  .string("Enter your email.")
  .trim()
  .toLowerCase()
  .max(254, "Email is too long.")
  .pipe(z.email("Enter a valid email address."));

// Bytes, not characters: one Sinhala or Tamil letter takes 3 bytes.
const byteLength = (value: string) => new TextEncoder().encode(value).length;

// For choosing a password (signup now, change password in Chapter 5).
export const newPasswordSchema = z
  .string("Enter a password.")
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  .refine((value) => byteLength(value) <= PASSWORD_MAX_BYTES, "Password is too long.");

// Shared by signup and the profile page.
export const nameSchema = z
  .string("Enter your name.")
  .trim()
  .min(1, "Enter your name.")
  .max(80, "Name is too long.")
  // Invisible control characters can break the database insert.
  .regex(/^\P{Cc}*$/u, "Name contains characters that aren't allowed.");

export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: newPasswordSchema,
});

// Login doesn't repeat the password rules: a wrong password is simply wrong.
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string("Enter your password.").min(1, "Enter your password."),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
