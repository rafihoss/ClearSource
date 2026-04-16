type InquiryDraftInput = {
  productName: string;
  brand?: string | null;
  ingredientsRaw: string;
  flaggedIngredients: Array<{ ingredient: string; explanation: string }>;
  bestContactEmail: string;
};

export async function generateInquiryDraft(input: InquiryDraftInput) {
  await wait(150);

  const flaggedSection =
    input.flaggedIngredients.length > 0
      ? input.flaggedIngredients
          .map(
            (flag, index) =>
              `${index + 1}. ${flag.ingredient}: ${flag.explanation}`,
          )
          .join("\n")
      : "1. No flagged ingredients were detected, but ingredient verification is still requested.";

  return {
    toEmail: input.bestContactEmail,
    ccEmails: [],
    subject: `Ingredient verification request for ${input.productName}`,
    body: `Hello,\n\nI am requesting ingredient clarification for ${input.productName}${input.brand ? ` by ${input.brand}` : ""}.\n\nLabel ingredients:\n${input.ingredientsRaw}\n\nPlease help clarify the following:\n${flaggedSection}\n\nCould you confirm whether any flagged enzymes, cultures, flavors, emulsifiers, carriers, or processing aids are animal-derived, and whether alcohol-based solvents are used during processing?\n\nThank you for your help.`,
  };
}

export function buildMailtoLink(input: {
  toEmail: string;
  subject: string;
  body: string;
}) {
  const params = new URLSearchParams({
    subject: input.subject,
    body: input.body,
  });

  return `mailto:${encodeURIComponent(input.toEmail)}?${params.toString()}`;
}

export function buildGmailComposeLink(input: {
  toEmail: string;
  subject: string;
  body: string;
}) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: input.toEmail,
    su: input.subject,
    body: input.body,
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
