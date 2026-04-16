type ContactLookupInput = {
  brand?: string | null;
  distributorName?: string | null;
  visibleContactInfo?: string | null;
};

export type ContactLookupOutput = {
  contactEmail: string | null;
  source: string;
  confidence: number;
  lookupNotes: string;
  contactOptions: Array<{
    email: string;
    confidence: number;
    source: string;
    reason: string;
  }>;
  rawLookup: Record<string, unknown>;
};

export async function runMockContactLookup(
  input: ContactLookupInput,
): Promise<ContactLookupOutput> {
  await wait(250);

  const hint = `${input.brand ?? ""} ${input.distributorName ?? ""} ${input.visibleContactInfo ?? ""}`.toLowerCase();

  if (hint.includes("great lakes")) {
    const options = [
      {
        email: "glcconsumercare@greatlakescheese.com",
        confidence: 91,
        source: "mock_brand_directory",
        reason: "Matched known support mailbox for Great Lakes Cheese.",
      },
      {
        email: "hello@greatlakescheese.com",
        confidence: 67,
        source: "mock_website_contact",
        reason: "Generic company mailbox from mock directory.",
      },
    ];

    return {
      contactEmail: options[0].email,
      source: options[0].source,
      confidence: options[0].confidence,
      lookupNotes: "Using the highest-confidence manufacturer contact match.",
      contactOptions: options,
      rawLookup: {
        candidateCount: options.length,
      },
    };
  }

  const options = [
    {
      email: "quality@manufacturer.example",
      confidence: 54,
      source: "mock_generic_lookup",
      reason: "Generic manufacturer quality mailbox guess.",
    },
    {
      email: "support@manufacturer.example",
      confidence: 46,
      source: "mock_generic_lookup",
      reason: "Fallback support mailbox guess.",
    },
  ];

  return {
    contactEmail: options[0].email,
    source: options[0].source,
    confidence: options[0].confidence,
    lookupNotes: "No verified brand-specific contact found; using fallback options.",
    contactOptions: options,
    rawLookup: {
      candidateCount: options.length,
    },
  };
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
