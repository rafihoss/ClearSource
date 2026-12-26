import { SubmissionStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export async function createProductReviewRequest(userId: string, productName: string) {
  return prisma.submission.create({
    data: {
      userId,
      userMessage: productName,
      status: SubmissionStatus.RECEIVED,
      events: {
        create: {
          eventType: "product_review_requested",
          message: "User requested a product review.",
        },
      },
    },
    select: { id: true },
  });
}

export async function updateSubmissionStatus(
  submissionId: string,
  status: SubmissionStatus,
  failedReason?: string,
) {
  return prisma.submission.update({
    where: { id: submissionId },
    data: {
      status,
      failedReason: status === SubmissionStatus.FAILED ? failedReason : null,
    },
  });
}
