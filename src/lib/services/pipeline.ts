import { InquiryStatus, Prisma, SubmissionStatus } from "@prisma/client";

import { runMockContactLookup } from "@/lib/mock/contact-lookup";
import { runMockExtraction } from "@/lib/mock/extraction";
import { prisma } from "@/lib/prisma";
import { recordSubmissionEvent } from "@/lib/services/audit";
import { flagDoubtfulIngredients } from "@/lib/services/flags";
import { generateInquiryDraft } from "@/lib/services/inquiry";
import { retrieveKnowledgeBaseMatches, isVerifiedMatch } from "@/lib/services/rag";
import { updateSubmissionStatus } from "@/lib/services/submissions";

export async function runSubmissionPipeline(submissionId: string) {
  try {
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { images: true },
    });

    if (!submission) {
      throw new Error("Submission not found.");
    }

    await recordSubmissionEvent({
      submissionId,
      eventType: "submission_received",
      message: "Submission entered pipeline.",
    });

    const extraction = await runMockExtraction({
      imageFileNames: submission.images.map((image) => image.originalFileName),
      userMessage: submission.userMessage,
    });

    const flagged = flagDoubtfulIngredients(extraction.ingredientsRaw);
    const extractionPayload = {
      ...extraction,
      flaggedIngredients: flagged.map((item) => item.ingredient),
      flaggedIngredientNotes: flagged as Prisma.InputJsonValue,
      rawExtraction: extraction.rawExtraction as Prisma.InputJsonValue,
    };

    await prisma.extractedProductData.upsert({
      where: { submissionId },
      create: {
        submissionId,
        ...extractionPayload,
      },
      update: extractionPayload,
    });

    await updateSubmissionStatus(submissionId, SubmissionStatus.EXTRACTED);
    await recordSubmissionEvent({
      submissionId,
      eventType: "extracted",
      message: "Product details extracted from uploaded images.",
      payload: {
        productName: extraction.productName,
        brand: extraction.brand,
      },
    });

    const ragResults = await retrieveKnowledgeBaseMatches({
      productName: extraction.productName,
      brand: extraction.brand,
      upc: extraction.upc,
      ingredientsRaw: extraction.ingredientsRaw,
    });

    await prisma.ragMatch.deleteMany({
      where: { submissionId },
    });

    if (ragResults.length > 0) {
      await prisma.ragMatch.createMany({
        data: ragResults.map((result, index) => ({
          submissionId,
          knowledgeBaseId: result.knowledgeBaseId,
          rank: index + 1,
          score: result.score,
          matchedFields: result.matchedFields,
          matchReason: result.matchReason,
          evidenceSnapshot: result.evidence as Prisma.InputJsonValue,
        })),
      });
    }

    await updateSubmissionStatus(submissionId, SubmissionStatus.RAG_CHECKED);
    await recordSubmissionEvent({
      submissionId,
      eventType: "rag_checked",
      message: "Verified product knowledge base checked.",
      payload: {
        resultCount: ragResults.length,
      },
    });

    if (isVerifiedMatch(ragResults)) {
      await updateSubmissionStatus(submissionId, SubmissionStatus.VERIFIED_MATCH_FOUND);
      await recordSubmissionEvent({
        submissionId,
        eventType: "verified_match_found",
        message: "A verified knowledge base match was found.",
        payload: {
          topMatch: ragResults[0]?.slug,
          topScore: ragResults[0]?.score,
        },
      });
      return;
    }

    await updateSubmissionStatus(submissionId, SubmissionStatus.NEEDS_INQUIRY);

    const lookup = await runMockContactLookup({
      brand: extraction.brand,
      distributorName: extraction.distributorName,
      visibleContactInfo: extraction.visibleContactInfo,
    });

    await prisma.contactLookupResult.upsert({
      where: { submissionId },
      create: {
        submissionId,
        ...lookup,
        contactOptions: lookup.contactOptions as Prisma.InputJsonValue,
        rawLookup: lookup.rawLookup as Prisma.InputJsonValue,
      },
      update: {
        ...lookup,
        contactOptions: lookup.contactOptions as Prisma.InputJsonValue,
        rawLookup: lookup.rawLookup as Prisma.InputJsonValue,
      },
    });

    if (!lookup.contactEmail) {
      await updateSubmissionStatus(
        submissionId,
        SubmissionStatus.FAILED,
        "No contact email options were generated.",
      );
      await recordSubmissionEvent({
        submissionId,
        eventType: "contact_lookup_failed",
        message: "No contact email options were found.",
      });
      return;
    }

    const existingInquiries = await prisma.inquiry.findMany({
      where: {
        submissionId,
        status: {
          not: InquiryStatus.SUPERSEDED,
        },
      },
    });

    if (existingInquiries.length > 0) {
      await prisma.inquiry.updateMany({
        where: { submissionId, status: { not: InquiryStatus.SUPERSEDED } },
        data: { status: InquiryStatus.SUPERSEDED },
      });
    }

    const draft = await generateInquiryDraft({
      productName: extraction.productName,
      brand: extraction.brand,
      ingredientsRaw: extraction.ingredientsRaw,
      flaggedIngredients: flagged,
      bestContactEmail: lookup.contactEmail,
    });

    await prisma.inquiry.create({
      data: {
        submissionId,
        toEmail: draft.toEmail,
        ccEmails: draft.ccEmails,
        subject: draft.subject,
        body: draft.body,
        status: InquiryStatus.READY_FOR_USER,
        isAutoGenerated: true,
      },
    });

    await updateSubmissionStatus(submissionId, SubmissionStatus.INQUIRY_DRAFTED);
    await updateSubmissionStatus(submissionId, SubmissionStatus.AWAITING_USER_SEND);

    await recordSubmissionEvent({
      submissionId,
      eventType: "inquiry_drafted",
      message: "Inquiry draft generated for user-sent workflow.",
      payload: {
        contactEmail: lookup.contactEmail,
      },
    });
  } catch (error) {
    await updateSubmissionStatus(
      submissionId,
      SubmissionStatus.FAILED,
      error instanceof Error ? error.message : "Unexpected pipeline error",
    );
  }
}

export function triggerSubmissionPipeline(submissionId: string) {
  void runSubmissionPipeline(submissionId);
}
