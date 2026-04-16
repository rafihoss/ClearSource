import Link from "next/link";

import { StatusBadge } from "@/components/submissions/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllSubmissionsForAdmin } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const submissions = await getAllSubmissionsForAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Review extraction output, verified KB matches, user-pasted replies, and final verdicts.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All submissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2">Date</th>
                  <th className="pb-2">User</th>
                  <th className="pb-2">Product</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Verdict</th>
                  <th className="pb-2"></th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission: (typeof submissions)[number]) => (
                  <tr className="border-b" key={submission.id}>
                    <td className="py-3">{formatDate(submission.createdAt)}</td>
                    <td className="py-3">{submission.user.email}</td>
                    <td className="py-3">
                      {submission.extractedData?.productName ?? "Pending extraction"}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={submission.status} />
                    </td>
                    <td className="py-3">{submission.verdict?.status.toLowerCase() ?? "pending"}</td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/admin/submissions/${submission.id}`}
                        className="text-primary hover:underline"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
