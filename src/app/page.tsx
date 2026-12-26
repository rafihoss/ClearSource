import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loadProductCatalog } from "@/lib/product-catalog";
import { isExactProductSearch, matchesProductSearch } from "@/lib/product-name";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; product?: string | string[] }>;
}) {
  const { q, product } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 160) : "";
  const products = query ? await loadProductCatalog().catch((error: unknown) => {
    console.error("Could not load product catalog.", error);
    return null;
  }) : [];
  const matches = products?.filter((entry) => matchesProductSearch(entry.name, query, entry.category)) ?? [];
  const exact = matches.length === 1 && isExactProductSearch(matches[0].name, query) ? matches[0] : undefined;
  const selection = product === undefined ? exact : matches.find((entry) => entry.id === product);

  return (
    <div className="mx-auto max-w-5xl space-y-12 pb-8 sm:space-y-16">
      <section aria-labelledby="product-search-title" className="rounded-2xl border bg-card p-6 shadow-sm sm:p-9">
        <h1 id="product-search-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Find the source of cheese enzymes
        </h1>
        <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
          Search U.S. cheeses and foods made with cheese, from slices and snacks to frozen pizza and pasta.
        </p>
        <form action="/" method="get" className="mt-6 max-w-2xl space-y-2">
          <Label htmlFor="product-name">Product name</Label>
          <div className="flex gap-2">
            <Input id="product-name" name="q" defaultValue={query} maxLength={160} placeholder="e.g., BelGioioso Parmesan" required />
            <Button type="submit">Search</Button>
          </div>
        </form>
        {products === null ? (
          <p role="status" className="mt-4 text-sm text-muted-foreground">
            Product search is temporarily unavailable. Try again in a moment.
          </p>
        ) : selection ? (
          <div className="mt-6 max-w-2xl space-y-4 border-t pt-5 text-sm">
            <h2 className="text-lg font-semibold">{selection.name}</h2>
            <dl className="space-y-4">
              <div>
                <dt className="font-medium">Rennet or enzyme origin</dt>
                <dd className="mt-1 inline-block rounded-md bg-secondary px-2.5 py-1 font-medium">
                  {selection.status}
                </dd>
              </div>
              <div>
                <dt className="font-medium">Reason</dt>
                <dd className="mt-1 text-muted-foreground">
                  {selection.reason || "No reason recorded for this product."}
                </dd>
              </div>
              <div>
                <dt className="font-medium">Online sources</dt>
                <dd className="mt-1 text-muted-foreground">
                  {selection.sources.length ? (
                    <ul className="space-y-1 break-words">
                      {selection.sources.map(({ label, href }) => (
                        <li key={href}>
                          <a href={href} className="text-primary underline underline-offset-2">{label}</a>
                        </li>
                      ))}
                    </ul>
                  ) : "No public source link is available for this finding."}
                </dd>
              </div>
            </dl>
            {matches.length > 1 && (
              <Link className="inline-block text-primary underline" href={{ pathname: "/", query: { q: query } }}>
                Change selection
              </Link>
            )}
            {selection.status === "Unknown" && (
              <Link
                className="block text-primary underline underline-offset-2"
                href={{ pathname: "/submissions/new", query: { name: selection.name } }}
              >
                Request a review for this product
              </Link>
            )}
          </div>
        ) : query && (
          matches.length ? (
            <div className="mt-4 space-y-2 text-sm">
              <p>Choose the exact product shown on your package.</p>
              <ul className="space-y-2">
                {matches.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      className="block rounded-md border p-3 font-medium hover:bg-muted"
                      href={{ pathname: "/", query: { q: query, product: entry.id } }}
                      prefetch={false}
                    >
                      {entry.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mt-4 space-y-2 text-sm">
              <p className="text-muted-foreground">No products found.</p>
              <Link className="text-primary underline" href={{ pathname: "/submissions/new", query: { name: query } }}>
                Request a review for this product
              </Link>
            </div>
          )
        )}
      </section>

      <section id="about" aria-labelledby="about-title" className="grid scroll-mt-8 gap-6 sm:grid-cols-[1fr_1.35fr] sm:px-2">
        <h2 id="about-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">About ClearSource</h2>
        <div className="space-y-4 leading-relaxed text-muted-foreground">
          <p>
            Ingredient lists often say “enzymes” without naming their source. ClearSource helps shoppers trace
            those ingredients to the exact product, so they can make choices that fit their dietary needs.
          </p>
          <p>
            Enzyme origin is one part of that choice. A person avoiding animal rennet may look for microbial
            enzymes. Dairy cheese still contains milk and falls outside a vegan diet.
          </p>
        </div>
      </section>

      <section aria-labelledby="features-title" className="space-y-4">
        <h2 id="features-title" className="text-2xl font-semibold tracking-tight sm:px-2">What you can do</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-semibold">Compare product variants</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Find the brand and variety on your package. Regular and vegetarian Parmesan can use different rennet.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-semibold">Follow the evidence</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              See whether rennet or enzymes are animal-derived, non-animal, or unknown. Open linked ingredient lists,
              manufacturer statements, or other evidence used for the finding.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-semibold">Request a product review</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Send the product name if you can’t find the exact variant or its enzyme origin is unknown.
            </p>
            <Link href="/submissions/new" className="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-2">
              Request a review
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
