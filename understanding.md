# Understanding ClearSource

## Purpose

ClearSource helps shoppers find out where the rennet or enzymes in an exact U.S. cheese product come from. An ingredient panel can list “enzymes” without identifying their source. A brand might also sell grated, shredded, and block versions whose ingredients differ. ClearSource gives the shopper a result for the variant on their package and links to the evidence used for that finding.

The current scope is packaged cheese and packaged foods containing cheese, including seasoned chips and crackers, mac and cheese, frozen pizza, filled pasta, and cheese sauces. The rennet finding concerns the cheese component. Whole-product dietary suitability and formal certification each require their own evidence. For instance, a milk cheese can use microbial rennet and still contain dairy.

## What works today

| Capability | Current behavior |
| --- | --- |
| Guest lookup | A shopper can search the published CSV by product name without signing in. |
| Variant selection | When several products match, the shopper chooses the exact one. Size-only differences share a record. Forms such as grated and shredded stay distinct. |
| Product results | The result shows Non-animal, Animal-derived, or Unknown for rennet or enzymes, plus a reason and public source links when available. The reason preserves uncertainty where appropriate. |
| Review requests | Guests can open a prefilled request from a no-results screen or an Unknown result. The form uses the configured sign-in or local demo setup to save the request. |
| Review queue | An administrator can open submitted requests and record a review decision. Product search continues to use the public CSV. Publishing a finding involves updating that catalog after evidence review. |

The catalog contains 168 listings. For a concrete example, search for BelGioioso Parmesan and compare the regular and Vegetarian variants. Athenos Traditional Crumbled Feta shows Unknown because its exact ingredient panel specifies enzymes without their origin. The catalog also contains multi-cheese foods, where the reason can describe different findings for separate ingredients.

## Where the pieces live

| Area | Location and role |
| --- | --- |
| Guest interface | [Home page](src/app/page.tsx) renders search, variant choices, result details, and information about the app. |
| Catalog and matching | [Product Observations CSV](data/product-observations.csv) is the public product dataset. The [catalog loader](src/lib/product-catalog.ts) reads the CSV on the server. [Product-name matching](src/lib/product-name.ts) handles names, common spelling differences, and size normalization. |
| Requests and reviews | The [request page](src/app/submissions/new/page.tsx) calls [submission actions](src/lib/actions/submissions.ts). PostgreSQL stores the request and its events through Prisma. The [admin queue](src/app/admin/page.tsx) is separate from guest search. |
| Access and storage | Clerk provides sign-in when configured. The [Prisma schema](prisma/schema.prisma) describes the review records. The [setup guide](README.md#run-locally) covers both search and review requests. |
| Analysis and tests | The [EDA runner](data/eda/analyze.py) summarizes coverage and search behavior. The [guest benchmark runner](data/benchmark/v2/run.py) tests the running app using locally prepared cases. |
| Decisions | The [ADRs](docs/decisions/README.md) record the decisions behind the app. The [Week 1 reflection](docs/reflections/week1.md) captures the restart milestone. |

## How evidence becomes a product result

1. Confirm the U.S. brand, product, form, and formulation. Keep one stable record ID for the same product across package sizes when the formulation is shared.
2. Read the applicable ingredient panel, specification, or manufacturer statement. A product listing can confirm identity while leaving enzyme origin open. A brand-wide statement needs to cover the specific product before it supports a conclusion.
3. Record the classification, explain what the source establishes, and keep its public URL when available. For products with several cheeses, name the components and note any remaining gaps.
4. Review the finding before adding it to the catalog. Retain source workbooks, PDFs, private messages, and the detailed classification policy in the local research setup. The public CSV has `record_id`, `category`, `brand`, `product_name`, `status`, `reason`, and `source`.

## Planned workflow for missing or unresolved products

1. Resolve the exact product from the shopper's query. Ask for more detail if multiple variants are plausible.
2. Search the brand's official product pages, specifications, ingredient listings, and FAQs. Return the public answer and the evidence it covers. Keep Unknown if the public material leaves the relevant origin unresolved.
3. Look for the official U.S. consumer support email if research cannot settle the question. Cite the page that publishes the address and prepare a short question about the exact product and cheese ingredient.
4. Offer a suitable official contact form and suggested wording when an email cannot be verified. Report an unresolved contact route if no suitable official channel can be verified. The shopper reviews and sends the inquiry.
5. Invite the shopper to share the company's reply privately. A reviewer checks that the reply concerns the exact product and supports the classification before approving any catalog update.

The app currently saves review requests. The web research, verified contact discovery, drafting, and shopper reply workflow are the next milestone. See [ADR 002](docs/decisions/ADR-002.md) for the design.

## How we evaluate the project

**Current benchmark.** Version 2.1 exercised the running guest app against 12 product cases and 11 additional search and selection checks. All 12 tested product pages showed the expected origin, explanation, and links. All 11 additional checks passed. Earlier runs found misses for `Good and Gather` and `Three Cheese`, and a missing note about Gorgonzola in the gnocchi explanation. Those findings informed the fixes. Benchmark results describe the tested cases and the catalog version used for that run.

**Planned research benchmark.** Freeze a set of products absent from the public CSV and demo cases. Give the researcher the shopper-visible input and allow it to find public sources during the test. Hold the reviewed answers and evidence separately. Include cases with public answers, incomplete evidence, ambiguous variants, official support emails, form-only routes, and no verified contact.

| Stage | Measure |
| --- | --- |
| Identity | Exact U.S. product and variant, including when a clarification is needed |
| Research | Whether cited public evidence supports the exact claim and whether the result uses Unknown appropriately |
| Contact | Correct official consumer support email or form, plus correct unresolved contact outcomes |
| Draft | A specific, factually accurate question directed to the verified channel |
| Reply | Whether the manufacturer's response establishes a product-specific finding and supports the proposed update |

Report results with denominators for each stage. The [evaluation decision](docs/decisions/ADR-003.md) describes how to separate lookup success from correctness of the evidence, contact, and draft.

## Running and maintaining the project

- Start guest search from the repo root with `npm install` and `npm run dev`, then open [localhost:3000](http://localhost:3000). Follow the [setup guide](README.md#run-locally) for the database and sign-in needed by the review flow.
- Run `python data/eda/analyze.py` after changing the catalog. For a guest benchmark, use the [local-case runner](data/benchmark/v2/run.py) against a running app and record which catalog and case version it tested.
- Keep the [project overview](ClearSource-Project-Overview.md) aligned with changes to scope and roadmap. Update this guide in the same change when the workflow, architecture, evidence handling, or measured results change. Record major decisions in an ADR and use the reflections for milestone lessons.
