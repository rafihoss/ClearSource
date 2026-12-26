import { prisma } from "@/lib/prisma";

const reviewFields = {
  extractedData: { select: { productName: true } },
  verdict: { select: { status: true, rationale: true } },
};

export async function getAllSubmissionsForAdmin() {
  return prisma.submission.findMany({
    include: { ...reviewFields, user: { select: { email: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getSubmissionForAdmin(submissionId: string) {
  return prisma.submission.findUnique({
    where: { id: submissionId },
    include: reviewFields,
  });
}
