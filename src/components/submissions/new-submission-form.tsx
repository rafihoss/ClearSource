"use client";

import Link from "next/link";
import { useActionState } from "react";

import { requestProductReviewAction } from "@/lib/actions/submissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function NewSubmissionForm({ defaultName }: { defaultName: string }) {
  const [state, submit, pending] = useActionState(requestProductReviewAction, {
    productName: defaultName,
  });

  if (state.success) {
    return (
      <div className="space-y-4">
        <p role="status">Your request for {state.productName} was submitted.</p>
        <Link href="/" className="text-sm text-primary underline">
          Back to product search
        </Link>
      </div>
    );
  }

  return (
    <form action={submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="requested-product">Product name</Label>
        <Input
          id="requested-product"
          name="productName"
          defaultValue={state.productName}
          placeholder="Brand and exact product name"
          maxLength={160}
          required
          aria-describedby={state.error ? "review-request-error" : undefined}
        />
      </div>
      {state.error && (
        <p id="review-request-error" role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Submitting..." : "Submit request"}
      </Button>
    </form>
  );
}
