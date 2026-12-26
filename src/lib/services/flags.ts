export type FlaggedIngredient = {
  ingredient: string;
  explanation: string;
};

const rules: Array<{ ingredient: string; explanation: string }> = [
  {
    ingredient: "enzymes",
    explanation:
      "Enzymes in cheese can be microbial, plant-based, or animal-derived, so researchers usually require clarification.",
  },
  {
    ingredient: "rennet",
    explanation:
      "Rennet can come from animal or microbial sources and should be verified when the source is not explicit.",
  },
  {
    ingredient: "natamycin",
    explanation:
      "Natamycin is often microbial, but reviewers may still ask about carriers or processing solvents.",
  },
  {
    ingredient: "natural flavors",
    explanation:
      "Natural flavors can include hidden processing aids or animal-derived components, so they often need follow-up.",
  },
  {
    ingredient: "mono and diglycerides",
    explanation:
      "Mono and diglycerides can be plant- or animal-derived without being specified on the label.",
  },
  {
    ingredient: "e471",
    explanation:
      "E471 can come from animal or plant sources, so it should not be assumed safe without verification.",
  },
  {
    ingredient: "gelatin",
    explanation:
      "Gelatin is commonly animal-derived and usually needs species/source verification.",
  },
];

export function flagDoubtfulIngredients(ingredientsRaw: string): FlaggedIngredient[] {
  const normalized = ingredientsRaw.toLowerCase();

  return rules.filter((rule) => normalized.includes(rule.ingredient)).map((rule) => ({
    ingredient: rule.ingredient,
    explanation: rule.explanation,
  }));
}
