export function normalizeProductName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\b\d+(?:[.,]\d+)?[\s-]*(?:fl\.?\s*oz|fluid ounces?|ounces?|oz|pounds?|lbs?|grams?|kg|g|ml|liters?|l|count|ct|packs?)\b/g, " ")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function productDisplayName(productName: string, brand?: string | null) {
  const name = normalizeProductName(productName);
  const prefix = normalizeProductName(brand ?? "");
  if (!prefix || name === prefix || name.startsWith(`${prefix} `)) {
    return productName;
  }

  return `${brand} ${productName}`;
}

function searchName(value: string) {
  return normalizeProductName(value.replaceAll("&", " and "))
    .replace(/\bprocess\b/g, "processed")
    .replace(/\bthree cheese\b/g, "3 cheese")
    .replace(/\bpepper\s*jack\b/g, "pepperjack")
    .replace(/\bpolly\s*o\b/g, "pollyo")
    .replace(/\bcheez\s*it\b/g, "cheezit");
}

export function matchesProductSearch(displayName: string, query: string, category?: string) {
  const name = searchName(displayName);
  const search = searchName(query);
  const words = new Set(name.split(" "));
  if (category === "Cheese") words.add("cheese");
  return search !== "" && search.split(" ").every((word) => words.has(word));
}

export function isExactProductSearch(displayName: string, query: string) {
  return searchName(displayName) === searchName(query);
}
