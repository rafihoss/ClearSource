import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { z } from "zod";

import { productDisplayName } from "@/lib/product-name";

const path = join(process.cwd(), "data", "product-observations.csv");
const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
const catalogRow = z.object({
  record_id: z.string().min(1),
  category: z.string().min(1),
  brand: z.string().min(1),
  product_name: z.string().min(1),
  status: z.enum(["Non-animal", "Animal-derived", "Unknown"]),
  reason: z.string(),
  source: z.string(),
});

export async function loadProductCatalog() {
  const [columns, ...rows] = parseCsv(await readFile(path, "utf8"));
  if (!columns?.length || rows.length === 0) {
    throw new Error("Product catalog is empty.");
  }

  const ids = new Set<string>();
  return rows.map((values) => {
    if (values.length !== columns.length) {
      throw new Error("Product catalog contains a row with missing or extra fields.");
    }
    const row = catalogRow.parse(Object.fromEntries(columns.map((key, index) => [key, values[index]])));
    if (ids.has(row.record_id)) {
      throw new Error("Product catalog contains a duplicate record ID.");
    }
    ids.add(row.record_id);
    const sources = row.source.split("; ").map(onlineSource).filter((source) => source !== undefined);
    const reason = row.reason
      .replace(/\s*Prior source assessment: (?:Not halal|Halal|Doubtful)\./g, "")
      .replace(/ and lists this exact SKU as halal-certified(?=\.)/i, "");

    return {
      id: row.record_id,
      name: productDisplayName(row.product_name, row.brand),
      category: row.category,
      status: row.status,
      reason: [...sentences.segment(reason)]
        .map(({ segment }) => segment.trim())
        .filter((segment) => !/\b(?:halal|certification)\b/i.test(segment))
        .join(" "),
      sources: [...new Map(sources.map((source) => [source.href, source])).values()],
    };
  });
}

function onlineSource(reference: string) {
  const match = /(?:(.+?):\s+)?(https:\/\/\S+)$/i.exec(reference.trim());
  if (match && URL.canParse(match[2])) {
    const url = new URL(match[2]);
    if (url.protocol === "https:" && !url.username && !url.password) {
      return { label: match[1]?.trim() || url.hostname, href: url.href };
    }
  }
}

function parseCsv(text: string) {
  const input = text.replace(/^\uFEFF/, "");
  const field = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n|\n|\r|$)/y;
  const rows: string[][] = [];
  let row: string[] = [];
  let offset = 0;

  while (offset < input.length) {
    field.lastIndex = offset;
    const match = field.exec(input);
    if (!match) throw new Error("Product catalog contains an invalid CSV field.");

    row.push(match[1]?.replace(/""/g, '"') ?? match[2]);
    offset = field.lastIndex;
    if (match[3] !== ",") {
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    }
  }

  if (row.length) rows.push([...row, ""]);
  return rows;
}
