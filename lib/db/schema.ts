import { sql } from "drizzle-orm";
import {
  bigserial,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// All timestamps are stored in UTC (timestamptz); only usage day columns use Asia/Colombo dates.
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 80 }).notNull(),
  // Stored lowercased and trimmed so the UNIQUE check can't be bypassed with "A@x.com" vs "a@x.com".
  email: varchar("email", { length: 254 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  // The chosen emoji avatar (one of AVATAR_EMOJIS in lib/avatar.ts). Null = the default one.
  avatar: varchar("avatar", { length: 16 }),
  // Bumped on password change so every older session token stops working.
  tokenVersion: integer("token_version").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const analyses = pgTable(
  "analyses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    jobTitle: varchar("job_title", { length: 120 }),
    score: smallint("score").notNull(),
    matchedSkills: jsonb("matched_skills").$type<string[]>().notNull(),
    missingSkills: jsonb("missing_skills").$type<string[]>().notNull(),
    tips: jsonb("tips").$type<string[]>().notNull(),
    model: varchar("model", { length: 64 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("analyses_user_created_idx").on(t.userId, t.createdAt.desc()),
    check("analyses_score_range", sql`${t.score} BETWEEN 0 AND 100`),
  ],
);

export const shareLinks = pgTable(
  "share_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    analysisId: uuid("analysis_id")
      .notNull()
      .references(() => analyses.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [unique("share_links_analysis_unique").on(t.analysisId)],
);

export const usageDaily = pgTable(
  "usage_daily",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: date("day", { mode: "string" }).notNull(),
    count: smallint("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);

export const usageGlobal = pgTable("usage_global", {
  day: date("day", { mode: "string" }).primaryKey(),
  count: integer("count").notNull().default(0),
});

export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    kind: varchar("kind", { length: 10, enum: ["login", "signup", "reauth"] }).notNull(),
    email: varchar("email", { length: 254 }),
    userId: uuid("user_id"),
    // HMAC of the IP, never the raw IP (privacy).
    ipHash: varchar("ip_hash", { length: 64 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("login_attempts_kind_email_idx").on(t.kind, t.email, t.createdAt),
    index("login_attempts_kind_ip_idx").on(t.kind, t.ipHash, t.createdAt),
    index("login_attempts_kind_user_idx").on(t.kind, t.userId, t.createdAt),
  ],
);
