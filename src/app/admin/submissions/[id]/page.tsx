import Link from "next/link";
import { notFound } from "next/navigation";

import { VerdictForm } from "@/components/admin/verdict-form";
import { getSubmissionForAdmin } from "@/lib/data";
import { requireAdmin } from "@/lib/session";

export default async function AdminSubmissionReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const request = await getSubmissionForAdmin(id);
  if (!request) notFound();

  return (
    <section className="mx-auto max-w-2xl space-y-5 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
      <Link href="/admin" className="text-sm text-primary underline">
        Back to review requests
      </Link>
      <h1 className="text-2xl font-semibold">
        {request.extractedData?.productName ?? request.userMessage ?? "Product review"}
      </h1>
      {request.extractedData && request.userMessage && (
        <p className="text-sm text-muted-foreground">{request.userMessage}</p>
      )}
      <VerdictForm
        submissionId={request.id}
        defaultStatus={request.verdict?.status}
        defaultRationale={request.verdict?.rationale}
      />
    </section>
  );
}
