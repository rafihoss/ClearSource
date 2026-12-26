# ClearSource

ClearSource helps shoppers check the origin of rennet and enzymes in U.S. cheese and foods made with cheese. Search by the name on the package and select the exact variant when several products match. A catalog result shows the classification, the reason, and public source links. A missing or unresolved product can be submitted for review.

Read the [project overview](ClearSource-Project-Overview.md) for scope and the [understanding guide](understanding.md) for how the app, data, and evaluation fit together.

## Run locally

Install dependencies and start the app from the repository root.

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Guest search reads the catalog included in the repository.

To use review requests locally, copy `.env.example` to `.env` and set `DATABASE_URL` to your development PostgreSQL database. Configure Clerk for signed-in requests or use the local demo account. Generate the client, apply migrations, and create the optional local demo accounts with these commands.

```sh
npm run prisma:generate
npx prisma migrate deploy
npm run prisma:seed
```

## Catalog and evaluation

- [Product Observations CSV](data/product-observations.csv) is the product catalog used by guest search. Its status describes rennet or enzyme origin.
- The [EDA runner](data/eda/analyze.py) summarizes coverage and search behavior. Run it with `python data/eda/analyze.py`.
- The [guest benchmark runner](data/benchmark/v2/run.py) exercises the running app with a local case file. Benchmark answer keys and generated results live outside the published catalog.

## Current and planned work

Guest search, sourced catalog results, and review requests are available now. The planned missing-product flow starts with public manufacturer research and can guide a shopper to a support email or contact form when the ingredient answer is unavailable. The [decisions](docs/decisions/README.md) describe the scope and evaluation approach.

- [Week 1 reflection](docs/reflections/week1.md)
