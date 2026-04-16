import { prisma } from "@/lib/prisma";

const ragInclude = {
  include: {
    knowledgeBase: true,
  },
  orderBy: {
    rank: "asc" as const,
  },
};

export async function getUserSubmissions(userId: string) {
  return prisma.submission.findMany({
    where: { userId },
    include: {
      extractedData: true,
      verdict: true,
      ragMatches: ragInclude,
      inquiries: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getSubmissionForUser(submissionId: string, userId: string) {
  return prisma.submission.findFirst({
    where: { id: submissionId, userId },
    include: {
      images: true,
      extractedData: true,
      contactLookup: true,
      ragMatches: ragInclude,
      inquiries: { orderBy: { createdAt: "desc" } },
      manufacturerReplies: { orderBy: { createdAt: "desc" } },
      verdict: {
        include: {
          admin: true,
        },
      },
      adminNotes: {
        include: { admin: true },
        orderBy: { createdAt: "desc" },
      },
      events: {
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function getAllSubmissionsForAdmin() {
  return prisma.submission.findMany({
    include: {
      user: true,
      extractedData: true,
      verdict: true,
      ragMatches: {
        include: {
          knowledgeBase: true,
        },
        orderBy: { rank: "asc" },
        take: 1,
      },
      inquiries: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getSubmissionForAdmin(submissionId: string) {
  return prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      user: true,
      images: true,
      extractedData: true,
      contactLookup: true,
      ragMatches: ragInclude,
      inquiries: { orderBy: { createdAt: "desc" } },
      manufacturerReplies: { orderBy: { createdAt: "desc" } },
      verdict: {
        include: {
          admin: true,
        },
      },
      adminNotes: {
        include: { admin: true },
        orderBy: { createdAt: "desc" },
      },
      events: {
        orderBy: { createdAt: "desc" },
      },
    },
  });
}
