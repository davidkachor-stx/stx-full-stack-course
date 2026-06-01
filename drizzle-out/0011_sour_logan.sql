ALTER TABLE "tags_to_posts" DROP CONSTRAINT "tags_to_posts_post_id_posts_id_fk";
--> statement-breakpoint
ALTER TABLE "tags_to_posts" ALTER COLUMN "tag_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "tags_to_posts" ALTER COLUMN "post_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "tags_to_posts" ADD CONSTRAINT "tags_to_posts_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tags" ADD CONSTRAINT "tags_name_unique" UNIQUE("name");