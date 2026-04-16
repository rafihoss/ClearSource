import { SubmissionStatus, VerdictStatus } from "@prisma/client";

export const submissionStatusLabel: Record<SubmissionStatus, string> = {
  RECEIVED: "received",
  EXTRACTED: "extracted",
  RAG_CHECKED: "rag checked",
  VERIFIED_MATCH_FOUND: "verified match found",
  NEEDS_INQUIRY: "needs inquiry",
  INQUIRY_DRAFTED: "inquiry drafted",
  AWAITING_USER_SEND: "awaiting user send",
  AWAITING_REPLY: "awaiting reply",
  UNDER_REVIEW: "under review",
  VERDICT_SET: "verdict set",
  FAILED: "failed",
};

export const statusTimeline: SubmissionStatus[] = [
  SubmissionStatus.RECEIVED,
  SubmissionStatus.EXTRACTED,
  SubmissionStatus.RAG_CHECKED,
  SubmissionStatus.VERIFIED_MATCH_FOUND,
  SubmissionStatus.NEEDS_INQUIRY,
  SubmissionStatus.INQUIRY_DRAFTED,
  SubmissionStatus.AWAITING_USER_SEND,
  SubmissionStatus.AWAITING_REPLY,
  SubmissionStatus.UNDER_REVIEW,
  SubmissionStatus.VERDICT_SET,
];

export const verdictLabel: Record<VerdictStatus, string> = {
  APPROVED: "approved",
  DISAPPROVED: "disapproved",
  NEEDS_MORE_INFO: "needs more info",
  PENDING: "pending",
};
