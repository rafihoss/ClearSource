-- CreateEnum
CREATE TYPE "ManufacturerReplySource" AS ENUM ('USER_PROVIDED', 'ADMIN_PROVIDED', 'IMPORTED');

-- CreateEnum
CREATE TYPE "KnowledgeBaseEntryType" AS ENUM ('PRODUCT', 'POLICY_RULE');

-- CreateEnum
CREATE TYPE "KnowledgeBaseStatus" AS ENUM ('APPROVED', 'DISAPPROVED', 'CONDITIONAL', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('CHEESE', 'CONDIMENT', 'SNACK', 'PROTEIN', 'OTHER');

-- AlterEnum
BEGIN;
CREATE TYPE "InquiryStatus_new" AS ENUM ('DRAFT', 'READY_FOR_USER', 'USER_MARKED_SENT', 'SUPERSEDED', 'FAILED');
ALTER TABLE "public"."Inquiry" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."Inquiry"
ALTER COLUMN "status" TYPE "InquiryStatus_new"
USING (
  CASE "status"::text
    WHEN 'GENERATED' THEN 'READY_FOR_USER'
    WHEN 'SENT' THEN 'USER_MARKED_SENT'
    WHEN 'FAILED' THEN 'FAILED'
    ELSE 'DRAFT'
  END
)::"InquiryStatus_new";
ALTER TYPE "InquiryStatus" RENAME TO "InquiryStatus_old";
ALTER TYPE "InquiryStatus_new" RENAME TO "InquiryStatus";
DROP TYPE "public"."InquiryStatus_old";
ALTER TABLE "public"."Inquiry" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "SubmissionStatus_new" AS ENUM ('RECEIVED', 'EXTRACTED', 'RAG_CHECKED', 'VERIFIED_MATCH_FOUND', 'NEEDS_INQUIRY', 'INQUIRY_DRAFTED', 'AWAITING_USER_SEND', 'AWAITING_REPLY', 'UNDER_REVIEW', 'VERDICT_SET', 'FAILED');
ALTER TABLE "public"."Submission" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."Submission"
ALTER COLUMN "status" TYPE "SubmissionStatus_new"
USING (
  CASE "status"::text
    WHEN 'RECEIVED' THEN 'RECEIVED'
    WHEN 'EXTRACTED' THEN 'EXTRACTED'
    WHEN 'CONTACT_FOUND' THEN 'NEEDS_INQUIRY'
    WHEN 'INQUIRY_GENERATED' THEN 'INQUIRY_DRAFTED'
    WHEN 'INQUIRY_SENT' THEN 'AWAITING_REPLY'
    WHEN 'AWAITING_REPLY' THEN 'AWAITING_REPLY'
    WHEN 'UNDER_REVIEW' THEN 'UNDER_REVIEW'
    WHEN 'VERDICT_SET' THEN 'VERDICT_SET'
    WHEN 'FAILED' THEN 'FAILED'
    ELSE 'RECEIVED'
  END
)::"SubmissionStatus_new";
ALTER TYPE "SubmissionStatus" RENAME TO "SubmissionStatus_old";
ALTER TYPE "SubmissionStatus_new" RENAME TO "SubmissionStatus";
DROP TYPE "public"."SubmissionStatus_old";
ALTER TABLE "public"."Submission" ALTER COLUMN "status" SET DEFAULT 'RECEIVED';
COMMIT;

-- AlterTable
ALTER TABLE "public"."ContactLookupResult" ADD COLUMN "contactOptions" JSONB;

-- AlterTable
ALTER TABLE "public"."ExtractedProductData" ADD COLUMN "flaggedIngredientNotes" JSONB;

-- AlterTable
ALTER TABLE "public"."Inquiry"
  DROP COLUMN "providerMessageId",
  DROP COLUMN "sentAt",
  ADD COLUMN "ccEmails" TEXT[],
  ADD COLUMN "userMarkedSentAt" TIMESTAMP(3),
  ALTER COLUMN "status" SET DEFAULT 'DRAFT';

-- AlterTable
ALTER TABLE "public"."ManufacturerReply"
  ADD COLUMN "source" "ManufacturerReplySource" NOT NULL DEFAULT 'USER_PROVIDED';

-- CreateTable
CREATE TABLE "public"."KnowledgeBaseEntry" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "entryType" "KnowledgeBaseEntryType" NOT NULL DEFAULT 'PRODUCT',
  "productName" TEXT NOT NULL,
  "brand" TEXT,
  "category" "ProductCategory" NOT NULL DEFAULT 'OTHER',
  "kbStatus" "KnowledgeBaseStatus" NOT NULL,
  "conditions" TEXT[],
  "notes" TEXT NOT NULL,
  "evidence" JSONB NOT NULL,
  "tags" TEXT[],
  "upc" TEXT,
  "createdAt" TIMESTAMP(3),
  "insertedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "KnowledgeBaseEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."KnowledgeBaseEmbedding" (
  "id" TEXT NOT NULL,
  "knowledgeBaseId" TEXT NOT NULL,
  "model" TEXT NOT NULL,
  "vectorData" DOUBLE PRECISION[],
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "KnowledgeBaseEmbedding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."RagMatch" (
  "id" TEXT NOT NULL,
  "submissionId" TEXT NOT NULL,
  "knowledgeBaseId" TEXT NOT NULL,
  "rank" INTEGER NOT NULL,
  "score" DOUBLE PRECISION NOT NULL,
  "matchedFields" TEXT[],
  "matchReason" TEXT NOT NULL,
  "evidenceSnapshot" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RagMatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."SubmissionEvent" (
  "id" TEXT NOT NULL,
  "submissionId" TEXT NOT NULL,
  "eventType" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "payload" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SubmissionEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "KnowledgeBaseEntry_slug_key" ON "public"."KnowledgeBaseEntry"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "RagMatch_submissionId_knowledgeBaseId_key" ON "public"."RagMatch"("submissionId", "knowledgeBaseId");

-- AddForeignKey
ALTER TABLE "public"."KnowledgeBaseEmbedding"
  ADD CONSTRAINT "KnowledgeBaseEmbedding_knowledgeBaseId_fkey"
  FOREIGN KEY ("knowledgeBaseId") REFERENCES "public"."KnowledgeBaseEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."RagMatch"
  ADD CONSTRAINT "RagMatch_submissionId_fkey"
  FOREIGN KEY ("submissionId") REFERENCES "public"."Submission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."RagMatch"
  ADD CONSTRAINT "RagMatch_knowledgeBaseId_fkey"
  FOREIGN KEY ("knowledgeBaseId") REFERENCES "public"."KnowledgeBaseEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SubmissionEvent"
  ADD CONSTRAINT "SubmissionEvent_submissionId_fkey"
  FOREIGN KEY ("submissionId") REFERENCES "public"."Submission"("id") ON DELETE CASCADE ON UPDATE CASCADE;
