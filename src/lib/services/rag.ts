import { KnowledgeBaseEntryType, KnowledgeBaseStatus, ProductCategory } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type RagInput = {
  productName: string;
  brand?: string | null;
  upc?: string | null;
  ingredientsRaw: string;
};

export type RagResult = {
  knowledgeBaseId: string;
  slug: string;
  productName: string;
  brand: string | null;
  category: ProductCategory;
  entryType: KnowledgeBaseEntryType;
  kbStatus: KnowledgeBaseStatus;
  conditions: string[];
  notes: string;
  evidence: Array<{ snippet: string; source_name: string; source_type: string }>;
  tags: string[];
  score: number;
  matchedFields: string[];
  matchReason: string;
  createdAt: Date | null;
};

export async function retrieveKnowledgeBaseMatches(
  input: RagInput,
  topK = 3,
): Promise<RagResult[]> {
  const entries = await prisma.knowledgeBaseEntry.findMany({
    orderBy: [{ entryType: "asc" }, { productName: "asc" }],
  });

  const productTokens = tokenize(input.productName);
  const brandTokens = tokenize(input.brand ?? "");
  const ingredientTokens = tokenize(input.ingredientsRaw);

  return entries
    .map((entry) => {
      let score = 0;
      const matchedFields: string[] = [];

      if (input.upc && entry.upc && input.upc === entry.upc) {
        score += 1;
        matchedFields.push("upc");
      }

      const productOverlap = overlapScore(productTokens, tokenize(entry.productName));
      if (productOverlap > 0) {
        score += productOverlap * 0.55;
        matchedFields.push("product_name");
      }

      const brandOverlap = overlapScore(brandTokens, tokenize(entry.brand ?? ""));
      if (brandOverlap > 0) {
        score += brandOverlap * 0.2;
        matchedFields.push("brand");
      }

      const tagOverlap = overlapScore(ingredientTokens, tokenize(entry.tags.join(" ")));
      if (tagOverlap > 0) {
        score += tagOverlap * 0.15;
        matchedFields.push("ingredients_tags");
      }

      const noteOverlap = overlapScore(ingredientTokens, tokenize(entry.notes));
      if (noteOverlap > 0) {
        score += noteOverlap * 0.1;
        matchedFields.push("notes");
      }

      const boundedScore = Math.min(score, 1);

      return {
        knowledgeBaseId: entry.id,
        slug: entry.slug,
        productName: entry.productName,
        brand: entry.brand,
        category: entry.category,
        entryType: entry.entryType,
        kbStatus: entry.kbStatus,
        conditions: entry.conditions,
        notes: entry.notes,
        evidence: parseEvidence(entry.evidence),
        tags: entry.tags,
        score: boundedScore,
        matchedFields,
        matchReason: buildReason(matchedFields, boundedScore, entry),
        createdAt: entry.createdAt ?? null,
      };
    })
    .filter((entry) => entry.score > 0.12)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export function isVerifiedMatch(results: RagResult[]) {
  const top = results[0];

  if (!top) {
    return false;
  }

  if (top.matchedFields.includes("upc")) {
    return true;
  }

  return top.score >= 0.48;
}

function tokenize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

function overlapScore(left: string[], right: string[]) {
  if (left.length === 0 || right.length === 0) {
    return 0;
  }

  const rightSet = new Set(right);
  const overlap = left.filter((item) => rightSet.has(item));
  return overlap.length / Math.max(new Set(left).size, new Set(right).size);
}

function parseEvidence(value: unknown): RagResult["evidence"] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is RagResult["evidence"][number] => {
    return (
      typeof item === "object" &&
      item !== null &&
      "snippet" in item &&
      "source_name" in item &&
      "source_type" in item
    );
  });
}

function buildReason(
  matchedFields: string[],
  score: number,
  entry: { entryType: KnowledgeBaseEntryType; kbStatus: KnowledgeBaseStatus },
) {
  const parts = matchedFields.length > 0 ? matchedFields.join(", ") : "limited overlap";
  return `${entry.entryType.toLowerCase()} ${entry.kbStatus.toLowerCase()} match via ${parts}; similarity ${score.toFixed(2)}.`;
}
