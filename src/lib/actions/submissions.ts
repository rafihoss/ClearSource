"use server";

import { auth } from "@clerk/nextjs/server";
import { InquiryStatus, ManufacturerReplySource, SubmissionStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isClerkConfigured } from "@/lib/clerk";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { recordSubmissionEvent } from "@/lib/services/audit";
import { addManufacturerReply } from "@/lib/services/replies";
import { enforceSubmissionRateLimit } from "@/lib/services/rate-limit";
import { createProductReviewRequest } from "@/lib/services/submissions";

type ReviewRequestState = {
  productName: string;
  error?: string;
  success?: boolean;
};

const productNameSchema = z.string().trim().min(1).max(160);

const submissionIdSchema = z.object({
  submissionId: z.string().min(1),
});

const replySchema = z.object({
  submissionId: z.string().min(1),
  body: z.string().min(8),
  fromEmail: z.string().email().optional().or(z.literal("")),
});

export async function requestProductReviewAction(
  _previousState: ReviewRequestState,
  formData: FormData,
): Promise<ReviewRequestState> {
  const productName = productNameSchema.safeParse(formData.get("productName"));
  if (!productName.success) {
    return { productName: "", error: "Enter a product name of up to 160 characters." };
  }

  if (isClerkConfigured()) {
    await auth.protect();
  }

  try {
    const user = await getCurrentUser();
    enforceSubmissionRateLimit(user.id);
    await createProductReviewRequest(user.id, productName.data);
    return { productName: productName.data, success: true };
  } catch {
    return { productName: productName.data, error: "Could not submit your request. Try again in a moment." };
  }
}

export async function markInquirySentByUserAction(input: unknown) {
  const user = await getCurrentUser();
  const parsed = submissionIdSchema.parse(input);

  const submission = await prisma.submission.findFirst({
    where: {
      id: parsed.submissionId,
      userId: user.id,
    },
    include: {
      inquiries: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!submission) {
    throw new Error("Submission not found.");
  }

  const latestInquiry = submission.inquiries[0];

  if (!latestInquiry) {
    throw new Error("No inquiry draft exists for this submission.");
  }

  await prisma.inquiry.update({
    where: { id: latestInquiry.id },
    data: {
      status: InquiryStatus.USER_MARKED_SENT,
      userMarkedSentAt: new Date(),
    },
  });

  await prisma.submission.update({
    where: { id: parsed.submissionId },
    data: { status: SubmissionStatus.AWAITING_REPLY },
  });

  await recordSubmissionEvent({
    submissionId: parsed.submissionId,
    eventType: "user_marked_inquiry_sent",
    message: "User marked the drafted inquiry as sent outside the app.",
  });

  revalidatePath(`/submissions/${parsed.submissionId}`);
  revalidatePath(`/admin/submissions/${parsed.submissionId}`);
}

export async function addUserManufacturerReplyAction(input: unknown) {
  const user = await getCurrentUser();
  const parsed = replySchema.parse(input);

  const submission = await prisma.submission.findFirst({
    where: {
      id: parsed.submissionId,
      userId: user.id,
    },
    select: { id: true },
  });

  if (!submission) {
    throw new Error("Submission not found.");
  }

  await addManufacturerReply({
    submissionId: parsed.submissionId,
    body: parsed.body,
    fromEmail: parsed.fromEmail || undefined,
    source: ManufacturerReplySource.USER_PROVIDED,
  });

  await recordSubmissionEvent({
    submissionId: parsed.submissionId,
    eventType: "user_pasted_reply",
    message: "User pasted a manufacturer reply into the submission.",
  });

  revalidatePath(`/submissions/${parsed.submissionId}`);
  revalidatePath(`/admin/submissions/${parsed.submissionId}`);
}
