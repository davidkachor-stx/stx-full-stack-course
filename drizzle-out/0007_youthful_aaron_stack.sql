ALTER TABLE "post_comments" ADD COLUMN "is_deleted" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "posts" ADD COLUMN "is_deleted" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "userProfile" ADD COLUMN "is_deleted" boolean DEFAULT false NOT NULL;