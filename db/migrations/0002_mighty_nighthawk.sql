ALTER TABLE "portfolios" ADD COLUMN "category" varchar(20) DEFAULT 'exploration' NOT NULL;--> statement-breakpoint
UPDATE "portfolios" SET "category" = 'professional' WHERE "slug" IN ('neuroplastisism', 'vessel', 'maqdis-travel', 'open-house');--> statement-breakpoint
UPDATE "portfolios" SET "category" = 'client' WHERE "slug" IN ('bims-barber', 'the-bil-math', 'smile-fest');
