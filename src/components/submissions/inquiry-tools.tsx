"use client";

import { useState, useTransition } from "react";

import {
  addUserManufacturerReplyAction,
  markInquirySentByUserAction,
} from "@/lib/actions/submissions";
import { buildGmailComposeLink, buildMailtoLink } from "@/lib/services/inquiry";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type InquiryToolsProps = {
  submissionId: string;
  inquiry: {
    toEmail: string;
    subject: string;
    body: string;
  };
  canMarkSent: boolean;
};

export function InquiryTools({ submissionId, inquiry, canMarkSent }: InquiryToolsProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied">("idle");
  const [replyBody, setReplyBody] = useState("");
  const [fromEmail, setFromEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const mailtoLink = buildMailtoLink(inquiry);
  const gmailLink = buildGmailComposeLink(inquiry);

  const copyDraft = async () => {
    await navigator.clipboard.writeText(
      `To: ${inquiry.toEmail}\nSubject: ${inquiry.subject}\n\n${inquiry.body}`,
    );
    setCopyState("copied");
    setTimeout(() => setCopyState("idle"), 1800);
  };

  const markSent = () => {
    setError(null);
    startTransition(async () => {
      try {
        await markInquirySentByUserAction({ submissionId });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not update status.");
      }
    });
  };

  const submitReply = () => {
    setError(null);
    startTransition(async () => {
      try {
        await addUserManufacturerReplyAction({
          submissionId,
          body: replyBody,
          fromEmail,
        });
        setReplyBody("");
        setFromEmail("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not save reply.");
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Send it yourself</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={copyDraft}>
            {copyState === "copied" ? "Copied" : "Copy email"}
          </Button>
          <Button type="button" variant="outline" onClick={() => window.location.assign(mailtoLink)}>
            Open email client
          </Button>
          <Button type="button" variant="outline" onClick={() => window.open(gmailLink, "_blank", "noopener,noreferrer")}>
            Open Gmail compose
          </Button>
          {canMarkSent && (
            <Button type="button" onClick={markSent} disabled={isPending}>
              I sent this inquiry
            </Button>
          )}
        </div>

        <div className="space-y-2 rounded-md border p-4 text-sm">
          <p>
            <span className="font-medium">To:</span> {inquiry.toEmail}
          </p>
          <p>
            <span className="font-medium">Subject:</span> {inquiry.subject}
          </p>
          <p className="whitespace-pre-wrap text-muted-foreground">{inquiry.body}</p>
        </div>

        <div className="space-y-3 rounded-md border p-4">
          <p className="text-sm font-medium">Paste manufacturer reply</p>
          <div className="space-y-2">
            <Label htmlFor="replyFrom">From email (optional)</Label>
            <Input
              id="replyFrom"
              value={fromEmail}
              onChange={(event) => setFromEmail(event.target.value)}
              placeholder="consumercare@brand.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="replyBody">Reply body</Label>
            <Textarea
              id="replyBody"
              value={replyBody}
              onChange={(event) => setReplyBody(event.target.value)}
              placeholder="Paste the company reply here."
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="button" onClick={submitReply} disabled={isPending || replyBody.length < 8}>
            Save reply
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
