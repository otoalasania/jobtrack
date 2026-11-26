DROP INDEX "applications_user_id_idx";--> statement-breakpoint
CREATE INDEX "applications_user_updated_idx" ON "applications" USING btree ("user_id","updated_at");--> statement-breakpoint
CREATE INDEX "status_history_application_id_idx" ON "status_history" USING btree ("application_id");