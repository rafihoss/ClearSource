import { ManufacturerReplySource, SubmissionStatus, VerdictStatus } from "@prisma/client";

import { summarizeMockReply } from "@/lib/mock/reply-summary";
import { prisma } from "@/lib/prisma";

export async function addManufacturerReply(input: {
  submissionId: string;
  body: string;
  fromEmail?: string;
  source?: ManufacturerReplySource;
}) {
  const summary = await summarizeMockReply(input.body);

  const reply = await prisma.manufacturerReply.create({
    data: {
      submissionId: input.submissionId,
      body: input.body,
      fromEmail: input.fromEmail,
      source: input.source ?? ManufacturerReplySource.ADMIN_PROVIDED,
      summary,
    },
  });

  await prisma.submission.update({
    where: { id: input.submissionId },
    data: { status: SubmissionStatus.UNDER_REVIEW },
  });

  return reply;
}

export async function setSubmissionVerdict(input: {
  submissionId: string;
  adminId: string;
  status: VerdictStatus;
  rationale: string;
}) {
  const verdict = await prisma.verdict.upsert({
    where: { submissionId: input.submissionId },
    create: {
      submissionId: input.submissionId,
      adminId: input.adminId,
      status: input.status,
      rationale: input.rationale,
    },
    update: {
      adminId: input.adminId,
      status: input.status,
      rationale: input.rationale,
    },
  });

  await prisma.submission.update({
    where: { id: input.submissionId },
    data: {
      status: SubmissionStatus.VERDICT_SET,
    },
  });

  return verdict;
}
