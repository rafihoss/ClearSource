# ClearSource project overview

- **Project owner** Sajib Rafi Hossain
- **Repository** [rafihoss/ClearSource](https://github.com/rafihoss/ClearSource)
- **Project type** Solo full-stack software engineering and applied AI project

## Scope

ClearSource helps shoppers identify the rennet or enzyme origin in an **exact U.S. product**. The pilot covers packaged cheese and packaged foods with a cheese component, including blocks, slices, shreds, cheese-seasoned snacks, boxed mac and cheese, frozen pizza, cheese-filled pasta, and sauces containing cheese. Unrelated groceries and standalone gelatin products are out of scope.

The shopper flow is product-name search and a request for product review. Broad searches ask the shopper to select the exact variant. The result shows the rennet or enzyme finding, the research reason, and public links to the evidence. The About section explains the app's scope and the difference between an enzyme finding and a broader dietary decision.

## What ClearSource reports

| Finding | What to record |
| --- | --- |
| Rennet or enzyme origin | Animal-derived, Non-animal, or Unknown for the relevant cheese components. Record the stated source, such as microbial fermentation, when the evidence supports it. |
| Halal suitability | A separate whole-product assessment under a stated standard, with uncertainty when evidence is incomplete. |
| Halal certification | A separate record for current certification evidence covering the product, market and variant, with certifier, scope and dates when available. |
| Vegetarian suitability | A separate whole-product assessment. Check the other ingredients as well as the rennet or enzymes. |
| Vegan suitability | A separate whole-product assessment that accounts for dairy and other animal ingredients. |

For example, a manufacturer statement about microbial rennet can support a Non-animal finding for that cheese. Dairy cheese remains unsuitable for vegans, and the statement leaves whole-product halal suitability and formal certification open. When a product has several cheeses, show which ones use animal or non-animal enzymes and which remain unresolved. A package that lists only “enzymes” leaves the origin Unknown.

## Data plan

The [Product Observations CSV](data/product-observations.csv) is the published catalog and the dataset used by guest search. It combines the starting workbook's 100 entries with relevant legacy rows and follow-up research. The workbook entry takes precedence on exact duplicates while keeping the stable record ID. The original workbooks, reference PDFs, and detailed classification rules are maintained locally.

The seven-column CSV is a research inventory. Its `status` field describes rennet or enzyme origin. The workbook's reasons and source URLs are leads for review. Check whether each cited page or reply supports the claim for the exact U.S. form and formulation, and record the date or version when known. Treat unresolved brand-level or generic listings as leads requiring identity confirmation before publication.

For the app, use the existing Next.js, TypeScript, PostgreSQL, Prisma and Clerk foundation. Model product identity and formulation, component-level claims, sources, review decisions and separately supported dietary and certification findings. Keep correspondence private and allow a reviewer to approve the exact claims that may be published. The shopper UI remains search and review requests.

## Planned workflow for an uncataloged product

1. Resolve the requested U.S. brand, product, and variant from the shopper's search. If the catalog already covers that exact item, show the stored finding, reason, and sources. Ask for clarification if the identity is ambiguous.
2. For a missing product or an unresolved origin, search official product pages, ingredient panels, manufacturer FAQs, and specifications. Show the cited finding when the public evidence establishes the enzyme source for that exact product and cheese component. Preserve Unknown when the source does not disclose the origin or the product scope cannot be confirmed.
3. If research leaves the question open, find the brand's official U.S. consumer support email and cite the page that publishes it. Draft a short question identifying the product and variant and asking whether the relevant rennet or enzymes are animal-derived, microbial, plant-derived, or variable.
4. If a support email cannot be verified, find a suitable official inquiry form when available. Give the shopper the form URL and suggested wording. The shopper controls contact with the manufacturer. If neither route can be verified, show the unresolved result and explain the gap.
5. Invite the shopper to share the reply privately. Verify the sender, exact variant, formulation, and scope of the statement. A reviewer approves the finding and any publishable source summary before it changes the catalog.

## Evaluation

Keep the completed lookup benchmarks as historical baselines. The current catalog benchmark covers exact variants, product forms, package sizes, spelling differences, and Unknown outcomes. Use a separate benchmark for the uncataloged workflow. Include cheese-seasoned snacks, foods with multiple cheeses, and products with conflicting or missing evidence.

Use held-out products that are absent from the public catalog and demo fixtures. Include confirmed public answers, ambiguous products, missing enzyme evidence, verified support emails, form-only brands, and cases with no verified channel. Freeze the case inputs and keep the reviewed answers, benchmark URLs, and private evidence outside the researcher's input and tool access. Let the researcher discover public sources from the shopper-visible query.

| Stage | Measure |
| --- | --- |
| Identity | Exact U.S. variant match rate, correct clarification, and wrong-variant conclusions |
| Public research | Claim-level citation support, origin agreement on adjudicated cases, correct Unknown outcomes, and unsupported definitive claims |
| Support contact | Correct official U.S. email or form, discovery coverage, incorrect channels, and correct no-contact outcomes |
| Draft | Exact variant, enzyme-specific question, verified recipient or form, and factual accuracy |
| Reply and update | Product-specific evidence in the response, correct reviewer assessment, and correct approved catalog action |

Report counts and denominators by stage and end-to-end. A retrieved page, extracted address, or drafted message is an intermediate result. Compare its relevance and accuracy with the reviewed answer for that case.

## Current milestone and next work

| Current | Next work |
| --- | --- |
| Guest search from the published catalog, variant confirmation, and a product review request | Review exact U.S. variant and source coverage and build the missing-product research flow. |
| Combined PDF, stable CSV identifiers, EDA, and the completed lookup benchmark | Use origin findings in current analysis. Preserve the old benchmark results as a snapshot and version any future test fixtures or reviewed answer key. |
| Shopper-facing rennet and enzyme findings, cited reasons, private reviewer queue, and audit history | Add separately reviewed halal suitability, certification, vegetarian suitability, and vegan suitability when supported. |
| Guided evidence review using supplied material | Review the workbook links and distinguish ingredient panels, direct manufacturer statements, reproduced replies, and reference lists. Include component-level findings and evidence gaps before publication. |

See [understanding.md](understanding.md) for the current implementation, data flow, evaluation results, and operating instructions. The [architecture decisions](docs/decisions/README.md) record the choices behind the current milestone and next workflow.
