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

export function halalStatusLabel(status: string) {
  switch (status.toUpperCase()) {
    case "APPROVED":
      return "Halal";
    case "DISAPPROVED":
      return "Not halal";
    default:
      return "Doubtful";
  }
}

export function verdictHalalStatus(status?: VerdictStatus) {
  return status && status !== VerdictStatus.PENDING ? halalStatusLabel(status) : null;
}
