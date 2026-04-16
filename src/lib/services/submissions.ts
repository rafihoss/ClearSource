import { ImageType, SubmissionStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type CreateSubmissionInput = {
  userId: string;
  userMessage?: string;
  images: Array<{
    imageUrl: string;
    imageType: ImageType;
    originalFileName: string;
  }>;
};

export async function createSubmission(input: CreateSubmissionInput) {
  return prisma.submission.create({
    data: {
      userId: input.userId,
      userMessage: input.userMessage,
      status: SubmissionStatus.RECEIVED,
      images: {
        create: input.images,
      },
    },
    include: {
      images: true,
    },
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
