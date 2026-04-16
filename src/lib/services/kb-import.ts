import {
  KnowledgeBaseEntryType,
  KnowledgeBaseStatus,
  PrismaClient,
  ProductCategory,
} from "@prisma/client";
import verifiedProducts from "../../../data/verified_products.json";

type VerifiedProductRecord = {
  id: string;
  entry_type?: "product" | "policy_rule";
  product_name: string;
  brand: string | null;
  category: "cheese" | "condiment" | "snack" | "protein" | "other";
  status: "approved" | "disapproved" | "conditional" | "unknown";
  conditions?: string[];
  notes: string;
  evidence: Array<{
    snippet: string;
    source_type: "scholar_note" | "manufacturer_reply" | "website";
    source_name: string;
  }>;
  tags?: string[];
  created_at?: string | null;
};

const categoryMap: Record<VerifiedProductRecord["category"], ProductCategory> = {
  cheese: ProductCategory.CHEESE,
  condiment: ProductCategory.CONDIMENT,
  snack: ProductCategory.SNACK,
  protein: ProductCategory.PROTEIN,
  other: ProductCategory.OTHER,
};

const statusMap: Record<VerifiedProductRecord["status"], KnowledgeBaseStatus> = {
  approved: KnowledgeBaseStatus.APPROVED,
  disapproved: KnowledgeBaseStatus.DISAPPROVED,
  conditional: KnowledgeBaseStatus.CONDITIONAL,
  unknown: KnowledgeBaseStatus.UNKNOWN,
};

export async function importKnowledgeBase(prisma: PrismaClient) {
  for (const record of verifiedProducts as VerifiedProductRecord[]) {
    await prisma.knowledgeBaseEntry.upsert({
      where: { slug: record.id },
      create: {
        slug: record.id,
        entryType:
          record.entry_type === "policy_rule"
            ? KnowledgeBaseEntryType.POLICY_RULE
            : KnowledgeBaseEntryType.PRODUCT,
        productName: record.product_name,
        brand: record.brand,
        category: categoryMap[record.category],
        kbStatus: statusMap[record.status],
        conditions: record.conditions ?? [],
        notes: record.notes,
        evidence: record.evidence,
        tags: record.tags ?? [],
        createdAt: record.created_at ? new Date(record.created_at) : null,
      },
      update: {
        entryType:
          record.entry_type === "policy_rule"
            ? KnowledgeBaseEntryType.POLICY_RULE
            : KnowledgeBaseEntryType.PRODUCT,
        productName: record.product_name,
        brand: record.brand,
        category: categoryMap[record.category],
        kbStatus: statusMap[record.status],
        conditions: record.conditions ?? [],
        notes: record.notes,
        evidence: record.evidence,
        tags: record.tags ?? [],
        createdAt: record.created_at ? new Date(record.created_at) : null,
      },
    });
  }
}
