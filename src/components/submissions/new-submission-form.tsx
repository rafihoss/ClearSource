"use client";

import { ImageType } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { createSubmissionAction } from "@/lib/actions/submissions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type DraftImage = {
  imageUrl: string;
  imageType: ImageType;
  originalFileName: string;
};

export function NewSubmissionForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [userMessage, setUserMessage] = useState("");
  const [images, setImages] = useState<DraftImage[]>([]);

  const onFilesSelected = (files: FileList | null) => {
    if (!files) return;
    const items = Array.from(files).slice(0, 3).map((file, index) => ({
      imageUrl: `mock-upload://${Date.now()}-${file.name}`,
      imageType: index === 0 ? ImageType.FRONT : index === 1 ? ImageType.BACK : ImageType.OTHER,
      originalFileName: file.name,
    }));
    setImages(items);
  };

  const onSubmit = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await createSubmissionAction({
          userMessage,
          images,
        });
        router.push(`/submissions/${result.submissionId}`);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to submit.");
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>New submission</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="files">Upload product images (1-3)</Label>
          <Input
            id="files"
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => onFilesSelected(event.target.files)}
          />
          <p className="text-xs text-muted-foreground">
            MVP stores image metadata only. File storage integration is a next step.
          </p>
        </div>

        {images.length > 0 && (
          <div className="rounded-md border p-3 text-sm">
            <p className="font-medium">Selected images</p>
            <ul className="mt-2 list-disc pl-4 text-muted-foreground">
              {images.map((image) => (
                <li key={image.originalFileName}>
                  {image.originalFileName} ({image.imageType.toLowerCase()})
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="message">Optional context for reviewers</Label>
          <Textarea
            id="message"
            value={userMessage}
            onChange={(event) => setUserMessage(event.target.value)}
            placeholder="Any specific concern? e.g., enzymes source"
          />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button
          type="button"
          onClick={onSubmit}
          disabled={isPending || images.length === 0}
          className="w-full"
        >
          {isPending ? "Submitting..." : "Submit for verification"}
        </Button>
      </CardContent>
    </Card>
  );
}
