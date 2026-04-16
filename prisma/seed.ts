import {
  ImageType,
  InquiryStatus,
  ManufacturerReplySource,
  PrismaClient,
  SubmissionStatus,
  UserRole,
  VerdictStatus,
} from "@prisma/client";

import { importKnowledgeBase } from "../src/lib/services/kb-import";

const prisma = new PrismaClient();

async function main() {
  await prisma.submissionEvent.deleteMany();
  await prisma.ragMatch.deleteMany();
  await prisma.knowledgeBaseEmbedding.deleteMany();
  await prisma.knowledgeBaseEntry.deleteMany();
  await prisma.adminNote.deleteMany();
  await prisma.verdict.deleteMany();
  await prisma.manufacturerReply.deleteMany();
  await prisma.inquiry.deleteMany();
  await prisma.contactLookupResult.deleteMany();
  await prisma.extractedProductData.deleteMany();
  await prisma.submissionImage.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.user.deleteMany();

  await importKnowledgeBase(prisma);

  const admin = await prisma.user.create({
    data: {
      clerkId: "clerk_admin_demo",
      email: "admin@zabihaguide.local",
      fullName: "Zabiha Guide Admin",
      role: UserRole.ADMIN,
    },
  });

  const userA = await prisma.user.create({
    data: {
      clerkId: "clerk_user_demo_1",
      email: "user1@example.com",
      fullName: "User One",
      role: UserRole.USER,
    },
  });

  const userB = await prisma.user.create({
    data: {
      clerkId: "clerk_user_demo_2",
      email: "user2@example.com",
      fullName: "User Two",
      role: UserRole.USER,
    },
  });

  const greatLakesRule = await prisma.knowledgeBaseEntry.findUniqueOrThrow({
    where: { slug: "great-lakes-cheese-general-rule" },
  });

  const processedCheeseRule = await prisma.knowledgeBaseEntry.findUniqueOrThrow({
    where: { slug: "sargento-processed-american-cheese-rule" },
  });

  const cheetosEntry = await prisma.knowledgeBaseEntry.findUniqueOrThrow({
    where: { slug: "cheetos-crunchy-cheese-flavored-snacks" },
  });

  const verifiedMatchSubmission = await prisma.submission.create({
    data: {
      userId: userA.id,
      status: SubmissionStatus.VERIFIED_MATCH_FOUND,
      userMessage: "Great Lakes shredded cheese with enzymes on the label.",
      images: {
        create: [
          {
            imageUrl: "https://example.com/mock/great-lakes-front.jpg",
            imageType: ImageType.FRONT,
            originalFileName: "great-lakes-cheese-front.jpg",
          },
          {
            imageUrl: "https://example.com/mock/great-lakes-back.jpg",
            imageType: ImageType.BACK,
            originalFileName: "great-lakes-cheese-back.jpg",
          },
        ],
      },
      extractedData: {
        create: {
          productName: "Great Lakes Cheese - Mexican Blend (Fancy Shredded), 32 oz",
          brand: "Great Lakes Cheese",
          ingredientsRaw:
            "Monterey Jack Cheese (cultured pasteurized milk, salt, enzymes), Cheddar Cheese (cultured pasteurized milk, salt, enzymes, annatto), Asadero Cheese (cultured pasteurized milk, salt, enzymes), Queso Quesadilla Cheese (cultured pasteurized milk, salt, enzymes), anti-caking blend (potato starch, tapioca starch, natamycin).",
          upc: "0136514144718",
          distributorName: "Great Lakes Cheese Co., Inc.",
          visibleContactInfo: "Distributed by Great Lakes Cheese Co., Inc. Hiram, OH 44234",
          flaggedIngredients: ["enzymes", "natamycin"],
          flaggedIngredientNotes: [
            {
              ingredient: "enzymes",
              explanation:
                "Enzymes in cheese can be microbial, plant-based, or animal-derived, so clarification is usually required.",
            },
            {
              ingredient: "natamycin",
              explanation:
                "Natamycin is commonly microbial, but carriers or processing solvents may still need follow-up.",
            },
          ],
          extractionConfidence: 91,
          rawExtraction: { model: "mock-vision-v2" },
        },
      },
      ragMatches: {
        create: {
          knowledgeBaseId: greatLakesRule.id,
          rank: 1,
          score: 0.88,
          matchedFields: ["product_name", "brand", "ingredients_tags"],
          matchReason:
            "policy_rule conditional match via product_name, brand, ingredients_tags; similarity 0.88.",
          evidenceSnapshot: greatLakesRule.evidence,
        },
      },
      events: {
        createMany: {
          data: [
            {
              eventType: "submission_received",
              message: "Submission entered pipeline.",
            },
            {
              eventType: "verified_match_found",
              message: "A verified knowledge base match was found.",
            },
          ],
        },
      },
    },
  });

  const needsInquirySubmission = await prisma.submission.create({
    data: {
      userId: userB.id,
      status: SubmissionStatus.AWAITING_USER_SEND,
      userMessage: "Unknown cheese snack from local market.",
      images: {
        create: [
          {
            imageUrl: "https://example.com/mock/unknown-snack.jpg",
            imageType: ImageType.FRONT,
            originalFileName: "mystery-snack.jpg",
          },
        ],
      },
      extractedData: {
        create: {
          productName: "Neighborhood Crunchers - Cheese Corn Twists",
          brand: "Neighborhood Snacks",
          ingredientsRaw:
            "Corn meal, vegetable oil, whey, cheddar seasoning, natural flavors, enzymes.",
          upc: null,
          distributorName: "Neighborhood Snacks LLC",
          visibleContactInfo: "Questions? support@neighborhoodsnacks.example",
          flaggedIngredients: ["natural flavors", "enzymes"],
          flaggedIngredientNotes: [
            {
              ingredient: "natural flavors",
              explanation:
                "Natural flavors can include hidden processing aids or animal-derived components.",
            },
            {
              ingredient: "enzymes",
              explanation:
                "Enzymes may be microbial or animal-derived and should be clarified by the manufacturer.",
            },
          ],
          extractionConfidence: 83,
          rawExtraction: { model: "mock-vision-v2" },
        },
      },
      contactLookup: {
        create: {
          contactEmail: "quality@manufacturer.example",
          source: "mock_generic_lookup",
          confidence: 54,
          lookupNotes: "No verified brand-specific contact found; using fallback options.",
          contactOptions: [
            {
              email: "quality@manufacturer.example",
              confidence: 54,
              source: "mock_generic_lookup",
              reason: "Generic manufacturer quality mailbox guess.",
            },
            {
              email: "support@manufacturer.example",
              confidence: 46,
              source: "mock_generic_lookup",
              reason: "Fallback support mailbox guess.",
            },
          ],
          rawLookup: { candidateCount: 2 },
        },
      },
      inquiries: {
        create: {
          toEmail: "quality@manufacturer.example",
          ccEmails: [],
          subject: "Ingredient verification request for Neighborhood Crunchers - Cheese Corn Twists",
          body:
            "Hello,\n\nI am requesting ingredient clarification for Neighborhood Crunchers - Cheese Corn Twists by Neighborhood Snacks.\n\nLabel ingredients:\nCorn meal, vegetable oil, whey, cheddar seasoning, natural flavors, enzymes.\n\nPlease help clarify the following:\n1. natural flavors: Natural flavors can include hidden processing aids or animal-derived components.\n2. enzymes: Enzymes may be microbial or animal-derived and should be clarified by the manufacturer.\n\nCould you confirm whether any flagged enzymes, cultures, flavors, emulsifiers, carriers, or processing aids are animal-derived, and whether alcohol-based solvents are used during processing?\n\nThank you for your help.",
          status: InquiryStatus.READY_FOR_USER,
          isAutoGenerated: true,
        },
      },
      events: {
        createMany: {
          data: [
            {
              eventType: "rag_checked",
              message: "Verified product knowledge base checked with no strong match.",
            },
            {
              eventType: "inquiry_drafted",
              message: "Inquiry draft generated for user-sent workflow.",
            },
          ],
        },
      },
    },
  });

  const reviewSubmission = await prisma.submission.create({
    data: {
      userId: userA.id,
      status: SubmissionStatus.UNDER_REVIEW,
      userMessage: "Please review processed cheese status.",
      images: {
        create: [
          {
            imageUrl: "https://example.com/mock/sargento-american.jpg",
            imageType: ImageType.FRONT,
            originalFileName: "sargento-processed-american.jpg",
          },
        ],
      },
      extractedData: {
        create: {
          productName: "Sargento American Cheese Slices",
          brand: "Sargento",
          ingredientsRaw:
            "Pasteurized process American cheese, milk, cultures, enzymes, emulsifiers.",
          upc: null,
          distributorName: "Sargento Foods Inc.",
          visibleContactInfo: null,
          flaggedIngredients: ["enzymes"],
          flaggedIngredientNotes: [
            {
              ingredient: "enzymes",
              explanation:
                "Processed American cheese can use animal-derived enzymes or rennet depending on the product style.",
            },
          ],
          extractionConfidence: 87,
          rawExtraction: { model: "mock-vision-v2" },
        },
      },
      ragMatches: {
        create: [
          {
            knowledgeBaseId: processedCheeseRule.id,
            rank: 1,
            score: 0.84,
            matchedFields: ["product_name", "brand", "notes"],
            matchReason:
              "policy_rule conditional match via product_name, brand, notes; similarity 0.84.",
            evidenceSnapshot: processedCheeseRule.evidence,
          },
          {
            knowledgeBaseId: cheetosEntry.id,
            rank: 2,
            score: 0.18,
            matchedFields: ["category"],
            matchReason: "low-confidence snack overlap; similarity 0.18.",
            evidenceSnapshot: cheetosEntry.evidence,
          },
        ],
      },
      inquiries: {
        create: {
          toEmail: "consumerrelations@sargento.example",
          ccEmails: [],
          subject: "Ingredient verification request for Sargento American Cheese Slices",
          body:
            "Hello,\n\nPlease clarify whether the enzymes used in this processed American cheese are microbial or animal-derived.\n\nThank you.",
          status: InquiryStatus.USER_MARKED_SENT,
          isAutoGenerated: true,
          userMarkedSentAt: new Date("2026-03-20T15:10:00.000Z"),
        },
      },
      manufacturerReplies: {
        create: {
          source: ManufacturerReplySource.USER_PROVIDED,
          fromEmail: "consumerrelations@sargento.example",
          subject: "RE: Ingredient verification request",
          body:
            "Our processed American cheese products should not be assumed to use microbial enzymes. Please refer to product-specific sourcing guidance.",
          summary:
            "Reply does not confirm microbial source and keeps processed American cheese in a caution state.",
          receivedAt: new Date("2026-03-22T13:20:00.000Z"),
        },
      },
      adminNotes: {
        create: {
          adminId: admin.id,
          note: "Reply pasted by user. Needs verdict after final review.",
        },
      },
      events: {
        createMany: {
          data: [
            {
              eventType: "user_marked_inquiry_sent",
              message: "User marked the inquiry as sent outside the app.",
            },
            {
              eventType: "user_pasted_reply",
              message: "User pasted a manufacturer reply into the submission.",
            },
          ],
        },
      },
    },
  });

  await prisma.verdict.create({
    data: {
      submissionId: verifiedMatchSubmission.id,
      adminId: admin.id,
      status: VerdictStatus.APPROVED,
      rationale:
        "Matched an existing scholar-approved Great Lakes guidance record with enzyme-related evidence.",
    },
  });

  await prisma.submission.update({
    where: { id: verifiedMatchSubmission.id },
    data: { status: SubmissionStatus.VERDICT_SET },
  });

  await prisma.submissionEvent.create({
    data: {
      submissionId: verifiedMatchSubmission.id,
      eventType: "verdict_set",
      message: "Admin set final verdict to approved.",
    },
  });

  await prisma.adminNote.create({
    data: {
      submissionId: reviewSubmission.id,
      adminId: admin.id,
      note: "Consider keeping this disapproved due to processed cheese policy risk.",
    },
  });

  await prisma.submissionEvent.create({
    data: {
      submissionId: needsInquirySubmission.id,
      eventType: "awaiting_user_send",
      message: "User should send the generated inquiry outside the app.",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
