CREATE TABLE "site_visit_enquiries" (
	"id" uuid PRIMARY KEY NOT NULL,
	"reference_code" varchar(16) NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"request_hash" varchar(64) NOT NULL,
	"idempotency_status" varchar(16) DEFAULT 'processing' NOT NULL,
	"region_code" varchar(8) DEFAULT 'GA' NOT NULL,
	"visitor_name" varchar(120) NOT NULL,
	"contact_type" varchar(16) NOT NULL,
	"contact_value" varchar(255) NOT NULL,
	"contact_raw" varchar(255) NOT NULL,
	"property_type" varchar(64) NOT NULL,
	"source_page" varchar(32) NOT NULL,
	"estimator_context" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" varchar(24) DEFAULT 'new' NOT NULL,
	"notification_status" varchar(24) DEFAULT 'pending' NOT NULL,
	"ip_hash" varchar(64),
	"user_agent" varchar(256),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "idx_enquiries_idempotency_key" ON "site_visit_enquiries" USING btree ("idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_enquiries_reference_code" ON "site_visit_enquiries" USING btree ("reference_code");--> statement-breakpoint
CREATE INDEX "idx_enquiries_ops_queue" ON "site_visit_enquiries" USING btree ("region_code","status","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "idx_enquiries_rate_limit_ip" ON "site_visit_enquiries" USING btree ("ip_hash","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "idx_enquiries_contact_recent" ON "site_visit_enquiries" USING btree ("contact_value","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "idx_enquiries_failed_notify" ON "site_visit_enquiries" USING btree ("created_at") WHERE "site_visit_enquiries"."notification_status" = 'failed';