import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export async function recordSubmissionEvent(input: {
  submissionId: string;
  eventType: string;
  message: string;
  payload?: Prisma.InputJsonValue | null;
}) {
  await prisma.submissionEvent.create({
    data: {
      submissionId: input.submissionId,
      eventType: input.eventType,
      message: input.message,
      payload: input.payload ?? undefined,
    },
  });
}
