"use server";

import { ImageType, InquiryStatus, ManufacturerReplySource, SubmissionStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { recordSubmissionEvent } from "@/lib/services/audit";
import { triggerSubmissionPipeline } from "@/lib/services/pipeline";
import { addManufacturerReply } from "@/lib/services/replies";
import { enforceSubmissionRateLimit } from "@/lib/services/rate-limit";
import { createSubmission } from "@/lib/services/submissions";

const imageSchema = z.object({
  imageUrl: z.string().min(1),
  imageType: z.nativeEnum(ImageType),
  originalFileName: z.string().min(1),
});

const createSubmissionSchema = z.object({
  userMessage: z.string().max(800).optional(),
  images: z.array(imageSchema).min(1).max(3),
});

const submissionIdSchema = z.object({
  submissionId: z.string().min(1),
});

const replySchema = z.object({
  submissionId: z.string().min(1),
  body: z.string().min(8),
  fromEmail: z.string().email().optional().or(z.literal("")),
});

export async function createSubmissionAction(input: unknown) {
  const user = await getCurrentUser();
  enforceSubmissionRateLimit(user.id);

  const parsed = createSubmissionSchema.parse(input);

  const submission = await createSubmission({
    userId: user.id,
    userMessage: parsed.userMessage,
    images: parsed.images,
  });

  await recordSubmissionEvent({
    submissionId: submission.id,
    eventType: "user_created_submission",
    message: "User created a new submission.",
  });

  triggerSubmissionPipeline(submission.id);
  revalidatePath("/dashboard");
  return { submissionId: submission.id };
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
