CREATE TYPE "public"."roles" AS ENUM('admin', 'captain', 'player');--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "firstName" varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "lastName" varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "role" "roles" DEFAULT 'player' NOT NULL;--> statement-breakpoint
ALTER TABLE "user" DROP COLUMN "name";