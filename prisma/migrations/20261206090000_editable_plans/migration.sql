CREATE TABLE "SubscriptionPlan" (
 "id" TEXT PRIMARY KEY, "name" TEXT NOT NULL UNIQUE, "description" TEXT NOT NULL DEFAULT '',
 "firstYearPaise" INTEGER NOT NULL CHECK ("firstYearPaise" >= 0), "renewalPaise" INTEGER NOT NULL CHECK ("renewalPaise" >= 0),
 "includedStands" INTEGER NOT NULL CHECK ("includedStands" >= 0), "includedOutlets" INTEGER NOT NULL CHECK ("includedOutlets" > 0),
 "features" TEXT NOT NULL DEFAULT '', "active" BOOLEAN NOT NULL DEFAULT true,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
ALTER TABLE "Business" ADD COLUMN "planId" TEXT REFERENCES "SubscriptionPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Business_planId_idx" ON "Business"("planId");
INSERT INTO "SubscriptionPlan" ("id", "name", "description", "firstYearPaise", "renewalPaise", "includedStands", "includedOutlets", "features", "updatedAt") VALUES
('plan-starter', 'Starter', 'For a single business counter', 299900, 249900, 2, 1, E'Branded review page\nEditable review suggestions\nStaff mentions\nOwner dashboard and reports\nSetup and onboarding', CURRENT_TIMESTAMP),
('plan-business', 'Business', 'For businesses with multiple counters', 499900, 349900, 4, 3, E'Branded review page\nEditable review suggestions\nStaff mentions\nOwner dashboard and reports\nSetup and onboarding', CURRENT_TIMESTAMP),
('plan-hotel', 'Hotel / Multi-Outlet', 'For hotels with multiple outlets', 799900, 499900, 7, 7, E'Branded review page\nEditable review suggestions\nStaff mentions\nOwner dashboard and reports\nSetup and onboarding', CURRENT_TIMESTAMP);
