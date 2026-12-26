import { NewSubmissionForm } from "@/components/submissions/new-submission-form";

export default async function NewSubmissionPage({
  searchParams,
}: {
  searchParams: Promise<{ name?: string | string[] }>;
}) {
  const { name } = await searchParams;

  return (
    <section className="mx-auto max-w-2xl space-y-5 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-semibold">Request a product review</h1>
      <NewSubmissionForm defaultName={typeof name === "string" ? name.trim().slice(0, 160) : ""} />
    </section>
  );
}
