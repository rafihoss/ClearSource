export async function summarizeMockReply(replyBody: string): Promise<string> {
  await wait(250);

  const normalized = replyBody.toLowerCase();
  const summaryParts: string[] = [];

  if (normalized.includes("microbial")) {
    summaryParts.push("Manufacturer indicates microbial source for key enzymes.");
  }

  if (normalized.includes("animal")) {
    summaryParts.push(
      "Reply references animal-derived considerations and should be reviewed manually.",
    );
  }

  if (normalized.includes("alcohol")) {
    summaryParts.push("Reply addresses alcohol usage during processing.");
  }

  if (summaryParts.length === 0) {
    summaryParts.push(
      "Reply received. Admin should manually review details before final verdict.",
    );
  }

  return summaryParts.join(" ");
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
