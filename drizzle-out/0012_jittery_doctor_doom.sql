ALTER TABLE "post_comments" ADD COLUMN "deleted_at" timestamp;--> statement-breakpoint
ALTER TABLE "posts" ADD COLUMN "deleted_at" timestamp;--> statement-breakpoint
ALTER TABLE "userProfile" ADD COLUMN "deleted_at" timestamp;--> statement-breakpoint
UPDATE "post_comments" SET "deleted_at" = now() WHERE "is_deleted" = true;--> statement-breakpoint
UPDATE "posts" SET "deleted_at" = now() WHERE "is_deleted" = true;--> statement-breakpoint
UPDATE "userProfile" SET "deleted_at" = now() WHERE "is_deleted" = true;--> statement-breakpoint
ALTER TABLE "post_comments" DROP COLUMN "is_deleted";--> statement-breakpoint
ALTER TABLE "posts" DROP COLUMN "is_deleted";--> statement-breakpoint
ALTER TABLE "userProfile" DROP COLUMN "is_deleted";