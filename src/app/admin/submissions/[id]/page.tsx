import { notFound } from "next/navigation";

import { ReplyForm } from "@/components/admin/reply-form";
import { VerdictForm } from "@/components/admin/verdict-form";
import { StatusBadge } from "@/components/submissions/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  addAdminNoteAction,
  regenerateInquiryDraftAction,
} from "@/lib/actions/admin";
import { getSubmissionForAdmin } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminSubmissionReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const submission = await getSubmissionForAdmin(id);

  if (!submission) {
    notFound();
  }

  const latestInquiry = submission.inquiries[0];
  const flaggedNotes = Array.isArray(submission.extractedData?.flaggedIngredientNotes)
    ? submission.extractedData.flaggedIngredientNotes
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin submission review</h1>
        <StatusBadge status={submission.status} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Uploaded images</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {submission.images.map((image: (typeof submission.images)[number]) => (
            <div className="rounded-md border p-3 text-sm" key={image.id}>
              <p className="font-medium">{image.originalFileName}</p>
              <p className="text-muted-foreground">{image.imageType.toLowerCase()}</p>
              <p className="mt-2 truncate text-xs text-muted-foreground">{image.imageUrl}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Extracted fields</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Product:</span>{" "}
              {submission.extractedData?.productName ?? "Pending"}
            </p>
            <p>
              <span className="font-medium">Brand:</span> {submission.extractedData?.brand ?? "N/A"}
            </p>
            <p>
              <span className="font-medium">UPC:</span> {submission.extractedData?.upc ?? "N/A"}
            </p>
            <p>
              <span className="font-medium">Distributor:</span>{" "}
              {submission.extractedData?.distributorName ?? "N/A"}
            </p>
            <p className="rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">
              {submission.extractedData?.ingredientsRaw ?? "N/A"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Flagged ingredients</CardTitle>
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
              <p className="text-muted-foreground">No doubtful ingredients flagged.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>RAG match results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {submission.ragMatches.length > 0 ? (
              submission.ragMatches.map((match) => (
                <div className="rounded-md border p-3" key={match.id}>
                  <p className="font-medium">{match.knowledgeBase.productName}</p>
                  <p className="text-muted-foreground">
                    {match.knowledgeBase.kbStatus.toLowerCase()} · score {match.score.toFixed(2)}
                  </p>
                  <p className="text-muted-foreground">{match.matchReason}</p>
                  <p className="mt-2">{match.knowledgeBase.notes}</p>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">No verified match found; inquiry path used.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inquiry draft</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="font-medium">Best contact email:</span>{" "}
              {submission.contactLookup?.contactEmail ?? "No contact generated"}
            </p>
            {latestInquiry ? (
              <div className="rounded-md border p-3">
                <p>
                  <span className="font-medium">To:</span> {latestInquiry.toEmail}
                </p>
                <p>
                  <span className="font-medium">Subject:</span> {latestInquiry.subject}
                </p>
                <p>
                  <span className="font-medium">Status:</span> {latestInquiry.status.toLowerCase()}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">
                  {latestInquiry.body}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground">No inquiry draft exists.</p>
            )}
            <form
              action={async () => {
                "use server";
                await regenerateInquiryDraftAction({ submissionId: submission.id });
              }}
            >
              <Button type="submit" variant="outline" size="sm">
                Regenerate draft / needs more inquiry
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Manufacturer replies</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {submission.manufacturerReplies.map(
              (reply: (typeof submission.manufacturerReplies)[number]) => (
                <div className="rounded-md border p-3 text-sm" key={reply.id}>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(reply.receivedAt)} · {reply.source.toLowerCase()}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap">{reply.body}</p>
                  {reply.summary && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Summary:</span> {reply.summary}
                    </p>
                  )}
                </div>
              ),
            )}
            {submission.manufacturerReplies.length === 0 && (
              <p className="text-sm text-muted-foreground">No reply added yet.</p>
            )}
            <ReplyForm submissionId={submission.id} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Verdict controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <VerdictForm
              submissionId={submission.id}
              defaultStatus={submission.verdict?.status}
              defaultRationale={submission.verdict?.rationale}
            />
            <form
              action={async (formData) => {
                "use server";
                await addAdminNoteAction({
                  submissionId: submission.id,
                  note: String(formData.get("note") ?? ""),
                });
              }}
              className="space-y-2 rounded-md border p-3"
            >
              <p className="text-sm font-medium">Admin note</p>
              <textarea
                name="note"
                className="min-h-16 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Add review notes or request more inquiry."
              />
              <Button type="submit" variant="outline" size="sm">
                Save note
              </Button>
            </form>
            <div className="space-y-2">
              <p className="text-sm font-medium">Case history</p>
              {submission.events.map((event) => (
                <div className="rounded-md border p-3 text-sm" key={event.id}>
                  <p className="text-xs text-muted-foreground">
                    {event.eventType} · {formatDate(event.createdAt)}
                  </p>
                  <p className="mt-1">{event.message}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
