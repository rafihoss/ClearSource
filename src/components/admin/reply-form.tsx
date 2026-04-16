"use client";

import { useState, useTransition } from "react";

import { addManufacturerReplyAction } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ReplyForm({ submissionId }: { submissionId: string }) {
  const [body, setBody] = useState("");
  const [fromEmail, setFromEmail] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const onSubmit = () => {
    setError(null);
    startTransition(async () => {
      try {
        await addManufacturerReplyAction({
          submissionId,
          body,
          fromEmail,
        });
        setBody("");
        setFromEmail("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save reply");
      }
    });
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="fromEmail">From email (optional)</Label>
        <Input
          id="fromEmail"
          placeholder="support@company.com"
          value={fromEmail}
          onChange={(event) => setFromEmail(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="replyBody">Manufacturer reply</Label>
        <Textarea
          id="replyBody"
          placeholder="Paste reply body..."
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="button" onClick={onSubmit} disabled={isPending || body.length < 3}>
        {isPending ? "Saving..." : "Save reply"}
      </Button>
    </div>
  );
}
