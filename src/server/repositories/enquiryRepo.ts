import { and, desc, eq, gte, or, sql } from "drizzle-orm";
import { getDb } from "../db";
import {
  siteVisitEnquiries,
  type EstimatorContextRecord,
  type SiteVisitEnquiryRow,
} from "../db/schema";

export interface ClaimEnquiryInput {
  id: string;
  referenceCode: string;
  idempotencyKey: string;
  requestHash: string;
  regionCode: string;
  visitorName: string;
  contactType: "phone" | "email";
  contactValue: string;
  contactRaw: string;
  propertyType: string;
  sourcePage: "residential" | "commercial";
  estimatorContext: EstimatorContextRecord;
  ipHash: string | null;
  userAgent: string | null;
}

export interface EnquiryRepository {
  ping(): Promise<boolean>;
  countRecentRequests(params: {
    ipHash: string | null;
    contactValue: string;
    since: Date;
  }): Promise<number>;
  claimIdempotentEnquiry(
    input: ClaimEnquiryInput
  ): Promise<SiteVisitEnquiryRow | null>;
  findByIdempotencyKey(
    idempotencyKey: string
  ): Promise<SiteVisitEnquiryRow | null>;
  reclaimStaleProcessing(params: {
    idempotencyKey: string;
    staleBefore: Date;
  }): Promise<SiteVisitEnquiryRow | null>;
  markCompleted(id: string): Promise<SiteVisitEnquiryRow | null>;
  updateNotificationStatus(
    id: string,
    status: "sent" | "failed" | "skipped"
  ): Promise<void>;
  listRecent(limit?: number): Promise<SiteVisitEnquiryRow[]>;
}

export const drizzleEnquiryRepo: EnquiryRepository = {
  async ping() {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    return true;
  },

  async countRecentRequests({ ipHash, contactValue, since }) {
    const db = getDb();
    const matcher = ipHash
      ? or(
          eq(siteVisitEnquiries.ipHash, ipHash),
          eq(siteVisitEnquiries.contactValue, contactValue)
        )
      : eq(siteVisitEnquiries.contactValue, contactValue);

    const rows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(siteVisitEnquiries)
      .where(and(matcher, gte(siteVisitEnquiries.createdAt, since)));

    return rows[0]?.count ?? 0;
  },

  async claimIdempotentEnquiry(input) {
    const db = getDb();
    const inserted = await db
      .insert(siteVisitEnquiries)
      .values({
        ...input,
        idempotencyStatus: "processing",
        status: "new",
        notificationStatus: "pending",
      })
      .onConflictDoNothing({ target: siteVisitEnquiries.idempotencyKey })
      .returning();

    return inserted[0] ?? null;
  },

  async findByIdempotencyKey(idempotencyKey) {
    const db = getDb();
    const rows = await db
      .select()
      .from(siteVisitEnquiries)
      .where(eq(siteVisitEnquiries.idempotencyKey, idempotencyKey))
      .limit(1);

    return rows[0] ?? null;
  },

  async reclaimStaleProcessing({ idempotencyKey, staleBefore }) {
    const db = getDb();
    const updated = await db
      .update(siteVisitEnquiries)
      .set({ updatedAt: new Date() })
      .where(
        and(
          eq(siteVisitEnquiries.idempotencyKey, idempotencyKey),
          eq(siteVisitEnquiries.idempotencyStatus, "processing"),
          sql`${siteVisitEnquiries.updatedAt} < ${staleBefore}`
        )
      )
      .returning();

    return updated[0] ?? null;
  },

  async markCompleted(id) {
    const db = getDb();
    const updated = await db
      .update(siteVisitEnquiries)
      .set({
        idempotencyStatus: "completed",
        updatedAt: new Date(),
      })
      .where(eq(siteVisitEnquiries.id, id))
      .returning();

    return updated[0] ?? null;
  },

  async updateNotificationStatus(id, status) {
    const db = getDb();
    await db
      .update(siteVisitEnquiries)
      .set({
        notificationStatus: status,
        updatedAt: new Date(),
      })
      .where(eq(siteVisitEnquiries.id, id));
  },

  async listRecent(limit = 20) {
    const db = getDb();
    return db
      .select()
      .from(siteVisitEnquiries)
      .orderBy(desc(siteVisitEnquiries.createdAt))
      .limit(limit);
  },
};
