import Link from "next/link";

import { StatusBadge } from "@/components/submissions/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getUserSubmissions } from "@/lib/data";
import { getCurrentUser } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const submissions = await getUserSubmissions(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Your submissions</h1>
          <p className="text-sm text-muted-foreground">
            Track verified matches, inquiry drafts, reply review, and final verdict updates.
          </p>
        </div>
        <Link href="/submissions/new">
          <Button>New submission</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent cases</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2">Submitted</th>
                  <th className="pb-2">Product</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Verdict</th>
                  <th className="pb-2"></th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission: (typeof submissions)[number]) => (
                  <tr className="border-b" key={submission.id}>
                    <td className="py-3">{formatDate(submission.submittedAt)}</td>
                    <td className="py-3">
                      {submission.extractedData?.productName ?? "Pending extraction"}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={submission.status} />
                    </td>
                    <td className="py-3">
                      {submission.verdict?.status.toLowerCase() ?? "pending"}
                    </td>
                    <td className="py-3 text-right">
                      <Link href={`/submissions/${submission.id}`} className="text-primary hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
                {submissions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-muted-foreground">
                      No submissions yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
