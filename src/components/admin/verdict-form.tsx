"use client";

import { VerdictStatus } from "@prisma/client";
import { useState, useTransition } from "react";

import { setVerdictAction } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { halalStatusLabel } from "@/lib/constants";

export function VerdictForm({
  submissionId,
  defaultStatus,
  defaultRationale,
}: {
  submissionId: string;
  defaultStatus?: VerdictStatus;
  defaultRationale?: string;
}) {
  const [status, setStatus] = useState<VerdictStatus>(
    defaultStatus && defaultStatus !== VerdictStatus.PENDING ? defaultStatus : VerdictStatus.NEEDS_MORE_INFO,
  );
  const [rationale, setRationale] = useState(defaultRationale ?? "");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const onSubmit = () => {
    setError(null);
    startTransition(async () => {
      try {
        await setVerdictAction({
          submissionId,
          status,
          rationale,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to set verdict.");
      }
    });
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="halal-status">Halal status</Label>
        <select
          id="halal-status"
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={status}
          onChange={(event) => setStatus(event.target.value as VerdictStatus)}
        >
          <option value={VerdictStatus.APPROVED}>{halalStatusLabel(VerdictStatus.APPROVED)}</option>
          <option value={VerdictStatus.DISAPPROVED}>{halalStatusLabel(VerdictStatus.DISAPPROVED)}</option>
          <option value={VerdictStatus.NEEDS_MORE_INFO}>{halalStatusLabel(VerdictStatus.NEEDS_MORE_INFO)}</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label>Rationale</Label>
        <Textarea
          value={rationale}
          onChange={(event) => setRationale(event.target.value)}
          placeholder="State the decision basis from manufacturer response and review notes."
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="button" disabled={isPending || rationale.length < 8} onClick={onSubmit}>
        {isPending ? "Saving..." : "Set verdict"}
      </Button>
    </div>
  );
}
