CREATE TYPE "public"."experiment_kind" AS ENUM('simulation', 'research');--> statement-breakpoint
CREATE TYPE "public"."experiment_status" AS ENUM('draft', 'queued', 'running', 'completed', 'failed', 'cancelled');--> statement-breakpoint
CREATE TABLE "experiments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(160) NOT NULL,
	"kind" "experiment_kind" NOT NULL,
	"status" "experiment_status" DEFAULT 'draft' NOT NULL,
	"configuration" jsonb NOT NULL,
	"result" jsonb,
	"engine_version" varchar(64) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "experiments_created_at_idx" ON "experiments" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "experiments_status_idx" ON "experiments" USING btree ("status");