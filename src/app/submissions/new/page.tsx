import { NewSubmissionForm } from "@/components/submissions/new-submission-form";

export const dynamic = "force-dynamic";

export default function NewSubmissionPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Create new submission</h1>
      <p className="text-sm text-muted-foreground">
        Upload product photos and submit. The app will check the verified knowledge base first,
        then generate a user-send inquiry draft only if more clarification is needed.
      </p>
      <NewSubmissionForm />
    </div>
  );
}
