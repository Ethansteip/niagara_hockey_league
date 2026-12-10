ALTER TYPE "public"."roles" RENAME VALUE 'player' TO 'user';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'user';--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "name" text NOT NULL DEFAULT '';--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "name" DROP DEFAULT;
