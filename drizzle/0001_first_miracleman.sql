ALTER TABLE "experiments" ADD COLUMN "error_message" varchar(1000);--> statement-breakpoint
ALTER TABLE "experiments" ADD COLUMN "started_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "experiments" ADD COLUMN "completed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "experiments" ADD COLUMN "provenance" jsonb;