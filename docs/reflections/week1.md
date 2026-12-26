# Week 1 reflection

I restarted ClearSource around a narrower question: where do the rennet and enzymes in this exact cheese or cheese-containing product come from? The new starting point is guest product search, a sourced result, and a request for review when the shopper still needs an answer.

## What I learned

I looked at catalog coverage, source overlap, and missing evidence before measuring search. The initial benchmark showed that the matcher could find far more products in the working CSV than the demo seed could serve. That made it clear that catalog coverage and search quality needed separate checks.

Variant names and incomplete ingredient panels matter. Regular and Vegetarian Parmesan can produce different findings even when the names look nearly identical. A label that says ?enzymes? often leaves the answer open. A useful result explains the scope and gives the shopper a public link they can inspect.

## What shipped

The current catalog has 168 U.S. cheese and cheese-containing product records. Guest search shows rennet or enzyme findings, reasons, and public links. The app asks shoppers to choose when the search matches multiple variants and lets them request review for a missing or unresolved product.

Benchmark v2 exposed two search wording gaps and a missing Gorgonzola detail in the Good & Gather gnocchi result. After those fixes, v2.1 passed 12 of 12 product checks and 11 of 11 additional search and selection checks. These measurements cover catalog lookup and result presentation.

## Next milestone

Build a bounded research flow for missing products. First look for a manufacturer answer. When the evidence leaves the origin unresolved, find an official support email or form and help the shopper ask a product-specific question. Invite the shopper to share any reply for review.

The next evaluation will score product matching, citation support, correct conclusions and Unknown outcomes, contact discovery, and draft quality separately.
