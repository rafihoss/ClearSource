import { SubmissionStatus } from "@prisma/client";

import { statusTimeline, submissionStatusLabel } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ProgressTimeline({ status }: { status: SubmissionStatus }) {
  const currentIndex = statusTimeline.indexOf(status);

  return (
    <ol className="space-y-3">
      {statusTimeline.map((step, index) => {
        const isDone = currentIndex >= index;
        return (
          <li className="flex items-center gap-3" key={step}>
            <div
              className={cn(
                "h-2.5 w-2.5 rounded-full border",
                isDone ? "bg-primary border-primary" : "bg-muted border-border",
              )}
            />
            <span className={cn("text-sm", isDone ? "text-foreground" : "text-muted-foreground")}>
              {submissionStatusLabel[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
