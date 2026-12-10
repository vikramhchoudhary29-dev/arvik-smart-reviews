CREATE TABLE "GeneratedReviewDraft" (
  "id" TEXT NOT NULL,
  "businessId" TEXT NOT NULL,
  "standId" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "inputHash" TEXT NOT NULL,
  "seed" INTEGER NOT NULL,
  "fingerprint" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GeneratedReviewDraft_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GeneratedReviewDraft_businessId_fingerprint_key" ON "GeneratedReviewDraft"("businessId", "fingerprint");
CREATE UNIQUE INDEX "GeneratedReviewDraft_standId_eventId_key" ON "GeneratedReviewDraft"("standId", "eventId");
CREATE INDEX "GeneratedReviewDraft_businessId_createdAt_idx" ON "GeneratedReviewDraft"("businessId", "createdAt");
ALTER TABLE "GeneratedReviewDraft" ADD CONSTRAINT "GeneratedReviewDraft_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "GeneratedReviewDraft" ADD CONSTRAINT "GeneratedReviewDraft_standId_fkey" FOREIGN KEY ("standId") REFERENCES "Stand"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
