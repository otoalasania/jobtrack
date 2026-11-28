import { pgTable, pgEnum, uuid, text, integer, timestamp, index } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import { APPLICATION_STATUSES } from "../lib/application-status";

export const applicationStatusEnum = pgEnum("application_status", APPLICATION_STATUSES);

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
  .notNull()
  .references(() => user.id, { onDelete: "cascade" }),

    company: text("company").notNull(),
    role: text("role").notNull(),
    url: text("url"),

    status: applicationStatusEnum("status").notNull().default("saved"),

    salaryMin: integer("salary_min"),
    salaryMax: integer("salary_max"),
    location: text("location"),
    // Where you found the job: LinkedIn, a referral, the company site…
    source: text("source"),

    appliedAt: timestamp("applied_at"),
    followUpAt: timestamp("follow_up_at"),

    notes: text("notes"),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // Covers lookups by user and the list page, which sorts by most recently updated.
    index("applications_user_updated_idx").on(t.userId, t.updatedAt),
  ]
);

export const statusHistory = pgTable("status_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id, { onDelete: "cascade" }),
  status: applicationStatusEnum("status").notNull(),
  changedAt: timestamp("changed_at").defaultNow().notNull(),
  // What happened at this step: who you talked to, what they asked, how it went.
  note: text("note"),
}, (t) => [index("status_history_application_id_idx").on(t.applicationId)]);


export type Application = typeof applications.$inferSelect; 
export type NewApplication = typeof applications.$inferInsert;
// Counters for rate limits. Serverless instances share no memory, so the count lives here.
export const rateLimits = pgTable("rate_limits", {
  // What is limited and for whom, e.g. "autofill:<userId>" or "demo:<ip>".
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  windowStart: timestamp("window_start").notNull(),
});
