import Link from "next/link";
import { ArrowRight, MailCheck, ShieldCheck, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="grid gap-6 rounded-2xl border bg-white/80 p-8 shadow-sm md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <p className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
            MVP Ingredient Verification Assistant
          </p>
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">
            Faster product verification workflow for volunteer reviewers
          </h1>
          <p className="max-w-xl text-muted-foreground">
            Users upload product photos. The app extracts ingredients, checks a verified product
            knowledge base, surfaces evidence when a match exists, and drafts a user-sent inquiry
            only when more manufacturer clarification is needed.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/submissions/new">
              <Button>
                Start a submission <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">Open dashboard</Button>
            </Link>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="mb-3 text-sm font-semibold">Automation flow</p>
          <ol className="space-y-2 text-sm text-muted-foreground">
            <li>1. Upload images and submit</li>
            <li>2. Extract + run verified KB retrieval</li>
            <li>3. Show evidence or draft a user-sent inquiry</li>
            <li>4. Paste manufacturer reply and track review</li>
            <li>5. Admin sets final verdict</li>
          </ol>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" /> AI-assisted extraction
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            OCR/vision and ingredient flagging are mocked now, but the service boundary is ready for
            real providers.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MailCheck className="h-4 w-4 text-primary" /> Verified KB + draft assist
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            The app checks verified product guidance first. If no reliable match is found, it
            drafts an inquiry with copy, mailto, and Gmail-compose helpers for the user to send.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-primary" /> Admin-final decisions
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            The app never issues automatic religious rulings. Admin verdict is mandatory and fully
            auditable.
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
