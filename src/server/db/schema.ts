import { sql } from "drizzle-orm";
import {
  check,
  index,
  jsonb,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export interface EstimatorContextRecord {
  monthlyBillInr?: number;
  outageFrequency?: "rare" | "moderate" | "frequent";
  roofType?: "flat_rcc" | "sloped_tile";
  propertyScale?: string;
  daytimeLoadDriver?: string;
  backupPower?: string;
  suggestedSystem?: string;
  suggestedKwRange?: string;
  notes?: string;
}

export const siteVisitEnquiries = pgTable(
  "site_visit_enquiries",
  {
    id: uuid("id").primaryKey(),
    referenceCode: varchar("reference_code", { length: 16 }).notNull(),

    idempotencyKey: uuid("idempotency_key").notNull(),
    requestHash: varchar("request_hash", { length: 64 }).notNull(),
    idempotencyStatus: varchar("idempotency_status", { length: 16 })
      .notNull()
      .default("processing"),

    // Future horizontal partitioning / regional routing key ('GA' = Goa)
    regionCode: varchar("region_code", { length: 8 }).notNull().default("GA"),

    visitorName: varchar("visitor_name", { length: 120 }).notNull(),
    contactType: varchar("contact_type", { length: 16 }).notNull(),
    contactValue: varchar("contact_value", { length: 255 }).notNull(),
    contactRaw: varchar("contact_raw", { length: 255 }).notNull(),
    propertyType: varchar("property_type", { length: 64 }).notNull(),

    sourcePage: varchar("source_page", { length: 32 }).notNull(),
    estimatorContext: jsonb("estimator_context")
      .$type<EstimatorContextRecord>()
      .notNull()
      .default({}),

    status: varchar("status", { length: 24 }).notNull().default("new"),
    notificationStatus: varchar("notification_status", { length: 24 })
      .notNull()
      .default("pending"),

    ipHash: varchar("ip_hash", { length: 64 }),
    userAgent: varchar("user_agent", { length: 256 }),

    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      "chk_enquiries_idempotency_status",
      sql`${table.idempotencyStatus} IN ('processing', 'completed')`
    ),
    check(
      "chk_enquiries_contact_type",
      sql`${table.contactType} IN ('phone', 'email')`
    ),
    check(
      "chk_enquiries_source_page",
      sql`${table.sourcePage} IN ('residential', 'commercial')`
    ),
    check(
      "chk_enquiries_status",
      sql`${table.status} IN ('new', 'contacted', 'scheduled', 'archived')`
    ),
    check(
      "chk_enquiries_notification_status",
      sql`${table.notificationStatus} IN ('pending', 'sent', 'failed', 'skipped')`
    ),
    check(
      "chk_enquiries_visitor_name",
      sql`char_length(btrim(${table.visitorName})) BETWEEN 2 AND 100`
    ),
    uniqueIndex("idx_enquiries_idempotency_key").on(table.idempotencyKey),
    uniqueIndex("idx_enquiries_reference_code").on(table.referenceCode),
    index("idx_enquiries_ops_queue").on(
      table.regionCode,
      table.status,
      table.createdAt.desc()
    ),
    index("idx_enquiries_rate_limit_ip").on(table.ipHash, table.createdAt.desc()),
    index("idx_enquiries_contact_recent").on(
      table.contactValue,
      table.createdAt.desc()
    ),
    index("idx_enquiries_failed_notify")
      .on(table.createdAt)
      .where(sql`${table.notificationStatus} = 'failed'`),
  ]
);

export type SiteVisitEnquiryRow = typeof siteVisitEnquiries.$inferSelect;
export type NewSiteVisitEnquiryRow = typeof siteVisitEnquiries.$inferInsert;
