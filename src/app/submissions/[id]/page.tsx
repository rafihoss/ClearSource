import { InquiryStatus, SubmissionStatus } from "@prisma/client";
import { notFound } from "next/navigation";

import { InquiryTools } from "@/components/submissions/inquiry-tools";
import { ProgressTimeline } from "@/components/submissions/progress-timeline";
import { StatusBadge } from "@/components/submissions/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSubmissionForUser } from "@/lib/data";
import { getCurrentUser } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  const submission = await getSubmissionForUser(id, user.id);

  if (!submission) {
    notFound();
  }

  const latestInquiry = submission.inquiries[0];
  const topMatch = submission.ragMatches[0];
  const flaggedNotes = Array.isArray(submission.extractedData?.flaggedIngredientNotes)
    ? submission.extractedData.flaggedIngredientNotes
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Submission details</h1>
        <StatusBadge status={submission.status} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Progress timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressTimeline status={submission.status} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Extracted product details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Name:</span>{" "}
              {submission.extractedData?.productName ?? "Pending"}
            </p>
            <p>
              <span className="font-medium">Brand:</span>{" "}
              {submission.extractedData?.brand ?? "Pending"}
            </p>
            <p>
              <span className="font-medium">UPC:</span> {submission.extractedData?.upc ?? "N/A"}
            </p>
            <p className="rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">
              {submission.extractedData?.ingredientsRaw ?? "Ingredients pending extraction"}
            </p>
          </CardContent>
        </Card>
      </div>

      {submission.status === SubmissionStatus.VERIFIED_MATCH_FOUND && topMatch ? (
        <Card>
          <CardHeader>
            <CardTitle>Verified match found</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="font-medium">Knowledge base status:</span>{" "}
              {topMatch.knowledgeBase.kbStatus.toLowerCase()}
            </p>
            <p>
              <span className="font-medium">Matched entry:</span>{" "}
              {topMatch.knowledgeBase.productName}
            </p>
            <p>
              <span className="font-medium">Similarity score:</span> {topMatch.score.toFixed(2)}
            </p>
            <p>
              <span className="font-medium">Why it matched:</span> {topMatch.matchReason}
            </p>
            {topMatch.knowledgeBase.createdAt && (
              <p>
                <span className="font-medium">Recorded:</span>{" "}
                {formatDate(topMatch.knowledgeBase.createdAt)}
              </p>
            )}
            <p className="rounded-md border p-3 text-muted-foreground">
              {topMatch.knowledgeBase.notes}
            </p>
            <div className="space-y-2">
              <p className="font-medium">Evidence</p>
              {(topMatch.evidenceSnapshot as Array<{
                snippet: string;
                source_name: string;
                source_type: string;
              }>).map((item, index) => (
                <div className="rounded-md border p-3" key={`${item.source_name}-${index}`}>
                  <p className="text-xs text-muted-foreground">
                    {item.source_name} · {item.source_type}
                  </p>
                  <p className="mt-2">{item.snippet}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Doubtful ingredients</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {flaggedNotes.length > 0 ? (
                flaggedNotes.map((item) => (
                  <div className="rounded-md border p-3" key={String((item as { ingredient: string }).ingredient)}>
                    <p className="font-medium">{String((item as { ingredient: string }).ingredient)}</p>
                    <p className="text-muted-foreground">
                      {String((item as { explanation: string }).explanation)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">No doubtful ingredients were flagged.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {Array.isArray(submission.contactLookup?.contactOptions) ? (
                submission.contactLookup.contactOptions.map((option) => (
                  <div className="rounded-md border p-3" key={String((option as { email: string }).email)}>
                    <p className="font-medium">{String((option as { email: string }).email)}</p>
                    <p className="text-muted-foreground">
                      Confidence {String((option as { confidence: number }).confidence)} ·{" "}
                      {String((option as { source: string }).source)}
                    </p>
                    <p className="text-muted-foreground">
                      {String((option as { reason: string }).reason)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">No contact options generated yet.</p>
              )}
            </CardContent>
          </Card>

          {latestInquiry && (
            <InquiryTools
              submissionId={submission.id}
              inquiry={{
                toEmail: latestInquiry.toEmail,
                subject: latestInquiry.subject,
                body: latestInquiry.body,
              }}
              canMarkSent={latestInquiry.status === InquiryStatus.READY_FOR_USER}
            />
          )}
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Manufacturer replies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {submission.manufacturerReplies.length > 0 ? (
            submission.manufacturerReplies.map(
              (reply: (typeof submission.manufacturerReplies)[number]) => (
                <div className="rounded-md border p-3" key={reply.id}>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(reply.receivedAt)} · {reply.source.toLowerCase()}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap">{reply.body}</p>
                  {reply.summary && (
                    <p className="mt-2 text-muted-foreground">
                      <span className="font-medium text-foreground">Summary:</span> {reply.summary}
                    </p>
                  )}
                </div>
              ),
            )
          ) : (
            <p className="text-muted-foreground">No manufacturer reply has been pasted yet.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Final verdict</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {submission.verdict ? (
            <>
              <p>
                <span className="font-medium">Status:</span>{" "}
                {submission.verdict.status.toLowerCase()}
              </p>
              <p>
                <span className="font-medium">Rationale:</span> {submission.verdict.rationale}
              </p>
            </>
          ) : (
            <p className="text-muted-foreground">Awaiting admin review.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
