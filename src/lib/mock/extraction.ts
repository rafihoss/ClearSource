type ExtractionInput = {
  imageFileNames: string[];
  userMessage?: string | null;
};

type ExtractionOutput = {
  productName: string;
  brand: string;
  ingredientsRaw: string;
  upc: string | null;
  distributorName: string;
  visibleContactInfo: string | null;
  extractionConfidence: number;
  rawExtraction: Record<string, unknown>;
};

const snackHints = ["cheeto", "chips", "fries", "chester", "snack"];
const cheeseHints = ["cheese", "mexican", "blend", "great", "lakes"];

export async function runMockExtraction(
  input: ExtractionInput,
): Promise<ExtractionOutput> {
  await wait(350);

  const hint = `${input.imageFileNames.join(" ")} ${input.userMessage ?? ""}`.toLowerCase();
  const isSnack = snackHints.some((item) => hint.includes(item));
  const isCheese = cheeseHints.some((item) => hint.includes(item)) || !isSnack;

  if (isSnack) {
    return {
      productName: "Neighborhood Crunchers - Cheese Corn Twists",
      brand: "Neighborhood Snacks",
      ingredientsRaw:
        "Corn meal, vegetable oil, whey, cheddar seasoning, natural flavors, enzymes.",
      upc: null,
      distributorName: "Neighborhood Snacks LLC",
      visibleContactInfo: "Questions? support@neighborhoodsnacks.example",
      extractionConfidence: 83,
      rawExtraction: {
        model: "mock-vision-v2",
        files: input.imageFileNames,
        mode: "snack",
      },
    };
  }

  return {
    productName: "Great Lakes Cheese - Mexican Blend (Fancy Shredded), 32 oz",
    brand: "Great Lakes Cheese",
    ingredientsRaw:
      "Monterey Jack Cheese (cultured pasteurized milk, salt, enzymes), Cheddar Cheese (cultured pasteurized milk, salt, enzymes, annatto), Asadero Cheese (cultured pasteurized milk, salt, enzymes), Queso Quesadilla Cheese (cultured pasteurized milk, salt, enzymes), anti-caking blend (potato starch, tapioca starch, natamycin).",
    upc: "0136514144718",
    distributorName: "Great Lakes Cheese Co., Inc.",
    visibleContactInfo: "Distributed by Great Lakes Cheese Co., Inc. Hiram, OH 44234",
    extractionConfidence: 91,
    rawExtraction: {
      model: "mock-vision-v2",
      files: input.imageFileNames,
      mode: isCheese ? "cheese" : "generic",
    },
  };
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
