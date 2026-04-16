type GenerateInquiryInput = {
  productName: string;
  ingredientsRaw: string;
  flaggedIngredients: string[];
  toEmail: string;
};

export type InquiryDraft = {
  toEmail: string;
  subject: string;
  body: string;
};

export async function generateMockInquiryEmail(
  input: GenerateInquiryInput,
): Promise<InquiryDraft> {
  await wait(300);

  const bullets = input.flaggedIngredients
    .map((ingredient) => `- ${ingredient}`)
    .join("\n");

  return {
    toEmail: input.toEmail,
    subject: `Ingredient Verification Inquiry: ${input.productName}`,
    body: `Hello,\n\nI am writing to request clarification about ${input.productName}.\n\nFlagged ingredients for clarification:\n${bullets || "- None"}\n\nCould you please confirm:\n1) Source and processing details of the flagged ingredients (microbial, plant, or animal-derived).\n2) Whether any animal-derived carriers/processing aids are used.\n3) Whether alcohol-based solvents are used in processing.\n\nLabel text reviewed:\n${input.ingredientsRaw}\n\nThank you for your help.`,
  };
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
