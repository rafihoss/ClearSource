import { ManufacturerReplySource } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

import { addManufacturerReply } from "@/lib/services/replies";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const submissionId = body.submissionId as string | undefined;
  const replyText = body.replyText as string | undefined;
  const fromEmail = body.fromEmail as string | undefined;

  if (!submissionId || !replyText) {
    return NextResponse.json(
      { error: "submissionId and replyText are required" },
      { status: 400 },
    );
  }

  const reply = await addManufacturerReply({
    submissionId,
    body: replyText,
    fromEmail,
    source: ManufacturerReplySource.IMPORTED,
  });

  return NextResponse.json({ ok: true, replyId: reply.id });
}
