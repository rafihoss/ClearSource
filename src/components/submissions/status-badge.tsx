import { SubmissionStatus } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { submissionStatusLabel } from "@/lib/constants";

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  const variant =
    status === SubmissionStatus.FAILED
      ? "destructive"
      : status === SubmissionStatus.VERDICT_SET
        ? "default"
        : "secondary";

  return <Badge variant={variant}>{submissionStatusLabel[status]}</Badge>;
}
