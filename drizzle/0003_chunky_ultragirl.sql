ALTER TABLE "experiments" ADD COLUMN "workspace_hash" varchar(64);--> statement-breakpoint
CREATE INDEX "experiments_workspace_hash_idx" ON "experiments" USING btree ("workspace_hash");